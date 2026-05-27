import Link from 'next/link';

const features = [
  {
    title: 'Import what you already have',
    body: 'Bring in Anki .apkg files, JSON decks, or Meadow deck packs and keep studying without rebuilding everything.',
  },
  {
    title: 'Review without noise',
    body: 'Basic cards, cloze deletion, and multiple choice share a quiet flow with FSRS scheduling underneath.',
  },
  {
    title: 'Private by default',
    body: 'No accounts, no ads, no tracking. Your decks, settings, and study history stay on your device.',
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-bg" aria-hidden="true" />
        <div className="site-shell hero-grid hero-grid-simple">
          <div className="hero-copy-panel">
            <p className="eyebrow">Calm study, locally kept</p>
            <h1 id="hero-title">Flashcards with a little more quiet.</h1>
            <p className="hero-copy">
              Meadow Study is a gentle flashcard app for focused review. Import your decks,
              study with FSRS scheduling, and keep everything on your device.
            </p>
            <div className="hero-actions">
              {/* TODO: replace href with real App Store URL after v1.0.0 approval. */}
              <a className="button button-soon" href="#" aria-disabled="true">
                App Store soon
              </a>
              <Link className="button button-primary" href="/support">
                How it works
              </Link>
              <Link className="button button-secondary" href="/privacy">
                How we handle data
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-band">
        <div className="site-shell feature-grid" aria-label="Meadow Study features">
          {features.map((feature) => (
            <article className="feature" key={feature.title}>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase" aria-labelledby="study-title">
        <div className="site-shell showcase-grid">
          <div>
            <p className="eyebrow">Study mode</p>
            <h2 id="study-title">Serious review, without making the room louder.</h2>
            <p>
              Basic, cloze, and multiple-choice cards share the same calm rhythm: read,
              reveal, rate, continue. The app stays out of the way while FSRS schedules
              the next pass.
            </p>
          </div>
          <div className="study-surface">
            <img src="/images/botanical-corner-vine-a.png" alt="" />
            <div className="study-count">12 / 43</div>
            <div className="study-question">What does ATP stand for?</div>
            <div className="answer-row" aria-label="FSRS rating buttons preview">
              <span className="again">Again</span>
              <span className="hard">Hard</span>
              <span className="good">Good</span>
              <span className="easy">Easy</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
