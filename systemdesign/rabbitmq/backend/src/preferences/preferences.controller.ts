import { Controller, Get, Put, Post, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { PreferencesService } from './preferences.service';
import { DevicePlatform } from '../common/types';

@ApiTags('Users')
@Controller('v1/users')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get(':id/preferences')
  @ApiOperation({
    summary: 'Get user notification preferences and quiet hours',
    description: 'Retrieves opt-in channel toggles, marketing enablement, quiet hours start/end, timezone, and frequency caps.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID (e.g. u_1293847)' })
  @ApiResponse({ status: 200, description: 'User preferences' })
  async getPreferences(@Param('id') id: string) {
    return this.preferencesService.getPreferences(id);
  }

  @Put(':id/preferences')
  @ApiOperation({
    summary: 'Update user notification preferences',
    description: 'Updates channel enablement, quiet hours, timezone, or frequency caps.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  @ApiBody({
    description: 'Updated preference fields',
    schema: {
      type: 'object',
      properties: {
        pushEnabled: { type: 'boolean' },
        emailEnabled: { type: 'boolean' },
        smsEnabled: { type: 'boolean' },
        inAppEnabled: { type: 'boolean' },
        marketingEnabled: { type: 'boolean' },
        quietHoursStart: { type: 'string', example: '22:00' },
        quietHoursEnd: { type: 'string', example: '08:00' },
        timezone: { type: 'string', example: 'Asia/Kolkata' },
        frequencyCapMarketing: { type: 'number', example: 5 },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Updated preferences' })
  async updatePreferences(@Param('id') id: string, @Body() update: any) {
    return this.preferencesService.updatePreferences(id, update);
  }

  @Get(':id/devices')
  @ApiOperation({
    summary: 'List active registered push devices',
    description: 'Returns active device tokens for the user.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  async getDevices(@Param('id') id: string) {
    return this.preferencesService.getActiveDevices(id);
  }

  @Post(':id/devices')
  @ApiOperation({
    summary: 'Register mobile device push token',
    description: 'Registers or rotates APNs / FCM push token for a device.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['deviceId', 'platform', 'pushToken'],
      properties: {
        deviceId: { type: 'string', example: 'device-iphone-15' },
        platform: { type: 'string', enum: ['IOS', 'ANDROID', 'WEB'], example: 'IOS' },
        pushToken: { type: 'string', example: 'apns_token_base64=' },
      },
    },
  })
  async registerDevice(
    @Param('id') id: string,
    @Body() body: { deviceId: string; platform: DevicePlatform; pushToken: string },
  ) {
    return this.preferencesService.registerDevice(id, body.deviceId, body.platform, body.pushToken);
  }

  @Delete(':id/devices/:token')
  @ApiOperation({
    summary: 'Revoke device push token',
    description: 'Revokes push token on app uninstall or permanent delivery failure.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  @ApiParam({ name: 'token', description: 'Push token string' })
  async revokeDevice(@Param('token') token: string) {
    await this.preferencesService.revokeDeviceToken(token);
    return { success: true, revoked: token };
  }
}
