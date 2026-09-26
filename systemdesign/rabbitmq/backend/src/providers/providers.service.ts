import { Injectable, Logger } from '@nestjs/common';

export interface ProviderResult {
  success: boolean;
  status: 'DELIVERED' | 'SENT' | 'FAILED' | 'THROTTLED';
  provider: string;
  response: string;
  receipt?: string;
  isTransient?: boolean;
}

@Injectable()
export class ProvidersService {
  private readonly logger = new Logger(ProvidersService.name);

  /**
   * Push Provider (APNs / FCM)
   */
  async sendPush(
    deviceToken: string,
    payload: { title: string; body: string; data?: Record<string, any>; collapseId?: string },
    simulateOptions?: { failWith503?: boolean; failWithInvalidToken?: boolean },
  ): Promise<ProviderResult> {
    const providerName = deviceToken.startsWith('apns') ? 'APNs' : 'FCM';
    this.logger.log(`Dispatching Push to ${providerName} (Token: ${deviceToken.substring(0, 12)}...)`);

    // Simulated failure injection
    if (simulateOptions?.failWith503) {
      return {
        success: false,
        status: 'THROTTLED',
        provider: providerName,
        response: `503 Service Unavailable - ${providerName} gateway overloaded`,
        isTransient: true,
      };
    }

    if (simulateOptions?.failWithInvalidToken) {
      return {
        success: false,
        status: 'FAILED',
        provider: providerName,
        response: `400 BadDeviceToken - Device token revoked or unregistered`,
        isTransient: false,
      };
    }

    // Realistic network latency simulation (20-60ms)
    await new Promise((r) => setTimeout(r, 40));

    const receipt = `push_${providerName.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    return {
      success: true,
      status: 'DELIVERED',
      provider: providerName,
      response: `200 OK - Message accepted with collapseKey: ${payload.collapseId || 'none'}`,
      receipt,
    };
  }

  /**
   * Email Provider (AWS SES)
   */
  async sendEmail(
    to: string,
    subject: string,
    html: string,
    text: string,
    simulateOptions?: { failWith503?: boolean },
  ): Promise<ProviderResult> {
    this.logger.log(`Dispatching Email via SES to <${to}> Subject: "${subject}"`);

    if (simulateOptions?.failWith503) {
      return {
        success: false,
        status: 'FAILED',
        provider: 'SES',
        response: '429 ThrottlingException - Rate limit exceeded on SES outbound IP',
        isTransient: true,
      };
    }

    await new Promise((r) => setTimeout(r, 60));

    const sesMessageId = `0100018-${Math.random().toString(36).substring(2, 10)}-000000`;
    return {
      success: true,
      status: 'SENT',
      provider: 'SES',
      response: `250 OK - SES MessageId: ${sesMessageId}`,
      receipt: sesMessageId,
    };
  }

  /**
   * SMS Provider (Twilio)
   */
  async sendSms(
    phoneNumber: string,
    body: string,
    simulateOptions?: { failWith503?: boolean },
  ): Promise<ProviderResult> {
    this.logger.log(`Dispatching SMS via Twilio to ${phoneNumber}`);

    if (simulateOptions?.failWith503) {
      return {
        success: false,
        status: 'FAILED',
        provider: 'Twilio',
        response: '504 Gateway Timeout from SMS downstream aggregator',
        isTransient: true,
      };
    }

    await new Promise((r) => setTimeout(r, 50));

    // Calculate GSM 160-character segments
    const segments = Math.ceil(body.length / 160) || 1;
    const sid = `SM${Math.random().toString(36).substring(2, 12).toUpperCase()}`;

    return {
      success: true,
      status: 'DELIVERED',
      provider: 'Twilio',
      response: `201 Created - Twilio SID: ${sid} (${segments} segment${segments > 1 ? 's' : ''})`,
      receipt: sid,
    };
  }
}
