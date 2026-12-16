import { NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/config';
import { MediaAsset } from '@/app/models/Content';
import { requirePermission } from '@/app/lib/auth';
import { uploadAsset } from '@/lib/upload';

export async function POST(request) {
  const { error } = await requirePermission(request, 'media', 'create');
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'general');

    const uploaded = await uploadAsset(file, folder);

    await connectDB();
    const doc = await MediaAsset.create({
      name: file.name || 'asset',
      url: uploaded.url,
      publicId: uploaded.publicId,
      folder,
      format: uploaded.format,
      bytes: uploaded.bytes,
      storage: uploaded.storage,
    });

    return NextResponse.json({ success: true, url: doc.url, item: doc }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/media/upload]', err.message);
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
