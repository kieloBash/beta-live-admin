// lib/email/mailer.ts

/**
 * Email sending placeholder.
 *
 * TODO: Replace this with a real email provider when ready.
 * Recommended options:
 *   - Resend (https://resend.com) — npm install resend
 *   - Nodemailer with Gmail/SMTP
 *   - SendGrid
 *
 * Example with Resend:
 *   import { Resend } from "resend"
 *   const resend = new Resend(process.env.RESEND_API_KEY)
 *   await resend.emails.send({ from, to, subject, html, attachments })
 */

export type EmailAttachment = {
    filename: string
    content: string // base64 or raw string
    contentType: string
}

export type SendEmailOptions = {
    to: string[]
    subject: string
    html: string
    attachments?: EmailAttachment[]
}

export async function sendEmail(options: SendEmailOptions): Promise<void> {
    // TODO: implement with real email provider
    console.log("[mailer] sendEmail called (not yet implemented)")
    console.log("[mailer] To:", options.to.join(", "))
    console.log("[mailer] Subject:", options.subject)
    console.log("[mailer] Attachments:", options.attachments?.map((a) => a.filename).join(", ") ?? "none")
}