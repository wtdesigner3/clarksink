/**
 * Upload local public/uploads assets to Cloudinary and update MongoDB image URLs.
 * Usage:
 *   node --env-file=.env.local scripts/migrate-uploads-to-cloudinary.mjs
 */
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { Category, Subcategory } from '../src/app/models/Category.js';
import Product from '../src/app/models/Product.js';
import { Blog, GalleryItem } from '../src/app/models/Content.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const ROOT_FOLDER = process.env.CLOUDINARY_ROOT_FOLDER || 'clarksink';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

async function uploadIfLocal(relPath, subFolder) {
  if (!relPath || relPath.startsWith('http')) return relPath;
  const cleanRel = relPath.replace(/^\/+uploads\//, '').replace(/^\/+/, '');
  const candidate1 = path.join(UPLOADS_DIR, subFolder, cleanRel);
  const candidate2 = path.join(UPLOADS_DIR, cleanRel);
  const filePath = fs.existsSync(candidate1) ? candidate1 : fs.existsSync(candidate2) ? candidate2 : null;
  if (!filePath) return relPath;

  const res = await cloudinary.uploader.upload(filePath, {
    folder: `${ROOT_FOLDER}/${subFolder}`,
    use_filename: true,
    unique_filename: false,
    overwrite: false,
  });
  return res.secure_url;
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB & Cloudinary. Migrating assets...');

  const categories = await Category.find().lean();
  for (const c of categories) {
    const url = await uploadIfLocal(c.image, 'category');
    if (url !== c.image) await Category.updateOne({ _id: c._id }, { $set: { image: url } });
  }
  console.log(`Processed ${categories.length} category images.`);

  const subs = await Subcategory.find().lean();
  for (const s of subs) {
    const url = await uploadIfLocal(s.image, 'subcategory');
    if (url !== s.image) await Subcategory.updateOne({ _id: s._id }, { $set: { image: url } });
  }
  console.log(`Processed ${subs.length} subcategory images.`);

  const products = await Product.find().lean();
  for (const p of products) {
    const url = await uploadIfLocal(p.image, 'product');
    if (url !== p.image) await Product.updateOne({ _id: p._id }, { $set: { image: url } });
  }
  console.log(`Processed ${products.length} product images.`);

  const blogs = await Blog.find().lean();
  for (const b of blogs) {
    const url = await uploadIfLocal(b.image, 'blogs');
    if (url !== b.image) await Blog.updateOne({ _id: b._id }, { $set: { image: url } });
  }
  console.log(`Processed ${blogs.length} blog images.`);

  const gallery = await GalleryItem.find().lean();
  for (const g of gallery) {
    const url = await uploadIfLocal(g.image, 'gallery');
    if (url !== g.image) await GalleryItem.updateOne({ _id: g._id }, { $set: { image: url } });
  }
  console.log(`Processed ${gallery.length} gallery images.`);

  await mongoose.disconnect();
  console.log('Cloudinary asset migration complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
