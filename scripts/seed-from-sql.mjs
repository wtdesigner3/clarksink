/**
 * Safe Content Migration Script: MySQL Dump -> MongoDB
 * Migrates ONLY non-sensitive public catalog, CMS content, and site settings.
 * Explicitly skips tbl_admin, tbl_users, crm_login, and any credential tables.
 *
 * Usage:
 *   node --env-file=.env.local scripts/seed-from-sql.mjs
 */
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { Category, Subcategory, SubSubcategory } from '../src/app/models/Category.js';
import Product from '../src/app/models/Product.js';
import SiteSetting from '../src/app/models/SiteSetting.js';
import {
  Banner,
  Blog,
  Faq,
  GalleryItem,
  HomeBlock,
  QuickLink,
  SupportArticle,
  Testimonial,
} from '../src/app/models/Content.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

function parseInsertTuples(sql, tableName) {
  const marker = `INSERT INTO \`${tableName}\``;
  const rows = [];
  let searchFrom = 0;

  while (true) {
    const startIdx = sql.indexOf(marker, searchFrom);
    if (startIdx === -1) break;

    const valuesKeywordIdx = sql.indexOf('VALUES', startIdx);
    if (valuesKeywordIdx === -1) break;

    let i = valuesKeywordIdx + 6;
    let depth = 0;
    let inString = false;
    let escape = false;
    let current = '';

    for (; i < sql.length; i++) {
      const ch = sql[i];
      if (escape) {
        current += ch;
        escape = false;
        continue;
      }
      if (ch === '\\') {
        current += ch;
        escape = true;
        continue;
      }
      if (ch === "'") {
        inString = !inString;
        current += ch;
        continue;
      }
      if (!inString) {
        if (ch === ';') {
          break;
        }
        if (ch === '(') {
          if (depth === 0) current = '';
          else current += ch;
          depth++;
          continue;
        }
        if (ch === ')') {
          depth--;
          if (depth === 0) {
            rows.push(splitFields(current));
            current = '';
            continue;
          }
        }
      }
      if (depth > 0) current += ch;
    }

    searchFrom = i + 1;
  }

  return rows;
}

function splitFields(tupleStr) {
  const fields = [];
  let cur = '';
  let inString = false;
  let escape = false;
  for (let i = 0; i < tupleStr.length; i++) {
    const ch = tupleStr[i];
    if (escape) {
      cur += ch;
      escape = false;
      continue;
    }
    if (ch === '\\') {
      escape = true;
      continue;
    }
    if (ch === "'") {
      inString = !inString;
      continue;
    }
    if (!inString && ch === ',') {
      fields.push(cleanVal(cur));
      cur = '';
      continue;
    }
    cur += ch;
  }
  fields.push(cleanVal(cur));
  return fields;
}

