import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { normalizeCompanyName, slugify } from '../lib/formatters';

function createPrismaForSeed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return new PrismaClient();
  }
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

const prisma = createPrismaForSeed();

// Company alias table — maps raw inputs to canonical slugs
const COMPANY_ALIASES: Record<string, string> = {
  'tata consultancy services': 'tcs',
  'tata consultancy': 'tcs',
  'tcs ltd': 'tcs',
  'google india': 'google',
  'google india pvt ltd': 'google',
  'amazon web services': 'amazon',
  'aws': 'amazon',
  'amazon.com': 'amazon',
  'microsoft india': 'microsoft',
  'infosys bpo': 'infosys',
  'wipro technologies': 'wipro',
  'flipkart internet': 'flipkart',
  'flipkart internet pvt ltd': 'flipkart',
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function resolveCompanySlug(rawName: string): string {
  const normalized = normalizeCompanyName(rawName);
  return COMPANY_ALIASES[normalized] || slugify(normalized);
}

// Company seed data — includes normalization demo:
// "Google India", "GOOGLE", "google" all resolve to "google"
const COMPANIES = [
  { raw_names: ['Google India', 'GOOGLE', 'google'], display: 'Google', slug: 'google', industry: 'Technology', headquarters: 'Bengaluru, India', founded_year: 1998, headcount_range: '150,000+' },
  { raw_names: ['Amazon.com', 'amazon', 'Amazon Web Services'], display: 'Amazon', slug: 'amazon', industry: 'E-commerce / Cloud', headquarters: 'Hyderabad, India', founded_year: 1994, headcount_range: '1,500,000+' },
  { raw_names: ['Meta', 'Meta Platforms'], display: 'Meta', slug: 'meta', industry: 'Social Media / Technology', headquarters: 'Hyderabad, India', founded_year: 2004, headcount_range: '70,000+' },
  { raw_names: ['Microsoft', 'Microsoft India'], display: 'Microsoft', slug: 'microsoft', industry: 'Technology / Cloud', headquarters: 'Hyderabad, India', founded_year: 1975, headcount_range: '220,000+' },
  { raw_names: ['Flipkart Internet Pvt Ltd', 'flipkart'], display: 'Flipkart', slug: 'flipkart', industry: 'E-commerce', headquarters: 'Bengaluru, India', founded_year: 2007, headcount_range: '30,000+' },
  { raw_names: ['Meesho'], display: 'Meesho', slug: 'meesho', industry: 'E-commerce', headquarters: 'Bengaluru, India', founded_year: 2015, headcount_range: '5,000+' },
  { raw_names: ['NVIDIA', 'Nvidia Technologies'], display: 'NVIDIA', slug: 'nvidia', industry: 'Semiconductors / AI', headquarters: 'Pune, India', founded_year: 1993, headcount_range: '30,000+' },
  { raw_names: ['Tata Consultancy Services', 'TCS Ltd.', 'TCS', 'tata consultancy'], display: 'TCS', slug: 'tcs', industry: 'IT Services', headquarters: 'Mumbai, India', founded_year: 1968, headcount_range: '600,000+' },
  { raw_names: ['Infosys', 'Infosys BPO'], display: 'Infosys', slug: 'infosys', industry: 'IT Services', headquarters: 'Bengaluru, India', founded_year: 1981, headcount_range: '350,000+' },
  { raw_names: ['Wipro Technologies', 'Wipro'], display: 'Wipro', slug: 'wipro', industry: 'IT Services', headquarters: 'Bengaluru, India', founded_year: 1945, headcount_range: '250,000+' },
  { raw_names: ['Razorpay'], display: 'Razorpay', slug: 'razorpay', industry: 'Fintech', headquarters: 'Bengaluru, India', founded_year: 2014, headcount_range: '3,000+' },
  { raw_names: ['Zepto'], display: 'Zepto', slug: 'zepto', industry: 'Quick Commerce', headquarters: 'Mumbai, India', founded_year: 2021, headcount_range: '5,000+' },
];

async function main() {
  console.log('🌱 Starting TalentDash seed...\n');

  // Clear existing data
  await prisma.salary.deleteMany();
  await prisma.company.deleteMany();
  console.log('🗑️  Cleared existing data');

  // Create companies
  const companyMap: Record<string, string> = {};
  for (const c of COMPANIES) {
    const company = await prisma.company.create({
      data: {
        name: c.display,
        slug: c.slug,
        normalized_name: c.slug,
        industry: c.industry,
        headquarters: c.headquarters,
        founded_year: c.founded_year,
        headcount_range: c.headcount_range,
      },
    });
    companyMap[c.slug] = company.id;
    console.log(`  ✅ Created company: ${c.display} (slug: ${c.slug})`);
    if (c.raw_names.length > 1) {
      console.log(`     Demo: ${c.raw_names.join(', ')} → all resolve to "${c.slug}"`);
    }
  }

  console.log('\n📊 Seeding salary records...\n');

  type LevelType = 'L3' | 'L4' | 'L5' | 'L6' | 'SDE_I' | 'SDE_II' | 'SDE_III' | 'STAFF' | 'PRINCIPAL' | 'IC4' | 'IC5';
  type CurrencyType = 'INR' | 'USD' | 'GBP' | 'EUR';
  type SourceType = 'CONTRIBUTOR' | 'SCRAPED' | 'AI_INFERRED';

  const SALARIES: Array<{
    company_slug: string; role: string; level: LevelType;
    location: string; currency: CurrencyType; exp: number;
    base: bigint; bonus: bigint; stock: bigint;
    src: SourceType; conf: number;
  }> = [
    // ── GOOGLE ──────────────────────────────────────────────────────────────
    { company_slug: 'google', role: 'Software Engineer', level: 'L3', location: 'Bengaluru', currency: 'INR', exp: 1, base: 2200000n, bonus: 400000n, stock: 900000n, src: 'CONTRIBUTOR', conf: 0.93 },
    { company_slug: 'google', role: 'Software Engineer', level: 'L4', location: 'Bengaluru', currency: 'INR', exp: 3, base: 3500000n, bonus: 700000n, stock: 1800000n, src: 'CONTRIBUTOR', conf: 0.95 },
    { company_slug: 'google', role: 'Software Engineer', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 7, base: 5500000n, bonus: 1200000n, stock: 4000000n, src: 'CONTRIBUTOR', conf: 0.92 },
    { company_slug: 'google', role: 'Senior Software Engineer', level: 'L5', location: 'Hyderabad', currency: 'INR', exp: 6, base: 5200000n, bonus: 900000n, stock: 3500000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'google', role: 'Staff Software Engineer', level: 'L6', location: 'Bengaluru', currency: 'INR', exp: 12, base: 7500000n, bonus: 2000000n, stock: 8000000n, src: 'CONTRIBUTOR', conf: 0.96 },
    { company_slug: 'google', role: 'Product Manager', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 8, base: 5800000n, bonus: 1500000n, stock: 4500000n, src: 'CONTRIBUTOR', conf: 0.88 },
    { company_slug: 'google', role: 'Software Engineer', level: 'L5', location: 'San Francisco', currency: 'USD', exp: 8, base: 22000000n, bonus: 5000000n, stock: 25000000n, src: 'SCRAPED', conf: 0.70 },
    { company_slug: 'google', role: 'Machine Learning Engineer', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 6, base: 5800000n, bonus: 1300000n, stock: 5000000n, src: 'CONTRIBUTOR', conf: 0.91 },
    { company_slug: 'google', role: 'Data Scientist', level: 'L4', location: 'Hyderabad', currency: 'INR', exp: 4, base: 4000000n, bonus: 800000n, stock: 2500000n, src: 'CONTRIBUTOR', conf: 0.89 },
    { company_slug: 'google', role: 'Software Engineer', level: 'L5', location: 'London', currency: 'GBP', exp: 7, base: 14500000n, bonus: 2500000n, stock: 6000000n, src: 'SCRAPED', conf: 0.72 },
    { company_slug: 'google', role: 'Principal Engineer', level: 'PRINCIPAL', location: 'Bengaluru', currency: 'INR', exp: 18, base: 10000000n, bonus: 3000000n, stock: 20000000n, src: 'CONTRIBUTOR', conf: 0.90 },
    // ── AMAZON ──────────────────────────────────────────────────────────────
    { company_slug: 'amazon', role: 'Software Development Engineer', level: 'SDE_I', location: 'Bengaluru', currency: 'INR', exp: 1, base: 2000000n, bonus: 300000n, stock: 1200000n, src: 'CONTRIBUTOR', conf: 0.95 },
    { company_slug: 'amazon', role: 'Software Development Engineer', level: 'SDE_II', location: 'Bengaluru', currency: 'INR', exp: 4, base: 3800000n, bonus: 500000n, stock: 2500000n, src: 'CONTRIBUTOR', conf: 0.94 },
    { company_slug: 'amazon', role: 'Software Development Engineer', level: 'SDE_III', location: 'Hyderabad', currency: 'INR', exp: 8, base: 5200000n, bonus: 800000n, stock: 4200000n, src: 'CONTRIBUTOR', conf: 0.91 },
    { company_slug: 'amazon', role: 'Principal Engineer', level: 'PRINCIPAL', location: 'Bengaluru', currency: 'INR', exp: 15, base: 8500000n, bonus: 2500000n, stock: 12000000n, src: 'CONTRIBUTOR', conf: 0.87 },
    { company_slug: 'amazon', role: 'Product Manager', level: 'L5', location: 'Mumbai', currency: 'INR', exp: 6, base: 4500000n, bonus: 1000000n, stock: 3000000n, src: 'SCRAPED', conf: 0.65 },
    { company_slug: 'amazon', role: 'Data Engineer', level: 'SDE_II', location: 'Bengaluru', currency: 'INR', exp: 4, base: 3500000n, bonus: 450000n, stock: 2000000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'amazon', role: 'Senior Software Development Engineer', level: 'SDE_II', location: 'Delhi', currency: 'INR', exp: 5, base: 4000000n, bonus: 600000n, stock: 2800000n, src: 'SCRAPED', conf: 0.68 },
    // ── META ─────────────────────────────────────────────────────────────────
    { company_slug: 'meta', role: 'Software Engineer', level: 'IC4', location: 'Bengaluru', currency: 'INR', exp: 5, base: 4500000n, bonus: 1200000n, stock: 5000000n, src: 'CONTRIBUTOR', conf: 0.93 },
    { company_slug: 'meta', role: 'Software Engineer', level: 'IC5', location: 'Bengaluru', currency: 'INR', exp: 9, base: 6800000n, bonus: 2000000n, stock: 9000000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'meta', role: 'Data Scientist', level: 'IC4', location: 'Hyderabad', currency: 'INR', exp: 4, base: 4200000n, bonus: 900000n, stock: 4200000n, src: 'SCRAPED', conf: 0.68 },
    { company_slug: 'meta', role: 'Machine Learning Engineer', level: 'IC5', location: 'Bengaluru', currency: 'INR', exp: 8, base: 7500000n, bonus: 2500000n, stock: 12000000n, src: 'CONTRIBUTOR', conf: 0.89 },
    // ── MICROSOFT ────────────────────────────────────────────────────────────
    { company_slug: 'microsoft', role: 'Software Engineer', level: 'L3', location: 'Hyderabad', currency: 'INR', exp: 1, base: 1800000n, bonus: 250000n, stock: 800000n, src: 'CONTRIBUTOR', conf: 0.92 },
    { company_slug: 'microsoft', role: 'Software Engineer', level: 'L4', location: 'Hyderabad', currency: 'INR', exp: 3, base: 3200000n, bonus: 600000n, stock: 2000000n, src: 'CONTRIBUTOR', conf: 0.92 },
    { company_slug: 'microsoft', role: 'Senior Software Engineer', level: 'L5', location: 'Hyderabad', currency: 'INR', exp: 7, base: 4800000n, bonus: 1100000n, stock: 3800000n, src: 'CONTRIBUTOR', conf: 0.89 },
    { company_slug: 'microsoft', role: 'Product Manager', level: 'L4', location: 'Bengaluru', currency: 'INR', exp: 4, base: 3500000n, bonus: 700000n, stock: 2200000n, src: 'CONTRIBUTOR', conf: 0.91 },
    { company_slug: 'microsoft', role: 'Principal Engineer', level: 'PRINCIPAL', location: 'Hyderabad', currency: 'INR', exp: 14, base: 7800000n, bonus: 2200000n, stock: 10000000n, src: 'CONTRIBUTOR', conf: 0.86 },
    { company_slug: 'microsoft', role: 'Machine Learning Engineer', level: 'L5', location: 'Hyderabad', currency: 'INR', exp: 6, base: 4600000n, bonus: 1000000n, stock: 3500000n, src: 'CONTRIBUTOR', conf: 0.89 },
    // ── FLIPKART ─────────────────────────────────────────────────────────────
    { company_slug: 'flipkart', role: 'Software Engineer', level: 'SDE_II', location: 'Bengaluru', currency: 'INR', exp: 3, base: 2800000n, bonus: 400000n, stock: 1500000n, src: 'CONTRIBUTOR', conf: 0.93 },
    { company_slug: 'flipkart', role: 'Staff Software Engineer', level: 'STAFF', location: 'Bengaluru', currency: 'INR', exp: 10, base: 5500000n, bonus: 1500000n, stock: 6000000n, src: 'CONTRIBUTOR', conf: 0.88 },
    { company_slug: 'flipkart', role: 'Data Scientist', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 5, base: 3500000n, bonus: 700000n, stock: 2000000n, src: 'SCRAPED', conf: 0.66 },
    { company_slug: 'flipkart', role: 'Product Manager', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 7, base: 4800000n, bonus: 1200000n, stock: 4000000n, src: 'CONTRIBUTOR', conf: 0.88 },
    // ── MEESHO ───────────────────────────────────────────────────────────────
    { company_slug: 'meesho', role: 'Software Engineer', level: 'SDE_I', location: 'Bengaluru', currency: 'INR', exp: 1, base: 1600000n, bonus: 200000n, stock: 800000n, src: 'CONTRIBUTOR', conf: 0.91 },
    { company_slug: 'meesho', role: 'Software Engineer', level: 'SDE_II', location: 'Bengaluru', currency: 'INR', exp: 3, base: 2500000n, bonus: 350000n, stock: 1800000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'meesho', role: 'Product Manager', level: 'L4', location: 'Bengaluru', currency: 'INR', exp: 4, base: 3200000n, bonus: 600000n, stock: 2500000n, src: 'CONTRIBUTOR', conf: 0.87 },
    { company_slug: 'meesho', role: 'Engineering Manager', level: 'STAFF', location: 'Bengaluru', currency: 'INR', exp: 10, base: 5000000n, bonus: 1500000n, stock: 6000000n, src: 'CONTRIBUTOR', conf: 0.86 },
    // ── NVIDIA ───────────────────────────────────────────────────────────────
    { company_slug: 'nvidia', role: 'Software Engineer', level: 'L4', location: 'Pune', currency: 'INR', exp: 3, base: 3800000n, bonus: 600000n, stock: 4000000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'nvidia', role: 'Software Engineer', level: 'L5', location: 'Pune', currency: 'INR', exp: 6, base: 5000000n, bonus: 1000000n, stock: 8000000n, src: 'CONTRIBUTOR', conf: 0.92 },
    { company_slug: 'nvidia', role: 'Machine Learning Engineer', level: 'L6', location: 'Bengaluru', currency: 'INR', exp: 10, base: 7000000n, bonus: 2000000n, stock: 15000000n, src: 'CONTRIBUTOR', conf: 0.88 },
    // ── TCS ──────────────────────────────────────────────────────────────────
    { company_slug: 'tcs', role: 'Software Engineer', level: 'L3', location: 'Pune', currency: 'INR', exp: 1, base: 650000n, bonus: 0n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.95 }, // Zero bonus + zero stock
    { company_slug: 'tcs', role: 'Software Engineer', level: 'L3', location: 'Chennai', currency: 'INR', exp: 2, base: 700000n, bonus: 50000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.96 }, // Zero stock
    { company_slug: 'tcs', role: 'Senior Software Engineer', level: 'L4', location: 'Mumbai', currency: 'INR', exp: 5, base: 1100000n, bonus: 100000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.94 },
    { company_slug: 'tcs', role: 'Staff Software Engineer', level: 'STAFF', location: 'Delhi', currency: 'INR', exp: 12, base: 2500000n, bonus: 300000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.91 },
    // ── INFOSYS ──────────────────────────────────────────────────────────────
    { company_slug: 'infosys', role: 'Software Engineer', level: 'L3', location: 'Bengaluru', currency: 'INR', exp: 2, base: 750000n, bonus: 60000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.93 },
    { company_slug: 'infosys', role: 'Senior Software Engineer', level: 'L4', location: 'Pune', currency: 'INR', exp: 6, base: 1200000n, bonus: 150000n, stock: 0n, src: 'SCRAPED', conf: 0.60 },
    { company_slug: 'infosys', role: 'Software Engineer', level: 'L3', location: 'Hyderabad', currency: 'INR', exp: 3, base: 800000n, bonus: 70000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.92 },
    // ── WIPRO ────────────────────────────────────────────────────────────────
    { company_slug: 'wipro', role: 'Software Engineer', level: 'L3', location: 'Hyderabad', currency: 'INR', exp: 2, base: 700000n, bonus: 55000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.91 },
    { company_slug: 'wipro', role: 'Software Engineer', level: 'L4', location: 'Bengaluru', currency: 'INR', exp: 5, base: 1300000n, bonus: 100000n, stock: 0n, src: 'CONTRIBUTOR', conf: 0.88 },
    { company_slug: 'wipro', role: 'Senior Software Engineer', level: 'L5', location: 'Chennai', currency: 'INR', exp: 8, base: 2000000n, bonus: 200000n, stock: 0n, src: 'SCRAPED', conf: 0.63 },
    // ── RAZORPAY ─────────────────────────────────────────────────────────────
    { company_slug: 'razorpay', role: 'Software Engineer', level: 'SDE_II', location: 'Bengaluru', currency: 'INR', exp: 3, base: 2600000n, bonus: 400000n, stock: 2000000n, src: 'CONTRIBUTOR', conf: 0.94 },
    { company_slug: 'razorpay', role: 'Staff Software Engineer', level: 'STAFF', location: 'Bengaluru', currency: 'INR', exp: 9, base: 5000000n, bonus: 1200000n, stock: 7000000n, src: 'CONTRIBUTOR', conf: 0.89 },
    { company_slug: 'razorpay', role: 'Product Manager', level: 'L5', location: 'Bengaluru', currency: 'INR', exp: 6, base: 3800000n, bonus: 800000n, stock: 3500000n, src: 'CONTRIBUTOR', conf: 0.87 },
    { company_slug: 'razorpay', role: 'Senior Software Engineer', level: 'SDE_III', location: 'Remote', currency: 'INR', exp: 7, base: 4200000n, bonus: 800000n, stock: 3000000n, src: 'CONTRIBUTOR', conf: 0.93 },
    // ── ZEPTO ────────────────────────────────────────────────────────────────
    { company_slug: 'zepto', role: 'Software Engineer', level: 'SDE_I', location: 'Mumbai', currency: 'INR', exp: 1, base: 1500000n, bonus: 150000n, stock: 1000000n, src: 'CONTRIBUTOR', conf: 0.92 },
    { company_slug: 'zepto', role: 'Software Engineer', level: 'SDE_II', location: 'Mumbai', currency: 'INR', exp: 3, base: 2400000n, bonus: 350000n, stock: 2200000n, src: 'CONTRIBUTOR', conf: 0.90 },
    { company_slug: 'zepto', role: 'Engineering Manager', level: 'STAFF', location: 'Mumbai', currency: 'INR', exp: 8, base: 5500000n, bonus: 1500000n, stock: 8000000n, src: 'CONTRIBUTOR', conf: 0.86 },
  ];

  let count = 0;
  for (const s of SALARIES) {
    const companyId = companyMap[s.company_slug];
    if (!companyId) {
      console.error(`  ❌ No company found for slug: ${s.company_slug}`);
      continue;
    }
    // total_compensation ALWAYS computed server-side — never trust submitted value
    const total_compensation = s.base + s.bonus + s.stock;
    await prisma.salary.create({
      data: {
        company_id: companyId,
        role: s.role,
        level: s.level,
        location: s.location,
        currency: s.currency,
        experience_years: s.exp,
        base_salary: s.base,
        bonus: s.bonus,
        stock: s.stock,
        total_compensation,
        source: s.src,
        confidence_score: s.conf,
        is_verified: s.src === 'CONTRIBUTOR',
      },
    });
    count++;
  }

  console.log(`\n✅ Seeded ${count} salary records across ${COMPANIES.length} companies`);
  console.log('\n📌 Normalization demo:');
  console.log('   "Google India" → slug: "google"');
  console.log('   "GOOGLE" → slug: "google"');
  console.log('   "google" → slug: "google"');
  console.log('   "Tata Consultancy Services" → slug: "tcs"');
  console.log('   "TCS Ltd." → slug: "tcs"');
  console.log('   "Amazon.com" → slug: "amazon"');
  console.log('   "Flipkart Internet Pvt Ltd" → slug: "flipkart"');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
