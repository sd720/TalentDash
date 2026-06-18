import { Metadata } from 'next';
import { SITE_URL, SITE_NAME } from './constants';

interface SalaryPageMeta {
  role?: string;
  company?: string;
  location?: string;
  totalRecords?: number;
}

export function generateSalaryPageMetadata(params: SalaryPageMeta = {}): Metadata {
  const { role, company, location, totalRecords } = params;

  let title = `${SITE_NAME} — India Tech Salary Intelligence`;
  let description = `Browse ${totalRecords ? totalRecords.toLocaleString() + '+' : ''} salary records for tech roles across India's top companies. Level-by-level data, updated continuously.`;

  if (company && role) {
    title = `${role} Salaries at ${company} India — All Levels | ${SITE_NAME}`;
    description = `See verified ${role} salaries at ${company} India. Base, bonus, and equity broken down by level (L3–L6, SDE-I–Principal). Compare with Google, Amazon, Flipkart.`;
  } else if (company) {
    title = `${company} Salaries in India — L3 to Principal | ${SITE_NAME}`;
    description = `Explore ${company} salary data across all levels and roles in India. Median TC, level distribution, verified contributor data.`;
  } else if (role && location) {
    title = `${role} Salary in ${location} — All Levels | ${SITE_NAME}`;
    description = `What does a ${role} earn in ${location}? See verified salary data with base, bonus, and equity breakdown across all experience levels.`;
  } else if (role) {
    title = `${role} Salaries in India — L3 to Principal | ${SITE_NAME}`;
    description = `Explore ${role} salary data across India's top tech companies. Base, equity, and total comp by level.`;
  }

  const url = `${SITE_URL}/salaries`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export function generateCompanyPageMetadata(company: {
  name: string;
  slug: string;
  industry?: string | null;
  headquarters?: string | null;
}, medianTC: number, recordCount: number): Metadata {
  const title = `${company.name} Salaries in India — All Roles & Levels | ${SITE_NAME}`;
  const description = `${recordCount} salary records at ${company.name}${company.industry ? ` (${company.industry})` : ''}. Median TC: ₹${(medianTC / 100000).toFixed(0)} LPA. Compare by level, role, and location.`;
  const url = `${SITE_URL}/companies/${company.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export function generateSalaryJsonLd(params: {
  url: string;
  name: string;
  description: string;
  count: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: params.name,
    description: params.description,
    url: params.url,
    creator: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    temporalCoverage: '2024/..',
    spatialCoverage: 'India',
    numberOfItems: params.count,
    keywords: ['salary', 'compensation', 'tech jobs', 'India', 'LPA', 'levels'],
  };
}

export function generateCompanyJsonLd(company: {
  name: string;
  slug: string;
  industry?: string | null;
  headquarters?: string | null;
  founded_year?: number | null;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    url: `${SITE_URL}/companies/${company.slug}`,
    foundingDate: company.founded_year?.toString(),
    address: company.headquarters
      ? {
          '@type': 'PostalAddress',
          addressLocality: company.headquarters.split(',')[0],
          addressCountry: 'IN',
        }
      : undefined,
    industry: company.industry,
  };
}
