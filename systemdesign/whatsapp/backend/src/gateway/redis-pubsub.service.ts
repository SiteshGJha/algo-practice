import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisSessionValue } from '../../../shared/types/chat.types';

@Injectable()
export class RedisPubSubService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisPubSubService.name);
  private publisher: Redis;
  private subscriber: Redis;
  private redisClient: Redis;

  public readonly nodeId = `gw-node-${process.env.NODE_ID || Math.random().toString(36).substring(2, 9)}`;

  constructor() {
    const redisHost = process.env.REDIS_HOST || 'localhost';
    const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);

    this.redisClient = new Redis({ host: redisHost, port: redisPort, lazyConnect: true });
    this.publisher = new Redis({ host: redisHost, port: redisPort, lazyConnect: true });
    this.subscriber = new Redis({ host: redisHost, port: redisPort, lazyConnect: true });
  }

  onModuleInit() {
    this.logger.log(`Initialized Redis PubSub Service on Node: ${this.nodeId}`);
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
    this.publisher.disconnect();
    this.subscriber.disconnect();
  }

  // --- Session Management ---

  async registerSession(userId: string, socketId: string): Promise<void> {
    const key = `user:session:${userId}`;
    const value: RedisSessionValue = {
      gatewayNodeId: this.nodeId,
      socketId,
      connectedAt: Date.now(),
    };
    await this.redisClient.set(key, JSON.stringify(value), 'EX', 3600); // 1 hour TTL, refreshed via ping
  }

  async removeSession(userId: string): Promise<void> {
    const key = `user:session:${userId}`;
    await this.redisClient.del(key);
  }

  async getSession(userId: string): Promise<RedisSessionValue | null> {
    const key = `user:session:${userId}`;
    const data = await this.redisClient.get(key);
    return data ? JSON.parse(data) : null;
  }

  // --- Presence & Last-Seen ---

  async updatePresence(userId: string, status: 'ONLINE' | 'OFFLINE'): Promise<void> {
    const key = `user:presence:${userId}`;
    const presenceData = {
      status,
      lastSeen: new Date().toISOString(),
    };
    await this.redisClient.hset(key, presenceData);
  }

  // --- Distributed Pub/Sub Routing ---

  async subscribeToNodeChannel(onMessageCallback: (channel: string, message: string) => void) {
    const channel = `gw:node:${this.nodeId}`;
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (chan, msg) => {
      if (chan === channel) {
        onMessageCallback(chan, msg);
      }
    });
    this.logger.log(`Subscribed to node channel: ${channel}`);
  }

  async publishToNodeChannel(targetNodeId: string, payload: any): Promise<number> {
    const channel = `gw:node:${targetNodeId}`;
    return this.publisher.publish(channel, JSON.stringify(payload));
  }
}
