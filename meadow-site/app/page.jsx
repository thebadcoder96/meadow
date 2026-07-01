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
              <a
                className="button button-primary"
                href="https://apps.apple.com/us/app/meadow-study/id6768684487"
                target="_blank"
                rel="noopener"
              >
                Download on the App Store
              </a>
              <Link className="button button-secondary" href="/support">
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

      <section className="skill-band" aria-labelledby="skill-title">
        <div className="site-shell skill-grid">
          <div className="skill-copy">
            <p className="eyebrow">Build decks with Claude</p>
            <h2 id="skill-title">Turn a topic — or a whole lecture — into a deck.</h2>
            <p>
              If you already study with Claude, drop in the Meadow deck-builder skill and
              ask for cards on anything. Claude produces a <code>.meadow</code> file you
              open in the app: clinical-vignette MCQs, cloze, and basic cards, tagged and
              ready to review.
            </p>
            <p className="skill-example">
              <span className="skill-example-label">Try:</span>
              <span className="skill-example-body">
                &ldquo;make me a meadow deck on the urea cycle&rdquo;
              </span>
            </p>
            <div className="skill-actions">
              <a
                className="button button-primary"
                href="/downloads/meadow-deck-builder.skill"
                download
              >
                Download skill (.skill)
              </a>
              <a
                className="button button-secondary"
                href="/downloads/meadow-deck-builder.md"
                target="_blank"
                rel="noopener"
              >
                View SKILL.md
              </a>
            </div>
          </div>

          <div className="skill-steps" aria-label="Setup steps">
            <div className="skill-step-block">
              <p className="skill-step-heading">In Claude apps or Claude.ai</p>
              <ol>
                <li>Create a Project (or open an existing one).</li>
                <li>
                  Open <a href="/downloads/meadow-deck-builder.md" target="_blank" rel="noopener">SKILL.md</a>{' '}
                  and paste its contents into the Project&apos;s custom instructions.
                </li>
                <li>
                  Ask: <em>&ldquo;make me a meadow deck on [topic]&rdquo;</em> — download the
                  artifact, open it on your phone, and import.
                </li>
              </ol>
            </div>
            <div className="skill-step-block">
              <p className="skill-step-heading">In Claude Code</p>
              <ol>
                <li>Download the <code>.skill</code> file above (it&apos;s a zip).</li>
                <li>
                  Unzip and move the <code>meadow-deck-builder</code> folder into
                  {' '}
                  <code>~/.claude/skills/</code>{' '}
                  (or <code>%USERPROFILE%\.claude\skills\</code> on Windows).
                </li>
                <li>
                  Restart Claude Code and ask for a deck. The skill activates on phrases
                  like &ldquo;make me flashcards on…&rdquo;.
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
