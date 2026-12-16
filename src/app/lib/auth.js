import jwt from 'jsonwebtoken';
import { connectDB } from './config';
import User from '../models/User';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET environment variable must be set (minimum 16 characters).');
  }
  return secret;
}

export function signToken(payload, expiresIn = '1d') {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export async function verifyToken(request) {
  try {
    let token = null;

    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }

    if (!token || token === 'null' || token === 'undefined') {
      const cookieHeader = request.headers.get('cookie') || '';
      const match = cookieHeader.match(/(?:^|;\s*)admin_token=([^;]+)/);
      if (match) token = decodeURIComponent(match[1]);
    }

    if (!token) return null;

    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

export async function requireAuth(request) {
  const decoded = await verifyToken(request);
  if (!decoded || !decoded.id) {
    return {
      error: Response.json(
        { success: false, message: 'Unauthorized: Please log in.' },
        { status: 401 }
      ),
    };
  }

  try {
    await connectDB();
    const userDoc = await User.findById(decoded.id);

    if (!userDoc || !userDoc.isActive) {
      return {
        error: Response.json(
          { success: false, message: 'Unauthorized: Account is inactive or missing.' },
          { status: 401 }
        ),
      };
    }

    if (userDoc.isLocked && userDoc.lockUntil && userDoc.lockUntil > new Date()) {
      const minutes = Math.ceil((userDoc.lockUntil - new Date()) / 60000);
      return {
        error: Response.json(
          { success: false, message: `Account temporarily locked. Try again in ${minutes} minutes.` },
          { status: 403 }
        ),
      };
    }

    if ((decoded.tokenVersion || 0) !== (userDoc.tokenVersion || 0)) {
      return {
        error: Response.json(
          { success: false, message: 'Session expired or revoked. Please log in again.' },
          { status: 401 }
        ),
      };
    }

    return {
      user: {
        id: userDoc._id.toString(),
        name: userDoc.name,
        username: userDoc.username || '',
        email: userDoc.email,
        role: userDoc.role,
        avatar: userDoc.avatar || '',
        tokenVersion: userDoc.tokenVersion || 0,
        permissions: userDoc.getPermissionsObject(),
      },
    };
  } catch (err) {
    console.error('[requireAuth] Error:', err.message);
    return {
      error: Response.json(
        { success: false, message: 'Authentication verification failed.' },
        { status: 500 }
      ),
    };
  }
}

export async function requireAdmin(request) {
  const { user, error } = await requireAuth(request);
  if (error) return { error };
  if (!['super_admin', 'admin', 'crm_staff'].includes(user.role)) {
    return {
      error: Response.json(
        { success: false, message: 'Forbidden: Admin access required.' },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requireSuperAdmin(request) {
  const { user, error } = await requireAuth(request);
  if (error) return { error };
  if (user.role !== 'super_admin') {
    return {
      error: Response.json(
        { success: false, message: 'Forbidden: Super Admin access required.' },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requirePermission(request, moduleName, action) {
  const { user, error } = await requireAdmin(request);
  if (error) return { error };
  if (user.role === 'super_admin') return { user };

  const allowed = user.permissions?.[moduleName] || [];
  if (!allowed.includes(action)) {
    return {
      error: Response.json(
        { success: false, message: `Forbidden: Missing ${moduleName}:${action} permission.` },
        { status: 403 }
      ),
    };
  }
  return { user };
}
