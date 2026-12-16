import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/app/lib/config';
import Enquiry from '@/app/models/Enquiry';
import { requirePermission } from '@/app/lib/auth';

const createEnquirySchema = z.object({
  source: z.enum(['contact', 'footer', 'banner', 'product', 'career', 'newsletter']).default('contact'),
  name: z.string().max(120).optional().default(''),
  email: z.string().email().max(150).optional().or(z.literal('')).default(''),
  phone: z.string().max(20).optional().default(''),
  firm: z.string().max(150).optional().default(''),
  location: z.string().max(200).optional().default(''),
  state: z.string().max(100).optional().default(''),
  city: z.string().max(100).optional().default(''),
  sinkRequired: z.string().max(100).optional().default(''),
  category: z.string().max(100).optional().default(''),
  product: z.string().max(150).optional().default(''),
  quantity: z.string().max(50).optional().default(''),
  pageUrl: z.string().max(500).optional().default(''),
  message: z.string().max(2000).optional().default(''),
});

export async function GET(request) {
  const { error } = await requirePermission(request, 'enquiries', 'read');
  if (error) return error;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 20)));
  const source = searchParams.get('source');

  const query = source ? { source } : {};
  const [items, total] = await Promise.all([
    Enquiry.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(query),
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
  try {
    const body = await request.json();
    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid enquiry data' },
        { status: 400 }
      );
    }

    await connectDB();
    const enquiry = await Enquiry.create(parsed.data);
    return NextResponse.json({ success: true, id: enquiry._id.toString() }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/enquiries]', err.message);
    return NextResponse.json({ success: false, message: 'Failed to submit enquiry' }, { status: 500 });
  }
}
