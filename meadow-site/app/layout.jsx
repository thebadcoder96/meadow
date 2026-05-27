import Image from 'next/image';
import Link from 'next/link';
import './globals.css';

const SITE_URL = 'https://meadow-study.vercel.app';
const SITE_TITLE = 'Meadow Study — Gentle flashcard study';
const SITE_DESCRIPTION =
  'A gentle flashcard study app. Import Anki decks, study with FSRS scheduling, and keep everything on your device.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Meadow Study',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'Meadow Study',
  authors: [{ name: 'Mishal Palakuniyil' }],
  creator: 'Mishal Palakuniyil',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/images/app-icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/images/app-icon.png', sizes: '512x512' }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Meadow Study',
    images: [
      {
        url: '/images/meadow-study-hero.png',
        width: 1536,
        height: 1024,
        alt: 'Meadow Study — botanical flashcard app',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/images/meadow-study-hero.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-shell site-header">
          <Link className="brand" href="/" aria-label="Meadow Study home">
            <span className="brand-mark">
              <Image
                src="/images/app-icon.png"
                alt=""
                width={42}
                height={42}
                priority
              />
            </span>
            <span className="brand-text">
              <span className="brand-name">Meadow Study</span>
              <span className="brand-subtitle">Gentle flashcard study</span>
            </span>
          </Link>
          <nav className="nav" aria-label="Primary navigation">
            <Link href="/privacy">Privacy</Link>
            <Link href="/support">Support</Link>
          </nav>
        </header>
        {children}
        <footer className="site-footer">
          <div className="site-shell footer-row">
            <span>© 2026 Mishal Palakuniyil</span>
            <span>Scripture quotations are from the Berean Standard Bible, public domain.</span>
            <span className="footer-links">
              <Link href="/privacy">Privacy</Link>
              <Link href="/support">Support</Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
