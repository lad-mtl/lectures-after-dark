interface UnsubscribeEnv {
  NEWSLETTER_TOKEN_SECRET?: string;
  NEWSLETTER_DB?: D1Database;
  SITE_URL: string;
}

function decode(value: string) {
  const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

// Previously sent messages contain a signed subscriber ID or event-feedback address.
async function verifyRecipient(token: string, secret: string) {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) return null;
  const [payload, signature] = parts;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"],
  );
  try {
    const verified = await crypto.subtle.verify("HMAC", key, decode(signature), encoder.encode(payload));
    return verified ? new TextDecoder().decode(decode(payload)) : null;
  } catch {
    return null;
  }
}

async function recordOptOut(db: D1Database, recipient: string, feedback: boolean) {
  const prefix = "event-feedback:";
  if (recipient.startsWith(prefix) !== feedback) return false;
  const now = new Date().toISOString();
  if (feedback) {
    const email = recipient.slice(prefix.length);
    if (!email) return false;
    await db.prepare(
      `INSERT INTO event_feedback_suppressions (email, reason, created_at, updated_at)
       VALUES (?1, 'unsubscribed', ?2, ?2)
       ON CONFLICT(email) DO UPDATE SET reason = 'unsubscribed', updated_at = excluded.updated_at`,
    ).bind(email, now).run();
    return true;
  }
  const result = await db.prepare(
    "UPDATE newsletter_subscribers SET status = 'unsubscribed', updated_at = ?2 WHERE id = ?1",
  ).bind(recipient, now).run();
  return result.meta.changes > 0;
}

export async function handleUnsubscribe(request: Request, env: UnsubscribeEnv) {
  if (!["GET", "POST"].includes(request.method)) return new Response(null, { status: 405 });
  if (!env.NEWSLETTER_TOKEN_SECRET || !env.NEWSLETTER_DB) return new Response(null, { status: 503 });
  const url = new URL(request.url);
  const feedback = url.pathname === "/api/newsletter/feedback/unsubscribe";
  let token = url.searchParams.get("token") ?? "";
  if (request.method === "POST" && request.headers.get("content-type")?.includes("application/x-www-form-urlencoded")) {
    const supplied = (await request.formData()).get("token");
    if (typeof supplied === "string") token = supplied;
  }
  const recipient = await verifyRecipient(token, env.NEWSLETTER_TOKEN_SECRET);
  const matched = recipient && await recordOptOut(env.NEWSLETTER_DB, recipient, feedback);
  if (request.method === "POST") return Response.json({ success: true });

  const redirect = new URL("/newsletter", env.SITE_URL);
  const state = feedback ? "feedback-unsubscribed" : "unsubscribed";
  redirect.searchParams.set("state", matched ? state : "invalid");
  return Response.redirect(redirect, 303);
}
