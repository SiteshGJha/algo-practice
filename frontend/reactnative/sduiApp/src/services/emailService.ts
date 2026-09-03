export interface EmailReportParams {
  toEmail: string;
  templateName: 'STOCK_SUMMARY_TEMPLATE' | 'PORTFOLIO_ALERT_TEMPLATE';
  stocks: Array<{ symbol: string; price: number; change: string }>;
}

export async function sendEmailWithTemplate(params: EmailReportParams): Promise<{ success: boolean; message: string }> {
  console.log(`[EmailService] Formatting HTML template '${params.templateName}' for recipient ${params.toEmail}...`);

  const templateHtml = `
    <html>
      <body style="font-family: sans-serif; background: #0f172a; color: #fff; padding: 20px;">
        <h2>FinPortal Mobile Stock Summary</h2>
        <p>Report compiled for: ${params.toEmail}</p>
        <ul>
          ${params.stocks.map((s) => `<li><strong>${s.symbol}</strong>: $${s.price} (${s.change})</li>`).join('')}
        </ul>
      </body>
    </html>
  `;

  // Simulate network dispatch delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  return {
    success: true,
    message: `HTML Template email dispatched successfully to ${params.toEmail}!`,
  };
}
