import { Link } from "react-router-dom";
import { ActionCard, type ActionCardProps } from "../components/ActionCard";
import { Hero } from "../components/Hero";
import { NewsletterSignup } from "../components/NewsletterSignup";
import { PastTalks } from "../components/PastTalks";
import { UpcomingTalks } from "../components/UpcomingTalks";
import { useLineup } from "../hooks/useContent";
import { lineupMonth } from "../lib/lineup";
import { filterEvents } from "../lib/siteContent";

const RECENT_TALKS = 4;

const noFilters = { search: "", topic: "", year: "" };

const eveningSteps = [
  {
    title: "A live talk",
    text: "Someone who does the work explains it in plain language.",
  },
  {
    title: "Your questions",
    text: "Ask one, or just listen to everyone else’s.",
  },
  {
    title: "Conversation",
    text: "Stay and talk it over with the room.",
  },
];

const actionCards: ActionCardProps[] = [
  {
    title: "Bring your people",
    text: "Book seats together at a public lecture, or host a private talk for your team.",
    to: "/groups",
    action: "Plan a group night",
    image: {
      src: "/images/audience-bar.webp",
      alt: "Guests seated around a bar table during a talk",
      width: 1000,
      height: 750,
    },
  },
  {
    title: "Help shape the next night",
    text: "Give a talk, host us at your venue, or suggest an idea you’d like to hear about.",
    to: "/get-involved",
    action: "Get involved",
    image: {
      src: "/images/audience-listening.webp",
      alt: "Audience members listening at a table",
      width: 1000,
      height: 667,
    },
  },
];

function EveningSection() {
  return (
    <section className="lad-band lad-evening">
      <img
        src="/images/lad-home-audience.webp"
        alt="A speaker gesturing to a full bar at a Lectures After Dark evening"
        width={1400}
        height={933}
        loading="lazy"
      />
      <div>
        <h2>Good company for a good question</h2>
        <p className="lad-lead">
          Come with friends or on your own. If the topic interests you, you’re
          in the right room.
        </p>
        <ul className="lad-ruled-list">
          {eveningSteps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              {step.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const state = useLineup();
  const { upcoming } = state;
  const past = filterEvents(state.events, { ...noFilters, upcoming: false });
  return (
    <>
      <Hero month={lineupMonth(upcoming)} />
      <UpcomingTalks
        state={state}
        events={upcoming}
        className="lad-dark lad-torn"
      />
      <EveningSection />
      {(state.loading || past.length > 0) && (
        <section className="lad-band lad-dark">
          <div className="lad-section-heading">
            <h2>Recent talks</h2>
            <Link className="lad-inline-link" to="/events">
              {state.loading ? "See all past talks" : `See all ${past.length} past talks`}
            </Link>
          </div>
          <PastTalks events={past.slice(0, RECENT_TALKS)} loading={state.loading} count={RECENT_TALKS} />
        </section>
      )}
      <NewsletterSignup />
      <section className="lad-band lad-cards" aria-label="Take part">
        {actionCards.map((card) => (
          <ActionCard key={card.to} {...card} />
        ))}
      </section>
    </>
  );
}
