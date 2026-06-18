import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/db';
import { computeMedian, formatSalary } from '@/lib/formatters';
import { Level, Currency } from '@/types';
import SalaryTable from '@/components/features/SalaryTable';
import LevelDistributionBar from '@/components/features/LevelDistributionBar';
import LevelBadge from '@/components/ui/LevelBadge';
import { generateCompanyPageMetadata, generateCompanyJsonLd } from '@/lib/seo';

// generateStaticParams from REAL DATABASE — not hardcoded
export async function generateStaticParams() {
  const companies = await prisma.company.findMany({
    select: { slug: true },
  });
  return companies.map(c => ({ slug: c.slug }));
}

export const revalidate = 86400; // ISR: rebuild once per day

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getCompanyData(slug: string) {
  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      salaries: {
        orderBy: { total_compensation: 'desc' },
        include: { company: true },
      },
    },
  });
  return company;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyData(slug);

  if (!company) {
    return { title: 'Company Not Found | TalentDash' };
  }

  const tcValues = company.salaries.map((s: any) => Number(s.total_compensation));
  const medianTC = computeMedian(tcValues);

  return generateCompanyPageMetadata(company, medianTC, company.salaries.length);
}

export default async function CompanyPage({ params }: PageProps) {
  const { slug } = await params;
  const company = await getCompanyData(slug);

  if (!company) {
    notFound();
  }

  // Compute stats
  const tcValues = company.salaries.map((s: any) => Number(s.total_compensation));
  const medianTC = computeMedian(tcValues);
  const minTC = tcValues.length > 0 ? Math.min(...tcValues) : 0;
  const maxTC = tcValues.length > 0 ? Math.max(...tcValues) : 0;

  // Level distribution
  const levelDistribution: Partial<Record<Level, number>> = {};
  for (const s of company.salaries) {
    const lvl = s.level as Level;
    levelDistribution[lvl] = (levelDistribution[lvl] || 0) + 1;
  }

  // Serialize salaries for client components
  const serializedSalaries = company.salaries.map((r: any) => ({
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
  }));

  const jsonLd = generateCompanyJsonLd(company);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#717171]">
          <Link href="/companies" className="hover:text-[#FF5A5F] transition-colors">Companies</Link>
          <span className="mx-2">›</span>
          <span className="text-[#222222] font-medium">{company.name}</span>
        </nav>

        {/* Company Header */}
        <div className="bg-white border border-[#EBEBEB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {/* Company logo placeholder */}
                <div className="w-12 h-12 bg-gradient-to-br from-[#FF5A5F]/20 to-[#FF5A5F]/5 rounded-xl flex items-center justify-center text-lg font-bold text-[#FF5A5F]">
                  {company.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-[#222222]">{company.name}</h1>
                  {company.industry && (
                    <span className="text-sm text-[#717171]">{company.industry}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-[#484848]">
                {company.headquarters && (
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-[#717171]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    {company.headquarters}
                  </span>
                )}
                {company.founded_year && (
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-[#717171]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Founded {company.founded_year}
                  </span>
                )}
                {company.headcount_range && (
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-[#717171]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {company.headcount_range} employees
                  </span>
                )}
              </div>
            </div>

            {/* Compare CTA */}
            <Link
              href={`/compare?c1=${company.slug}`}
              className="inline-flex items-center gap-2 bg-white border border-[#EBEBEB] text-[#222222] font-medium text-sm px-4 py-2.5 rounded-xl hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-all whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Compare with another company
            </Link>
          </div>
        </div>

        {/* Compensation Overview */}
        {company.salaries.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#EBEBEB] rounded-xl p-6 shadow-sm">
              <div className="text-xs font-semibold text-[#717171] uppercase tracking-wider mb-1">Median Total Comp</div>
              <div className="text-3xl font-bold text-[#0369A1] font-mono">
                {formatSalary(medianTC, 'INR')}
              </div>
              <div className="text-xs text-[#717171] mt-1">Computed from {company.salaries.length} records</div>
            </div>
            <div className="bg-white border border-[#EBEBEB] rounded-xl p-6 shadow-sm">
              <div className="text-xs font-semibold text-[#717171] uppercase tracking-wider mb-1">Range</div>
              <div className="text-lg font-bold text-[#222222] mt-1">
                {formatSalary(minTC, 'INR')} – {formatSalary(maxTC, 'INR')}
              </div>
              <div className="text-xs text-[#717171] mt-1">Min – Max total compensation</div>
            </div>
            <div className="bg-white border border-[#EBEBEB] rounded-xl p-6 shadow-sm">
              <div className="text-xs font-semibold text-[#717171] uppercase tracking-wider mb-2">Level Distribution</div>
              <LevelDistributionBar distribution={levelDistribution} total={company.salaries.length} />
            </div>
          </div>
        )}

        {/* Salary List */}
        <div>
          <h2 className="text-xl font-bold text-[#222222] mb-4">
            {company.name} Salaries — {company.salaries.length} Records
          </h2>
          {company.salaries.length === 0 ? (
            <div className="bg-white border border-[#EBEBEB] rounded-xl p-12 text-center">
              <div className="text-4xl mb-3">📭</div>
              <h3 className="font-semibold text-[#222222] mb-1">No salary records yet</h3>
              <p className="text-sm text-[#717171]">Be the first to contribute a salary for {company.name}.</p>
            </div>
          ) : (
            <SalaryTable
              salaries={serializedSalaries}
              displayCurrency="INR"
              sort="total_comp_desc"
              page={1}
              totalPages={1}
              total={company.salaries.length}
              limit={company.salaries.length}
              basePath={`/companies/${company.slug}`}
            />
          )}
        </div>
      </div>
    </>
  );
}
