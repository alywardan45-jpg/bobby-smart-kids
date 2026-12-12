import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { CreateBucketCommand, GetObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';

const ALLOWED_MIME_PREFIXES = ['image/', 'audio/', 'video/'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const BLOCKED_MIME_TYPES = new Set(['image/svg+xml', 'text/html', 'application/xhtml+xml']);
const MIME_BY_EXTENSION: Record<string, string[]> = {
  '.png': ['image/png'], '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.webp': ['image/webp'], '.gif': ['image/gif'],
  '.mp3': ['audio/mpeg'], '.wav': ['audio/wav', 'audio/x-wav'], '.ogg': ['audio/ogg'],
  '.mp4': ['video/mp4'], '.webm': ['video/webm'], '.pdf': ['application/pdf'],
};

@Injectable()
export class UploadsService {
  constructor(private readonly prisma: PrismaService) {}

  private configured(): boolean {
    return Boolean(process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY);
  }

  private client(): S3Client {
    return new S3Client({
      endpoint: process.env.S3_ENDPOINT,
      region: process.env.S3_REGION ?? 'us-east-1',
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
      },
      forcePathStyle: true, // MinIO-compatible addressing
    });
  }

  bucket(): string { return process.env.S3_BUCKET ?? 'bobby-uploads'; }

  private bucketEnsured: Promise<void> | null = null;

  /** Creates the bucket on first use (MinIO-compatible), so no separate init container is needed. */
  private ensureBucket(): Promise<void> {
    if (!this.bucketEnsured) {
      this.bucketEnsured = (async () => {
        const client = this.client();
        try {
          await client.send(new HeadBucketCommand({ Bucket: this.bucket() }));
        } catch {
          await client.send(new CreateBucketCommand({ Bucket: this.bucket() })).catch(() => undefined);
        }
      })();
    }
    return this.bucketEnsured;
  }

  async status(): Promise<'up' | 'down' | 'not-configured'> {
    if (!this.configured()) return 'not-configured';
    try {
      const { ListBucketsCommand } = await import('@aws-sdk/client-s3');
      await this.client().send(new ListBucketsCommand({}));
      return 'up';
    } catch { return 'down'; }
  }

  async presign(user: TokenPayload, dto: { fileName: string; mimeType: string; sizeBytes: number; purpose?: string }) {
    const mime = dto.mimeType.toLowerCase();
    if (BLOCKED_MIME_TYPES.has(mime) || (!ALLOWED_MIME_PREFIXES.some((p) => mime.startsWith(p)) && mime !== 'application/pdf')) {
      throw new BadRequestException('Only image, audio, video, or PDF uploads are allowed (SVG/HTML are not accepted)');
    }
    const ext = dto.fileName.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? '';
    const allowedForExt = MIME_BY_EXTENSION[ext];
    if (!allowedForExt || !allowedForExt.includes(mime)) {
      throw new BadRequestException('File extension and declared MIME type do not match an allowed type');
    }
    if (!Number.isInteger(dto.sizeBytes) || dto.sizeBytes <= 0 || dto.sizeBytes > MAX_SIZE_BYTES) {
      throw new BadRequestException('sizeBytes must be between 1 and 10485760 (10 MB)');
    }
    if (!this.configured()) {
      throw new BadRequestException('Object storage is not configured (set S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY)');
    }
    const safeName = dto.fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80) || 'file';
    const key = `${dto.purpose ?? 'story-cover'}/${randomUUID()}-${safeName}`;
    await this.ensureBucket();
    const uploadUrl = await getSignedUrl(this.client(), new PutObjectCommand({
      Bucket: this.bucket(), Key: key, ContentType: dto.mimeType, ContentLength: dto.sizeBytes,
    }), { expiresIn: 600 });
    const file = await this.prisma.uploadedFile.create({
      data: { key, mimeType: dto.mimeType, sizeBytes: dto.sizeBytes, purpose: dto.purpose ?? 'story-cover', uploadedBy: user.sub },
    });
    return { id: file.id, key, uploadUrl, expiresInSeconds: 600, bucket: this.bucket() };
  }

  async presignDownload(key: string, user?: TokenPayload) {
    if (!this.configured()) throw new BadRequestException('Object storage is not configured');
    const record = await this.prisma.uploadedFile.findUnique({ where: { key } });
    if (!record) throw new BadRequestException('Uploaded file not found');
    const staff = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'].includes(user?.role ?? '');
    const owner = user && record.uploadedBy === user.sub;
    if (!staff && !owner) {
      throw new ForbiddenException('You do not have access to this file');
    }
    const url = await getSignedUrl(this.client(), new GetObjectCommand({ Bucket: this.bucket(), Key: key }), { expiresIn: 3600 });
    return { key, downloadUrl: url, expiresInSeconds: 3600 };
  }

  list() {
    return this.prisma.uploadedFile.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }
}
