import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import { Blog } from '@/app/models/Content';
import { requirePermission } from '@/app/lib/auth';

export async function GET(request) {
  const { error } = await requirePermission(request, 'blogs', 'read');
  if (error) return error;

  await connectDB();
  const items = await Blog.find().sort({ publishedAt: -1 }).lean();
  return NextResponse.json({ success: true, items });
}

export async function POST(request) {
  const { error } = await requirePermission(request, 'blogs', 'create');
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    const doc = await Blog.create({
      title: body.title,
      url: (body.url || body.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      image: body.image || '',
      description: body.description || '',
      metaTitle: body.metaTitle || '',
      metaDesc: body.metaDesc || '',
      status: body.status !== false,
    });
    return NextResponse.json({ success: true, item: doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
