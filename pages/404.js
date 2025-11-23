import Head from 'next/head';
import Link from 'next/link';
import { FiArrowLeft, FiCompass, FiLink } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="page-shell not-found-shell">
      <Head>
        <title>Page Not Found - TinyLink</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Head>
      <div className="not-found">
        <span className="not-found__badge">
          <FiCompass size={14} /> Lost in space
        </span>
        <div className="not-found__graphic">
          <span className="not-found__orbit" />
          <span className="not-found__planet" />
          <span className="not-found__spark" />
          <span className="not-found__spark" />
          <span className="not-found__spark" />
          <span className="not-found__spark" />
        </div>
        <h1 className="not-found__title">404</h1>
        <h2 className="not-found__subtitle">We couldn’t find that TinyLink</h2>
        <p className="not-found__description">
          The link you were trying to reach has drifted away. It might have been deleted or the short code could be incorrect.
        </p>
        <div className="not-found__actions">
          <Link href="/" className="btn primary">
            <FiArrowLeft size={16} /> Back to dashboard
          </Link>
          <a href="/" className="btn secondary">
            <FiLink size={16} /> Create new link
          </a>
        </div>
      </div>
    </div>
  );
}
