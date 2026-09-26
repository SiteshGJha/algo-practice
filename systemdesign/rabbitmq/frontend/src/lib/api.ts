export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export const WS_BASE = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

export interface SendNotificationPayload {
  userId: string;
  templateId: string;
  channels: string[];
  category: string;
  priority: string;
  dedupKey?: string;
  variables?: Record<string, any>;
  deeplink?: string;
}

export const api = {
  // Send notification
  async sendNotification(payload: SendNotificationPayload, idempotencyKey?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }
    const res = await fetch(`${API_BASE}/v1/notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // Get notification by ID
  async getNotification(id: string) {
    const res = await fetch(`${API_BASE}/v1/notifications/${id}`);
    return res.json();
  },

  // List notifications
  async listNotifications(params: { userId?: string; category?: string; status?: string; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.userId) query.set('userId', params.userId);
    if (params.category) query.set('category', params.category);
    if (params.status) query.set('status', params.status);
    if (params.limit) query.set('limit', params.limit.toString());
    const res = await fetch(`${API_BASE}/v1/notifications?${query.toString()}`);
    return res.json();
  },

  // Templates
  async getTemplates() {
    const res = await fetch(`${API_BASE}/v1/templates`);
    return res.json();
  },

  // RabbitMQ status & topology
  async getRabbitMQStatus() {
    const res = await fetch(`${API_BASE}/v1/rabbitmq/status`);
    return res.json();
  },

  async getRabbitMQTopology() {
    const res = await fetch(`${API_BASE}/v1/rabbitmq/topology`);
    return res.json();
  },

  // User preferences
  async getPreferences(userId: string) {
    const res = await fetch(`${API_BASE}/v1/users/${userId}/preferences`);
    return res.json();
  },

  async updatePreferences(userId: string, prefs: any) {
    const res = await fetch(`${API_BASE}/v1/users/${userId}/preferences`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prefs),
    });
    return res.json();
  },

  // In-app Inbox
  async getInbox(userId: string) {
    const res = await fetch(`${API_BASE}/v1/users/${userId}/inbox`);
    return res.json();
  },

  async markAsRead(userId: string, msgId: string) {
    const res = await fetch(`${API_BASE}/v1/users/${userId}/inbox/${msgId}/read`, {
      method: 'POST',
    });
    return res.json();
  },

  async markAllAsRead(userId: string) {
    const res = await fetch(`${API_BASE}/v1/users/${userId}/inbox/read-all`, {
      method: 'POST',
    });
    return res.json();
  },

  // Dead Letter Queue
  async getDlq() {
    const res = await fetch(`${API_BASE}/v1/dlq`);
    return res.json();
  },

  async replayDlq(id: string) {
    const res = await fetch(`${API_BASE}/v1/dlq/${id}/replay`, {
      method: 'POST',
    });
    return res.json();
  },

  async purgeDlq(id: string) {
    const res = await fetch(`${API_BASE}/v1/dlq/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  // Analytics
  async getAnalytics() {
    const res = await fetch(`${API_BASE}/v1/analytics/metrics`);
    return res.json();
  },
};
