import { NextResponse } from 'next/server';
import { connectDBSafe } from '@/app/lib/config';

export async function GET() {
  const db = await connectDBSafe();
  return NextResponse.json({
    ok: true,
    dbConnected: Boolean(db),
    timestamp: new Date().toISOString(),
  });
}
