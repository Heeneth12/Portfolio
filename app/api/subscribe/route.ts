import { NextRequest, NextResponse } from "next/server";
import { subscribe } from "@/services/newsletter";

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "Please enter a valid email." }, { status: 400 });
    }
    const { email, source, company } = body;

    // "company" is a hidden field only bots fill in: pretend it worked.
    if (typeof company === "string" && company.trim()) {
      return NextResponse.json({ success: true });
    }

    if (typeof email !== "string" || email.length > 254 || !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ message: "Please enter a valid email." }, { status: 400 });
    }

    const from = typeof source === "string" ? source.slice(0, 200) : "unknown";
    await subscribe(email.trim().toLowerCase(), from);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
