import { Injectable, OnModuleInit } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import { PrismaService } from '../prisma/prisma.service';

export interface RenderedContent {
  title: string;
  body: string;
  html?: string;
}

@Injectable()
export class TemplatesService implements OnModuleInit {
  private compiledCache = new Map<string, { title: Handlebars.TemplateDelegate; body: Handlebars.TemplateDelegate; html?: Handlebars.TemplateDelegate }>();

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedDefaultTemplates();
  }

  private async seedDefaultTemplates() {
    const defaultTemplates = [
      {
        id: 'order_shipped_v1',
        version: 1,
        category: 'TRANSACTIONAL',
        locale: 'en',
        titleTemplate: 'Your Order #{{orderId}} Has Shipped! 📦',
        bodyTemplate: 'Great news! Your order #{{orderId}} has been shipped via {{carrier}}. Estimated delivery: {{eta}}.',
        htmlTemplate: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; background: #f8fafc;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
              <h2 style="color: #0284c7; margin-top: 0;">Order Shipped! 🚚</h2>
              <p>Hi there,</p>
              <p>Your package for Order <strong>#{{orderId}}</strong> is officially on its way with <strong>{{carrier}}</strong>.</p>
              <div style="background: #e0f2fe; padding: 15px; border-radius: 6px; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #0369a1;"><strong>Carrier:</strong> {{carrier}}</p>
                <p style="margin: 5px 0 0; font-size: 14px; color: #0369a1;"><strong>Estimated Arrival:</strong> {{eta}}</p>
              </div>
              <a href="{{trackingUrl}}" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: bold;">Track Your Order</a>
            </div>
          </div>
        `,
      },
      {
        id: 'security_otp_v1',
        version: 1,
        category: 'SECURITY',
        locale: 'en',
        titleTemplate: '🔐 Security Verification Code: {{otp}}',
        bodyTemplate: 'Your one-time authentication passcode is {{otp}}. This code expires in 10 minutes. Never share this code.',
        htmlTemplate: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; background: #f8fafc;">
            <div style="max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 30px; border-top: 4px solid #ef4444;">
              <h2 style="color: #b91c1c; margin-top: 0;">Security Verification</h2>
              <p>Use the one-time authentication code below to verify your login or transaction:</p>
              <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1e293b; text-align: center; margin: 25px 0; padding: 15px; background: #f1f5f9; border-radius: 6px;">
                {{otp}}
              </div>
              <p style="font-size: 13px; color: #64748b;">This code expires in 10 minutes. If you did not initiate this request, please secure your account immediately.</p>
            </div>
          </div>
        `,
      },
      {
        id: 'flash_sale_v1',
        version: 1,
        category: 'MARKETING',
        locale: 'en',
        titleTemplate: '⚡ Flash Sale! Save up to {{discount}}% today',
        bodyTemplate: 'Exclusive deal on {{category}}! Use code {{promoCode}} at checkout. Expires at {{expiresAt}}.',
        htmlTemplate: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; background: #fdf2f8;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 30px;">
              <h2 style="color: #db2777;">Don't Miss Out! ⚡ {{discount}}% Off</h2>
              <p>Enjoy incredible discounts across all <strong>{{category}}</strong> items today.</p>
              <div style="text-align: center; margin: 20px 0;">
                <span style="border: 2px dashed #db2777; padding: 8px 16px; font-weight: bold; font-size: 18px; color: #be185d;">Code: {{promoCode}}</span>
              </div>
              <p style="font-size: 13px; color: #9d174d;">Offer valid until {{expiresAt}}.</p>
            </div>
          </div>
        `,
      },
      {
        id: 'welcome_user_v1',
        version: 1,
        category: 'TRANSACTIONAL',
        locale: 'en',
        titleTemplate: 'Welcome aboard, {{name}}! 🎉',
        bodyTemplate: 'Welcome to the platform, {{name}}! We are thrilled to have you with us.',
        htmlTemplate: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; background: #f0fdf4;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 30px;">
              <h2 style="color: #16a34a;">Welcome aboard, {{name}}! 🎉</h2>
              <p>We're thrilled to have you here. Get started by setting up your notification preferences!</p>
            </div>
          </div>
        `,
      },
    ];

    for (const t of defaultTemplates) {
      const existing = await this.prisma.template.findUnique({ where: { id: t.id } });
      if (!existing) {
        await this.prisma.template.create({ data: t });
      }
    }
  }

  async render(templateId: string, variables: Record<string, any> = {}, locale = 'en'): Promise<RenderedContent> {
    let compiled = this.compiledCache.get(templateId);

    if (!compiled) {
      const template = await this.prisma.template.findUnique({ where: { id: templateId } });
      if (!template) {
        return {
          title: `Notification (${templateId})`,
          body: JSON.stringify(variables),
        };
      }

      compiled = {
        title: Handlebars.compile(template.titleTemplate),
        body: Handlebars.compile(template.bodyTemplate),
        html: template.htmlTemplate ? Handlebars.compile(template.htmlTemplate) : undefined,
      };
      this.compiledCache.set(templateId, compiled);
    }

    return {
      title: compiled.title(variables),
      body: compiled.body(variables),
      html: compiled.html ? compiled.html(variables) : undefined,
    };
  }

  async getAll() {
    return this.prisma.template.findMany();
  }

  async getById(id: string) {
    return this.prisma.template.findUnique({ where: { id } });
  }
}
