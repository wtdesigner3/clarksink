import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import { MediaAsset } from '@/app/models/Content';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'media', 'read');
  if (error) return error;

  await connectDB();
  const items = await MediaAsset.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ success: true, items });
}
