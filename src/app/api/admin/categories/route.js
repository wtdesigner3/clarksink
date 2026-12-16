import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import { Category } from '@/app/models/Category';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'catalog', 'read');
  if (error) return error;

  await connectDB();
  const items = await Category.find().sort({ sort: 1, createdAt: -1 }).lean();
  return NextResponse.json({ success: true, items });
}

export async function POST(request) {
  const { error } = await requirePermission(request, 'catalog', 'create');
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const doc = await Category.create({
      name: body.name,
      url: (body.url || body.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      image: body.image || '',
      sort: Number(body.sort || 0),
      status: body.status !== false,
      metaTitle: body.metaTitle || '',
      metaDesc: body.metaDesc || '',
    });
    return NextResponse.json({ success: true, item: doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}

export async function DELETE(request) {
  const { error } = await requirePermission(request, 'catalog', 'delete');
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, message: 'ID required' }, { status: 400 });

  await connectDB();
  await Category.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
