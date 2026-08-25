import { NextRequest, NextResponse } from 'next/server';
import { globalSearch } from '@/lib/search';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get('q') || '';
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const results = await globalSearch(q, limit);
  return NextResponse.json({ query: q, results });
}
