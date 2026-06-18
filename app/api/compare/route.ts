import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const s1 = searchParams.get('s1');
  const s2 = searchParams.get('s2');

  if (!s1 || !s2) {
    return NextResponse.json(
      { error: true, message: 'Both s1 and s2 query parameters are required' },
      { status: 400 }
    );
  }

  // IDs must be different
  if (s1 === s2) {
    return NextResponse.json(
      { error: true, message: 'Cannot compare a record with itself. s1 and s2 must be different IDs.' },
      { status: 400 }
    );
  }

  const [record1, record2] = await Promise.all([
    prisma.salary.findUnique({ where: { id: s1 }, include: { company: true } }),
    prisma.salary.findUnique({ where: { id: s2 }, include: { company: true } }),
  ]);

  if (!record1) {
    return NextResponse.json(
      { error: true, message: `Salary record not found: ${s1}` },
      { status: 404 }
    );
  }

  if (!record2) {
    return NextResponse.json(
      { error: true, message: `Salary record not found: ${s2}` },
      { status: 404 }
    );
  }

  // Delta: record1_value - record2_value
  // Positive = record1 is higher, Negative = record2 is higher
  const delta = {
    base_delta: Number(record1.base_salary) - Number(record2.base_salary),
    bonus_delta: Number(record1.bonus) - Number(record2.bonus),
    stock_delta: Number(record1.stock) - Number(record2.stock),
    tc_delta: Number(record1.total_compensation) - Number(record2.total_compensation),
    experience_delta: record1.experience_years - record2.experience_years,
  };

  const serialize = (r: typeof record1) => ({
    id: r.id,
    company_id: r.company_id,
    company_name: r.company.name,
    company_slug: r.company.slug,
    role: r.role,
    level: r.level,
    location: r.location,
    currency: r.currency,
    experience_years: r.experience_years,
    base_salary: Number(r.base_salary),
    bonus: Number(r.bonus),
    stock: Number(r.stock),
    total_compensation: Number(r.total_compensation),
    source: r.source,
    confidence_score: r.confidence_score,
    is_verified: r.is_verified,
    submitted_at: r.submitted_at.toISOString(),
  });

  return NextResponse.json({
    record1: serialize(record1),
    record2: serialize(record2),
    delta,
    winner: delta.tc_delta > 0 ? 's1' : delta.tc_delta < 0 ? 's2' : 'tie',
  });
}
