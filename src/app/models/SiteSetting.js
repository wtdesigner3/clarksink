import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    siteName: { type: String, default: 'Clark Sinks' },
    logo: { type: String, default: '/uploads/logo.png' },
    favicon: { type: String, default: '/uploads/fev-icon.png' },
    metaTitle: { type: String, default: 'Clark Sinks | Premium Kitchen Sinks' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
    phone1: { type: String, default: '' },
    phone2: { type: String, default: '' },
    email1: { type: String, default: '' },
    email2: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    address: { type: String, default: '' },
    mapEmbed: { type: String, default: '' },
    social: {
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    roleDiscounts: {
      distributor: { type: Number, default: 0 },
      retailer: { type: Number, default: 0 },
      plumber: { type: Number, default: 0 },
    },
    shippingFreeAbove: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },
    brochureUrl: { type: String, default: '' },
    catalogueUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSetting || mongoose.model('SiteSetting', siteSettingSchema);
