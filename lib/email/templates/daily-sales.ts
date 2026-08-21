// lib/email/templates/daily-sales.ts

import type { SalesSummary, TopSeller } from "@/features/sales"

type DailySalesTemplateData = {
    date: string
    summary: SalesSummary
    topSellers: TopSeller[]
    csvAttachmentName: string
}

const PLATFORM_LABELS: Record<string, string> = {
    SHOPEE: "Shopee",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    OTHER: "Other",
}

export function buildDailySalesEmailHtml(data: DailySalesTemplateData): string {
    const { date, summary, topSellers, csvAttachmentName } = data

    const sellerRows = topSellers
        .map(
            (seller, i) => `
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <td style="padding: 10px 12px; color: #6b7280;">${i + 1}</td>
          <td style="padding: 10px 12px;">
            <strong>${seller.name}</strong><br>
            <span style="color: #9ca3af; font-size: 12px;">@${seller.username}</span>
          </td>
          <td style="padding: 10px 12px; font-weight: 600;">${seller.totalItems}</td>
          <td style="padding: 10px 12px; font-weight: 600;">₱${seller.totalRevenue.toLocaleString("en-PH")}</td>
          <td style="padding: 10px 12px; font-size: 12px; color: #6b7280;">
            ${Object.entries(seller.platforms)
                    .sort(([, a], [, b]) => b - a)
                    .map(([p, c]) => `${PLATFORM_LABELS[p] ?? p}: ${c}`)
                    .join(", ")}
          </td>
        </tr>
      `
        )
        .join("")

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Daily Sales Report — ${date}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 24px;">
  <div style="max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; padding: 32px;">

    <!-- Header -->
    <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #9ca3af; margin: 0 0 4px;">LiveAdmin</p>
    <h1 style="font-size: 22px; font-weight: 700; color: #111827; margin: 0 0 4px;">Daily Sales Report</h1>
    <p style="color: #6b7280; font-size: 14px; margin: 0 0 32px;">${date}</p>

    <!-- Summary stats -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
      <tr>
        <td style="padding: 16px; border: 1px solid #e5e7eb; text-align: center; width: 25%;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 6px;">Revenue</div>
          <div style="font-size: 22px; font-weight: 700; color: #111827;">₱${summary.totalRevenue.toLocaleString("en-PH")}</div>
        </td>
        <td style="padding: 16px; border: 1px solid #e5e7eb; text-align: center; width: 25%;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 6px;">Sales</div>
          <div style="font-size: 22px; font-weight: 700; color: #111827;">${summary.totalSales}</div>
        </td>
        <td style="padding: 16px; border: 1px solid #e5e7eb; text-align: center; width: 25%;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 6px;">Items</div>
          <div style="font-size: 22px; font-weight: 700; color: #111827;">${summary.totalItems}</div>
        </td>
        <td style="padding: 16px; border: 1px solid #e5e7eb; text-align: center; width: 25%;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 6px;">Freebies</div>
          <div style="font-size: 22px; font-weight: 700; color: #111827;">${summary.totalFreebies}</div>
        </td>
      </tr>
    </table>

    <!-- Top sellers -->
    ${topSellers.length > 0 ? `
    <h2 style="font-size: 14px; font-weight: 600; color: #111827; margin: 0 0 12px; text-transform: uppercase; letter-spacing: 0.08em;">Seller Performance</h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; margin-bottom: 32px;">
      <thead>
        <tr style="background: #f9fafb; border-bottom: 1px solid #e5e7eb;">
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 500;">#</th>
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 500;">Seller</th>
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 500;">Items</th>
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 500;">Revenue</th>
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 500;">Platforms</th>
        </tr>
      </thead>
      <tbody>${sellerRows}</tbody>
    </table>
    ` : ""}

    <!-- Footer -->
    <p style="font-size: 12px; color: #9ca3af; margin: 0;">
      Full sales data is attached as <strong>${csvAttachmentName}</strong>.<br>
      This is an automated report from LiveAdmin.
    </p>

  </div>
</body>
</html>
  `.trim()
}

export function buildDailySalesEmailSubject(date: string, summary: SalesSummary): string {
    return `[LiveAdmin] Daily Sales Report — ${date} — ₱${summary.totalRevenue.toLocaleString("en-PH")} (${summary.totalItems} items)`
}