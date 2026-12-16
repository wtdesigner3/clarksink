import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/app/lib/config';
import { Complaint } from '@/app/models/Content';
import { requirePermission } from '@/app/lib/auth';

const complaintSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().min(7).max(20),
  email: z.string().email().optional().or(z.literal('')).default(''),
  productName: z.string().min(1).max(150),
  problem: z.string().min(1).max(2000),
  address: z.string().min(1).max(500),
  pincode: z.string().max(15).optional().default(''),
});

export async function GET(request) {
  const { error } = await requirePermission(request, 'complaints', 'read');
  if (error) return error;

  await connectDB();
  const items = await Complaint.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ success: true, items });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = complaintSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid complaint data' },
        { status: 400 }
      );
    }

    await connectDB();
    const complaintId = `CMP-${Date.now().toString().slice(-6)}`;
    const doc = await Complaint.create({
      ...parsed.data,
      complaintId,
    });

    return NextResponse.json({ success: true, complaintId: doc.complaintId }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/complaints]', err.message);
    return NextResponse.json({ success: false, message: 'Failed to submit complaint' }, { status: 500 });
  }
}
