import nodemailer from "nodemailer";

interface EmailData {
  from: string;
  subject: string;
  message: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function sendEmail({ from, subject, message }: EmailData) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email credentials not set in env");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Gmail only sends as the authenticated account, so the visitor goes in
  // Reply-To: hitting "Reply" then answers them directly.
  const cleanSubject = subject.replace(/[\r\n]+/g, " ").trim();

  await transporter.sendMail({
    from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,
    replyTo: from,
    subject: `Contact Form: ${cleanSubject}`,
    text: `From: ${from}\n\n${message}`,
    html: `<p><b>From:</b> ${escapeHtml(from)}</p><p><b>Message:</b></p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
  });
}
