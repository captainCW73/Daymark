import { useEffect, useRef } from "react";

const SITE_BASE = import.meta.env.BASE_URL;
const siteUrl = (path = "") => `${SITE_BASE}${path.replace(/^\//, "")}`;
const STORE_PACKAGE = siteUrl("downloads/daymark-1.0.0-store-clean.zip");

const media = {
  hero: {
    poster: siteUrl("assets/daymark-newtab.png"),
    video: siteUrl("videos/01-daymark-hero.mp4"),
    label: "Daymark live countdown, to-do list, and visual day arc",
  },
  setup: {
    poster: siteUrl("assets/daymark-overview.png"),
    video: siteUrl("videos/02-set-your-day.mp4"),
    label: "Set the end of your day, work window, and to-dos",
  },
  rail: {
    poster: siteUrl("assets/daymark-edge-rail.png"),
    video: siteUrl("videos/03-edge-rail.mp4"),
    label: "Daymark edge rail visible on an ordinary website",
  },
  pause: {
    poster: siteUrl("assets/daymark-overview.png"),
    video: siteUrl("videos/04-distraction-pause.mp4"),
    label: "Daymark pause before opening a distracting website",
  },
};

function Brand({ footer = false }) {
  return (
    <a className={`brand ${footer ? "brand--footer" : ""}`} href={SITE_BASE} aria-label="Daymark home">
      <img src={siteUrl("assets/daymark-logo.png")} alt="" />
      <span>DAYMARK</span>
    </a>
  );
}

function ProductMedia({ item, className = "", priority = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    }, { threshold: 0.05 });

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={`product-media ${className}`} data-video={item.video}>
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        controlsList="nodownload noplaybackrate nofullscreen"
        poster={item.poster}
        preload={priority ? "auto" : "metadata"}
        aria-label={item.label}
      >
        <source src={item.video} type="video/mp4" />
      </video>
      <figcaption className="sr-only">{item.label}</figcaption>
    </figure>
  );
}

function Header() {
  return (
    <header className="site-header shell">
      <Brand />
      <nav aria-label="Primary navigation">
        <a href={siteUrl("#how-it-works")}>How it works</a>
        <a href={siteUrl("#privacy")}>Privacy</a>
        <a href="https://github.com/captainCW73/Daymark" target="_blank" rel="noreferrer">GitHub</a>
        <a className="button button--small button--outline" href={STORE_PACKAGE} download>
          Add to Chrome
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero shell" id="main">
      <p className="eyebrow">TIME, MADE VISIBLE</p>
      <h1>See what remains.<br />Protect what matters.</h1>
      <p className="hero__copy">
        Daymark keeps the hours left in your day and work window visible on every site—then interrupts distraction before it steals them.
      </p>
      <div className="hero__actions">
        <a className="button button--primary" href={STORE_PACKAGE} download>Add to Chrome</a>
        <a className="text-link" href="#how-it-works">See how it works</a>
      </div>
      <p className="hero__note">Free · Local-first · No account</p>
      <ProductMedia item={media.hero} className="hero__media" priority />
    </section>
  );
}

const steps = [
  {
    number: "01",
    title: "Set your day and work window",
    body: "Choose when your day and focused work end. Daymark calculates the hours left automatically, so the boundary stays honest.",
    media: media.setup,
  },
  {
    number: "02",
    title: "See time at a glance on every site",
    body: "A hairline rail lives at the edge of every page. Hover to reveal separate day and work readouts without covering your content.",
    media: media.rail,
  },
  {
    number: "03",
    title: "Pause before distraction steals it",
    body: "On YouTube, Reddit, and sites you choose, Daymark shows what the detour will cost—then gives you a clear way back.",
    media: media.pause,
  },
];

function HowItWorks() {
  return (
    <section className="walkthrough shell" id="how-it-works">
      {steps.map((step, index) => (
        <article className={`step ${index % 2 ? "step--reverse" : ""}`} key={step.number}>
          <div className="step__copy">
            <span className="step__number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
          <ProductMedia item={step.media} />
        </article>
      ))}
    </section>
  );
}

