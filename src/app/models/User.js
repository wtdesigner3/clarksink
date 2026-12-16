import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export const ADMIN_MODULES = [
  'home',
  'catalog',
  'orders',
  'complaints',
  'redeem',
  'users',
  'enquiries',
  'content',
  'blogs',
  'gallery',
  'media',
  'crm',
  'settings',
];

const userSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    username: { type: String, trim: true, lowercase: true, sparse: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
    password: { type: String, required: true },
    legacyMd5: { type: String, default: null },
    avatar: { type: String, default: '' },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'crm_staff', 'distributor', 'retailer', 'plumber', 'clients'],
      default: 'clients',
      index: true,
    },
    permissions: {
      type: Map,
      of: [String],
      default: {},
    },
    // B2B / Trade fields from tbl_users
    refId: { type: String, default: '' },
    token: { type: String, default: '' },
    country: { type: String, default: '' },
    state: { type: String, default: '' },
    city: { type: String, default: '' },
    address: { type: String, default: '' },
    pincode: { type: String, default: '' },
    stocksInHand: { type: Number, default: 0 },
    salesFigure: { type: Number, default: 0 },
    plumberPoints: { type: Number, default: 0 },
    // Security & Status
    isActive: { type: Boolean, default: true },
    failedAttempts: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },
    lockUntil: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0 },
    lastLogin: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.methods.verifyPassword = async function (plainPassword) {
  if (this.password && this.password.startsWith('$2')) {
    return bcrypt.compare(plainPassword, this.password);
  }
  if (this.legacyMd5) {
    const md5Hash = crypto.createHash('md5').update(plainPassword).digest('hex');
    if (md5Hash === this.legacyMd5) {
      // Lazy-upgrade legacy md5 hash to bcryptjs on successful login
      this.password = await bcrypt.hash(plainPassword, 12);
      this.legacyMd5 = null;
      await this.save();
      return true;
    }
  }
  return false;
};

userSchema.methods.getPermissionsObject = function () {
  if (!this.permissions) return {};
  return this.permissions instanceof Map
    ? Object.fromEntries(this.permissions)
    : this.permissions;
};

export default mongoose.models.User || mongoose.model('User', userSchema);
