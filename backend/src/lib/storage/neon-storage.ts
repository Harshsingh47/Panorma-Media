import { randomUUID } from 'crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const ALLOWED_MIME_TYPES: Record<string, { ext: string; maxBytes: number; kind: 'image' | 'video' }> = {
  'image/png': { ext: 'png', maxBytes: 5 * 1024 * 1024, kind: 'image' },
  'image/jpeg': { ext: 'jpg', maxBytes: 5 * 1024 * 1024, kind: 'image' },
  'image/webp': { ext: 'webp', maxBytes: 5 * 1024 * 1024, kind: 'image' },
  'image/gif': { ext: 'gif', maxBytes: 5 * 1024 * 1024, kind: 'image' },
  'video/mp4': { ext: 'mp4', maxBytes: 25 * 1024 * 1024, kind: 'video' },
  'video/webm': { ext: 'webm', maxBytes: 25 * 1024 * 1024, kind: 'video' },
};

export function getStorageBucketName(): string {
  return process.env.NEON_STORAGE_BUCKET || 'uploads';
}

export function isNeonStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3
  );
}

let cachedS3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!isNeonStorageConfigured()) {
    throw new Error(
      'NEON_STORAGE_NOT_CONFIGURED: Missing AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_ENDPOINT_URL_S3'
    );
  }
  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-2',
      endpoint: process.env.AWS_ENDPOINT_URL_S3,
      forcePathStyle: true,
    });
  }
  return cachedS3Client;
}

export function detectMediaMagicBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // GIF: GIF87a / GIF89a
  const gifSig = buffer.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return 'image/gif';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // MP4: ....ftyp
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    return 'video/mp4';
  }
  // WebM / Matroska: 1A 45 DF A3
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return 'video/webm';
  }
  return null;
}

export function detectImageMagicBytes(buffer: Buffer): string | null {
  const mime = detectMediaMagicBytes(buffer);
  return mime && mime.startsWith('image/') ? mime : null;
}

export function validateUploadMedia(
  buffer: Buffer,
  declaredMimeType: string
):
  | { valid: true; mimeType: string; ext: string; kind: 'image' | 'video' }
  | { valid: false; reason: string } {
  if (buffer.length === 0) {
    return { valid: false, reason: 'Uploaded file is empty' };
  }
  const detectedMime = detectMediaMagicBytes(buffer);
  const meta = detectedMime ? ALLOWED_MIME_TYPES[detectedMime] : undefined;
  if (!detectedMime || !meta) {
    return {
      valid: false,
      reason: 'Only valid PNG, JPEG, WebP, GIF images or MP4, WebM videos are supported',
    };
  }
  if (buffer.length > meta.maxBytes) {
    return {
      valid: false,
      reason: `File exceeds ${Math.round(meta.maxBytes / (1024 * 1024))} MB upload limit`,
    };
  }
  if (declaredMimeType && ALLOWED_MIME_TYPES[declaredMimeType] && declaredMimeType !== detectedMime) {
    return { valid: false, reason: 'File contents do not match declared MIME type' };
  }
  return {
    valid: true,
    mimeType: detectedMime,
    ext: meta.ext,
    kind: meta.kind,
  };
}

export function validateUploadImage(buffer: Buffer, declaredMimeType: string) {
  const res = validateUploadMedia(buffer, declaredMimeType);
  if (!res.valid) return res;
  if (res.kind !== 'image') {
    return { valid: false as const, reason: 'Expected an image file' };
  }
  return res;
}

export async function uploadMediaObject(params: {
  buffer: Buffer;
  declaredMimeType: string;
  folder: 'logos' | 'covers' | 'banners' | 'videos';
}) {
  const validation = validateUploadMedia(params.buffer, params.declaredMimeType);
  if (!validation.valid) {
    throw new Error(`INVALID_UPLOAD: ${validation.reason}`);
  }

  const bucket = getStorageBucketName();
  const key = `stations/${params.folder}/${randomUUID()}.${validation.ext}`;
  const s3 = getS3Client();

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: params.buffer,
      ContentType: validation.mimeType,
      CacheControl: 'public, max-age=3600',
    })
  );

  const presignedUrl = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 3600 }
  );

  return {
    bucket,
    key,
    kind: validation.kind,
    contentType: validation.mimeType,
    size: params.buffer.length,
    presignedUrl,
    viewUrl: `/api/media/view?key=${encodeURIComponent(key)}`,
  };
}

export async function getPresignedMediaUrl(key: string, expiresIn = 3600): Promise<string> {
  if (!key || key.includes('..') || !key.startsWith('stations/')) {
    throw new Error('INVALID_OBJECT_KEY');
  }
  const s3 = getS3Client();
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: getStorageBucketName(), Key: key }),
    { expiresIn }
  );
}

export async function checkMediaObjectExists(key: string): Promise<boolean> {
  if (!key || key.includes('..') || !key.startsWith('stations/')) {
    return false;
  }
  const s3 = getS3Client();
  try {
    await s3.send(new HeadObjectCommand({ Bucket: getStorageBucketName(), Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function listMediaObjects(prefix = 'stations/') {
  const s3 = getS3Client();
  const res = await s3.send(
    new ListObjectsV2Command({
      Bucket: getStorageBucketName(),
      Prefix: prefix,
      MaxKeys: 20,
    })
  );
  return res.Contents ?? [];
}

export async function deleteMediaObject(key: string) {
  if (!key || key.includes('..') || !key.startsWith('stations/')) {
    throw new Error('INVALID_OBJECT_KEY');
  }
  const s3 = getS3Client();
  await s3.send(new DeleteObjectCommand({ Bucket: getStorageBucketName(), Key: key }));
}
