import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.AWS_S3_BUCKET!;
const CDN_DOMAIN = process.env.AWS_CLOUDFRONT_DOMAIN; // optional

/**
 * Generate a presigned URL for direct browser upload to S3.
 * Returns { uploadUrl, key, publicUrl }.
 */
export async function createPresignedUpload(opts: {
  folder: "gallery" | "team" | "blog" | "services";
  filename: string;
  contentType: string;
  maxSizeBytes?: number;
}) {
  const ext = sanitizeExtension(opts.filename);
  const key = `${opts.folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: opts.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  return { uploadUrl, key, publicUrl: toPublicUrl(key) };
}

/**
 * Server-side upload fallback used when browser direct-to-S3 fails due to CORS/CSP/network policy.
 */
export async function uploadBufferToS3(opts: {
  folder: "gallery" | "team" | "blog" | "services";
  filename: string;
  contentType: string;
  body: Buffer;
}) {
  const ext = sanitizeExtension(opts.filename);
  const key = `${opts.folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: opts.body,
      ContentType: opts.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return { key, publicUrl: toPublicUrl(key) };
}

function toPublicUrl(key: string) {
  return CDN_DOMAIN
    ? `https://${CDN_DOMAIN}/${key}`
    : `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

function sanitizeExtension(filename: string) {
  const raw = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safe = raw.replace(/[^a-z0-9]/g, "");
  return safe || "jpg";
}

/**
 * Delete an object from S3 by key.
 */
export async function deleteS3Object(key: string) {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}

/**
 * Extract S3 key from a public URL (CloudFront or direct S3).
 */
export function extractKeyFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    // strip leading slash
    return u.pathname.startsWith("/") ? u.pathname.slice(1) : u.pathname;
  } catch {
    return null;
  }
}
