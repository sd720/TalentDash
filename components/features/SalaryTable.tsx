import Link from 'next/link';
import { SalaryRecordSerialized, Level, Currency } from '@/types';
import LevelBadge from '@/components/ui/LevelBadge';
import { formatSalary, formatExperience } from '@/lib/formatters';

interface SalaryTableProps {
  salaries: SalaryRecordSerialized[];
  displayCurrency: Currency;
  sort: string;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  basePath?: string;
}

type SortField = 'total_compensation' | 'base_salary' | 'experience_years';

function SortIcon({ active, direction }: { active: boolean; direction: 'asc' | 'desc' }) {
  return (
    <svg
      className={`w-3.5 h-3.5 inline-block ml-1 transition-all ${active ? 'text-[#FF5A5F]' : 'text-[#EBEBEB]'}`}
      fill="none" stroke="currentColor" viewBox="0 0 24 24"
    >
      {direction === 'desc'
        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
      }
    </svg>
  );
}

export default function SalaryTable({
  salaries,
  displayCurrency,
  sort,
  page,
  totalPages,
  total,
  limit,
  basePath = '/salaries',
}: SalaryTableProps) {
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  function getSortHref(field: SortField, currentSort: string) {
    const isActive = currentSort.startsWith(field === 'total_compensation' ? 'total_comp' : field);
    const isDesc = currentSort.endsWith('_desc') || (field === 'total_compensation' && currentSort === 'total_comp_desc');
    let nextSort: string;
    if (field === 'total_compensation') {
      nextSort = isActive && isDesc ? 'total_comp_asc' : 'total_comp_desc';
    } else if (field === 'experience_years') {
      nextSort = 'date_desc';
    } else {
      nextSort = 'total_comp_desc';
    }
    return `?sort=${nextSort}&page=1`;
  }

  const isTcActive = sort === 'total_comp_desc' || sort === 'total_comp_asc';
  const isTcDesc = sort === 'total_comp_desc' || sort === '';

  return (
    <div className="space-y-4">
      {/* Record count */}
      <div className="flex items-center justify-between text-sm text-[#717171]">
        {total > 0 ? (
          <span>Showing <span className="font-semibold text-[#222222]">{start}–{end}</span> of <span className="font-semibold text-[#222222]">{total.toLocaleString()}</span> records</span>
        ) : (
          <span className="text-[#222222]">No records found</span>
        )}
        <span className="text-xs">All figures are annual compensation</span>
      </div>

      {/* Table */}
      {salaries.length === 0 ? (
        <div className="bg-white border border-[#EBEBEB] rounded-xl p-12 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-[#222222] mb-2">No records found for these filters</h3>
          <p className="text-[#484848] mb-4">Try removing a filter to see more results.</p>
          <a
            href={basePath}
            className="inline-flex items-center gap-1.5 text-[#FF5A5F] font-medium hover:underline"
          >
            Clear all filters →
          </a>
        </div>
      ) : (
        <div className="bg-white border border-[#EBEBEB] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F7F7] border-b border-[#EBEBEB]">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider whitespace-nowrap">Company</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider whitespace-nowrap">Level</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Location</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider whitespace-nowrap">
                    <a href={`${basePath}?sort=date_desc&page=1`} className="hover:text-[#222222] transition-colors">
                      Exp
                      <SortIcon active={sort === 'date_desc'} direction="desc" />
                    </a>
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider whitespace-nowrap">Base</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Stock</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#0369A1] uppercase tracking-wider whitespace-nowrap cursor-pointer">
                    <a href={`${basePath}?sort=${isTcActive && isTcDesc ? 'total_comp_asc' : 'total_comp_desc'}&page=1`} className={`hover:opacity-80 transition-opacity ${isTcActive ? 'text-[#0369A1]' : 'text-[#717171]'}`}>
                      Total Comp
                      <SortIcon active={isTcActive} direction={isTcDesc ? 'desc' : 'asc'} />
                    </a>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBEBEB]">
                {salaries.map((salary) => (
                  <tr
                    key={salary.id}
                    className="hover:bg-[#F2F2F2] transition-colors group"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/companies/${salary.company_slug}`}
                        className="font-semibold text-[#222222] hover:text-[#FF5A5F] transition-colors"
                      >
                        {salary.company_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-[#484848] max-w-[180px]">
                      <span className="truncate block" title={salary.role}>{salary.role}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <LevelBadge level={salary.level as Level} size="sm" />
                    </td>
                    <td className="px-4 py-3.5 text-[#484848] whitespace-nowrap">{salary.location}</td>
                    <td className="px-4 py-3.5 text-[#484848] whitespace-nowrap text-right">
                      {formatExperience(salary.experience_years)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#484848] whitespace-nowrap font-mono">
                      {formatSalary(salary.base_salary, salary.currency as Currency, displayCurrency)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#484848] whitespace-nowrap font-mono">
                      {salary.stock === 0 ? (
                        <span className="text-[#717171]">—</span>
                      ) : (
                        formatSalary(salary.stock, salary.currency as Currency, displayCurrency)
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="text-[#0369A1] font-bold text-base font-mono">
                        {formatSalary(salary.total_compensation, salary.currency as Currency, displayCurrency)}
                      </span>
                      {!salary.is_verified && (
                        <span className="ml-1.5 text-[10px] text-[#717171] font-normal">unverified</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <a
            href={page > 1 ? `?page=${page - 1}&sort=${sort}` : '#'}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
              page <= 1
                ? 'text-[#717171] border-[#EBEBEB] cursor-not-allowed opacity-50'
                : 'text-[#222222] border-[#EBEBEB] hover:border-[#FF5A5F] hover:text-[#FF5A5F]'
            }`}
          >
            ← Previous
          </a>
          <span className="text-sm text-[#717171]">
            Page <span className="font-semibold text-[#222222]">{page}</span> of{' '}
            <span className="font-semibold text-[#222222]">{totalPages}</span>
          </span>
          <a
            href={page < totalPages ? `?page=${page + 1}&sort=${sort}` : '#'}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
              page >= totalPages
                ? 'text-[#717171] border-[#EBEBEB] cursor-not-allowed opacity-50'
                : 'text-[#222222] border-[#EBEBEB] hover:border-[#FF5A5F] hover:text-[#FF5A5F]'
            }`}
          >
            Next →
          </a>
        </div>
      )}
    </div>
  );
}
