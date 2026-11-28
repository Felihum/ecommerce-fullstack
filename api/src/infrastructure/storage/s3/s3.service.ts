import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { StorageServiceInterface } from '../contracts/storage.service';
import { EnvSchema } from '@config/env.schema';

export class S3StorageService implements StorageServiceInterface{
  private readonly bucket = EnvSchema.S3_BUCKET_NAME;

  constructor(
    private readonly s3Client: S3Client,
  ) {}

  async upload(
    key: string,
    file: Buffer,
    contentType: string,
  ): Promise<string> {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file,
        ContentType: contentType,
      }),
    );

    const completePath = EnvSchema.S3_PUBLIC_ENDPOINT + "/" + EnvSchema.S3_BUCKET_NAME + "/" + key
    return completePath
  }

  async delete(key: string): Promise<void> {
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}