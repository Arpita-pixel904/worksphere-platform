import crypto from 'crypto';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain',
  'text/csv',
]);

export function createPresignedUpload({
  organizationId,
  taskId,
  fileName,
  mimeType,
  sizeBytes,
}: {
  organizationId: string;
  taskId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}) {
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    const err: any = new Error(`Unsupported file type: ${mimeType}`);
    err.statusCode = 400;
    throw err;
  }
  if (!sizeBytes || sizeBytes <= 0 || sizeBytes > 10 * 1024 * 1024) {
    const err: any = new Error('File size must be between 1 byte and 10MB');
    err.statusCode = 400;
    throw err;
  }

  const sanitizedName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageKey = `tenants/${organizationId}/tasks/${taskId}/${Date.now()}-${sanitizedName}`;
  const signature = crypto
    .createHmac('sha256', process.env.STORAGE_SIGNING_SECRET || 'worksphere-dev-storage-secret')
    .update(storageKey)
    .digest('hex');

  return {
    provider: process.env.STORAGE_PROVIDER || 'sandbox-s3',
    storageKey,
    uploadUrl: `https://storage.sandbox.worksphere.local/upload/${encodeURIComponent(storageKey)}?sig=${signature}`,
    expiresInSeconds: 900,
  };
}