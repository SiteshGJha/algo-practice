export interface StockDigestData {
  recipientName: string;
  recipientEmail: string;
  reportTitle: string;
  featuredStocks: Array<{
    symbol: string;
    company: string;
    price: number;
    changePercent: number;
  }>;
}

export function generateStockReportEmailTemplate(data: StockDigestData): string {
  const stockRowsHtml = data.featuredStocks
    .map(
      (s) => `
    <tr style="border-bottom: 1px solid #334155;">
      <td style="padding: 12px; color: #f8fafc; font-weight: bold;">${s.symbol}</td>
      <td style="padding: 12px; color: #94a3b8;">${s.company}</td>
      <td style="padding: 12px; color: #f8fafc; text-align: right;">$${s.price.toFixed(2)}</td>
      <td style="padding: 12px; text-align: right; color: ${s.changePercent >= 0 ? '#10b981' : '#ef4444'}; font-weight: bold;">
        ${s.changePercent >= 0 ? '+' : ''}${s.changePercent.toFixed(2)}%
      </td>
    </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${data.reportTitle}</title>
</head>
<body style="background-color: #0f172a; font-family: sans-serif; margin: 0; padding: 20px; color: #f8fafc;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
    <div style="border-bottom: 2px solid #3b82f6; padding-bottom: 16px; margin-bottom: 24px;">
      <h1 style="color: #3b82f6; margin: 0; font-size: 24px;">📈 FinPortal Market Daily</h1>
      <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 14px;">Automated Financial Intelligence</p>
    </div>

    <p style="font-size: 16px; color: #e2e8f0;">Hello <strong>${data.recipientName}</strong>,</p>
    <p style="font-size: 14px; color: #94a3b8; line-height: 1.5;">
      Here is your custom daily financial stock report. Market update compiled for ${data.recipientEmail}.
    </p>

    <h3 style="color: #f8fafc; font-size: 18px; margin-top: 24px;">Featured Stock Watchlist</h3>
    <table style="width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px;">
      <thead>
        <tr style="background-color: #0f172a; color: #94a3b8; text-align: left;">
          <th style="padding: 10px;">Symbol</th>
          <th style="padding: 10px;">Company</th>
          <th style="padding: 10px; text-align: right;">Price</th>
          <th style="padding: 10px; text-align: right;">24h Change</th>
        </tr>
      </thead>
      <tbody>
        ${stockRowsHtml}
      </tbody>
    </table>

    <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #334155; text-align: center; color: #64748b; font-size: 12px;">
      <p>© 2026 FinPortal Financial Services. All audit logs tracked under ISO-27001 standard.</p>
    </div>
  </div>
</body>
</html>
  `;
}
