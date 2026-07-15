import * as nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;
let attemptedSmtpInit = false;

function getTransporter(): nodemailer.Transporter | null {
  if (attemptedSmtpInit) return transporter;
  attemptedSmtpInit = true;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

function parseFrom() {
  const raw = process.env.SMTP_FROM || 'Smart Ledger <no-reply@example.com>';
  const match = raw.match(/^(.*)<(.+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, '') || 'Smart Ledger',
      email: match[2].trim(),
    };
  }
  return { name: 'Smart Ledger', email: raw.trim() };
}

/**
 * Sends via Brevo's HTTPS API (port 443) instead of raw SMTP. Many free
 * hosting tiers (e.g. Render's free plan, since Sept 2025) block outbound
 * SMTP ports 25/465/587 entirely — HTTPS is never blocked, so this is the
 * reliable path for a deployed app. Returns false if no BREVO_API_KEY is
 * set, so the caller can fall back to plain SMTP instead.
 */
async function sendViaBrevoApi(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return false;

  const { name, email } = parseFrom();
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name, email },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Brevo API responded ${res.status}: ${body}`);
  }
  return true;
}

/**
 * Sends an email using, in order of preference:
 *  1. Brevo's HTTPS API (BREVO_API_KEY) — works everywhere, including hosts
 *     that block outbound SMTP ports.
 *  2. Plain SMTP (SMTP_HOST/SMTP_USER/SMTP_PASS) — mainly useful for local
 *     development.
 *  3. Console fallback — prints the code to the terminal so the app keeps
 *     working with zero email setup.
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  consoleFallbackMessage: string,
) {
  try {
    const sentViaApi = await sendViaBrevoApi(to, subject, html);
    if (sentViaApi) return;
  } catch (err) {
    console.error('📧 [Smart Ledger] Brevo API send failed, trying SMTP next:', err);
  }

  const t = getTransporter();
  if (!t) {
    console.log(`\n📧 [Smart Ledger] (no email provider configured) ${consoleFallbackMessage}\n`);
    return;
  }

  try {
    const { name, email } = parseFrom();
    await t.sendMail({ from: `"${name}" <${email}>`, to, subject, html });
  } catch (err) {
    console.error('📧 [Smart Ledger] SMTP send failed:', err);
    console.log(`\n📧 [Smart Ledger] (email send failed, fallback) ${consoleFallbackMessage}\n`);
  }
}
