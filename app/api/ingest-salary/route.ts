import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { normalizeCompanyName, slugify } from '@/lib/formatters';

// Zod validation schema matching the integration contract exactly
const IngestSchema = z.object({
  company: z.string().min(2, 'Company must be at least 2 characters'),
  role: z.string().min(2, 'Role must be at least 2 characters'),
  level: z.enum(['L3', 'L4', 'L5', 'L6', 'SDE_I', 'SDE_II', 'SDE_III', 'STAFF', 'PRINCIPAL', 'IC4', 'IC5'], {
    message: 'Level must be one of: L3, L4, L5, L6, SDE_I, SDE_II, SDE_III, STAFF, PRINCIPAL, IC4, IC5',
  }),
  location: z.string().min(2, 'Location must be at least 2 characters'),
  currency: z.enum(['INR', 'USD', 'GBP', 'EUR'], {
    message: 'Currency must be one of: INR, USD, GBP, EUR',
  }),
  experience_years: z
    .number()
    .int('experience_years must be an integer')
    .positive('experience_years must be greater than 0')
    .max(50, 'experience_years must be less than 51'),
  base_salary: z.number().positive('base_salary must be greater than 0'),
  bonus: z.number().min(0).optional().default(0),
  stock: z.number().min(0).optional().default(0),
  source: z.enum(['CONTRIBUTOR', 'SCRAPED', 'AI_INFERRED'], {
    message: 'source must be one of: CONTRIBUTOR, SCRAPED, AI_INFERRED',
  }),
  confidence_score: z.number().min(0, 'confidence_score must be >= 0').max(1, 'confidence_score must be <= 1'),
  // total_compensation is stripped and recomputed — never trusted
  total_compensation: z.number().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: true, message: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  // Validate
  const result = IngestSchema.safeParse(body);
  if (!result.success) {
    const firstError = result.error.issues[0];
    return NextResponse.json(
      {
        error: true,
        field: firstError.path.join('.'),
        message: firstError.message,
        all_errors: result.error.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
      { status: 400 }
    );
  }

  const data = result.data;

  // Normalize company name
  const normalizedName = normalizeCompanyName(data.company);
  const companySlug = slugify(normalizedName);

  // Find or create Company
  let company = await prisma.company.findFirst({
    where: { normalized_name: normalizedName },
  });

  if (!company) {
    // Also check by slug for aliases
    company = await prisma.company.findFirst({
      where: { slug: companySlug },
    });
  }

  if (!company) {
    company = await prisma.company.create({
      data: {
        name: data.company.trim(),
        slug: companySlug,
        normalized_name: normalizedName,
      },
    });
  }

  // RULE: total_compensation is ALWAYS computed server-side
  // Strip client-submitted value and recompute
  const bonus = data.bonus ?? 0;
  const stock = data.stock ?? 0;
  const total_compensation = data.base_salary + bonus + stock;

  // Duplicate check: same company + role + level + location, base within 10%, last 48 hours
  const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const existing = await prisma.salary.findFirst({
    where: {
      company_id: company.id,
      role: data.role,
      level: data.level,
      location: data.location,
      submitted_at: { gte: fortyEightHoursAgo },
    },
  });

  if (existing) {
    const existingBase = Number(existing.base_salary);
    const diff = Math.abs(existingBase - data.base_salary) / existingBase;
    if (diff <= 0.1) {
      return NextResponse.json(
        {
          error: true,
          message: `Duplicate record detected. A similar record for ${company.name} ${data.role} ${data.level} in ${data.location} was submitted in the last 48 hours with a base salary within 10%.`,
          existing_id: existing.id,
        },
        { status: 409 }
      );
    }
  }

  // Store the record
  const salary = await prisma.salary.create({
    data: {
      company_id: company.id,
      role: data.role,
      level: data.level,
      location: data.location,
      currency: data.currency,
      experience_years: data.experience_years,
      base_salary: BigInt(Math.round(data.base_salary)),
      bonus: BigInt(Math.round(bonus)),
      stock: BigInt(Math.round(stock)),
      total_compensation: BigInt(Math.round(total_compensation)),
      source: data.source,
      confidence_score: data.confidence_score,
      is_verified: data.source === 'CONTRIBUTOR',
    },
    include: { company: true },
  });

  return NextResponse.json(
    {
      success: true,
      data: {
        id: salary.id,
        company: salary.company.name,
        company_slug: salary.company.slug,
        role: salary.role,
        level: salary.level,
        location: salary.location,
        currency: salary.currency,
        experience_years: salary.experience_years,
        base_salary: Number(salary.base_salary),
        bonus: Number(salary.bonus),
        stock: Number(salary.stock),
        total_compensation: Number(salary.total_compensation), // Always the server-computed value
        source: salary.source,
        confidence_score: salary.confidence_score,
        is_verified: salary.is_verified,
        submitted_at: salary.submitted_at,
      },
    },
    { status: 201 }
  );
}
