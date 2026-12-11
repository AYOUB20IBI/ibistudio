import "server-only";
import { Resend } from "resend";

let client: Resend | null | undefined;

function getClient(): Resend | null {
  if (client !== undefined) return client;
  client = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  return client;
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Returns true when the provider accepted the message. Never throws. */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const resend = getClient();
  const from = process.env.EMAIL_FROM;
  if (!resend || !from) {
    console.warn("[email] Resend is not configured; email skipped:", input.subject);
    return false;
  }
  try {
    const { error } = await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });
    if (error) {
      console.error("[email] provider error:", error.name, error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] send failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Minimal branded layout. Every dynamic value must be escaped by the caller. */
export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#F5F5F5;font-family:Inter,Arial,sans-serif;color:#080808">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E5E5E5">
<tr><td style="padding:28px 32px;border-bottom:1px solid #E5E5E5">
<span style="display:inline-block;background:#F50008;color:#fff;font-weight:700;padding:6px 8px;letter-spacing:-0.5px">IB</span>
<span style="font-weight:700;font-size:18px;margin-left:8px">ibistudio<span style="color:#F50008">.</span></span></td></tr>
<tr><td style="padding:32px"><h1 style="font-size:22px;margin:0 0 16px">${title}</h1>${bodyHtml}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #E5E5E5;font-size:12px;color:#666">IBISTUDIO — Créativité. Technologie. Impact.</td></tr>
</table></td></tr></table></body></html>`;
}

export function rows(pairs: Array<[string, string | null | undefined]>): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;border-collapse:collapse">${pairs
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 0;color:#666;width:38%;vertical-align:top;border-bottom:1px solid #F5F5F5">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid #F5F5F5;white-space:pre-wrap">${escapeHtml(String(v))}</td></tr>`,
    )
    .join("")}</table>`;
}
