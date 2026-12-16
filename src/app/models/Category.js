import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, unique: true, trim: true, lowercase: true },
    image: { type: String, default: '' },
    bannerImage: { type: String, default: '' },
    isColor: { type: Boolean, default: false },
    variations: [{ type: String }],
    filters: [{ type: String }],
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
  },
  { timestamps: true }
);

const subcategorySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, unique: true, trim: true, lowercase: true },
    image: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
  },
  { timestamps: true }
);

const subSubcategorySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory', required: true, index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, unique: true, trim: true, lowercase: true },
    image: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    sort: { type: Number, default: 0 },
    status: { type: Boolean, default: true },
    metaTitle: { type: String, default: '' },
    metaKeyword: { type: String, default: '' },
    metaDesc: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
export const Subcategory = mongoose.models.Subcategory || mongoose.model('Subcategory', subcategorySchema);
export const SubSubcategory = mongoose.models.SubSubcategory || mongoose.model('SubSubcategory', subSubcategorySchema);
