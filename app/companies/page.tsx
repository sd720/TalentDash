import { Metadata } from 'next';
import Link from 'next/link';
import prisma from '@/lib/db';
import { Level } from '@/types';
import LevelBadge from '@/components/ui/LevelBadge';

export const metadata: Metadata = {
  title: 'All Companies — Browse Tech Salaries by Company | TalentDash',
  description: 'Explore salary data across India\'s top tech companies. Browse Google, Amazon, Microsoft, Flipkart, Meesho, Razorpay and more.',
  alternates: { canonical: 'https://talentdash.in/companies' },
};

export const revalidate = 3600;

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    include: {
      salaries: {
        select: { total_compensation: true, level: true },
      },
    },
    orderBy: { salaries: { _count: 'desc' } },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#222222] mb-2">Browse by Company</h1>
        <p className="text-[#717171]">{companies.length} companies with verified salary data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map(company => {
          const tcValues = company.salaries.map((s: any) => Number(s.total_compensation));
          const levels = [...new Set(company.salaries.map((s: any) => s.level as Level))].slice(0, 3);

          return (
            <Link
              key={company.slug}
              href={`/companies/${company.slug}`}
              className="bg-white border border-[#EBEBEB] rounded-xl p-5 hover:border-[#FF5A5F] hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-9 h-9 bg-gradient-to-br from-[#FF5A5F]/20 to-[#FF5A5F]/5 rounded-lg flex items-center justify-center text-sm font-bold text-[#FF5A5F]">
                      {company.name.charAt(0)}
                    </div>
                    <h2 className="font-bold text-[#222222] group-hover:text-[#FF5A5F] transition-colors">
                      {company.name}
                    </h2>
                  </div>
                  {company.industry && (
                    <p className="text-xs text-[#717171] ml-11">{company.industry}</p>
                  )}
                </div>
                <svg className="w-5 h-5 text-[#EBEBEB] group-hover:text-[#FF5A5F] transition-colors mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#717171]">
                  <span className="font-semibold text-[#222222]">{company.salaries.length}</span> records
                </span>
                {company.headquarters && (
                  <span className="text-xs text-[#717171]">📍 {company.headquarters.split(',')[0]}</span>
                )}
              </div>

              {levels.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-[#EBEBEB]">
                  {levels.map(l => (
                    <LevelBadge key={l} level={l} size="sm" />
                  ))}
                  {company.salaries.length > 3 && (
                    <span className="text-[10px] text-[#717171] self-center">
                      + more
                    </span>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
