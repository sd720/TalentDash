'use client';

import { useState, useCallback } from 'react';
import { SalaryRecordSerialized, CompareResponse, Level, Currency } from '@/types';
import { formatSalary, formatDelta, formatExperience } from '@/lib/formatters';
import LevelBadge from '@/components/ui/LevelBadge';

interface SearchResult {
  id: string;
  label: string;
  sublabel: string;
  salary: SalaryRecordSerialized;
}

function DeltaCell({ delta, currency, reverse = false }: { delta: number; currency: Currency; reverse?: boolean }) {
  const positive = reverse ? delta < 0 : delta > 0;
  const negative = reverse ? delta > 0 : delta < 0;

  if (delta === 0) return <span className="text-[#717171] text-sm">—</span>;

  return (
    <span className={`text-sm font-semibold ${positive ? 'text-green-600' : 'text-red-500'}`}>
      {delta > 0 ? '+' : ''}{formatSalary(Math.abs(delta), currency)}
      <span className="ml-1 text-xs">
        {positive ? '▲' : '▼'}
      </span>
    </span>
  );
}

function CompareSearch({
  label,
  onSelect,
  selected,
  excludeId,
}: {
  label: string;
  onSelect: (salary: SalaryRecordSerialized) => void;
  selected: SalaryRecordSerialized | null;
  excludeId?: string;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/salaries?company=${encodeURIComponent(q)}&limit=20`);
      const data = await res.json();
      const items: SearchResult[] = (data.data || [])
        .filter((s: SalaryRecordSerialized) => s.id !== excludeId)
        .map((s: SalaryRecordSerialized) => ({
          id: s.id,
          label: `${s.company_name} — ${s.role}`,
          sublabel: `${s.level.replace('_', '-')} · ${s.location} · ${formatSalary(s.total_compensation, s.currency as Currency)}`,
          salary: s,
        }));
      setResults(items);
    } catch {
      setResults([]);
    }
    setLoading(false);
  }, [excludeId]);

  return (
    <div className="relative">
      <label className="block text-xs font-semibold text-[#717171] uppercase tracking-wider mb-2">{label}</label>
      {selected ? (
        <div className="bg-white border-2 border-[#0369A1] rounded-xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-bold text-[#222222]">{selected.company_name}</div>
              <div className="text-sm text-[#484848] mt-0.5">{selected.role}</div>
              <div className="flex items-center gap-2 mt-2">
                <LevelBadge level={selected.level as Level} size="sm" />
                <span className="text-xs text-[#717171]">{selected.location}</span>
              </div>
            </div>
            <button
              onClick={() => { onSelect(null as unknown as SalaryRecordSerialized); setQuery(''); }}
              className="text-[#717171] hover:text-[#FF5A5F] transition-colors"
              aria-label="Remove selection"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <input
            type="text"
            placeholder="Search by company name..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setOpen(true);
              search(e.target.value);
            }}
            onFocus={() => { setOpen(true); if (query) search(query); }}
            onBlur={() => setTimeout(() => setOpen(false), 200)}
            className="w-full px-4 py-3 border border-[#EBEBEB] rounded-xl bg-white text-[#222222] placeholder-[#717171] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/30 focus:border-[#0369A1] transition-all text-sm"
          />
          {open && (query.length > 0) && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#EBEBEB] rounded-xl shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto">
              {loading && (
                <div className="px-4 py-3 text-sm text-[#717171]">Searching...</div>
              )}
              {!loading && results.length === 0 && query.length > 1 && (
                <div className="px-4 py-3 text-sm text-[#717171]">No results for &quot;{query}&quot;</div>
              )}
              {results.map(r => (
                <button
                  key={r.id}
                  onMouseDown={() => { onSelect(r.salary); setQuery(''); setOpen(false); setResults([]); }}
                  className="w-full text-left px-4 py-3 hover:bg-[#F7F7F7] transition-colors border-b border-[#EBEBEB] last:border-0"
                >
                  <div className="font-medium text-[#222222] text-sm">{r.label}</div>
                  <div className="text-xs text-[#717171] mt-0.5">{r.sublabel}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CompareClient() {
  const [record1, setRecord1] = useState<SalaryRecordSerialized | null>(null);
  const [record2, setRecord2] = useState<SalaryRecordSerialized | null>(null);
  const [comparison, setComparison] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCompare() {
    if (!record1 || !record2) return;
    if (record1.id === record2.id) {
      setError('Please select two different records to compare.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/compare?s1=${record1.id}&s2=${record2.id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Comparison failed');
        return;
      }
      setComparison(data);
    } catch {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  }

  const winner = comparison?.winner;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#222222] mb-2">Compare Offers</h1>
        <p className="text-[#717171]">
          Side-by-side compensation breakdown. Search two salary records and see the full delta.
        </p>
      </div>

      {/* Search pickers */}
      <div className="grid md:grid-cols-2 gap-6">
        <CompareSearch
          label="Offer 1"
          selected={record1}
          onSelect={r => { setRecord1(r); setComparison(null); }}
          excludeId={record2?.id}
        />
        <CompareSearch
          label="Offer 2"
          selected={record2}
          onSelect={r => { setRecord2(r); setComparison(null); }}
          excludeId={record1?.id}
        />
      </div>

      {/* Compare button */}
      <div className="flex justify-center">
        <button
          id="compare-button"
          onClick={handleCompare}
          disabled={!record1 || !record2 || loading}
          className="inline-flex items-center gap-2 bg-[#FF5A5F] text-white font-semibold px-8 py-3 rounded-xl hover:bg-[#e04f54] transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Comparing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Compare Now
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Comparison table */}
      {comparison && (
        <div className="space-y-6 animate-fade-in">
          {/* Winner banner */}
          {winner !== 'tie' && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
              <span className="text-2xl">🏆</span>
              <div>
                <div className="font-bold text-green-800">
                  {winner === 's1' ? comparison.record1.company_name : comparison.record2.company_name} wins by total compensation
                </div>
                <div className="text-sm text-green-600">
                  {formatSalary(Math.abs(comparison.delta.tc_delta), 'INR')} higher total comp
                </div>
              </div>
            </div>
          )}

          {/* Side-by-side comparison */}
          <div className="bg-white border border-[#EBEBEB] rounded-2xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-[200px_1fr_1fr] divide-x divide-[#EBEBEB]">
              {/* Header row */}
              <div className="bg-[#F7F7F7] p-4 font-semibold text-xs text-[#717171] uppercase tracking-wider flex items-center">
                Attribute
              </div>
              {[comparison.record1, comparison.record2].map((r, i) => (
                <div key={r.id} className={`p-4 ${i === 0 && winner === 's1' ? 'bg-green-50/40' : i === 1 && winner === 's2' ? 'bg-green-50/40' : ''}`}>
                  <div className="font-bold text-[#222222]">{r.company_name}</div>
                  <div className="text-xs text-[#717171] mt-0.5">{r.role}</div>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <LevelBadge level={r.level as Level} size="sm" />
                    {i === 0 && winner === 's1' && <span className="text-xs text-green-600 font-semibold">★ Winner</span>}
                    {i === 1 && winner === 's2' && <span className="text-xs text-green-600 font-semibold">★ Winner</span>}
                  </div>
                </div>
              ))}

              {/* Rows */}
              {[
                {
                  label: 'Location', key: 'location',
                  render: (r: SalaryRecordSerialized) => <span className="text-sm text-[#484848]">{r.location}</span>,
                  delta: null,
                },
                {
                  label: 'Experience', key: 'exp',
                  render: (r: SalaryRecordSerialized) => <span className="text-sm text-[#484848]">{formatExperience(r.experience_years)}</span>,
                  delta: comparison.delta.experience_delta,
                },
                {
                  label: 'Base Salary', key: 'base',
                  render: (r: SalaryRecordSerialized) => <span className="font-mono font-semibold text-[#222222]">{formatSalary(r.base_salary, r.currency as Currency)}</span>,
                  delta: comparison.delta.base_delta,
                },
                {
                  label: 'Bonus', key: 'bonus',
                  render: (r: SalaryRecordSerialized) => r.bonus === 0 ? <span className="text-[#717171] text-sm">—</span> : <span className="font-mono font-semibold text-[#222222]">{formatSalary(r.bonus, r.currency as Currency)}</span>,
                  delta: comparison.delta.bonus_delta,
                },
                {
                  label: 'Equity / Stock', key: 'stock',
                  render: (r: SalaryRecordSerialized) => r.stock === 0 ? <span className="text-[#717171] text-sm">—</span> : <span className="font-mono font-semibold text-[#222222]">{formatSalary(r.stock, r.currency as Currency)}</span>,
                  delta: comparison.delta.stock_delta,
                },
                {
                  label: 'Total Comp', key: 'tc',
                  render: (r: SalaryRecordSerialized) => <span className="font-mono font-bold text-xl text-[#0369A1]">{formatSalary(r.total_compensation, r.currency as Currency)}</span>,
                  delta: comparison.delta.tc_delta,
                  highlight: true,
                },
              ].map(row => (
                <>
                  <div key={`${row.key}-label`} className={`px-4 py-3.5 border-t border-[#EBEBEB] flex items-center ${row.highlight ? 'bg-[#F7F7F7]' : ''}`}>
                    <span className={`text-sm font-medium ${row.highlight ? 'font-semibold text-[#222222]' : 'text-[#484848]'}`}>
                      {row.label}
                    </span>
                  </div>
                  {[comparison.record1, comparison.record2].map((r, i) => (
                    <div key={`${row.key}-${r.id}`} className={`px-4 py-3.5 border-t border-[#EBEBEB] ${row.highlight ? 'bg-[#F7F7F7]' : ''} ${i === 0 && winner === 's1' ? 'bg-green-50/40' : i === 1 && winner === 's2' ? 'bg-green-50/40' : ''}`}>
                      <div>{row.render(r)}</div>
                      {row.delta !== null && row.delta !== undefined && i === 0 && (
                        <div className="mt-1">
                          <DeltaCell delta={row.delta} currency={r.currency as Currency} />
                        </div>
                      )}
                      {row.delta !== null && row.delta !== undefined && i === 1 && (
                        <div className="mt-1">
                          <DeltaCell delta={-row.delta} currency={r.currency as Currency} />
                        </div>
                      )}
                    </div>
                  ))}
                </>
              ))}
            </div>
          </div>

          {/* Confidence note */}
          <p className="text-xs text-center text-[#717171]">
            Data sourced from verified contributors. Confidence scores: {comparison.record1.confidence_score.toFixed(0)}% (left) · {comparison.record2.confidence_score.toFixed(0)}% (right).
          </p>
        </div>
      )}
    </div>
  );
}
