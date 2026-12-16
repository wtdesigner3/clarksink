import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import User from '@/app/models/User';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'users', 'read');
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const query = role ? { role } : {};

  await connectDB();
  const items = await User.find(query)
    .select('-password -legacyMd5')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({ success: true, items });
}
