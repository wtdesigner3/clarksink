import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/app/lib/config';
import User from '@/app/models/User';
import { signToken } from '@/app/lib/auth';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or username is required').max(150),
  password: z.string().min(1, 'Password is required').max(200),
  portal: z.enum(['admin', 'public']).optional().default('public'),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { identifier, password, portal } = parsed.data;
    const normalized = identifier.trim().toLowerCase();

    await connectDB();
    const userDoc = await User.findOne({
      $or: [{ email: normalized }, { username: normalized }],
    });

    if (!userDoc) {
      return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401 });
    }

    if (userDoc.isLocked && userDoc.lockUntil && userDoc.lockUntil > new Date()) {
      const minutes = Math.ceil((userDoc.lockUntil - new Date()) / 60000);
      return NextResponse.json(
        { success: false, message: `Account locked. Try again in ${minutes} minutes.` },
        { status: 403 }
      );
    }

    const validPassword = await userDoc.verifyPassword(password);
    if (!validPassword) {
      userDoc.failedAttempts = (userDoc.failedAttempts || 0) + 1;
      if (userDoc.failedAttempts >= 5) {
        userDoc.isLocked = true;
        userDoc.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await userDoc.save();
      return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401 });
    }

    if (!userDoc.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account is inactive. Please contact administrator.' },
        { status: 403 }
      );
    }

    if (portal === 'admin' && !['super_admin', 'admin', 'crm_staff'].includes(userDoc.role)) {
      return NextResponse.json(
        { success: false, message: 'Access denied for admin dashboard.' },
        { status: 403 }
      );
    }

    userDoc.failedAttempts = 0;
    userDoc.isLocked = false;
    userDoc.lockUntil = null;
    userDoc.lastLogin = new Date();
    await userDoc.save();

    const token = signToken({
      id: userDoc._id.toString(),
      role: userDoc.role,
      tokenVersion: userDoc.tokenVersion || 0,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: userDoc._id.toString(),
        name: userDoc.name,
        email: userDoc.email,
        username: userDoc.username || '',
        role: userDoc.role,
        avatar: userDoc.avatar || '',
        permissions: userDoc.getPermissionsObject(),
      },
    });

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (err) {
    console.error('[POST /api/auth/login]', err.message);
    return NextResponse.json(
      { success: false, message: 'Authentication service error.' },
      { status: 500 }
    );
  }
}
