# TalentDash

TalentDash is a career intelligence platform that provides structured, comparable, decision-ready career data served at internet scale.

This project is built with a modern Next.js stack, designed for maximum performance, SEO indexing, and data reliability. It meets the requirements of the 3-Day Engineering Trial Task.

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + custom Vanilla CSS (Design system spec implemented)
- **Database**: PostgreSQL (via Neon) + SQLite (for local dev)
- **ORM**: Prisma 7
- **Validation**: Zod
- **Architecture**: ISR (Incremental Static Regeneration) for high-traffic pages, Dynamic API routing for data ingestion

## 🏗️ Architecture & Decisions

### Data Integrity & Validation
All incoming salary data is strictly validated using Zod against the defined integration contract. 
**Crucially, `total_compensation` is NEVER trusted from the client.** It is dynamically computed server-side by summing `base_salary + bonus + stock` before insertion to prevent data tampering.

### Company Normalization
When users submit companies like "Google India" or "Amazon.com", our ingestion pipeline normalizes these variants to their canonical slugs (`google`, `amazon`) to prevent fragmented data.

### Rendering Strategy
- `/` and `/companies`: **ISR (1 hour)**. These high-traffic discovery pages are generated statically and revalidated in the background.
- `/companies/[slug]`: **ISR (24 hours)**. Company profile pages are heavily cached and served via CDN for optimal LCP (< 2s).
- `/salaries`: **Dynamic**. Because this page relies heavily on complex search params (`?company=...&role=...&level=...`), it is rendered dynamically but API routes enforce caching headers (`stale-while-revalidate`).
- `/compare`: **Client Component**. Deeply interactive side-by-side offer comparison is handled on the client.

### SEO Implementation
- Comprehensive `generateMetadata` implementation across all routes.
- **JSON-LD Schema**:
  - `Dataset` schema implemented on the `/salaries` page to index salary data for search engines.
  - `Organization` schema implemented on individual `/companies/[slug]` pages.
- Correct use of `<h1>` and canonical links per SEO best practices.

## 💻 Local Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Copy the example env file and update if needed:
   ```bash
   cp .env.example .env
   ```
   *Note: Local development uses SQLite by default via Better-SQLite3 driver.*

3. **Database Migration & Seeding**
   Push the schema to your local database and run the comprehensive seed script (which inserts 60+ realistic records and demonstrates the normalization engine):
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## ☁️ Deployment (Vercel + Neon)

To transition from local SQLite to Neon PostgreSQL for production:
1. Provision a Neon PostgreSQL database.
2. Update your production `.env` with the Neon `DATABASE_URL` (connection pooling URL recommended).
3. Push your schema: `npx prisma db push`.
4. Deploy the repository to Vercel. Next.js will automatically detect the build output and handle the ISR cache mapping.
