import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Dev JSON transport so verification/reset links work locally without external SMTP
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const from = process.env.EMAIL_FROM || 'UDAAN Events <noreply@udaan.org>';
  const mail = getTransporter();
  const info = await mail.sendMail({ from, to, subject, html, text });

  if (!process.env.SMTP_HOST) {
    console.log(`[EMAIL DEV] To: ${to} | Subject: ${subject}`);
  }
  return info;
}
