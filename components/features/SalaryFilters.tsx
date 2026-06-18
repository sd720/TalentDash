'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, useCallback } from 'react';
import { Level, Currency, SalaryFilters } from '@/types';
import { ALL_LEVELS, ALL_LOCATIONS, ALL_ROLES, LEVEL_DISPLAY } from '@/lib/constants';

interface SalaryFiltersProps {
  initialFilters: SalaryFilters;
}

export default function SalaryFiltersBar({ initialFilters }: SalaryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [company, setCompany] = useState(initialFilters.company || '');
  const [role, setRole] = useState(initialFilters.role || '');
  const [selectedLevels, setSelectedLevels] = useState<Level[]>(
    initialFilters.level ? [initialFilters.level] : []
  );
  const [location, setLocation] = useState(initialFilters.location || '');
  const [currency, setCurrency] = useState<Currency>(initialFilters.currency || 'INR');
  const [levelDropdownOpen, setLevelDropdownOpen] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLevelDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const buildParams = useCallback((overrides: Partial<{
    company: string; role: string; levels: Level[];
    location: string; currency: Currency;
  }>) => {
    const params = new URLSearchParams(searchParams.toString());

    const c = overrides.company !== undefined ? overrides.company : company;
    const r = overrides.role !== undefined ? overrides.role : role;
    const lvls = overrides.levels !== undefined ? overrides.levels : selectedLevels;
    const loc = overrides.location !== undefined ? overrides.location : location;
    const cur = overrides.currency !== undefined ? overrides.currency : currency;

    if (c) params.set('company', c); else params.delete('company');
    if (r) params.set('role', r); else params.delete('role');
    if (lvls.length === 1) params.set('level', lvls[0]); else params.delete('level');
    if (loc) params.set('location', loc); else params.delete('location');
    if (cur !== 'INR') params.set('currency', cur); else params.delete('currency');
    params.set('page', '1'); // Reset to first page on filter change

    return params.toString();
  }, [company, role, selectedLevels, location, currency, searchParams]);

  // Debounced navigation for text inputs
  const debouncedNavigate = useCallback((params: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(() => {
        router.push(`${pathname}?${params}`, { scroll: false });
      });
    }, 300);
  }, [pathname, router]);

  function handleCompanyChange(val: string) {
    setCompany(val);
    debouncedNavigate(buildParams({ company: val }));
  }

  function handleRoleChange(val: string) {
    setRole(val);
    debouncedNavigate(buildParams({ role: val }));
  }

  function handleLocationChange(val: string) {
    setLocation(val);
    startTransition(() => {
      router.push(`${pathname}?${buildParams({ location: val })}`, { scroll: false });
    });
  }

  function handleCurrencyToggle() {
    const next: Currency = currency === 'INR' ? 'USD' : 'INR';
    setCurrency(next);
    startTransition(() => {
      router.push(`${pathname}?${buildParams({ currency: next })}`, { scroll: false });
    });
  }

  function toggleLevel(level: Level) {
    const next = selectedLevels.includes(level)
      ? selectedLevels.filter(l => l !== level)
      : [...selectedLevels, level];
    setSelectedLevels(next);
    // For multi-select, use first selected or clear
    const lvlsForUrl = next.length === 1 ? next : [];
    startTransition(() => {
      router.push(`${pathname}?${buildParams({ levels: lvlsForUrl })}`, { scroll: false });
    });
  }

  function handleClearAll() {
    setCompany('');
    setRole('');
    setSelectedLevels([]);
    setLocation('');
    setCurrency('INR');
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }

  const hasFilters = company || role || selectedLevels.length > 0 || location || currency !== 'INR';

  return (
    <div className="bg-white border border-[#EBEBEB] rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        {/* Company search */}
        <div className="flex-1 min-w-[180px]">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="filter-company"
              type="text"
              placeholder="Search companies..."
              value={company}
              onChange={e => handleCompanyChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#EBEBEB] rounded-lg bg-[#F7F7F7] text-[#222222] placeholder-[#717171] focus:outline-none focus:ring-2 focus:ring-[#FF5A5F]/30 focus:border-[#FF5A5F] transition-all"
            />
          </div>
        </div>

        {/* Role select */}
        <select
          id="filter-role"
          value={role}
          onChange={e => handleRoleChange(e.target.value)}
          className="py-2 px-3 text-sm border border-[#EBEBEB] rounded-lg bg-[#F7F7F7] text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#FF5A5F]/30 focus:border-[#FF5A5F] cursor-pointer min-w-[160px]"
        >
          <option value="">All Roles</option>
          {ALL_ROLES.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        {/* Level multi-select dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            id="filter-level"
            onClick={() => setLevelDropdownOpen(v => !v)}
            className={`py-2 px-3 text-sm border rounded-lg flex items-center gap-2 transition-all cursor-pointer min-w-[130px] justify-between ${
              selectedLevels.length > 0
                ? 'border-[#FF5A5F] bg-[#FF5A5F]/5 text-[#FF5A5F] font-medium'
                : 'border-[#EBEBEB] bg-[#F7F7F7] text-[#222222]'
            }`}
          >
            <span>
              {selectedLevels.length === 0
                ? 'All Levels'
                : selectedLevels.length === 1
                ? LEVEL_DISPLAY[selectedLevels[0]]
                : `${selectedLevels.length} Levels`}
            </span>
            <svg className={`w-4 h-4 transition-transform ${levelDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {levelDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 z-50 bg-white rounded-xl shadow-lg border border-[#EBEBEB] p-2 min-w-[180px]">
              {ALL_LEVELS.map(level => (
                <label
                  key={level}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F7F7] cursor-pointer text-sm text-[#222222]"
                >
                  <input
                    type="checkbox"
                    checked={selectedLevels.includes(level)}
                    onChange={() => toggleLevel(level)}
                    className="accent-[#FF5A5F] w-4 h-4 cursor-pointer"
                  />
                  {LEVEL_DISPLAY[level]}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Location select */}
        <select
          id="filter-location"
          value={location}
          onChange={e => handleLocationChange(e.target.value)}
          className="py-2 px-3 text-sm border border-[#EBEBEB] rounded-lg bg-[#F7F7F7] text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#FF5A5F]/30 focus:border-[#FF5A5F] cursor-pointer min-w-[150px]"
        >
          <option value="">All Locations</option>
          {ALL_LOCATIONS.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        {/* Currency Toggle */}
        <button
          id="filter-currency"
          onClick={handleCurrencyToggle}
          className={`py-2 px-4 text-sm font-semibold rounded-lg border transition-all cursor-pointer ${
            currency === 'USD'
              ? 'bg-[#0369A1] text-white border-[#0369A1]'
              : 'bg-[#F7F7F7] text-[#484848] border-[#EBEBEB] hover:border-[#0369A1] hover:text-[#0369A1]'
          }`}
        >
          {currency === 'INR' ? '₹ INR → $USD' : '$ USD → ₹INR'}
        </button>

        {/* Clear all */}
        {hasFilters && (
          <button
            id="filter-clear-all"
            onClick={handleClearAll}
            className="py-2 px-3 text-sm text-[#FF5A5F] hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
