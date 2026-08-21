// lib/email/daily-report.ts

import { getSettings } from "@/features/settings/services/setting.service"
import { getSalesSummary, getTopSellers, exportSalesCSV } from "@/features/sales/services/sale.service"
import { buildDailySalesEmailHtml, buildDailySalesEmailSubject } from "./templates/daily-sales"
import { sendEmail } from "./mailer"
import { formatBusinessDate, manilaBusinessDate } from "@/lib/utils/timezone"

/**
 * Assembles and sends the daily sales report email.
 *
 * Call this from a scheduled job (e.g. Vercel Cron) at the configured send time.
 *
 * Example cron route: app/api/cron/daily-report/route.ts
 *   export async function GET(request: NextRequest) {
 *     const secret = request.headers.get("authorization")
 *     if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
 *       return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
 *     }
 *     await sendDailyReport()
 *     return NextResponse.json({ ok: true })
 *   }
 *
 * Example vercel.json:
 *   {
 *     "crons": [{ "path": "/api/cron/daily-report", "schedule": "59 23 * * *" }]
 *   }
 */
export async function sendDailyReport(): Promise<void> {
    const settings = await getSettings()

    if (!settings.daily_email_enabled) {
        console.log("[daily-report] Daily email is disabled — skipping")
        return
    }

    const recipients = settings.daily_email_recipients
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)

    if (recipients.length === 0) {
        console.log("[daily-report] No recipients configured — skipping")
        return
    }

    const today = new Date()
    const todayDate = formatBusinessDate(today)
    const dateLabel = manilaBusinessDate(today).toLocaleDateString("en-PH", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    })

    // Fetch today's data
    const [summary, topSellers, csv] = await Promise.all([
        getSalesSummary({ dateFrom: todayDate, dateTo: todayDate }),
        getTopSellers({ dateFrom: todayDate, dateTo: todayDate }),
        exportSalesCSV({ dateFrom: todayDate, dateTo: todayDate }),
    ])

    const csvFilename = `sales-${todayDate}.csv`

    const html = buildDailySalesEmailHtml({
        date: dateLabel,
        summary,
        topSellers,
        csvAttachmentName: csvFilename,
    })

    const subject = buildDailySalesEmailSubject(dateLabel, summary)

    await sendEmail({
        to: recipients,
        subject,
        html,
        attachments: [
            {
                filename: csvFilename,
                content: csv,
                contentType: "text/csv",
            },
        ],
    })

    console.log(`[daily-report] Report sent to: ${recipients.join(", ")}`)
}