function cleanVal(v) {
  const trimmed = v.trim();
  if (trimmed.toUpperCase() === 'NULL') return '';
  return trimmed;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is required.');
    process.exit(1);
  }

  const sqlPath = path.resolve(process.cwd(), '..', 'bestkitc_hensinks_db.sql');
  if (!fs.existsSync(sqlPath)) {
    console.error('Error: SQL dump not found at', sqlPath);
    process.exit(1);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB. Migrating full non-sensitive content...');

  // 1. Categories
  const catRows = parseInsertTuples(sql, 'tbl_category');
  const catMap = new Map();
  for (const r of catRows) {
    const legacyId = Number(r[0]);
    const url = (r[3] || `cat-${legacyId}`).toLowerCase();
    const doc = await Category.findOneAndUpdate(
      { url },
      {
        $set: {
          legacyId,
          image: r[1] || '',
          name: r[2] || '',
          url,
          isColor: r[4] === '1',
          sort: Number(r[8] || 0),
          status: r[9] === '1',
          metaTitle: r[10] || '',
          metaKeyword: r[11] || '',
          metaDesc: r[12] || '',
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
    catMap.set(legacyId, doc._id);
  }
  console.log(`Synced ${catRows.length} categories.`);

  // 2. Subcategories
  const subRows = parseInsertTuples(sql, 'tbl_subcategory');
  const subMap = new Map();
  for (const r of subRows) {
    const legacyId = Number(r[0]);
    const parentId = catMap.get(Number(r[2]));
    if (!parentId) continue;
    const url = (r[4] || `sub-${legacyId}`).toLowerCase();
    const doc = await Subcategory.findOneAndUpdate(
      { url },
      {
        $set: {
          legacyId,
          image: r[1] || '',
          categoryId: parentId,
          name: r[3] || '',
          url,
          title: r[5] || '',
          description: r[6] || '',
          sort: Number(r[7] || 0),
          status: r[8] === '1',
          metaTitle: r[9] || '',
          metaKeyword: r[10] || '',
          metaDesc: r[11] || '',
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
    subMap.set(legacyId, doc._id);
  }
  console.log(`Synced ${subRows.length} subcategories.`);

  // 3. Sub-subcategories
  const subsubRows = parseInsertTuples(sql, 'tbl_subsubcategory');
  const subsubMap = new Map();
  for (const r of subsubRows) {
    const legacyId = Number(r[0]);
    const catId = catMap.get(Number(r[2]));
    const subId = subMap.get(Number(r[3]));
    if (!catId || !subId) continue;
    const url = (r[6] || `subsub-${legacyId}`).toLowerCase();
    const doc = await SubSubcategory.findOneAndUpdate(
      { url },
      {
        $set: {
          legacyId,
          image: r[1] || '',
          categoryId: catId,
          subcategoryId: subId,
          name: r[4] || '',
          title: r[5] || '',
          url,
          description: r[7] || '',
          metaTitle: r[8] || '',
          metaKeyword: r[9] || '',
          metaDesc: r[10] || '',
          sort: Number(r[11] || 0),
          status: r[12] === '1',
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
    subsubMap.set(legacyId, doc._id);
  }
  console.log(`Synced ${subsubRows.length} sub-subcategories.`);

  // 4. Product Variations grouped by prod_id
  const varRows = parseInsertTuples(sql, 'tbl_prod_variations');
  const varByProd = new Map();
  for (const r of varRows) {
    const prodId = Number(r[1]);
    if (!varByProd.has(prodId)) varByProd.set(prodId, []);
    varByProd.get(prodId).push({
      legacyId: Number(r[0]),
      productName: r[2] || '',
      colorCode: r[5] || '',
      skuCode: r[6] || '',
      mrp: Number(r[7] || 0),
      price: Number(r[8] || 0),
      stock: r[9] === 'Outofstock' ? 'Outofstock' : 'Instock',
      image: r[10] || '',
      images: r[11] ? String(r[11]).split(',').map((s) => s.trim()).filter(Boolean) : [],
      status: r[12] === '1',
    });
  }

  // 5. Products
  const prodRows = parseInsertTuples(sql, 'tbl_product');
  for (const r of prodRows) {
    const legacyId = Number(r[0]);
    const url = (r[5] || `product-${legacyId}`).toLowerCase();
    const subIds = String(r[2] || '')
      .split(',')
      .map((s) => subMap.get(Number(s.trim())))
      .filter(Boolean);
    const variations = varByProd.get(legacyId) || [];

    await Product.findOneAndUpdate(
      { url },
      {
        $set: {
          legacyId,
          categoryId: catMap.get(Number(r[1])) || undefined,
          subcategoryIds: subIds,
          subSubcategoryId: subsubMap.get(Number(r[3])) || undefined,
          name: r[4] || '',
          url,
          hsnCode: r[6] || '',
          gst: Number(r[7] || 18),
          image: r[8] || '',
          showInNew: r[9] === '1',
          origin: r[10] || '',
          description: r[11] || '',
          details: r[12] || '',
          specialOffer: r[13] === '1',
          bestSeller: r[14] === '1',
          isColor: r[16] === '1',
          mrp: Number(r[20] || 0),
          price: Number(r[21] || 0),
          sku: r[22] || '',
          stock: r[23] === 'Outofstock' ? 'Outofstock' : 'Instock',
          hasVariations: variations.length > 0 || r[25] === '1',
          variations,
          metaTitle: r[26] || '',
          metaKeyword: r[27] || '',
          metaDesc: r[28] || '',
          status: r[29] === '1',
          sort: Number(r[30] || 0),
        },
      },
      { upsert: true }
    );
  }
  console.log(`Synced ${prodRows.length} products (${varRows.length} variations).`);

  // 6. Blogs
  const blogRows = parseInsertTuples(sql, 'tbl_blogs');
  for (const r of blogRows) {
    const url = (r[3] || `blog-${r[0]}`).toLowerCase();
    await Blog.findOneAndUpdate(
      { url },
      {
        $set: {
          legacyId: Number(r[0]),
          image: r[1] || '',
          title: r[2] || '',
          url,
          description: r[4] || '',
          metaTitle: r[5] || '',
          metaKeyword: r[6] || '',
          metaDesc: r[7] || '',
          status: r[8] === '1',
          publishedAt: r[9] ? new Date(r[9]) : new Date(),
        },
      },
      { upsert: true }
    );
  }
  console.log(`Synced ${blogRows.length} blogs.`);

  const vlogRows = parseInsertTuples(sql, 'tbl_vlogs');
  for (const r of vlogRows) {
    if (!r[1]) continue;
    await HomeBlock.findOneAndUpdate(
      { blockType: 'vlog', subtitle: r[1] },
      { $set: { blockType: 'vlog', subtitle: r[1] || '', title: r[2] || '', sort: Number(r[3] || 0), status: r[4] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${vlogRows.length} vlogs.`);

  // 7. FAQs, Testimonials, QuickLinks, Support Center, Gallery
  const faqRows = parseInsertTuples(sql, 'tbl_faq');
  for (const r of faqRows) {
    await Faq.findOneAndUpdate(
      { question: r[1] || '' },
      { $set: { question: r[1] || '', answer: r[2] || '', sort: Number(r[3] || 0), status: r[4] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${faqRows.length} FAQs.`);

  const ttRows = parseInsertTuples(sql, 'tbl_testimonial');
  for (const r of ttRows) {
    await Testimonial.findOneAndUpdate(
      { name: r[2] || '' },
      { $set: { image: r[1] || '', name: r[2] || '', designation: r[3] || '', detail: r[4] || '', stars: Number(r[5] || 5), status: r[6] === '1', sort: Number(r[7] || 0) } },
      { upsert: true }
    );
  }
  console.log(`Synced ${ttRows.length} testimonials.`);

  const qlRows = parseInsertTuples(sql, 'tbl_quick_links');
  for (const r of qlRows) {
    const url = (r[2] || `page-${r[0]}`).toLowerCase();
    await QuickLink.findOneAndUpdate(
      { url },
      { $set: { title: r[1] || '', url, description: r[3] || '', metaTitle: r[4] || '', metaKeyword: r[5] || '', metaDesc: r[6] || '', sort: Number(r[7] || 0), status: r[8] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${qlRows.length} quick links.`);

  const supRows = parseInsertTuples(sql, 'tbl_support_center');
  for (const r of supRows) {
    const url = (r[3] || `support-${r[0]}`).toLowerCase();
    await SupportArticle.findOneAndUpdate(
      { url },
      { $set: { image: r[1] || '', title: r[2] || '', url, description: r[4] || '', status: r[10] === '1', sort: Number(r[11] || 0) } },
      { upsert: true }
    );
  }
  console.log(`Synced ${supRows.length} support articles.`);

  const glCatRows = parseInsertTuples(sql, 'tbl_gallery_category');
  const glCatMap = new Map();
  for (const r of glCatRows) {
    if (r[3] === '1') glCatMap.set(Number(r[0]), r[1] || 'General');
  }

  const glRows = parseInsertTuples(sql, 'tbl_gallery');
  for (const r of glRows) {
    if (!r[2]) continue;
    const catName = glCatMap.get(Number(r[1])) || 'General';
    await GalleryItem.findOneAndUpdate(
      { image: r[2] },
      { $set: { category: catName, image: r[2], title: r[3] || '', status: r[4] === '1', sort: Number(r[5] || 0) } },
      { upsert: true }
    );
  }
  console.log(`Synced ${glRows.length} gallery items (${glCatMap.size} categories).`);

  // 8. Banners & Home Blocks
  const bnrRows = parseInsertTuples(sql, 'tbl_banner');
  for (const r of bnrRows) {
    await Banner.findOneAndUpdate(
      { type: 'hero_video', heading: r[2] || 'Hero Banner' },
      { $set: { type: 'hero_video', sort: Number(r[1] || 0), heading: r[2] || '', subheading: r[3] || '', image: r[4] || '', alt: r[5] || '', status: r[6] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${bnrRows.length} hero banners.`);

  const homeBnrRows = parseInsertTuples(sql, 'tbl_home_banner');
  for (const r of homeBnrRows) {
    await Banner.findOneAndUpdate(
      { type: 'home_banner', sort: Number(r[0] || 0) },
      { $set: { type: 'home_banner', sort: Number(r[0] || 0), image: r[2] || '', heading: r[3] || '', subheading: r[4] || '', url: r[5] || '', alt: r[6] || '', status: true } },
      { upsert: true }
    );
  }
  console.log(`Synced ${homeBnrRows.length} home banners.`);

  const newArrRows = parseInsertTuples(sql, 'tbl_newarrival');
  for (const r of newArrRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'new_arrival', image: r[1] || '', subtitle: r[4] || '' },
      { $set: { blockType: 'new_arrival', image: r[1] || '', alt: r[2] || '', title: r[3] || '', subtitle: r[4] || '', content: r[5] || '', sort: Number(r[6] || 0), status: r[7] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${newArrRows.length} new arrivals.`);

  const stdRows = parseInsertTuples(sql, 'tbl_standard');
  for (const r of stdRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'standard', title: r[1] || 'Standard' },
      { $set: { blockType: 'standard', title: r[1] || '', content: r[2] || '', image: r[3] || '', status: true } },
      { upsert: true }
    );
  }
  console.log(`Synced ${stdRows.length} standard blocks.`);

  const aboutRows = parseInsertTuples(sql, 'tbl_about');
  for (const r of aboutRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'about' },
      {
        $set: {
          blockType: 'about',
          title: r[1] || 'About Us',
          content: r[3] || '',
          image: r[4] || '',
          subtitle: r[8] || '',
          alt: r[9] || '',
          status: true,
        },
      },
      { upsert: true }
    );
  }
  console.log(`Synced ${aboutRows.length} about blocks.`);

  const reachRows = parseInsertTuples(sql, 'tbl_our_reach');
  for (const r of reachRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'our_reach', title: r[2] || '' },
      { $set: { blockType: 'our_reach', image: r[1] || '', title: r[2] || '', subtitle: r[3] || '', status: r[4] === '1', sort: Number(r[5] || 0) } },
      { upsert: true }
    );
  }
  console.log(`Synced ${reachRows.length} our-reach items.`);

  const guidingRows = parseInsertTuples(sql, 'tbl_guiding');
  for (const r of guidingRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'guiding', image: r[1] || '' },
      { $set: { blockType: 'guiding', image: r[1] || '', sort: Number(r[2] || 0), status: r[3] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${guidingRows.length} guiding principle items.`);

  const awardRows = parseInsertTuples(sql, 'tbl_awards');
  for (const r of awardRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'award', image: r[1] || '' },
      { $set: { blockType: 'award', image: r[1] || '', alt: r[2] || '', title: r[3] || '', sort: Number(r[4] || 0), status: r[5] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${awardRows.length} award items.`);

  const whyRows = parseInsertTuples(sql, 'tbl_why_choose_us');
  for (const r of whyRows) {
    await HomeBlock.findOneAndUpdate(
      { blockType: 'why_choose', title: r[2] || '' },
      { $set: { blockType: 'why_choose', number: r[1] || '', title: r[2] || '', symbol: r[3] || '', sort: Number(r[4] || 0), status: r[5] === '1' } },
      { upsert: true }
    );
  }
  console.log(`Synced ${whyRows.length} why-choose-us items.`);

  // 9. Site Settings (tbl_profile + tbl_contact)
  const profRows = parseInsertTuples(sql, 'tbl_profile');
  const contRows = parseInsertTuples(sql, 'tbl_contact');
  const p0 = profRows[0] || [];
  const c0 = contRows[0] || [];
  await SiteSetting.findOneAndUpdate(
    { key: 'default' },
    {
      $set: {
        key: 'default',
        logo: p0[1] ? `/uploads/${p0[1]}` : '/uploads/logo.png',
        favicon: p0[2] ? `/uploads/${p0[2]}` : '/uploads/fev-icon.png',
        metaTitle: p0[3] || 'Clark Sinks',
        metaKeyword: p0[4] || '',
        metaDesc: p0[5] || '',
        phone1: c0[1] || '',
        phone2: c0[2] || '',
        email1: c0[3] || '',
        email2: c0[4] || '',
        address: c0[5] || '',
        mapEmbed: c0[7] || '',
        social: {
          facebook: c0[8] || '',
          twitter: c0[9] || '',
          instagram: c0[10] || '',
          linkedin: c0[11] || '',
          youtube: c0[13] || '',
        },
        whatsapp: c0[14] || '',
      },
    },
    { upsert: true }
  );
  console.log('Synced SiteSetting (profile + contact).');

  await mongoose.disconnect();
  console.log('Full content migration complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
