import { submitNewsletter } from "../lib/submitNewsletter";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

const newsletterReasons = [
  {
    title: "New talks as they’re announced",
    text: "The question, the speaker and the date, with a link to tickets.",
  },
  {
    title: "News from Lectures After Dark",
    text: "What we’re planning next and how to be part of it.",
  },
  {
    title: "Free, and easy to leave",
    text: "Unsubscribe whenever you like.",
  },
];

export function NewsletterSignup() {
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("pending");
    setMessage("");
    try {
      const message = await submitNewsletter({
        email: String(data.get("email") || ""),
        consent: data.get("consent") === "on",
        website: String(data.get("website") || ""),
      });
      setStatus("success");
      setMessage(message);
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error && error.name === "Error"
        ? error.message
        : "We couldn’t confirm your signup. Please try again.");
    }
  }

  return (
    <section id="newsletter" className="lad-band lad-newsletter" aria-labelledby="newsletter-title">
      <div>
        <h2 id="newsletter-title">Your next good question, in your inbox</h2>
        <p className="lad-lead">
          Be there when the next lineup lands. We’ll send you a note for the curious whenever there’s something new to come out for.
        </p>
        <ul className="lad-ruled-list">
          {newsletterReasons.map((reason) => (
            <li key={reason.title}>
              <strong>{reason.title}</strong>
              {reason.text}
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={submit} aria-label="Newsletter signup" aria-busy={status === "pending"}>
        <img className="lad-newsletter-art" src="/images/talks/words-plane.webp" alt="" width={480} height={480} loading="lazy" />
        <label htmlFor="newsletter-email">Email address</label>
        <div className="lad-newsletter-fields">
          <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={status === "pending"} />
          <button className="lad-button" type="submit" disabled={status === "pending"}>
            {status === "pending" ? "Subscribing…" : "Keep me posted"}
          </button>
        </div>
        <div className="lad-sr-only" aria-hidden="true">
          <label htmlFor="newsletter-website">Leave this blank</label>
          <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="lad-newsletter-consent">
          <input name="consent" type="checkbox" required disabled={status === "pending"} />
          <span>I agree to receive Lectures After Dark news and event announcements by email. Unsubscribe anytime.</span>
        </label>
        <p className="lad-newsletter-privacy">Email subscriptions are managed through Brevo. <Link to="/privacy">Privacy policy</Link>.</p>
        {message && <p className={status === "error" ? "lad-field-error" : "lad-status"} role={status === "error" ? "alert" : "status"}>{message}</p>}
      </form>
    </section>
  );
}
