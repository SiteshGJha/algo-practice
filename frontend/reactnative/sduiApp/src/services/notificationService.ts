export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  timestamp: string;
}

type NotificationListener = (notification: InAppNotification) => void;

class NotificationService {
  private listeners: NotificationListener[] = [];
  private history: InAppNotification[] = [];

  constructor() {
    // Initial demo notification
    this.history.push({
      id: 'init-1',
      title: 'Market Alert: NVDA +3.5%',
      body: 'NVIDIA has surpassed $720 target price.',
      type: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
    });
  }

  public subscribe(listener: NotificationListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public sendInAppNotification(title: string, body: string, type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT' = 'INFO') {
    const notification: InAppNotification = {
      id: `notif-${Date.now()}`,
      title,
      body,
      type,
      timestamp: new Date().toLocaleTimeString(),
    };
    this.history.unshift(notification);
    this.listeners.forEach((l) => l(notification));
  }

  public async triggerPushNotification(title: string, body: string) {
    console.log(`[PushNotification Mock] Triggered native push: "${title}" - ${body}`);
    this.sendInAppNotification(`🔔 Push Received: ${title}`, body, 'ALERT');
  }

  public getHistory(): InAppNotification[] {
    return this.history;
  }
}

export const notificationService = new NotificationService();
