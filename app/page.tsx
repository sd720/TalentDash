import { Metadata } from 'next';
import Link from 'next/link';
import prisma from '@/lib/db';
import { formatSalary } from '@/lib/formatters';
import { Level } from '@/types';

export const revalidate = 3600; // ISR: rebuild hourly

export const metadata: Metadata = {
  title: 'TalentDash — India Career Intelligence Platform',
  description: 'Structured, comparable, decision-ready career data for India\'s tech ecosystem. Level-by-level salaries, company reviews, interview insights.',
  openGraph: {
    title: 'TalentDash — India Career Intelligence',
    description: 'Level-by-level salaries, company reviews, and interview insights for India\'s tech ecosystem.',
    type: 'website',
  },
};

async function getStats() {
  const [totalSalaries, totalCompanies, recentSalaries] = await Promise.all([
    prisma.salary.count(),
    prisma.company.count(),
    prisma.salary.findMany({
      take: 5,
      orderBy: { submitted_at: 'desc' },
      include: { company: true },
    }),
  ]);
  return { totalSalaries, totalCompanies, recentSalaries };
}

async function getTopCompanies() {
  const companies = await prisma.company.findMany({
    include: {
      _count: { select: { salaries: true } },
    },
    orderBy: { salaries: { _count: 'desc' } },
    take: 6,
  });
  return companies;
}

export default async function HomePage() {
  const [stats, topCompanies] = await Promise.all([
    getStats(),
    getTopCompanies(),
  ]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-white border-b border-[#EBEBEB]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A5F]/5 via-transparent to-[#0369A1]/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-[#FF5A5F]/10 text-[#FF5A5F] text-sm font-semibold px-3 py-1.5 rounded-full mb-6">
              <span className="w-2 h-2 bg-[#FF5A5F] rounded-full animate-pulse" />
              {stats.totalSalaries.toLocaleString()} verified salary records
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#222222] leading-tight mb-6">
              India&apos;s Compensation<br />
              <span className="text-[#FF5A5F]">Intelligence Engine</span>
            </h1>
            <p className="text-xl text-[#484848] leading-relaxed mb-8 max-w-2xl">
              Level-by-level salary data, verified by contributors. Not opinion — structured facts
              you can act on. Compare Google vs Amazon. Know your worth before you negotiate.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/salaries"
                className="inline-flex items-center justify-center gap-2 bg-[#FF5A5F] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#e04f54] transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Browse Salaries
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#222222] font-semibold px-6 py-3 rounded-xl border border-[#EBEBEB] hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-all"
              >
                Compare Offers
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-x divide-[#EBEBEB]">
            {[
              { value: stats.totalSalaries.toLocaleString() + '+', label: 'Salary Records' },
              { value: stats.totalCompanies.toLocaleString() + '+', label: 'Companies' },
              { value: '11', label: 'Experience Levels' },
              { value: '7+', label: 'Cities Covered' },
            ].map(stat => (
              <div key={stat.label} className="pl-6 first:pl-0">
                <div className="text-2xl font-bold text-[#FF5A5F]">{stat.value}</div>
                <div className="text-sm text-[#717171] mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Recent Salaries */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#222222]">Recent Submissions</h2>
            <Link href="/salaries" className="text-sm font-medium text-[#FF5A5F] hover:underline">
              View all →
            </Link>
          </div>
          <div className="bg-white rounded-xl border border-[#EBEBEB] overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F7F7F7] border-b border-[#EBEBEB]">
                  {['Company', 'Role', 'Level', 'Location', 'Total Comp'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBEBEB]">
                {stats.recentSalaries.map((s: any) => (
                  <tr key={s.id} className="hover:bg-[#F2F2F2] transition-colors">
                    <td className="px-4 py-3 font-semibold text-[#222222]">
                      <Link href={`/companies/${s.company.slug}`} className="hover:text-[#FF5A5F] transition-colors">
                        {s.company.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#484848] max-w-[150px] truncate">{s.role}</td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        {s.level.replace('_', '-')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#484848]">{s.location}</td>
                    <td className="px-4 py-3 font-bold text-[#0369A1] font-mono">
                      {formatSalary(Number(s.total_compensation), s.currency as 'INR' | 'USD')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Top Companies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#222222]">Top Companies</h2>
            <Link href="/companies" className="text-sm font-medium text-[#FF5A5F] hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {topCompanies.map(company => (
              <Link
                key={company.slug}
                href={`/companies/${company.slug}`}
                className="bg-white border border-[#EBEBEB] rounded-xl p-4 hover:border-[#FF5A5F] hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-[#222222] group-hover:text-[#FF5A5F] transition-colors">{company.name}</h3>
                  <svg className="w-4 h-4 text-[#EBEBEB] group-hover:text-[#FF5A5F] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <p className="text-xs text-[#717171]">{company.industry || 'Technology'}</p>
                <p className="text-sm font-medium text-[#484848] mt-1">
                  {company._count.salaries} record{company._count.salaries !== 1 ? 's' : ''}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="bg-white rounded-2xl border border-[#EBEBEB] p-8 md:p-12">
          <h2 className="text-2xl font-bold text-[#222222] mb-8 text-center">How TalentDash Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: '📊', title: 'Structured Data', desc: 'Every salary record is normalized with standard level enums (L3–Principal, SDE-I–III). No vague ranges.' },
              { icon: '✅', title: 'Contributor Verified', desc: 'High-confidence records come from verified contributors. Source and confidence score shown for every record.' },
              { icon: '⚖️', title: 'Compare & Decide', desc: 'Side-by-side comparison of two offers. See base, bonus, equity, and total comp delta instantly.' },
            ].map(item => (
              <div key={item.title} className="text-center">
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="text-lg font-semibold text-[#222222] mb-2">{item.title}</h3>
                <p className="text-sm text-[#717171] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
