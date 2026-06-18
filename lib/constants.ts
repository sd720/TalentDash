import { Level, LevelBadgeConfig } from '@/types';

// Currency conversion rates (stored in config for easy update)
export const CURRENCY_RATES: Record<string, number> = {
  INR_TO_USD: 0.012,
  USD_TO_INR: 84.0,
  INR_TO_GBP: 0.0095,
  INR_TO_EUR: 0.011,
};

// Level display labels and badge colors per spec
export const LEVEL_BADGE_CONFIG: Record<Level, LevelBadgeConfig> = {
  L3: { label: 'L3', bg: 'bg-slate-100', text: 'text-slate-700' },
  L4: { label: 'L4', bg: 'bg-blue-100', text: 'text-blue-700' },
  L5: { label: 'L5', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  L6: { label: 'L6', bg: 'bg-purple-100', text: 'text-purple-700' },
  SDE_I: { label: 'SDE-I', bg: 'bg-slate-100', text: 'text-slate-700' },
  SDE_II: { label: 'SDE-II', bg: 'bg-blue-100', text: 'text-blue-700' },
  SDE_III: { label: 'SDE-III', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  STAFF: { label: 'Staff', bg: 'bg-purple-100', text: 'text-purple-700' },
  PRINCIPAL: { label: 'Principal', bg: 'bg-navy-100', text: 'text-[#1e3a8a]' },
  IC4: { label: 'IC4', bg: 'bg-blue-100', text: 'text-blue-700' },
  IC5: { label: 'IC5', bg: 'bg-indigo-100', text: 'text-indigo-700' },
};

export const LEVEL_BADGE_COLORS: Record<Level, string> = {
  L3: 'bg-slate-100 text-slate-700 ring-slate-200',
  L4: 'bg-blue-100 text-blue-700 ring-blue-200',
  L5: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
  L6: 'bg-purple-100 text-purple-700 ring-purple-200',
  SDE_I: 'bg-slate-100 text-slate-700 ring-slate-200',
  SDE_II: 'bg-blue-100 text-blue-700 ring-blue-200',
  SDE_III: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
  STAFF: 'bg-purple-100 text-purple-700 ring-purple-200',
  PRINCIPAL: 'bg-[#1e3a8a]/10 text-[#1e3a8a] ring-[#1e3a8a]/20',
  IC4: 'bg-blue-100 text-blue-700 ring-blue-200',
  IC5: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
};

export const LEVEL_DISPLAY: Record<Level, string> = {
  L3: 'L3',
  L4: 'L4',
  L5: 'L5',
  L6: 'L6',
  SDE_I: 'SDE-I',
  SDE_II: 'SDE-II',
  SDE_III: 'SDE-III',
  STAFF: 'Staff',
  PRINCIPAL: 'Principal',
  IC4: 'IC4',
  IC5: 'IC5',
};

export const ALL_LEVELS: Level[] = [
  'L3', 'L4', 'L5', 'L6',
  'SDE_I', 'SDE_II', 'SDE_III',
  'STAFF', 'PRINCIPAL', 'IC4', 'IC5',
];

export const ALL_LOCATIONS = [
  'Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Delhi',
  'Chennai', 'Gurugram', 'Noida', 'Kolkata',
  'San Francisco', 'Seattle', 'London', 'Remote',
];

export const ALL_ROLES = [
  'Software Engineer',
  'Senior Software Engineer',
  'Staff Software Engineer',
  'Principal Engineer',
  'Product Manager',
  'Senior Product Manager',
  'Data Scientist',
  'Data Analyst',
  'Machine Learning Engineer',
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Engineer',
  'DevOps Engineer',
  'Engineering Manager',
  'Data Engineer',
  'QA Engineer',
  'Security Engineer',
];

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://talentdash.in';
export const SITE_NAME = 'TalentDash';
export const PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;
