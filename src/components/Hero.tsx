const collages = ["perception-eye", "words-plane", "wild-capuchin", "ai-capsule"];

const sparkle = "M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z";

function Doodles() {
  return (
    <>
      <svg className="lad-doodle lad-doodle-loop" viewBox="0 0 160 92">
        <path d="M0 62C30 38 62 36 78 46C96 58 88 86 70 88C50 90 42 66 58 44C76 18 112 2 156 4" />
      </svg>
      <svg className="lad-doodle lad-doodle-trail" viewBox="0 0 180 130">
        <path d="M2 122C48 118 84 78 84 44C84 18 58 14 56 38C54 66 90 78 120 70C152 62 172 36 180 0" />
      </svg>
      <svg className="lad-doodle lad-doodle-sparkles" viewBox="0 0 46 50">
        <path d={sparkle} transform="translate(17 27) scale(1.7)" />
        <path d={sparkle} transform="translate(36 10)" />
        <path d={sparkle} transform="translate(35 42) scale(.8)" />
      </svg>
      <svg className="lad-doodle lad-doodle-star" viewBox="0 0 32 32">
        <path d={sparkle} transform="translate(16 16) rotate(8) scale(1.6)" />
      </svg>
    </>
  );
}

export function Hero({ month }: { month: string }) {
  return (
    <section className="lad-hero">
      <div aria-hidden="true">
        {collages.map((name) => (
          <img
            key={name}
            className={`lad-collage lad-collage-${name}`}
            src={`/images/talks/${name}.webp`}
            alt=""
            width={480}
            height={480}
          />
        ))}
        <Doodles />
      </div>
      <div className="lad-hero-copy">
        <h1>
          <span>A night out.</span> <span>A thought to</span>{" "}
          <em>
            take home.
            <svg viewBox="0 0 480 36" aria-hidden="true">
              <path d="M4 30C120 4 330-4 476 14C478 15 477 18 474 18C330 4 130 12 8 35C2 36 0 32 4 30Z" />
              <path d="M82 33C180 18 300 16 390 20C393 20 393 23 390 23C300 21 190 24 84 35C80 36 79 34 82 33Z" />
            </svg>
          </em>
        </h1>
        <p>
          <span>Live talks with experts in Montréal bars.</span>{" "}
          <span>Come curious. No background knowledge needed.</span>
        </p>
        <a className="lad-ticket" href="#lineup">
          <span>{month ? `See ${month}’s talks` : "See what’s next"}</span>
          <img src="/images/lad-asterisk-ink.svg" alt="" width={24} height={24} />
        </a>
      </div>
    </section>
  );
}
