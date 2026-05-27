import Image from 'next/image';

export const metadata = {
  title: 'Privacy Policy | Meadow Study',
  description: 'Privacy policy for Meadow Study.',
};

export default function PrivacyPage() {
  return (
    <main>
      <section className="page-hero page-hero-privacy">
        <div className="page">
          <p className="eyebrow">Privacy Policy</p>
          <h1 className="page-title">Nothing collected. Nothing uploaded.</h1>
          <p className="page-intro">
            Meadow Study keeps decks, cards, settings, and study history on your device.
            This page says exactly what happens with your data.
          </p>
        </div>
      </section>

      <div className="page page-layout">
        <aside className="page-aside">
          <Image src="/images/botanical-verse-olive.png" alt="" width={120} height={120} />
          <div>
            <strong>Last updated</strong>
            <br />
            May 25, 2026
            <br />
            <span className="highlight-line">Data Not Collected</span>
          </div>
        </aside>

        <article className="content-flow">
          <section className="content-section">
            <h2>What we collect</h2>
            <p>
              Nothing. Meadow Study has no user accounts, no analytics, no crash reporting,
              no advertising identifiers, and no third-party trackers.
            </p>
          </section>

          <section className="content-section">
            <h2>What stays on your device</h2>
            <p>
              Your decks, cards, study history, and settings are stored locally in the app&apos;s
              private storage. Meadow Study does not upload your decks, cards, settings, or
              study history.
            </p>
          </section>

          <section className="content-section">
            <h2>Imported files</h2>
            <p>
              When you import an Anki, JSON, or Meadow deck file, the file is read on your
              device and the cards are stored locally. The file itself is not uploaded anywhere.
            </p>
          </section>

          <section className="content-section">
            <h2>Network access</h2>
            <p>
              Meadow Study does not make outbound network requests during normal study use.
              The only network use is when you explicitly tap a link, such as the Privacy
              Policy or Support links, which open in your browser.
            </p>
          </section>

          <section className="content-section">
            <h2>Children</h2>
            <p>
              Meadow Study is rated 4+ and is safe for all ages. We do not knowingly collect
              personal information from anyone, including children.
            </p>
          </section>

          <section className="content-section">
            <h2>Changes to this policy</h2>
            <p>
              If this policy changes, the updated policy will appear at this URL with a new
              &quot;Last updated&quot; date.
            </p>
          </section>

          <section className="content-section">
            <h2>Contact</h2>
            <p>
              Questions about privacy:{' '}
              <a href="mailto:mishalpalakuniyil@gmail.com">mishalpalakuniyil@gmail.com</a>
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
