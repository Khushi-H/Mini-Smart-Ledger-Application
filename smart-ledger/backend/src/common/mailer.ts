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

function base64UrlEncode(str: string) {
  return Buffer.from(str, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function getGmailAccessToken(): Promise<string | null> {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN } = process.env;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN) return null;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GMAIL_CLIENT_ID,
      client_secret: GMAIL_CLIENT_SECRET,
      refresh_token: GMAIL_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`Gmail token refresh failed ${res.status}: ${bodyText}`);
  }
  const data = JSON.parse(bodyText);
  return data.access_token as string;
}

/**
 * Sends via the Gmail REST API (HTTPS, port 443) using OAuth2 — the email
 * genuinely originates from Google's own infrastructure (your real Gmail
 * account), so it doesn't hit the "unusual rate from unrecognized domain"
 * deferrals that a third-party relay's shared sending domain can trigger.
 * Free, no domain required, works fine on hosts that block SMTP ports.
 */
async function sendViaGmailApi(to: string, subject: string, html: string): Promise<boolean> {
  const accessToken = await getGmailAccessToken();
  if (!accessToken) {
    console.log('📧 [Smart Ledger] Gmail API not configured — trying Brevo next');
    return false;
  }

  const { name } = parseFrom();
  const senderEmail = process.env.GMAIL_SENDER || parseFrom().email;

  const rawMessage = [
    `From: "${name}" <${senderEmail}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    '',
    html,
  ].join('\r\n');

  console.log(`📧 [Smart Ledger] Attempting to send via Gmail API → to: ${to}, from: ${senderEmail}`);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: base64UrlEncode(rawMessage) }),
  });

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`Gmail API responded ${res.status}: ${bodyText}`);
  }

  console.log(`📧 [Smart Ledger] Gmail API accepted the email. Response: ${bodyText}`);
  return true;
}

async function sendViaBrevoApi(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.log('📧 [Smart Ledger] BREVO_API_KEY not set — trying SMTP next');
    return false;
  }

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

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`Brevo API responded ${res.status}: ${bodyText}`);
  }

  console.log(`📧 [Smart Ledger] Brevo API accepted the email. Response: ${bodyText}`);
  return true;
}

/**
 * Sends an email using, in order of preference:
 *  1. Gmail API (OAuth2) — most reliable, genuinely sent from your Gmail
 *     account, no domain needed.
 *  2. Brevo's HTTPS API — fallback if Gmail API isn't configured.
 *  3. Plain SMTP — fallback, mainly useful for local development.
 *  4. Console fallback — prints the code to the terminal.
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  consoleFallbackMessage: string,
) {
  try {
    if (await sendViaGmailApi(to, subject, html)) return;
  } catch (err) {
    console.error('📧 [Smart Ledger] Gmail API send failed, trying Brevo next:', err);
  }

  try {
    if (await sendViaBrevoApi(to, subject, html)) return;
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
