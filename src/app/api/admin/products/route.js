import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import Product from '@/app/models/Product';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'catalog', 'read');
  if (error) return error;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));

  const [items, total] = await Promise.all([
    Product.find().sort({ sort: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(),
  ]);

  return NextResponse.json({
    success: true,
    items,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    total,
  });
}

export async function POST(request) {
  const { error } = await requirePermission(request, 'catalog', 'create');
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const doc = await Product.create({
      name: body.name,
      url: (body.url || body.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      categoryId: body.categoryId || undefined,
      sku: body.sku || '',
      mrp: Number(body.mrp || 0),
      price: Number(body.price || 0),
      image: body.image || '',
      description: body.description || '',
      status: body.status !== false,
      sort: Number(body.sort || 0),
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
  await Product.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
