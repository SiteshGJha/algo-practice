import { Controller, Post, Body, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';

@Controller('api/v1/auth')
export class AuthController {
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { phoneNumber: string }) {
    if (!body.phoneNumber) {
      throw new BadRequestException('Phone number is required');
    }

    // Mock login returning JWT and user profile details
    return {
      success: true,
      userId: `usr_${body.phoneNumber.replace(/\D/g, '')}`,
      accessToken: `mock_jwt_token_${Date.now()}`,
      displayName: `User (${body.phoneNumber})`,
    };
  }
}
