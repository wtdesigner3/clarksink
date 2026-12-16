import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import { requireAuth } from '@/app/lib/auth';
import { RedeemProduct, RedeemRequest } from '@/app/models/Content';
import User from '@/app/models/User';

export async function GET(request) {
  const { user, error } = await requireAuth(request);
  if (error) return error;

  await connectDB();
  const [products, userDoc] = await Promise.all([
    RedeemProduct.find({ status: true }).populate('productId').sort({ sort: 1 }).lean(),
    User.findById(user.id).select('plumberPoints role').lean(),
  ]);

  return NextResponse.json({
    success: true,
    points: userDoc?.plumberPoints || 0,
    products,
  });
}

export async function POST(request) {
  const { user, error } = await requireAuth(request);
  if (error) return error;
  if (user.role !== 'plumber') {
    return NextResponse.json({ success: false, message: 'Plumber account required.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { redeemProductId, name, phone, email, address, city, state, pincode } = body;

    await connectDB();
    const [reward, plumber] = await Promise.all([
      RedeemProduct.findById(redeemProductId).populate('productId'),
      User.findById(user.id),
    ]);

    if (!reward || !reward.status) {
      return NextResponse.json({ success: false, message: 'Reward item not found.' }, { status: 404 });
    }
    if ((plumber.plumberPoints || 0) < reward.redeemPoints) {
      return NextResponse.json({ success: false, message: 'Insufficient loyalty points.' }, { status: 400 });
    }

    plumber.plumberPoints -= reward.redeemPoints;
    await plumber.save();

    const orderId = `RDM-${Date.now().toString().slice(-6)}`;
    await RedeemRequest.create({
      orderId,
      plumberId: plumber._id,
      productId: reward.productId?._id,
      productName: reward.productId?.name || 'Reward Item',
      productSku: reward.productId?.sku || '',
      productImage: reward.productId?.image || '',
      redeemPoints: reward.redeemPoints,
      name: name || plumber.name,
      phone: phone || plumber.phone,
      email: email || plumber.email,
      address: address || plumber.address,
      city: city || plumber.city,
      state: state || plumber.state,
      pincode: pincode || plumber.pincode,
    });

    return NextResponse.json({ success: true, orderId, remainingPoints: plumber.plumberPoints }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
