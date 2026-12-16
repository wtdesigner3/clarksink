import { NextResponse } from 'next/server';
import { requireAuth } from '@/app/lib/auth';
import { connectDB } from '@/app/lib/config';
import Order from '@/app/models/Order';
import { Complaint, RedeemRequest } from '@/app/models/Content';
import User from '@/app/models/User';

export async function GET(request) {
  const { user, error } = await requireAuth(request);
  if (error) return error;

  await connectDB();
  const [userDoc, orders, complaints, redeems] = await Promise.all([
    User.findById(user.id).select('-password -legacyMd5').lean(),
    Order.find({ $or: [{ userId: user.id }, { forwardedTo: user.id }] })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    Complaint.find({ $or: [{ userId: user.id }, { plumberId: user.id }] })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    user.role === 'plumber'
      ? RedeemRequest.find({ plumberId: user.id }).sort({ createdAt: -1 }).limit(30).lean()
      : Promise.resolve([]),
  ]);

  return NextResponse.json({
    success: true,
    profile: userDoc,
    orders,
    complaints,
    redeems,
  });
}
