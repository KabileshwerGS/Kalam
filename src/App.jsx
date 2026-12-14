import { useCallback, useEffect, useRef, useState } from "react";
import kalamLogo from "./assets/kalam-logo.png";
import officeBearersPhoto from "./assets/office-bearers.png";
import NeuralTransition from "./components/NeuralTransition.jsx";

const PAGES = [
  { id: "home", label: "HOME" },
  { id: "about", label: "ABOUT" },
  { id: "wings", label: "WINGS" },
  { id: "events", label: "EVENTS" },
  { id: "contact", label: "CONTACT" }
];

const WINGS = [
  {
    code: "01",
    title: "Algorithms & Competitive Coding",
    desc: "Weekly problem-solving clinics, ICPC-style team sprints, and data structures deep dives."
  },
  {
    code: "02",
    title: "Full-Stack & Cloud Systems",
    desc: "Modern web architecture, REST/GraphQL APIs, Linux servers, Docker, and CI/CD pipelines."
  },
  {
    code: "03",
    title: "AI, Machine Learning & Data",
    desc: "Hands-on computer vision, NLP, LLM agent workflows, and weekly research paper circles."
  },
  {
    code: "04",
    title: "Cybersecurity & CTF Guild",
    desc: "Capture The Flag labs covering web exploitation, cryptography, forensics, and AppSec."
  },
  {
    code: "05",
    title: "Open Source & DevTools",
    desc: "Git internals, campus utility tools, issue triage, and Google Summer of Code prep."
  },
  {
    code: "06",
    title: "Embedded Systems & IoT",
    desc: "Microcontroller firmware, sensor telemetry, robotics, and real-time edge computing."
  }
];

const EVENTS = [
  {
    id: 1,
    category: "Hackathons",
    date: "JAN 24",
    title: "KALAM HackSprint 1.0",
    venue: "24h Sprint · CSE Main Lab",
    summary: "Build campus, AI, or developer-tooling prototypes in squads of 2–4 with mentor reviews."
  },
  {
    id: 2,
    category: "Workshops",
    date: "FEB 07",
    title: "Git Internals & Docker in Production",
    venue: "2:00 PM · Seminar Hall B",
    summary: "Go from branching and rebasing to containerizing and shipping full-stack apps live."
  },
  {
    id: 3,
    category: "Contests",
    date: "FEB 15",
    title: "ByteBattle: Monthly DSA Duel",
    venue: "6:00 PM · Lab 2 & Online",
    summary: "90-minute algorithmic contest with beginner warmups and editorial walkthroughs."
  },
  {
    id: 4,
    category: "Workshops",
    date: "FEB 22",
    title: "Inside Modern LLM Agents",
    venue: "4:30 PM · CSE Auditorium",
    summary: "Deep dive into retrieval pipelines, tool calling, and evaluating AI applications."
  }
];

