// Disabled in static export — moved logic to client. Stubbed here to satisfy next.js build.
import { NextResponse } from 'next/server';
export const dynamic = 'force-static';
export async function GET() {
  return NextResponse.json({ error: 'api disabled in static export' }, { status: 404 });
}
