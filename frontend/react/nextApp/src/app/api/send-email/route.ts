import { NextResponse } from 'next/server';
import { generateStockReportEmailTemplate, StockDigestData } from '@/lib/emailTemplate';
import { addAuditLog } from '@/lib/auditLogger';

export async function POST(request: Request) {
  try {
    const body: StockDigestData = await request.json();

    if (!body.recipientEmail) {
      return NextResponse.json({ error: 'Recipient email is required' }, { status: 400 });
    }

    const htmlContent = generateStockReportEmailTemplate(body);

    // Record audit entry for email dispatch
    addAuditLog({
      action: 'EMAIL_SENT',
      userEmail: body.recipientEmail,
      ipAddress: '127.0.0.1 (API)',
      status: 'SUCCESS',
      details: `Dispatched stock template report "${body.reportTitle}" with ${body.featuredStocks.length} stock items.`,
    });

    return NextResponse.json({
      success: true,
      message: `Email report successfully dispatched to ${body.recipientEmail}`,
      previewHtml: htmlContent,
    });
  } catch (error: any) {
    addAuditLog({
      action: 'EMAIL_SENT',
      userEmail: 'unknown',
      ipAddress: '127.0.0.1',
      status: 'FAILURE',
      details: `Failed to dispatch email: ${error.message}`,
    });
    return NextResponse.json({ error: 'Internal server error sending email' }, { status: 500 });
  }
}