const FILTERS = ["All", "Hackathons", "Workshops", "Contests"];

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    return PAGES.some((p) => p.id === hash) ? hash : "home";
  });
  const [transitionSignal, setTransitionSignal] = useState({ id: 0, x: 0, y: 0 });
  const pendingPageRef = useRef(null);
  const lockUntilRef = useRef(0);

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState("General Club Membership");
  const [submittedPass, setSubmittedPass] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const commitPage = useCallback((pageId) => {
    setActivePage(pageId);
    if (window.location.hash !== `#${pageId}`) {
      window.history.pushState(null, "", `#${pageId}`);
    }
  }, []);

  const navigateTo = useCallback(
    (pageId, event) => {
      setMenuOpen(false);
      if (pageId === activePage) return;

      const now = performance.now();
      if (now < lockUntilRef.current) return;

      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reducedMotion) {
        commitPage(pageId);
        return;
      }

      const x = event?.clientX ?? window.innerWidth * 0.35;
      const y = event?.clientY ?? window.innerHeight * 0.5;

      pendingPageRef.current = pageId;
      lockUntilRef.current = now + 700;
      setTransitionSignal((prev) => ({ id: prev.id + 1, x, y }));
    },
    [activePage, commitPage]
  );

  const handleMidpoint = useCallback(() => {
    if (pendingPageRef.current) {
      commitPage(pendingPageRef.current);
      pendingPageRef.current = null;
    }
  }, [commitPage]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (PAGES.some((p) => p.id === hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const visibleEvents =
    activeFilter === "All"
      ? EVENTS
      : EVENTS.filter((ev) => ev.category === activeFilter);

  const handleRsvp = (title, event) => {
    setSelectedEvent(title);
    navigateTo("contact", event);
  };

  const handleStageClick = (event) => {
    // Allow interactive controls, nav links, and form inputs to work normally;
    // touching/clicking anywhere else on any page flows to the next page.
    if (event.target.closest("a, button, input, select, textarea, label, form")) {
      return;
    }
    const currentIndex = PAGES.findIndex((p) => p.id === activePage);
    const nextPage = PAGES[(currentIndex + 1) % PAGES.length];
    navigateTo(nextPage.id, event);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const roll = String(data.get("roll") || "").trim();
    const email = String(data.get("email") || "").trim();
    const track = String(data.get("track") || "").trim();

    if (!name || !roll || !email || !track) return;

    const passId = `KLM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    setSubmittedPass({ passId, name, roll, email, track, event: selectedEvent });
    form.reset();
  };

  return (
    <div className="viewport-shell">
      <div className="hero-lines" aria-hidden="true" />
      <div className="hero-glow-left" aria-hidden="true" />
      <NeuralTransition
        transitionSignal={transitionSignal}
        onMidpoint={handleMidpoint}
      />

      {/* Persistent Single-Screen Navbar */}
      <header className="navbar-wrap">
        <nav className="navbar" aria-label="Primary navigation">
          <button
            type="button"
            className="nav-brand"
            onClick={(e) => navigateTo("home", e)}
          >
            <span className="nav-logo-badge">
              <img src={kalamLogo} alt="KALAM Crest" />
            </span>
            <span className="nav-brand-name">KALAM CLUB</span>
          </button>

          <div className="nav-center">
            {PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                className={`nav-link ${activePage === page.id ? "active" : ""}`}
                onClick={(e) => navigateTo(page.id, e)}
              >
                {page.label}
              </button>
            ))}
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="nav-pill-btn"
              onClick={(e) => navigateTo("contact", e)}
            >
              Join KALAM
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="mobile-nav">
            {PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                className={`mobile-nav-link ${activePage === page.id ? "active" : ""}`}
                onClick={(e) => navigateTo(page.id, e)}
              >
                {page.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Active Single-Screen Page (touch/click anywhere to advance) */}
      <main className="page-stage page-clickable" onClick={handleStageClick}>
        {activePage === "home" && (
          <section
            className="hero-inner"
            aria-label="KALAM Club Home — click anywhere to explore"
          >
            <div className="hero-left">
              <p className="hero-eyebrow">
                Dept. of Computer Science &amp; Engineering · <span lang="ta">களம்</span>
              </p>
              <h1 className="hero-headline">
                OPEN FOR
                <br />
                CODE, BUILD
                <br />
                AND CRAFT!
              </h1>
              <div className="hero-actions">
                <button
                  type="button"
                  data-nav-target="contact"
                  className="hero-cta-primary"
                  onClick={(e) => navigateTo("contact", e)}
                >
                  BECOME A MEMBER
                </button>
                <button
                  type="button"
                  data-nav-target="events"
                  className="hero-cta-ghost"
                  onClick={(e) => navigateTo("events", e)}
                >
                  UPCOMING EVENTS
                </button>
              </div>
              <span className="next-page-hint">
                CLICK ANYWHERE TO ENTER <span aria-hidden="true">&rarr;</span>
              </span>
            </div>

            <div className="hero-right">
              <img
                src={officeBearersPhoto}
                alt="KALAM Office Bearers and Faculty Advisors"
                className="hero-cutout"
              />
            </div>
          </section>
        )}

        {activePage === "about" && (
          <section className="subpage-wrap about-grid" aria-label="About KALAM">
            <div className="about-crest-col">
              <div className="crest-halo">
                <img src={kalamLogo} alt="KALAM களம் Logo" className="about-logo" />
              </div>
            </div>
            <div className="about-text-col">
              <span className="eyebrow-tag">01 // ABOUT KALAM (களம்)</span>
              <h1 className="subpage-heading">THE ARENA FOR CSE BUILDERS &amp; THINKERS</h1>
              <p className="subpage-copy">
                In Tamil, <strong>களம் (Kalam)</strong> means an open arena where skill is tested
                and refined. As the student-led club of the Department of Computer Science &amp;
                Engineering, KALAM brings together coders, researchers, designers, and systems
                engineers to learn beyond textbooks and ship real software.
              </p>
              <div className="about-metrics">
                <div>
                  <strong>06</strong>
                  <span>CSE Wings</span>
                </div>
                <div>
                  <strong>24H</strong>
                  <span>HackSprint</span>
                </div>
                <div>
                  <strong>WEEKLY</strong>
                  <span>Build Labs</span>
                </div>
              </div>
              <div className="subpage-nav-actions">
                <button
                  type="button"
                  className="hero-cta-primary"
                  onClick={(e) => navigateTo("wings", e)}
                >
                  EXPLORE 6 WINGS &rarr;
                </button>
                <button
                  type="button"
                  className="hero-cta-ghost"
                  onClick={(e) => navigateTo("home", e)}
                >
                  &larr; BACK HOME
                </button>
              </div>
              <span className="next-page-hint subpage-hint">
                CLICK ANYWHERE FOR WINGS <span aria-hidden="true">&rarr;</span>
              </span>
            </div>
          </section>
        )}

        {activePage === "wings" && (
          <section className="subpage-wrap subpage-column" aria-label="CSE Engineering Wings">
            <div className="subpage-header">
              <div>
                <span className="eyebrow-tag">02 // SPECIAL INTEREST GROUPS</span>
                <h1 className="subpage-heading">SIX COMPUTER SCIENCE WINGS</h1>
              </div>
              <button
                type="button"
                className="hero-cta-ghost"
                onClick={(e) => navigateTo("events", e)}
              >
                VIEW EVENTS &rarr;
              </button>
            </div>

            <div className="wings-grid">
              {WINGS.map((wing) => (
                <article key={wing.code} className="wing-card">
                  <span className="wing-code">{wing.code}</span>
                  <h2>{wing.title}</h2>
                  <p>{wing.desc}</p>
                </article>
              ))}
            </div>
            <span className="next-page-hint">
              CLICK ANYWHERE FOR EVENTS <span aria-hidden="true">&rarr;</span>
            </span>
          </section>
        )}

        {activePage === "events" && (
          <section className="subpage-wrap subpage-column" aria-label="Club Events">
            <div className="subpage-header">
              <div>
                <span className="eyebrow-tag">03 // CLUB CALENDAR</span>
                <h1 className="subpage-heading">UPCOMING SESSIONS</h1>
              </div>

              <div className="filter-group" role="group" aria-label="Filter club events">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={`filter-pill ${activeFilter === filter ? "active" : ""}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="events-grid">
              {visibleEvents.map((ev) => (
                <article key={ev.id} className="event-card">
                  <div className="event-top">
                    <span className="event-date">{ev.date}</span>
                    <span className="event-cat">{ev.category}</span>
                  </div>
                  <h2>{ev.title}</h2>
                  <p className="event-venue">{ev.venue}</p>
                  <p className="event-summary">{ev.summary}</p>
                  <button
                    type="button"
                    className="event-rsvp"
                    onClick={(e) => handleRsvp(ev.title, e)}
                  >
                    REGISTER INTEREST &rarr;
                  </button>
                </article>
              ))}
            </div>
            <span className="next-page-hint">
              CLICK ANYWHERE FOR CONTACT <span aria-hidden="true">&rarr;</span>
            </span>
          </section>
        )}

        {activePage === "contact" && (
          <section className="subpage-wrap contact-grid" aria-label="Join KALAM">
            <div className="contact-info">
              <span className="eyebrow-tag">04 // JOIN KALAM</span>
              <h1 className="subpage-heading">STEP INTO THE ARENA.</h1>
              <p className="subpage-copy">
                Open to every CSE student across all years. Pick a wing, show up to weekly
                labs, and build projects with peers and mentors.
              </p>
              <div className="contact-details">
                <p><strong>Department:</strong> Computer Science &amp; Engineering</p>
                <p><strong>Email:</strong> kalam.cse@college.edu</p>
              </div>
              <button
                type="button"
                className="hero-cta-ghost"
                onClick={(e) => navigateTo("home", e)}
              >
                &larr; BACK TO HOME
              </button>
              <span className="next-page-hint subpage-hint">
                CLICK ANYWHERE TO RETURN HOME <span aria-hidden="true">&rarr;</span>
              </span>
            </div>

            <form className="contact-form" onSubmit={handleJoinSubmit}>
              <div className="form-grid">
                <input name="name" type="text" placeholder="Full Name *" required />
                <input name="roll" type="text" placeholder="Roll / Register No. *" required />
              </div>
              <div className="form-grid">
                <input name="email" type="email" placeholder="College Email *" required />
                <select name="track" required defaultValue="">
                  <option value="" disabled>Select Primary Wing *</option>
                  {WINGS.map((w) => (
                    <option key={w.code} value={w.title}>{w.title}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                placeholder="Event or Interest"
              />
              <button type="submit" className="submit-btn">GENERATE CLUB PASS</button>

              {submittedPass && (
                <div className="pass-confirm" role="status">
                  <strong>Pass {submittedPass.passId} Ready!</strong> Welcome{" "}
                  {submittedPass.name} ({submittedPass.roll}) — Track: {submittedPass.track}.
                </div>
              )}
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
