import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

// ─── Config from environment (Lazy Loaded) ──────────────────────────────────────────────────
let s3: S3Client | null = null;
let r2Initialized = false;
let R2_ENABLED = false;
let R2_BUCKET_NAME = '';

function initR2() {
  if (r2Initialized) return;
  r2Initialized = true;
  
  const R2_ACCOUNT_ID      = process.env.R2_ACCOUNT_ID      || '';
  const R2_ACCESS_KEY_ID   = process.env.R2_ACCESS_KEY_ID   || '';
  const R2_SECRET_KEY      = process.env.R2_SECRET_ACCESS_KEY || '';
  R2_BUCKET_NAME           = process.env.R2_BUCKET_NAME     || 'anime-api-cache';

  R2_ENABLED = !!(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_KEY);

  if (R2_ENABLED) {
    s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_KEY,
      },
    });
    console.log('[R2 Cache] Connected to Cloudflare R2');
  } else {
    console.log('[R2 Cache] Disabled — set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY in env to enable');
  }
}

// ─── Get cached JSON from R2 ──────────────────────────────────────────────────
export async function getCache<T = unknown>(key: string): Promise<T | null> {
  initR2();
  if (!s3 || !R2_ENABLED) return null;
  try {
    const cmd = new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: `${key}.json` });
    const res = await s3.send(cmd);
    const body = await res.Body?.transformToString('utf-8');
    if (!body) return null;
    return JSON.parse(body) as T;
  } catch (err: any) {
    // NoSuchKey means cache miss — this is normal, not an error
    if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    console.error(`[R2 Cache] GET error for "${key}":`, err?.message);
    return null;
  }
}

// ─── Save JSON to R2 (non-blocking) ──────────────────────────────────────────
export function setCache(key: string, data: unknown): void {
  initR2();
  if (!s3 || !R2_ENABLED) return;
  // Fire and forget — do not await, never block the response
  s3.send(new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: `${key}.json`,
    Body: JSON.stringify(data),
    ContentType: 'application/json',
  })).then(() => {
    console.log(`[R2 Cache] Saved "${key}.json"`);
  }).catch((err: any) => {
    console.error(`[R2 Cache] PUT error for "${key}":`, err?.message);
  });
}
