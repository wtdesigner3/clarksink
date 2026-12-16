import { NextResponse } from 'next/server';
import { connectDBSafe } from '@/app/lib/config';
import { Category, Subcategory, SubSubcategory } from '@/app/models/Category';

export async function GET() {
  const db = await connectDBSafe();
  if (!db) return NextResponse.json({ success: true, categories: [] });

  const [cats, subs, subsubs] = await Promise.all([
    Category.find({ status: true }).sort({ sort: 1 }).lean(),
    Subcategory.find({ status: true }).sort({ sort: 1 }).lean(),
    SubSubcategory.find({ status: true }).sort({ sort: 1 }).lean(),
  ]);

  const categories = cats.map((c) => {
    const cid = c._id.toString();
    return {
      _id: cid,
      name: c.name,
      url: c.url,
      subcategories: subs
        .filter((s) => s.categoryId?.toString() === cid)
        .map((s) => {
          const sid = s._id.toString();
          return {
            _id: sid,
            name: s.name,
            url: s.url,
            subSubcategories: subsubs
              .filter((ss) => ss.subcategoryId?.toString() === sid)
              .map((ss) => ({
                _id: ss._id.toString(),
                name: ss.name,
                url: ss.url,
              })),
          };
        }),
    };
  });

  return NextResponse.json({ success: true, categories });
}
