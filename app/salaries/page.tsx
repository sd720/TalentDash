import { Suspense } from 'react';
import { Metadata } from 'next';
import prisma from '@/lib/db';
import SalaryTable from '@/components/features/SalaryTable';
import SalaryFiltersBar from '@/components/features/SalaryFilters';
import { Level, Currency, SalaryFilters, SalaryRecordSerialized } from '@/types';
import { PAGE_SIZE } from '@/lib/constants';
import { generateSalaryPageMetadata, generateSalaryJsonLd } from '@/lib/seo';
import { Prisma } from '@prisma/client';

export const revalidate = 3600; // ISR: regenerate every hour

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const company = params.company as string | undefined;
  const role = params.role as string | undefined;
  const location = params.location as string | undefined;

  const total = await prisma.salary.count();
  return generateSalaryPageMetadata({ company, role, location, totalRecords: total });
}

async function getSalaries(params: SalaryFilters): Promise<{
  salaries: SalaryRecordSerialized[];
  total: number;
  totalPages: number;
}> {
  const {
    company, role, level, location, currency,
    sort = 'total_comp_desc',
    page = 1,
    limit = PAGE_SIZE,
  } = params;

  const where: Prisma.SalaryWhereInput = {};

  if (company) {
    where.company = { normalized_name: { contains: company.toLowerCase() } };
  }
  if (role) where.role = { contains: role };
  if (level) where.level = level;
  if (location) where.location = { contains: location };
  if (currency) where.currency = currency;

  let orderBy: Prisma.SalaryOrderByWithRelationInput = { total_compensation: 'desc' };
  if (sort === 'total_comp_asc') orderBy = { total_compensation: 'asc' };
  else if (sort === 'date_desc') orderBy = { submitted_at: 'desc' };

  const skip = (page - 1) * limit;
  const [records, total] = await Promise.all([
    prisma.salary.findMany({ where, orderBy, skip, take: limit, include: { company: true } }),
    prisma.salary.count({ where }),
  ]);

  return {
    salaries: records.map((r: any) => ({
      id: r.id,
      company_id: r.company_id,
      company_name: r.company.name,
      company_slug: r.company.slug,
      role: r.role,
      level: r.level as Level,
      location: r.location,
      currency: r.currency as Currency,
      experience_years: r.experience_years,
      base_salary: Number(r.base_salary),
      bonus: Number(r.bonus),
      stock: Number(r.stock),
      total_compensation: Number(r.total_compensation),
      source: r.source as 'CONTRIBUTOR' | 'SCRAPED' | 'AI_INFERRED',
      confidence_score: r.confidence_score,
      is_verified: r.is_verified,
      submitted_at: r.submitted_at.toISOString(),
    })),
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export default async function SalariesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const filters: SalaryFilters = {
    company: params.company as string | undefined,
    role: params.role as string | undefined,
    level: params.level as Level | undefined,
    location: params.location as string | undefined,
    currency: (params.currency as Currency) || 'INR',
    sort: (params.sort as 'total_comp_desc' | 'total_comp_asc' | 'date_desc') || 'total_comp_desc',
    page: parseInt(params.page as string || '1', 10),
    limit: PAGE_SIZE,
  };

  const { salaries, total, totalPages } = await getSalaries(filters);

  const jsonLd = generateSalaryJsonLd({
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/salaries`,
    name: 'TalentDash India Salary Database',
    description: 'Level-by-level compensation data for tech roles across India, sourced from verified contributors.',
    count: total,
  });

  return (
    <>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-3xl font-bold text-[#222222] mb-2">
            Salary Intelligence
          </h1>
          <p className="text-[#717171] text-base">
            Level-by-level compensation data from {total.toLocaleString()}+ verified records across India&apos;s top tech companies.
          </p>
        </div>

        {/* Filters */}
        <Suspense fallback={<div className="h-16 bg-white rounded-xl border border-[#EBEBEB] animate-pulse" />}>
          <SalaryFiltersBar initialFilters={filters} />
        </Suspense>

        {/* Table */}
        <SalaryTable
          salaries={salaries}
          displayCurrency={filters.currency || 'INR'}
          sort={filters.sort || 'total_comp_desc'}
          page={filters.page || 1}
          totalPages={totalPages}
          total={total}
          limit={PAGE_SIZE}
        />
      </div>
    </>
  );
}
