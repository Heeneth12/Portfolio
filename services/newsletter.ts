import { notifyNewSubscriber } from "@/services/emailService";

// With BUTTONDOWN_API_KEY set, subscribers go straight into Buttondown
// (buttondown.com), which handles confirmation emails, unsubscribe links
// and sending newsletters. Without it, each signup is emailed to you.
export async function subscribe(email: string, source: string) {
  const key = process.env.BUTTONDOWN_API_KEY;
  if (!key) {
    await notifyNewSubscriber(email, source);
    return;
  }

  const res = await fetch("https://api.buttondown.com/v1/subscribers", {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email_address: email, metadata: { source } }),
  });

  if (res.ok) return;
  const body = await res.text();
  // Signing up twice isn't an error for the reader.
  if (res.status === 400 && /already/i.test(body)) return;
  throw new Error(`Buttondown ${res.status}: ${body.slice(0, 300)}`);
}
