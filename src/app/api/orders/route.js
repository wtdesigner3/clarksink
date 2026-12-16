import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/app/lib/config';
import Order from '@/app/models/Order';
import { requirePermission, verifyToken } from '@/app/lib/auth';

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        variationId: z.string().optional().default('0'),
        name: z.string().min(1),
        sku: z.string().optional().default(''),
        image: z.string().optional().default(''),
        quantity: z.number().int().min(1),
        price: z.number().min(0),
        gst: z.number().optional().default(18),
        color: z.string().optional().default('None'),
      })
    )
    .min(1),
  shippingAddress: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(7),
    address: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(4),
  }),
  paymentMethod: z.enum(['COD', 'ONLINE']).default('COD'),
  remark: z.string().max(1000).optional().default(''),
});

export async function GET(request) {
  const { error } = await requirePermission(request, 'orders', 'read');
  if (error) return error;

  await connectDB();
  const items = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ success: true, items });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid order data' },
        { status: 400 }
      );
    }

    const decoded = await verifyToken(request);
    const subtotal = parsed.data.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    await connectDB();
    const orderId = `EMP${Date.now().toString().slice(-8)}`;
    const order = await Order.create({
      userId: decoded?.id || null,
      orderId,
      items: parsed.data.items,
      subtotal,
      totalAmount: subtotal,
      shippingAddress: parsed.data.shippingAddress,
      paymentMethod: parsed.data.paymentMethod,
      remark: parsed.data.remark,
      orderType: decoded?.role === 'clients' || !decoded ? 'Forwarded' : 'Processing',
    });

    return NextResponse.json({ success: true, orderId: order.orderId }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/orders]', err.message);
    return NextResponse.json({ success: false, message: 'Failed to place order' }, { status: 500 });
  }
}
