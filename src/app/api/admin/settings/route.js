import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import SiteSetting from '@/app/models/SiteSetting';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'settings', 'read');
  if (error) return error;

  await connectDB();
  const settings = await SiteSetting.findOne({ key: 'default' }).lean();
  return NextResponse.json({ success: true, settings: settings || {} });
}

export async function PUT(request) {
  const { error } = await requirePermission(request, 'settings', 'update');
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const updated = await SiteSetting.findOneAndUpdate(
      { key: 'default' },
      { $set: { ...body, key: 'default' } },
      { upsert: true, new: true }
    ).lean();
    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
