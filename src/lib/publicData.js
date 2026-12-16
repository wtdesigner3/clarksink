import { connectDBSafe } from '@/app/lib/config';
import { Category, Subcategory } from '@/app/models/Category';
import Product from '@/app/models/Product';
import SiteSetting from '@/app/models/SiteSetting';
import {
  Banner,
  Blog,
  GalleryItem,
  HomeBlock,
  QuickLink,
  Testimonial,
} from '@/app/models/Content';

export async function getPublicShellData() {
  const db = await connectDBSafe();

  const defaultSettings = {
    siteName: 'Clark Sinks',
    logo: '/uploads/logo.png',
    favicon: '/uploads/fev-icon.png',
    phone1: '+91-9999999999',
    phone2: '',
    email1: 'info@bestkitchensinks.co.in',
    email2: '',
    whatsapp: '919999999999',
    address: 'Bawana Industrial Area, Delhi, India',
    social: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: '',
    },
  };

  if (!db) {
    return {
      settings: defaultSettings,
      categories: [],
      quickLinks: [],
    };
  }

  const [settingsDoc, cats, subs, quickLinks] = await Promise.all([
    SiteSetting.findOne({ key: 'default' }).lean(),
    Category.find({ status: true }).sort({ sort: 1 }).lean(),
    Subcategory.find({ status: true }).sort({ sort: 1 }).lean(),
    QuickLink.find({ status: true }).sort({ sort: 1 }).lean(),
  ]);

  const categories = cats.map((c) => ({
    ...c,
    _id: c._id.toString(),
    subcategories: subs
      .filter((s) => s.categoryId?.toString() === c._id.toString())
      .map((s) => ({ ...s, _id: s._id.toString(), categoryId: s.categoryId.toString() })),
  }));

  return {
    settings: settingsDoc ? { ...defaultSettings, ...settingsDoc, _id: undefined } : defaultSettings,
    categories,
    quickLinks: quickLinks.map((q) => ({ ...q, _id: q._id.toString() })),
  };
}

export async function getHomepageData() {
  const db = await connectDBSafe();
  if (!db) {
    return {
      heroBanners: [],
      homeBanners: [],
      categories: [],
      newArrivals: [],
      standards: [],
      exclusiveProducts: [],
      bestSellerProducts: [],
      specialOfferProducts: [],
      whyChooseUs: [],
      awards: [],
      testimonials: [],
      blogs: [],
      vlogs: [],
      ourReach: [],
      guidingPrinciples: [],
      galleryItems: [],
    };
  }

  const [
    heroBanners,
    homeBanners,
    categories,
    newArrivals,
    standards,
    newArrivalProducts,
    bestSellerProducts,
    specialOfferProducts,
    fallbackProducts,
    whyChooseUs,
    awards,
    testimonials,
    blogs,
    vlogs,
    ourReach,
    guidingPrinciples,
    galleryItems,
  ] = await Promise.all([
    Banner.find({ type: 'hero_video', status: true }).sort({ sort: 1 }).lean(),
    Banner.find({ type: 'home_banner', status: true }).sort({ sort: 1 }).lean(),
    Category.find({ status: true }).sort({ sort: 1 }).lean(),
    HomeBlock.find({ blockType: 'new_arrival', status: true }).sort({ sort: 1 }).lean(),
    HomeBlock.find({ blockType: 'standard', status: true }).sort({ sort: 1 }).lean(),
    Product.find({ status: true, showInNew: true }).sort({ sort: 1 }).limit(12).lean(),
    Product.find({ status: true, bestSeller: true }).sort({ sort: 1 }).limit(12).lean(),
    Product.find({ status: true, specialOffer: true }).sort({ sort: 1 }).limit(12).lean(),
    Product.find({ status: true }).sort({ sort: 1 }).limit(12).lean(),
    HomeBlock.find({ blockType: 'why_choose', status: true }).sort({ sort: 1 }).lean(),
    HomeBlock.find({ blockType: 'award', status: true }).sort({ sort: 1 }).lean(),
    Testimonial.find({ status: true }).sort({ sort: 1 }).lean(),
    Blog.find({ status: true }).sort({ publishedAt: -1 }).limit(12).lean(),
    HomeBlock.find({ blockType: 'vlog', status: true }).sort({ sort: 1 }).lean(),
    HomeBlock.find({ blockType: 'our_reach', status: true }).sort({ sort: 1 }).lean(),
    HomeBlock.find({ blockType: 'guiding', status: true }).sort({ sort: 1 }).lean(),
    GalleryItem.find({ status: true }).sort({ sort: 1 }).limit(12).lean(),
  ]);

  const serialize = (arr) =>
    arr.map((item) => ({
      ...item,
      _id: item._id.toString(),
      categoryId: item.categoryId?.toString?.() || item.categoryId,
      subSubcategoryId: item.subSubcategoryId?.toString?.() || item.subSubcategoryId,
    }));

  const exclusiveProducts = newArrivalProducts.length > 0 ? newArrivalProducts : fallbackProducts;

  return {
    heroBanners: serialize(heroBanners),
    homeBanners: serialize(homeBanners),
    categories: serialize(categories),
    newArrivals: serialize(newArrivals),
    standards: serialize(standards),
    exclusiveProducts: serialize(exclusiveProducts),
    bestSellerProducts: serialize(bestSellerProducts.length > 0 ? bestSellerProducts : fallbackProducts),
    specialOfferProducts: serialize(specialOfferProducts.length > 0 ? specialOfferProducts : fallbackProducts),
    whyChooseUs: serialize(whyChooseUs),
    awards: serialize(awards),
    testimonials: serialize(testimonials),
    blogs: serialize(blogs),
    vlogs: serialize(vlogs),
    ourReach: serialize(ourReach),
    guidingPrinciples: serialize(guidingPrinciples),
    galleryItems: serialize(galleryItems),
  };
}
