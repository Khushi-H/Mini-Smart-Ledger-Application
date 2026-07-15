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

async function sendViaBrevoApi(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.log('📧 [Smart Ledger] BREVO_API_KEY not set — skipping Brevo API, trying SMTP next');
    return false;
  }

  const { name, email } = parseFrom();
  console.log(`📧 [Smart Ledger] Attempting to send via Brevo API → to: ${to}, from: ${email}`);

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

  const bodyText = await res.text();

  if (!res.ok) {
    throw new Error(`Brevo API responded ${res.status}: ${bodyText}`);
  }

  console.log(`📧 [Smart Ledger] Brevo API accepted the email. Response: ${bodyText}`);
  return true;
}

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
    console.log(`📧 [Smart Ledger] SMTP accepted the email to ${to}`);
  } catch (err) {
    console.error('📧 [Smart Ledger] SMTP send failed:', err);
    console.log(`\n📧 [Smart Ledger] (email send failed, fallback) ${consoleFallbackMessage}\n`);
  }
}
