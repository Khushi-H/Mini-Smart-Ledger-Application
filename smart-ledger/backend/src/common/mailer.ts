import * as nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;
let attemptedInit = false;

function getTransporter(): nodemailer.Transporter | null {
  if (attemptedInit) return transporter;
  attemptedInit = true;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, // true only for port 465, false (STARTTLS) otherwise
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

/**
 * Sends an email if SMTP_HOST/SMTP_USER/SMTP_PASS are set in the
 * environment. Otherwise, falls back to printing the message to the
 * backend terminal — so the app keeps working out of the box with zero
 * email setup, and you can wire up a real free SMTP provider whenever
 * you're ready (see the chat message "Free Email (SMTP) kya thi levu").
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  consoleFallbackMessage: string,
) {
  const t = getTransporter();
  if (!t) {
    console.log(`\n📧 [Smart Ledger] (SMTP not configured) ${consoleFallbackMessage}\n`);
    return;
  }

  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || `"Smart Ledger" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    // Never let an email hiccup break registration/login/reset — log it
    // and fall back to the console message so the flow can still be tested.
    console.error('📧 [Smart Ledger] Failed to send email:', err);
    console.log(`\n📧 [Smart Ledger] (email send failed, fallback) ${consoleFallbackMessage}\n`);
  }
}