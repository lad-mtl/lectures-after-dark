import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, MicVocal, Tickets } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { TURNSTILE_SITE_KEY } from "../constants";

import styles from "./GroupBookings.module.css";

const formats = [
  {
    Icon: Tickets,
    title: "Bring your group",
    item: "Group tickets",
    detail: "Pick a public lecture and book seats together.",
  },
  {
    Icon: MicVocal,
    title: "Host your own lecture",
    item: "Private lecture",
    detail: "Plan a private night around a topic your team loves.",
  },
];

function BookingForm({ onSent }: { onSent: () => void }) {
  const [format, setFormat] = useState(formats[0]);
  const isPrivate = format.item === "Private lecture";
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const [token, setToken] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [verificationFailed, setVerificationFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const script = document.createElement("script");
    let active = true;
    const timeout = window.setTimeout(fail, 15000);

    function fail() {
      if (!active) return;
      window.clearTimeout(timeout);
      setToken("");
      setVerificationFailed(true);
    }

    function render() {
      window.clearTimeout(timeout);
      if (!active || !container.current) return;
      if (!window.turnstile) return fail();
      try {
        widget.current = window.turnstile.render(container.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action: "contact",
          theme: "light",
          size: container.current.clientWidth < 300 ? "compact" : "normal",
          callback: (value) => {
            if (!active) return;
            setToken(value);
            setVerificationFailed(false);
          },
          "expired-callback": () => setToken(""),
          "error-callback": fail,
        });
      } catch {
        fail();
      }
    }

    if (window.turnstile) render();
    else {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = render;
      script.onerror = fail;
      document.head.append(script);
    }
    return () => {
      active = false;
      window.clearTimeout(timeout);
      script.remove();
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [attempt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || sending) return;
    const data = new FormData(event.currentTarget);
    const message = [
      `Group size: ${data.get("size")}`,
      `Preferred date: ${data.get("date")}`,
      `Organization: ${data.get("organization") || "Unspecified"}`,
      `Talk or topic: ${data.get("topic") || "Open to suggestions"}`,
      isPrivate && `City or venue: ${data.get("location")}`,
      "Notes",
      String(data.get("notes")),
    ]
      .filter(Boolean)
      .join("\n");
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: `Group booking • ${format.item} • ${data.get("size")} guests`,
          inquiryType: "general",
          message,
          turnstileToken: token,
        }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        onSent();
        return;
      }
      setError(result.error || "Please try again or email us.");
    } catch {
      setError("We couldn't confirm delivery. Please email us.");
    }
    setSending(false);
    setToken("");
    if (widget.current) window.turnstile?.reset(widget.current);
  }

  let submitLabel = "Request a quote";
  if (sending) submitLabel = "Sending…";
  else if (!token && !verificationFailed) submitLabel = "Waiting for verification…";

  return (
    <form className={styles.form} onSubmit={submit}>
      <fieldset className={styles.options}>
        <legend className="lad-sr-only">What are you planning?</legend>
        {formats.map((option) => (
          <label key={option.item}>
            <input
              type="radio"
              name="format"
              value={option.item}
              checked={format === option}
              onChange={() => setFormat(option)}
            />
            <option.Icon aria-hidden="true" size={28} strokeWidth={1.6} />
            <span className={styles.check} aria-hidden="true">
              <Check size={14} strokeWidth={3} />
            </span>
            <strong>{option.title}</strong>
            <span className={styles.detail}>{option.detail}</span>
          </label>
        ))}
      </fieldset>
      <h2>Event details</h2>
      <div className={styles.pair}>
        <div className="lad-field">
          <label htmlFor="size">Estimated guests</label>
          <input
            id="size"
            name="size"
            type="number"
            placeholder="25"
            min="1"
            max="99999"
            required
          />
        </div>
        <div className="lad-field">
          <label htmlFor="date">Preferred date or month</label>
          <input
            id="date"
            name="date"
            placeholder="Any Thursday in March"
            maxLength={200}
            pattern=".*\S.*"
            required
          />
        </div>
      </div>
      <div className={isPrivate ? styles.pair : undefined}>
        <div className="lad-field">
          <label htmlFor="topic">
            {isPrivate ? "Topic" : "Lecture"} <span>Optional</span>
          </label>
          <input
            key={format.item}
            id="topic"
            name="topic"
            maxLength={250}
            placeholder={
              isPrivate
                ? "What interests your team?"
                : "Which talk caught your eye?"
            }
          />
        </div>
        {isPrivate && (
          <div className="lad-field">
            <label htmlFor="location">City or venue</label>
            <input
              id="location"
              name="location"
              placeholder="Montréal"
              maxLength={180}
              pattern=".*\S.*"
              required
            />
          </div>
        )}
      </div>
      <div className="lad-field">
        <label htmlFor="notes">
          Budget or other details <span>Optional</span>
        </label>
        <textarea id="notes" name="notes" maxLength={2500} />
      </div>
      <h2>Contact details</h2>
      <div className={styles.pair}>
        <div className="lad-field">
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            maxLength={120}
            pattern=".*\S.*"
            required
          />
        </div>
        <div className="lad-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>
      </div>
      <div className="lad-field">
        <label htmlFor="organization">
          Company or group <span>Optional</span>
        </label>
        <input
          id="organization"
          name="organization"
          autoComplete="organization"
          maxLength={180}
        />
      </div>
      <div ref={container} />
      {verificationFailed && (
        <div role="alert" className="lad-field-error">
          Verification failed.{" "}
          <button
            type="button"
            className="lad-text-button"
            onClick={() => {
              setVerificationFailed(false);
              setAttempt(previous => previous + 1);
            }}
          >
            Retry verification
          </button>{" "}
          or <a href="mailto:core@lecturesafterdark.ca?subject=Group%20booking">email the team</a>.
        </div>
      )}
      <p className="lad-form-privacy">
        We'll use your details to plan your booking.{" "}
        <Link className="lad-inline-link" to="/privacy">
          Privacy policy
        </Link>
      </p>
      {error && (
        <p role="alert" className="lad-field-error">
          {error}
        </p>
      )}
      <button className="lad-button" disabled={!token || sending}>
        {submitLabel}
      </button>
    </form>
  );
}

export default function GroupBookings() {
  const [sent, setSent] = useState(false);
  return (
    <div className="lad-container">
      <PageHeader title="Bring the whole table.">
        We'll email you a quote, then send one invoice for the group once you
        approve it. We'll confirm your booking after payment.
      </PageHeader>
      <div className={styles.layout}>
        <aside className={styles.aside}>
          <img src="/images/lad-home-audience.webp" alt="" />
          <p>
            Prefer email?{" "}
            <a
              className="lad-inline-link"
              href="mailto:core@lecturesafterdark.ca?subject=Group%20booking"
            >
              Contact the team
            </a>
          </p>
        </aside>
      {sent ? (
        <section className="lad-success" role="status">
          <h2>Request sent.</h2>
          <p>
            We'll reply by email with availability and pricing. Your booking is
            pending until we confirm it.
          </p>
        </section>
      ) : (
        <BookingForm onSent={() => setSent(true)} />
      )}
      </div>
    </div>
  );
}
