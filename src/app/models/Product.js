import mongoose from 'mongoose';

const variationSchema = new mongoose.Schema(
  {
    legacyId: Number,
    productName: { type: String, default: '' },
    attributes: { type: Map, of: String, default: {} },
    colorName: { type: String, default: '' },
    colorCode: { type: String, default: '' },
    skuCode: { type: String, default: '' },
    mrp: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    stock: { type: String, enum: ['Instock', 'Outofstock'], default: 'Instock' },
    image: { type: String, default: '' },
    images: [{ type: String }],
    status: { type: Boolean, default: true },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
    subcategoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory', index: true }],
    subSubcategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubSubcategory', index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, unique: true, trim: true, lowercase: true },
    hsnCode: { type: String, default: '' },
    gst: { type: Number, default: 18 },
    image: { type: String, default: '' },
    images: [{ type: String }],
    origin: { type: String, default: '' },
    description: { type: String, default: '' },
    details: { type: String, default: '' },
    showInNew: { type: Boolean, default: false },
    specialOffer: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
    tags: [{ type: String }],
    isColor: { type: Boolean, default: false },
    filterBoxes: [{ type: String }],
    mrp: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    sku: { type: String, default: '' },
    stock: { type: String, enum: ['Instock', 'Outofstock'], default: 'Instock' },
    hasVariations: { type: Boolean, default: false },
    variations: [variationSchema],
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
    status: { type: Boolean, default: true },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', tags: 'text', sku: 'text' });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
