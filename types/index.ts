// TalentDash TypeScript Type Definitions
// All types match the integration contract defined in the trial spec

export type Level =
  | 'L3'
  | 'L4'
  | 'L5'
  | 'L6'
  | 'SDE_I'
  | 'SDE_II'
  | 'SDE_III'
  | 'STAFF'
  | 'PRINCIPAL'
  | 'IC4'
  | 'IC5';

export type Currency = 'INR' | 'USD' | 'GBP' | 'EUR';
export type DataSource = 'CONTRIBUTOR' | 'SCRAPED' | 'AI_INFERRED';

export interface Company {
  id: string;
  name: string;
  slug: string;
  normalized_name: string;
  industry?: string | null;
  headquarters?: string | null;
  founded_year?: number | null;
  headcount_range?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface SalaryRecord {
  id: string;
  company_id: string;
  role: string;
  level: Level;
  location: string;
  currency: Currency;
  experience_years: number;
  base_salary: bigint | number;
  bonus: bigint | number;
  stock: bigint | number;
  total_compensation: bigint | number;
  source: DataSource;
  confidence_score: number;
  is_verified: boolean;
  submitted_at: Date;
  company?: Company;
}

// Serializable version for client components (BigInt → number)
export interface SalaryRecordSerialized {
  id: string;
  company_id: string;
  company_name: string;
  company_slug: string;
  role: string;
  level: Level;
  location: string;
  currency: Currency;
  experience_years: number;
  base_salary: number;
  bonus: number;
  stock: number;
  total_compensation: number;
  source: DataSource;
  confidence_score: number;
  is_verified: boolean;
  submitted_at: string;
}

export interface IngestSalaryInput {
  company: string;
  role: string;
  level: Level;
  location: string;
  currency: Currency;
  experience_years: number;
  base_salary: number;
  bonus?: number;
  stock?: number;
  source: DataSource;
  confidence_score: number;
}

export interface SalaryListResponse {
  data: SalaryRecordSerialized[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CompanyDetailResponse {
  company: Company;
  salaries: SalaryRecordSerialized[];
  median_total_compensation: number;
  level_distribution: Partial<Record<Level, number>>;
}

export interface CompareDelta {
  base_delta: number;
  bonus_delta: number;
  stock_delta: number;
  tc_delta: number;
  experience_delta: number;
}

export interface CompareResponse {
  record1: SalaryRecordSerialized;
  record2: SalaryRecordSerialized;
  delta: CompareDelta;
  winner: 's1' | 's2' | 'tie';
}

export interface SalaryFilters {
  company?: string;
  role?: string;
  level?: Level;
  location?: string;
  currency?: Currency;
  sort?: 'total_comp_desc' | 'total_comp_asc' | 'date_desc';
  page?: number;
  limit?: number;
}

export interface LevelBadgeConfig {
  label: string;
  bg: string;
  text: string;
}
