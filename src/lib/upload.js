import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const ALLOWED_MIME_SIGNATURES = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]],
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]],
};

const BLOCKED_EXTENSIONS = new Set([
  '.php', '.phtml', '.exe', '.sh', '.bat', '.cmd', '.js', '.mjs', '.cjs', '.html', '.htm',
]);

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DOC_SIZE = 25 * 1024 * 1024; // 25MB

function validateMagicBytes(buffer, mimeType) {
  const sigs = ALLOWED_MIME_SIGNATURES[mimeType];
  if (!sigs) return false;
  return sigs.some((sig) => sig.every((byte, idx) => buffer[idx] === byte));
}

function getCloudinaryClient() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export async function uploadAsset(file, folder = 'general') {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new Error('Invalid file provided.');
  }

  const ext = path.extname(file.name || '').toLowerCase();
  if (BLOCKED_EXTENSIONS.has(ext)) {
    throw new Error(`File extension ${ext} is not allowed.`);
  }

  const isPdf = file.type === 'application/pdf';
  const maxSize = isPdf ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;
  if (file.size > maxSize) {
    throw new Error(`File exceeds maximum allowed size (${maxSize / (1024 * 1024)}MB).`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateMagicBytes(buffer, file.type)) {
    throw new Error('File content does not match its declared MIME type.');
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const useCloud = process.env.USE_CLOUD_STORAGE === 'true';

  if (useCloud) {
    const client = getCloudinaryClient();
    const rootFolder = process.env.CLOUDINARY_ROOT_FOLDER || 'clarksink';

    const result = await new Promise((resolve, reject) => {
      const stream = client.uploader.upload_stream(
        {
          folder: `${rootFolder}/${safeFolder}`,
          resource_type: isPdf ? 'raw' : 'image',
        },
        (error, res) => {
          if (error) reject(error);
          else resolve(res);
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes,
      storage: 'cloudinary',
    };
  }

  // Local fallback for offline development
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeFolder);
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), buffer);

  return {
    url: `/uploads/${safeFolder}/${fileName}`,
    publicId: `${safeFolder}/${fileName}`,
    format: ext.replace('.', ''),
    bytes: buffer.length,
    storage: 'local',
  };
}
