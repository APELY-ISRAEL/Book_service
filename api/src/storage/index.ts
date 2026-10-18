import { createHash, createHmac, randomUUID } from 'node:crypto';

// ── Object storage (S3-compatible: AWS S3, Cloudflare R2, MinIO, ...) ──
// Files never transit through the API: the client PUTs them directly to the
// bucket with a short-lived presigned URL (AWS Signature V4, query-string
// form), then registers the resulting objectKey. Reads use presigned GET URLs.
//
// Env: S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY,
//      S3_REGION (default "auto", what R2 expects; use the real region on AWS).

export const UPLOAD_URL_TTL_SECONDS = 10 * 60;
export const DOWNLOAD_URL_TTL_SECONDS = 60 * 60;

export const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

interface StorageConfig {
  endpoint: URL;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

function getConfig(): StorageConfig | null {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;
  return {
    endpoint: new URL(S3_ENDPOINT),
    bucket: S3_BUCKET,
    region: process.env.S3_REGION ?? 'auto',
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  };
}

export function isStorageConfigured(): boolean {
  return getConfig() !== null;
}

function requireConfig(): StorageConfig {
  const config = getConfig();
  if (!config) throw new Error('Object storage is not configured (S3_* env variables)');
  return config;
}

// ── SigV4 presigning ──

const encodeRfc3986 = (value: string) =>
  encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

const hmac = (key: string | Buffer, data: string) => createHmac('sha256', key).update(data).digest();

function presign(method: 'GET' | 'PUT' | 'HEAD' | 'DELETE', objectKey: string, expiresIn: number): string {
  const config = requireConfig();
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${config.region}/s3/aws4_request`;

  // Path-style URL: <endpoint>/<bucket>/<key>
  const basePath = config.endpoint.pathname.replace(/\/$/, '');
  const encodedKey = objectKey.split('/').map(encodeRfc3986).join('/');
  const canonicalUri = `${basePath}/${encodeRfc3986(config.bucket)}/${encodedKey}`;
  const host = config.endpoint.host;

  const params: Record<string, string> = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${config.accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresIn),
    'X-Amz-SignedHeaders': 'host',
  };
  const canonicalQuery = Object.keys(params)
    .sort()
    .map((key) => `${encodeRfc3986(key)}=${encodeRfc3986(params[key] ?? '')}`)
    .join('&');

  const canonicalRequest = [method, canonicalUri, canonicalQuery, `host:${host}\n`, 'host', 'UNSIGNED-PAYLOAD'].join('\n');
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    scope,
    createHash('sha256').update(canonicalRequest).digest('hex'),
  ].join('\n');

  const signingKey = hmac(hmac(hmac(hmac(`AWS4${config.secretAccessKey}`, dateStamp), config.region), 's3'), 'aws4_request');
  const signature = createHmac('sha256', signingKey).update(stringToSign).digest('hex');

  return `${config.endpoint.protocol}//${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

// ── Public API ──

/** Build a unique object key under `prefix` (e.g. "avatars/user/<id>"). */
export function buildObjectKey(prefix: string, contentType: string): string {
  const extension = IMAGE_EXTENSIONS[contentType] ?? 'bin';
  return `${prefix}/${randomUUID()}.${extension}`;
}

export function createUploadUrl(objectKey: string, expiresIn = UPLOAD_URL_TTL_SECONDS): string {
  return presign('PUT', objectKey, expiresIn);
}

export function createDownloadUrl(objectKey: string, expiresIn = DOWNLOAD_URL_TTL_SECONDS): string {
  return presign('GET', objectKey, expiresIn);
}

/** Signed URL for `objectKey`, or null when there is no key or storage isn't configured. */
export function resolveObjectUrl(objectKey: string | null | undefined): string | null {
  if (!objectKey || !isStorageConfigured()) return null;
  return createDownloadUrl(objectKey);
}

export interface StoredObjectInfo {
  size: number;
  contentType: string | null;
}

/** Metadata of an uploaded object, or null if it doesn't exist. */
export async function headObject(objectKey: string): Promise<StoredObjectInfo | null> {
  const response = await fetch(presign('HEAD', objectKey, 60), { method: 'HEAD' });
  if (response.status === 404 || response.status === 403) return null;
  if (!response.ok) throw new Error(`Storage HEAD failed with status ${response.status}`);
  return {
    size: Number(response.headers.get('content-length') ?? 0),
    contentType: response.headers.get('content-type'),
  };
}

/** Best-effort delete (a leftover object is harmless; a failed request must not fail the caller). */
export async function deleteObject(objectKey: string): Promise<void> {
  try {
    const response = await fetch(presign('DELETE', objectKey, 60), { method: 'DELETE' });
    if (!response.ok && response.status !== 404) {
      console.warn(`[storage] DELETE ${objectKey} failed with status ${response.status}`);
    }
  } catch (err) {
    console.warn(`[storage] DELETE ${objectKey} failed`, err);
  }
}
