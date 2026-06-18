import { Metadata } from 'next';
import CompareClient from './CompareClient';

export const metadata: Metadata = {
  title: 'Compare Tech Salaries — Side-by-Side Compensation Analysis | TalentDash',
  description: 'Compare software engineering salaries side-by-side. Analyze base, bonus, stock, and total comp deltas across companies and levels.',
  alternates: { canonical: 'https://talentdash.in/compare' },
};

export default function ComparePage() {
  return <CompareClient />;
}
