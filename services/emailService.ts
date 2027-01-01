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

// Fallback for newsletter signups until a newsletter service is connected:
// each new subscriber lands in your inbox.
export async function notifyNewSubscriber(email: string, source: string) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email credentials not set in env");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: `"Portfolio Newsletter" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,
    replyTo: email,
    subject: `New subscriber: ${email}`,
    text: `${email} subscribed to new posts.\nSigned up from: ${source}`,
    html: `<p><b>${escapeHtml(email)}</b> subscribed to new posts.</p><p>Signed up from: ${escapeHtml(source)}</p>`,
  });
}
