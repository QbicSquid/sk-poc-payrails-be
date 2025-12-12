import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private readonly bucket: string;
  private readonly presignTtl: number;
  private readonly client: S3Client;

  constructor(private readonly config: ConfigService) {
    this.bucket = this.config.get<string>('S3_BUCKET')!;
    this.presignTtl = this.config.get<number>('S3_PRESIGN_TTL_SEC') ?? 900;

    this.client = new S3Client({
      region: this.config.get<string>('S3_REGION'),
      endpoint: this.config.get<string>('S3_ENDPOINT'),
      credentials: {
        accessKeyId: this.config.get<string>('S3_ACCESS_KEY_ID')!,
        secretAccessKey: this.config.get<string>('S3_SECRET_ACCESS_KEY')!,
      },
      forcePathStyle: !!this.config.get<string>('S3_ENDPOINT'),
    });
  }

  async uploadBuffer(params: {
    key: string;
    buffer: Buffer;
    contentType: string;
  }) {
    const { key, buffer, contentType } = params;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    return {
      bucket: this.bucket,
      key,
      contentType,
      size: buffer.length,
    };
  }

  async presign(key: string) {
    const url = await getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
      { expiresIn: this.presignTtl },
    );
    return url;
  }
}
