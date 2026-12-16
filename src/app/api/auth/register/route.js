import { NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { connectDB } from '@/app/lib/config';
import User from '@/app/models/User';

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(150),
  phone: z.string().min(7).max(20),
  password: z.string().min(6).max(200),
  role: z.enum(['clients', 'distributor', 'retailer', 'plumber']).default('clients'),
  state: z.string().max(100).optional().default(''),
  city: z.string().max(100).optional().default(''),
  address: z.string().max(300).optional().default(''),
  pincode: z.string().max(15).optional().default(''),
  refId: z.string().max(60).optional().default(''),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid registration data' },
        { status: 400 }
      );
    }

    await connectDB();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);
    const token = `${parsed.data.role.slice(0, 3).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    await User.create({
      ...parsed.data,
      email,
      password: hashedPassword,
      token,
      isActive: true,
    });

    return NextResponse.json({ success: true, token }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/auth/register]', err.message);
    return NextResponse.json({ success: false, message: 'Registration failed' }, { status: 500 });
  }
}
