import Image from 'next/image';

export const metadata = {
  title: 'Support | Meadow Study',
  description: 'Support information for Meadow Study.',
};

export default function SupportPage() {
  return (
    <main>
      <section className="page-hero page-hero-support">
        <div className="page">
          <p className="eyebrow">Support</p>
          <h1 className="page-title">Help for quiet review.</h1>
          <p className="page-intro">
            A short guide to importing decks, studying cards, and understanding where your
            Meadow Study data lives.
          </p>
        </div>
      </section>

      <div className="page page-layout">
        <aside className="page-aside">
          <Image src="/images/botanical-sunflower.png" alt="" width={120} height={120} />
          <div>
            Need help?
            <br />
            <a href="mailto:mishalpalakuniyil@gmail.com">mishalpalakuniyil@gmail.com</a>
            <br />
            <span className="highlight-line">Usually within a few days</span>
          </div>
        </aside>

        <article className="content-flow">
          <section className="content-section">
            <h2>Getting started</h2>
            <ol>
              <li>Open the app. Your decks appear on the home screen under the Library section.</li>
              <li>Tap Import to load an Anki, JSON, or Meadow deck file.</li>
              <li>To create a deck by hand instead of importing, open a folder and tap New deck inside it.</li>
              <li>From the home screen, tap a deck to start a study session.</li>
            </ol>
          </section>

          <section className="content-section">
            <h2>Importing decks</h2>
            <p>Meadow Study supports:</p>
            <ul>
              <li>.apkg files from Anki</li>
              <li>.json files in the Meadow format</li>
              <li>.meadow deck packs</li>
            </ul>
            <p>
              If an Anki file uses media such as images or audio, media is skipped in this
              version. The card text is imported.
            </p>
          </section>

          <section className="content-section">
            <h2>Study modes</h2>
            <p>
              Cards can be basic front/back cards, cloze deletion cards, or multiple-choice
              cards. Meadow Study uses the FSRS scheduling algorithm to decide when each card
              should appear again.
            </p>
          </section>

          <section className="content-section">
            <h2>Common questions</h2>
            <p>
              <strong>Where is my data stored?</strong>
              <br />
              On your device only. Nothing is sent to a server.
            </p>
            <p>
              <strong>Can I sync between devices?</strong>
              <br />
              Sync and backup are not available yet.
            </p>
            <p>
              <strong>What happens if I uninstall the app?</strong>
              <br />
              Decks are stored locally, so uninstalling the app will delete them. There is no cloud backup.
            </p>
          </section>

          <section className="content-section">
            <h2>Contact</h2>
            <p>
              Email: <a href="mailto:mishalpalakuniyil@gmail.com">mishalpalakuniyil@gmail.com</a>
              <br />
              Response time: within a few days.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
