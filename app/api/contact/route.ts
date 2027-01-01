import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/services/emailService";

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export async function POST(req: NextRequest) {
  try {
    const { email, subject, message } = await req.json();

    if (
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    if (!EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ message: "Invalid email" }, { status: 400 });
    }

    if (subject.length > 200 || message.length > 5000) {
      return NextResponse.json({ message: "Message too long" }, { status: 400 });
    }

    await sendEmail({ from: email.trim(), subject, message });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Failed to send email" }, { status: 500 });
  }
}
