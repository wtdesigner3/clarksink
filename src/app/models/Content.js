import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    legacyId: Number,
    title: { type: String, required: true },
    url: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
    status: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const bannerSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['hero_video', 'home_banner', 'middle_banner', 'breadcrumb'], default: 'hero_video' },
    heading: { type: String, default: '' },
    subheading: { type: String, default: '' },
    image: { type: String, default: '' },
    bgImage: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    alt: { type: String, default: '' },
    url: { type: String, default: '' },
    modalTitle: { type: String, default: '' },
    modalImage: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: { type: String, default: '' },
    detail: { type: String, default: '' },
    image: { type: String, default: '' },
    stars: { type: Number, default: 5 },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const gallerySchema = new mongoose.Schema(
  {
    category: { type: String, default: 'General' },
    title: { type: String, default: '' },
    image: { type: String, required: true },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const supportArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    installation: { type: String, default: '' },
    brochure: { type: String, default: '' },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const quickLinkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const homeBlockSchema = new mongoose.Schema(
  {
    blockType: {
      type: String,
      enum: ['award', 'why_choose', 'our_reach', 'guiding', 'new_arrival', 'client', 'feature', 'visualize', 'standard', 'vlog', 'about'],
      required: true,
      index: true,
    },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    content: { type: String, default: '' },
    number: { type: String, default: '' },
    symbol: { type: String, default: '' },
    image: { type: String, default: '' },
    alt: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    plumberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true },
    role: { type: String, default: 'clients' },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    productName: { type: String, required: true },
    problem: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Accepted', 'Resolved', 'Assigned'], default: 'Pending' },
    comment: { type: String, default: '' },
    resolvedOn: { type: Date, default: null },
  },
  { timestamps: true }
);

const redeemProductSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    redeemPoints: { type: Number, required: true },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const redeemRequestSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    plumberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: String,
    productSku: String,
    productImage: String,
    redeemPoints: Number,
    name: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    status: { type: String, enum: ['Pending', 'Accepted', 'Delivered', 'Assigned'], default: 'Pending' },
  },
  { timestamps: true }
);

const couponSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    amount: { type: Number, required: true },
    minLimit: { type: Number, default: 0 },
    maxLimit: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const mediaAssetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    folder: { type: String, default: 'general' },
    format: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
    storage: { type: String, enum: ['cloudinary', 'local'], default: 'cloudinary' },
  },
  { timestamps: true }
);

export const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);
export const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
export const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
export const Faq = mongoose.models.Faq || mongoose.model('Faq', faqSchema);
export const GalleryItem = mongoose.models.GalleryItem || mongoose.model('GalleryItem', gallerySchema);
export const SupportArticle = mongoose.models.SupportArticle || mongoose.model('SupportArticle', supportArticleSchema);
export const QuickLink = mongoose.models.QuickLink || mongoose.model('QuickLink', quickLinkSchema);
export const HomeBlock = mongoose.models.HomeBlock || mongoose.model('HomeBlock', homeBlockSchema);
export const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
export const RedeemProduct = mongoose.models.RedeemProduct || mongoose.model('RedeemProduct', redeemProductSchema);
export const RedeemRequest = mongoose.models.RedeemRequest || mongoose.model('RedeemRequest', redeemRequestSchema);
export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
export const MediaAsset = mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);
