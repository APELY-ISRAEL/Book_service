import { headObject, IMAGE_EXTENSIONS } from '../storage/index.js';
import { AppError } from '../lib/errors.js';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Validate a signed-upload request (step 1) for an image. */
export function assertImageUpload(contentType: string, sizeBytes: number, maxBytes = MAX_IMAGE_BYTES): void {
  if (!IMAGE_EXTENSIONS[contentType]) {
    throw new AppError('Only JPEG, PNG and WebP images are allowed', 400);
  }
  if (sizeBytes > maxBytes) {
    throw new AppError(`Image must be ${Math.floor(maxBytes / 1024 / 1024)} MB or less`, 400);
  }
}

/**
 * Check an uploaded object before registering it (step 3): it must live under
 * the caller's prefix (no hijacking someone else's key), exist, and respect
 * the size/type limits (the presigned PUT can't enforce them).
 */
export async function assertUploadedImage(objectKey: string, expectedPrefix: string, maxBytes = MAX_IMAGE_BYTES): Promise<void> {
  if (!objectKey.startsWith(`${expectedPrefix}/`) || objectKey.includes('..')) {
    throw new AppError('Invalid objectKey', 400);
  }
  const info = await headObject(objectKey);
  if (!info) throw new AppError('Uploaded file not found — upload it before registering it', 400);
  if (info.size > maxBytes) throw new AppError('Uploaded file is too large', 400);
  if (info.contentType && !IMAGE_EXTENSIONS[info.contentType]) {
    throw new AppError('Uploaded file must be a JPEG, PNG or WebP image', 400);
  }
}
