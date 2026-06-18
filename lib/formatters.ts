import { Currency } from '@/types';
import { CURRENCY_RATES } from './constants';

/**
 * Format a number as Indian currency (lakh/crore system)
 * e.g. 4200000 → "₹42 LPA" or "₹4.2 LPA"
 */
export function formatINR(amount: number, compact = true): string {
  if (compact) {
    if (amount >= 10000000) {
      const crore = amount / 10000000;
      return `₹${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(1)} Cr`;
    }
    if (amount >= 100000) {
      const lakh = amount / 100000;
      return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(1)} LPA`;
    }
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Format a number as USD
 * e.g. 150000 → "$150K" or "$1.5M"
 */
export function formatUSD(amount: number, compact = true): string {
  if (compact) {
    if (amount >= 1000000) {
      const m = amount / 1000000;
      return `$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`;
    }
    if (amount >= 1000) {
      const k = amount / 1000;
      return `$${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
    }
    return `$${amount.toLocaleString('en-US')}`;
  }
  return `$${amount.toLocaleString('en-US')}`;
}

/**
 * Format salary by currency with optional conversion
 */
export function formatSalary(
  amount: number,
  currency: Currency,
  displayCurrency?: Currency
): string {
  const targetCurrency = displayCurrency || currency;

  let converted = amount;
  if (currency !== targetCurrency) {
    if (currency === 'INR' && targetCurrency === 'USD') {
      converted = Math.round(amount * CURRENCY_RATES.INR_TO_USD);
    } else if (currency === 'USD' && targetCurrency === 'INR') {
      converted = Math.round(amount * CURRENCY_RATES.USD_TO_INR);
    }
  }

  switch (targetCurrency) {
    case 'INR':
      return formatINR(converted);
    case 'USD':
      return formatUSD(converted);
    case 'GBP':
      return `£${(converted / 1000).toFixed(0)}K`;
    case 'EUR':
      return `€${(converted / 1000).toFixed(0)}K`;
    default:
      return converted.toLocaleString();
  }
}

/**
 * Format salary delta (positive = green, negative = red)
 */
export function formatDelta(delta: number, currency: Currency): string {
  const prefix = delta >= 0 ? '+' : '';
  return `${prefix}${formatSalary(Math.abs(delta), currency)}`;
}

/**
 * Convert BigInt salary to number safely
 */
export function bigintToNumber(val: bigint | number): number {
  return typeof val === 'bigint' ? Number(val) : val;
}

/**
 * Normalize company name: lowercase + trim + strip legal suffixes
 */
export function normalizeCompanyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    // Strip common legal suffixes
    .replace(/\s*(pvt\.?\s*ltd\.?|private\s*limited|limited|ltd\.?|inc\.?|llc|corp\.?|corporation|technologies|technology|solutions|services|india|global|international|\.com|bpo|group)\s*$/gi, '')
    .trim();
}

/**
 * Generate URL-safe slug from company name
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Compute true statistical median
 */
export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Format experience years for display
 */
export function formatExperience(years: number): string {
  return `${years} yr${years === 1 ? '' : 's'}`;
}
