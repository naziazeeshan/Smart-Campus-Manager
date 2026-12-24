// Optional email sending (used for "forgot password"). Enabled only when SMTP_HOST is set.
export const mailEnabled = () => Boolean(process.env.SMTP_HOST);

export async function sendMail({ to, subject, text, html }) {
  const { default: nodemailer } = await import('nodemailer'); // loaded lazily so the server runs without it
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text, html });
}