const faqs = [
  ["Does Daymark collect browsing data?", "No. Your times, site list, settings, and to-dos stay in Chrome on your device. Daymark does not sell or transfer personal data."],
  ["Will it cover website content?", "No. The ambient rail is only a thin sliver at the right edge. Its detail label appears only while you hover."],
  ["Can I choose which sites trigger a pause?", "Yes. Add or remove distracting websites in settings and choose how the pause behaves."],
  ["What happens when my schedule changes?", "Update either end time at any point. All countdowns and visual progress recalculate immediately."],
  ["Does it work offline?", "Yes. Core timers, to-dos, the new-tab view, and site rules run locally without an account or cloud service."],
];

function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main>
        <Hero />

        <section className="manifesto shell" aria-labelledby="manifesto-title">
          <h2 id="manifesto-title">Always visible.<br />Never in the way.</h2>
          <p>Daymark lives at the edge of your screen. It shows remaining time without covering content, changing how websites look, or demanding another dashboard.</p>
        </section>

        <HowItWorks />

        <section className="privacy-band shell" id="privacy">
          <div className="privacy-band__mark" aria-hidden="true"><img src={siteUrl("assets/daymark-logo.png")} alt="" /></div>
          <div>
            <p className="eyebrow">YOUR TIME. YOUR DATA.</p>
            <h2>Private by default.</h2>
          </div>
          <p>Daymark runs locally in your browser. No account, no cloud sync, no selling personal data. Your schedule and site rules stay on your device.</p>
          <a className="text-link" href={siteUrl("privacy/")}>Read privacy policy</a>
        </section>

        <section className="open-source shell" id="open-source">
          <p className="eyebrow">OPEN SOURCE</p>
          <h2>Built in the open.</h2>
          <p>Inspect how Daymark works, report a bug, or help shape the next release. The extension and website source are public.</p>
          <a className="button button--outline" href="https://github.com/captainCW73/Daymark" target="_blank" rel="noreferrer">View Daymark on GitHub</a>
        </section>

        <section className="faq shell" id="faq">
          <p className="eyebrow">THE DETAILS</p>
          <h2>Frequently asked questions</h2>
          <div className="faq__list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing shell" id="launch">
          <p className="eyebrow">THE DAY KEEPS MOVING</p>
          <h2>Spend it on what matters.</h2>
          <p>See the boundary. Protect the focus. Finish the day on purpose.</p>
          <a className="button button--primary" href={STORE_PACKAGE} download>Add to Chrome</a>
        </section>
      </main>
      <Footer />
    </>
  );
}

function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="legal shell" id="main">
        <p className="eyebrow">DAYMARK PRIVACY</p>
        <h1>Your time stays yours.</h1>
        <p className="legal__lead">Daymark is built by C&amp;J Studios as a local-first Chrome extension. This policy explains the small amount of browser data it uses to work.</p>
        <section>
          <h2>What Daymark stores</h2>
          <p>Your day and work-window times, to-dos, pause state, distracting-site list, and local usage totals are stored through Chrome extension storage on your device.</p>
        </section>
        <section>
          <h2>How that data is used</h2>
          <p>Daymark uses this data only to calculate countdowns, show visual progress, run the ambient rail, and display distraction pauses. It is not used for advertising, lending, credit decisions, or unrelated purposes.</p>
        </section>
        <section>
          <h2>Data sharing</h2>
          <p>C&amp;J Studios does not sell or transfer user data. Daymark has no account system, analytics service, advertising network, or remote data server.</p>
        </section>
        <section>
          <h2>Removing your data</h2>
          <p>Remove Daymark from Chrome to delete its extension storage, or reset settings from the extension before uninstalling.</p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>Questions: <a href="mailto:candj.studios28@gmail.com">candj.studios28@gmail.com</a></p>
          <p>Last updated: July 28, 2026.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer shell">
      <Brand footer />
      <div className="site-footer__links">
        <a href={siteUrl("privacy/")}>Privacy</a>
        <a href="mailto:candj.studios28@gmail.com">Support</a>
        <a href="https://github.com/captainCW73/Daymark" target="_blank" rel="noreferrer">GitHub</a>
      </div>
      <span>© 2026 C&amp;J Studios</span>
    </footer>
  );
}

export function App() {
  return window.location.pathname.includes("/privacy") ? <PrivacyPage /> : <HomePage />;
}
