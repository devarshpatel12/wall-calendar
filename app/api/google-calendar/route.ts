import { NextRequest, NextResponse } from 'next/server';

// Nager.Date — free, no API key, reliable Indian public holiday data
// Docs: https://date.nager.at
const NAGER_BASE = 'https://date.nager.at/api/v3/PublicHolidays';

interface NagerHoliday {
  date: string;           // "2026-01-01"
  name: string;           // English name
  localName: string;      // Local/Hindi name
  types: string[];        // ["Public", "Bank", ...]
  counties: string[] | null; // null = national; state codes = regional
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get('year') ?? String(new Date().getFullYear()), 10);

  if (isNaN(year) || year < 2000 || year > 2100) {
    return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
  }

  try {
    // Cache for 24 hours — public holidays don't change
    const res = await fetch(`${NAGER_BASE}/${year}/IN`, {
      next: { revalidate: 86400 },
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Nager.Date API error: ${res.status}` },
        { status: res.status }
      );
    }

    const data: NagerHoliday[] = await res.json();

    const events = data
      .filter((item) => item.date?.length === 10)
      .map((item) => ({
        // Prefer the local name when available and different from English
        name: item.localName || item.name,
        date: item.date,
        // All entries from Nager.Date for India are Public / Gazetted holidays
        type: 'major' as const,
      }));

    return NextResponse.json({ events, year });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch from Nager.Date' }, { status: 500 });
  }
}
