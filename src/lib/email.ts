import nodemailer, { type Transporter } from "nodemailer";
import { money } from "./money";

export const APP_NAME = "Budget Tracker";
export const DEVELOPER = "Alfren Alvaran";

export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

let transport: Transporter | null = null;
function getTransport() {
  if (transport) return transport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST) return null;
  const port = Number(SMTP_PORT || 587);
  transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transport;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends an email. Without SMTP configured it logs the message (dev) instead of failing. */
export async function sendEmail(opts: { to: string; subject: string; html: string; text: string }) {
  const t = getTransport();
  if (!t) {
    console.warn(`[email] SMTP_HOST not set – email not sent. To: ${opts.to} | Subject: ${opts.subject}\n${opts.text}`);
    return { sent: false as const };
  }
  await t.sendMail({ from: process.env.EMAIL_FROM || `${APP_NAME} <no-reply@localhost>`, to: opts.to, subject: opts.subject, html: opts.html, text: opts.text });
  return { sent: true as const };
}

/** Shared branded wrapper (emerald, same as the app). Inline styles for email clients. */
function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f7f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden">
<tr><td style="padding:24px 28px;background:#059669;color:#ffffff;font-size:16px;font-weight:600">${APP_NAME}</td></tr>
<tr><td style="padding:28px">${`<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3">${title}</h1>`}${body}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b">${APP_NAME} · Developed by ${DEVELOPER}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:12px">${label}</a></p>`;

export function resetPasswordEmail(name: string, link: string) {
  const first = esc(name.split(" ")[0] || "there");
  return {
    subject: `Reset your ${APP_NAME} password`,
    html: layout(
      "Reset your password",
      `<p style="margin:0 0 8px;font-size:15px;line-height:1.6">Hi ${first},</p>
<p style="margin:0;font-size:15px;line-height:1.6;color:#475569">We received a request to reset your password. This link works for <strong>1 hour</strong>.</p>
${button(link, "Choose a new password")}
<p style="margin:0;font-size:13px;line-height:1.6;color:#64748b">If you didn’t ask for this, you can safely ignore this email – your password won’t change.</p>`,
    ),
    text: `Hi ${name},\n\nReset your ${APP_NAME} password (link valid for 1 hour):\n${link}\n\nIf you didn't request this, ignore this email.\n\n${APP_NAME} · Developed by ${DEVELOPER}`,
  };
}

export function goalReachedEmail(p: { name: string; goal: string; account: string; target: number; saved: number; link: string }) {
  const first = esc(p.name.split(" ")[0] || "there");
  const goal = esc(p.goal);
  return {
    subject: `🎉 Congratulations! You reached your “${p.goal}” savings goal`,
    html: layout(
      `Congratulations, ${first}! 🎉`,
      `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#475569">You did it – your savings goal <strong style="color:#0f172a">${goal}</strong> is complete. That takes real discipline, and it’s worth celebrating.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px"><tr><td style="padding:18px 20px">
<div style="font-size:12px;color:#047857;text-transform:uppercase;letter-spacing:.06em">Total saved</div>
<div style="font-size:28px;font-weight:700;color:#065f46;margin:2px 0 8px">${esc(money(p.saved))}</div>
<div style="font-size:13px;color:#047857">Target ${esc(money(p.target))} · Kept in ${esc(p.account)}</div>
</td></tr></table>
${button(p.link, "View my savings")}
<p style="margin:0;font-size:13px;line-height:1.6;color:#64748b">Ready for the next one? Set a new goal and keep the momentum going.</p>`,
    ),
    text: `Congratulations, ${p.name}!\n\nYou reached your "${p.goal}" savings goal.\nTotal saved: ${money(p.saved)} (target ${money(p.target)}, kept in ${p.account}).\n\nView your savings: ${p.link}\n\n${APP_NAME} · Developed by ${DEVELOPER}`,
  };
}
