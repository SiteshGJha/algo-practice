import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { MediaService } from '../modules/media/media.service';

@Controller('api/v1/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('presigned-url')
  async getPresignedUrl(@Body() body: { userId: string; contentType: string }) {
    if (!body.userId || !body.contentType) {
      throw new BadRequestException('userId and contentType are required');
    }

    return this.mediaService.generatePresignedUploadUrl(body.userId, body.contentType);
  }
}
