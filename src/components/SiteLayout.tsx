import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "../styles/site.css";
export function SiteLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Lectures After Dark | Talks, questions & conversation";
  }, [pathname]);
  const isHome = pathname === "/";
  return (
    <div className="lad-public">
      <a className="lad-skip" href="#main">
        Skip to content
      </a>
      <header className={isHome ? "lad-header" : "lad-header lad-dark"}>
        <div className="lad-container lad-nav">
          <Link
            className="lad-brand"
            to="/"
            aria-label="Lectures After Dark home"
          >
            <img
              src={`/images/lad-wordmark-${isHome ? "ink" : "paper"}.svg`}
              alt=""
              width={170}
              height={68}
            />
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/events">Events</NavLink>
            <NavLink to="/speakers">Speakers</NavLink>
            <NavLink to="/groups">Groups</NavLink>
            <NavLink to="/about">About</NavLink>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="lad-footer lad-dark">
        <div className="lad-container lad-footer-inner">
          <img
            src="/images/lad-wordmark-paper.svg"
            alt="Lectures After Dark"
            width={200}
            height={80}
          />
          <nav aria-label="Footer navigation">
            <Link to="/topics">Topics</Link>
            <Link to="/get-involved">Get involved</Link>
            <a
              href="https://www.instagram.com/lecturesafterdark/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>
            <Link to="/privacy">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
