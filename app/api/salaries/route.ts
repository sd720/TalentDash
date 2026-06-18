import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { MAX_PAGE_SIZE, PAGE_SIZE } from '@/lib/constants';
import { Level, Currency } from '@/types';
import { Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const company = searchParams.get('company') || undefined;
  const role = searchParams.get('role') || undefined;
  const level = searchParams.get('level') as Level | undefined;
  const location = searchParams.get('location') || undefined;
  const currency = searchParams.get('currency') as Currency | undefined;
  const sort = searchParams.get('sort') || 'total_comp_desc';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const rawLimit = parseInt(searchParams.get('limit') || String(PAGE_SIZE), 10);
  const limit = Math.min(rawLimit, MAX_PAGE_SIZE); // Cap at 100

  // Build where clause
  const where: Prisma.SalaryWhereInput = {};

  if (company) {
    where.company = {
      normalized_name: {
        contains: company.toLowerCase(),
      },
    };
  }

  if (role) {
    where.role = { contains: role };
  }

  if (level) {
    const validLevels = ['L3', 'L4', 'L5', 'L6', 'SDE_I', 'SDE_II', 'SDE_III', 'STAFF', 'PRINCIPAL', 'IC4', 'IC5'];
    if (!validLevels.includes(level)) {
      return NextResponse.json(
        { error: true, message: `Invalid level. Must be one of: ${validLevels.join(', ')}` },
        { status: 400 }
      );
    }
    where.level = level;
  }

  if (location) {
    where.location = { contains: location };
  }

  if (currency) {
    where.currency = currency;
  }

  // Sort order
  let orderBy: Prisma.SalaryOrderByWithRelationInput = {};
  if (sort === 'total_comp_asc') orderBy = { total_compensation: 'asc' };
  else if (sort === 'date_desc') orderBy = { submitted_at: 'desc' };
  else orderBy = { total_compensation: 'desc' }; // Default

  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    prisma.salary.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { company: true },
    }),
    prisma.salary.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const response = NextResponse.json({
    data: records.map((r: any) => ({
      id: r.id,
      company_id: r.company_id,
      company_name: r.company.name,
      company_slug: r.company.slug,
      role: r.role,
      level: r.level,
      location: r.location,
      currency: r.currency,
      experience_years: r.experience_years,
      base_salary: Number(r.base_salary),
      bonus: Number(r.bonus),
      stock: Number(r.stock),
      total_compensation: Number(r.total_compensation),
      source: r.source,
      confidence_score: r.confidence_score,
      is_verified: r.is_verified,
      submitted_at: r.submitted_at.toISOString(),
    })),
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  });

  // Cache headers: CDN caches for 5 minutes, serves stale for 1 hour
  response.headers.set('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');

  return response;
}
