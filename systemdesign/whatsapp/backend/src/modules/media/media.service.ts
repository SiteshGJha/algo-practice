import { Injectable, Logger } from '@nestjs/common';
import * as AWS from 'aws-sdk';

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private readonly s3: AWS.S3;
  private readonly bucketName = process.env.S3_BUCKET_NAME || 'whatsapp-media-bucket';

  constructor() {
    this.s3 = new AWS.S3({
      region: process.env.AWS_REGION || 'us-east-1',
      signatureVersion: 'v4',
    });
  }

  async generatePresignedUploadUrl(
    userId: string,
    contentType: string,
  ): Promise<{ mediaId: string; uploadUrl: string; expiresInSeconds: number }> {
    const mediaId = `med_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const key = `uploads/${userId}/${mediaId}`;
    const expiresInSeconds = 900; // 15 minutes

    const uploadUrl = await this.s3.getSignedUrlPromise('putObject', {
      Bucket: this.bucketName,
      Key: key,
      ContentType: contentType,
      Expires: expiresInSeconds,
    });

    this.logger.log(`Generated pre-signed upload URL for user ${userId}, mediaId ${mediaId}`);

    return {
      mediaId,
      uploadUrl,
      expiresInSeconds,
    };
  }
}
