import { NextRequest, NextResponse } from 'next/server';
import { askAssistant } from '@/lib/ai';

export async function POST(req: NextRequest) {
  try {
    const { query, locale } = await req.json();
    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'query required' }, { status: 400 });
    }
    const result = await askAssistant(query);
    return NextResponse.json(result);
  } catch (e: any) {
    console.error('AI error:', e);
    return NextResponse.json({ error: e?.message || 'Internal error' }, { status: 500 });
  }
}
