import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChannelType, NotificationCategory, DevicePlatform } from '../common/types';
import { v4 as uuidv4 } from 'uuid';

export interface ATCResult {
  allowed: boolean;
  reason?: string;
  inQuietHours?: boolean;
  scheduledTime?: string;
  activeChannels: ChannelType[];
}

@Injectable()
export class PreferencesService {
  // In-memory frequency counters (for Redis emulation: key = "cap:{userId}:{category}:{date}")
  private frequencyCounters = new Map<string, number>();

  constructor(private prisma: PrismaService) {}

  async getPreferences(userId: string) {
    let pref = await this.prisma.userPreference.findUnique({ where: { userId } });
    if (!pref) {
      pref = await this.prisma.userPreference.create({
        data: {
          userId,
          pushEnabled: true,
          emailEnabled: true,
          smsEnabled: true,
          inAppEnabled: true,
          marketingEnabled: true,
          transactionalEnabled: true,
          securityEnabled: true,
          quietHoursStart: '22:00',
          quietHoursEnd: '08:00',
          timezone: 'Asia/Kolkata',
          locale: 'en-US',
          frequencyCapMarketing: 5,
        },
      });
    }
    return pref;
  }

  async updatePreferences(userId: string, update: any) {
    await this.getPreferences(userId);
    return this.prisma.userPreference.update({
      where: { userId },
      data: update,
    });
  }

  async registerDevice(
    userId: string,
    deviceId: string,
    platform: DevicePlatform,
    pushToken: string,
  ) {
    const existing = await this.prisma.deviceToken.findFirst({ where: { userId, deviceId } });
    if (existing) {
      return this.prisma.deviceToken.update({
        where: { id: existing.id },
        data: {
          pushToken,
          platform,
          isActive: true,
        },
      });
    }
    return this.prisma.deviceToken.create({
      data: {
        id: uuidv4(),
        userId,
        deviceId,
        platform,
        pushToken,
        isActive: true,
      },
    });
  }

  async revokeDeviceToken(tokenString: string) {
    await this.prisma.deviceToken.updateMany({
      where: { pushToken: tokenString },
      data: { isActive: false },
    });
  }

  async getActiveDevices(userId: string) {
    return this.prisma.deviceToken.findMany({ where: { userId, isActive: true } });
  }

  /**
   * Air Traffic Control (ATC) evaluation
   */
  async evaluateATC(
    userId: string,
    category: NotificationCategory,
    requestedChannels: ChannelType[],
  ): Promise<ATCResult> {
    const prefs = await this.getPreferences(userId);

    // 1. Transactional & Security bypass marketing opt-outs & quiet hours
    const isUrgent = category === NotificationCategory.SECURITY || category === NotificationCategory.TRANSACTIONAL;

    // 2. Check category enablement
    if (category === NotificationCategory.MARKETING && !prefs.marketingEnabled) {
      return { allowed: false, reason: 'User has opted out of Marketing notifications', activeChannels: [] };
    }

    // 3. Frequency capping (Marketing only)
    if (category === NotificationCategory.MARKETING) {
      const todayStr = new Date().toISOString().split('T')[0];
      const capKey = `cap:${userId}:${category}:${todayStr}`;
      const count = this.frequencyCounters.get(capKey) || 0;

      if (count >= prefs.frequencyCapMarketing) {
        return {
          allowed: false,
          reason: `Marketing frequency cap reached (${count}/${prefs.frequencyCapMarketing} per day)`,
          activeChannels: [],
        };
      }
      this.frequencyCounters.set(capKey, count + 1);
    }

    // 4. Quiet Hours evaluation (non-urgent notifications)
    let inQuietHours = false;
    let scheduledTime: string | undefined;

    if (!isUrgent && prefs.quietHoursStart && prefs.quietHoursEnd) {
      inQuietHours = this.checkInQuietHours(prefs.quietHoursStart, prefs.quietHoursEnd, prefs.timezone);
      if (inQuietHours) {
        scheduledTime = prefs.quietHoursEnd;
      }
    }

    // 5. Filter active channels by user preferences
    const activeChannels = requestedChannels.filter((ch) => {
      if (ch === ChannelType.PUSH) return prefs.pushEnabled;
      if (ch === ChannelType.EMAIL) return prefs.emailEnabled;
      if (ch === ChannelType.SMS) return prefs.smsEnabled;
      if (ch === ChannelType.IN_APP) return prefs.inAppEnabled;
      return true;
    });

    if (activeChannels.length === 0) {
      return {
        allowed: false,
        reason: 'All requested channels are disabled in user preferences',
        activeChannels: [],
      };
    }

    return {
      allowed: true,
      inQuietHours,
      scheduledTime,
      activeChannels,
    };
  }

  private checkInQuietHours(start: string, end: string, timezone: string): boolean {
    try {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        timeZone: timezone,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      });

      if (start > end) {
        return timeString >= start || timeString < end;
      } else {
        return timeString >= start && timeString < end;
      }
    } catch {
      return false;
    }
  }
}
