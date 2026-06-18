import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { computeMedian } from '@/lib/formatters';
import { Level } from '@/types';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const company = await prisma.company.findUnique({
    where: { slug },
  });

  if (!company) {
    return NextResponse.json(
      { error: true, message: `Company not found: ${slug}` },
      { status: 404 }
    );
  }

  const salaries = await prisma.salary.findMany({
    where: { company_id: company.id },
    orderBy: { total_compensation: 'desc' },
    include: { company: true },
  });

  // Compute true statistical median (not average)
  const tcValues = salaries.map((s: any) => Number(s.total_compensation));
  const median_total_compensation = computeMedian(tcValues);

  // Level distribution: counts per level
  const level_distribution: Partial<Record<Level, number>> = {};
  for (const s of salaries) {
    const lvl = s.level as Level;
    level_distribution[lvl] = (level_distribution[lvl] || 0) + 1;
  }

  const response = NextResponse.json({
    company: {
      id: company.id,
      name: company.name,
      slug: company.slug,
      normalized_name: company.normalized_name,
      industry: company.industry,
      headquarters: company.headquarters,
      founded_year: company.founded_year,
      headcount_range: company.headcount_range,
      created_at: company.created_at,
      updated_at: company.updated_at,
    },
    salaries: salaries.map((r: any) => ({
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
    median_total_compensation,
    level_distribution,
  });

  // Cache: 1 hour CDN, 24 hours stale-while-revalidate
  response.headers.set('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  return response;
}
