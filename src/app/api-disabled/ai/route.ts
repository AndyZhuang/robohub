// Disabled in static export — moved logic to client.
import { NextResponse } from 'next/server';
export const dynamic = 'force-static';
export async function POST() {
  return NextResponse.json({ error: 'api disabled in static export' }, { status: 404 });
}
