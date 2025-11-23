import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FiLink, FiChevronRight, FiSun, FiMoon, FiZap, FiShield, FiBarChart2 } from 'react-icons/fi';

const steps = [
  {
    title: 'Drop the destination',
    copy: 'Paste the long link and we tidy the metadata instantly.'
  },
  {
    title: 'Pick a short code',
    copy: 'Keep it memorable with a custom slug or auto-generate one.'
  },
  {
    title: 'Share anywhere',
    copy: 'Copy the short link or QR and watch real-time clicks roll in.'
  }
];

const highlights = [
  {
    icon: FiShield,
    title: 'Brand-safe',
    copy: 'Custom domains, SSL, and access controls ship with every workspace.'
  },
  {
    icon: FiBarChart2,
    title: 'Analytics-ready',
    copy: 'Surface device, geo, and campaign insights the moment you launch.'
  },
  {
    icon: FiZap,
    title: 'Zero friction',
    copy: 'Guided steps and smart defaults keep teammates moving fast.'
  }
];

const quickStats = [
  { label: 'Average setup', value: '45 sec' },
  { label: 'Links tracked', value: '120k+' },
  { label: 'Teams onboarded', value: '5k+' }
];

const previewLink = {
  original: 'https://example.com/products/beta-launch?utm=fall-campaign',
  short: 'https://tinylink.app/fall-beta'
};

export default function HowItWorks() {
  const [theme, setTheme] = useState('dark');
  const [copyNote, setCopyNote] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = window.localStorage?.getItem('theme');
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');

    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const toggleTheme = () => {
    if (typeof window === 'undefined') return;
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);

    window.localStorage?.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleCopy = async () => {
    if (typeof window === 'undefined') return;
    if (typeof navigator === 'undefined' || !navigator?.clipboard?.writeText) {
      setCopyNote('Copy not supported here.');
      return;
    }

    try {
      await navigator.clipboard.writeText(previewLink.short);
      setCopyNote('Copied to clipboard.');
      setTimeout(() => setCopyNote(''), 2000);
    } catch (error) {
      setCopyNote('Copy failed. Try manually.');
    }
  };

  return (
    <div className="page-shell">
      <div className="layout">
        <Head>
          <title>How TinyLink Works</title>
          <meta
            name="description"
            content="Create, brand, and ship short links in seconds with TinyLink."
          />
        </Head>

        <header className="top-bar">
          <div className="brand">
            <span className="brand-icon">
              <FiLink size={18} />
            </span>
            <div>
              <Link href="/" className="brand-name">TinyLink</Link>
              <p className="brand-tagline">Shorten. Share. Track.</p>
            </div>
          </div>

          <div className="top-bar-actions">
            <Link href="/" className="nav-link">Home</Link>
            <span className="nav-link active">How it works</span>
            <button
              onClick={toggleTheme}
              className="theme-toggle"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
            </button>
          </div>
        </header>

        <main className="main-content">
          <section className="hero fade-in">
            <span className="hero-badge">
              <FiZap size={14} /> Streamlined workflow
            </span>
            <h1 className="hero-title">Launch a polished short link in three beats</h1>
            <p className="hero-subtitle">
              TinyLink trims the steps so your team can publish branded, trackable links without losing momentum.
            </p>
            <div className="hero-actions">
              <a href="#steps" className="btn primary">
                <FiChevronRight size={16} /> View the steps
              </a>
              <a href="#preview" className="btn secondary">See a sample link</a>
            </div>

            <div className="hero-stats">
              {quickStats.map((stat) => (
                <div key={stat.label} className="stat-card">
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section id="steps" className="card-grid fade-in">
            {steps.map((step, index) => (
              <article key={step.title} className="card feature-card">
                <span className="pill accent">0{index + 1}</span>
                <h2>{step.title}</h2>
                <p>{step.copy}</p>
              </article>
            ))}
          </section>

          <section className="card feature-card fade-in">
            <div className="section-heading">
              <h2>Why teams stick with TinyLink</h2>
              <span className="pill">Built for everyday launches</span>
            </div>
            <div className="feature-grid">
              {highlights.map(({ icon: Icon, title, copy }) => (
                <article key={title} className="feature-chip">
                  <span className="chip-icon">
                    <Icon size={18} />
                  </span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="preview" className="card form-card fade-in">
            <div className="section-heading">
              <h2>Preview the flow</h2>
              <span className="pill accent">Live in seconds</span>
            </div>
            <div className="preview-stack">
              <div className="preview-block">
                <span className="label">Original URL</span>
                <div className="preview-field" title={previewLink.original}>{previewLink.original}</div>
              </div>
              <div className="preview-block">
                <span className="label">Short link</span>
                <div className="preview-field short" title={previewLink.short}>{previewLink.short}</div>
                <button type="button" className="btn primary" onClick={handleCopy}>
                  Copy link
                </button>
              </div>
              {copyNote && <p className="helper-text" role="status">{copyNote}</p>}
            </div>
          </section>

          <section className="card cta-card fade-in">
            <h2>Spin up your first TinyLink today</h2>
            <p>
              Invite the team, add your domain, and start monitoring every click from one clean dashboard.
            </p>
            <div className="hero-actions">
              <Link href="/" className="btn primary">
                Get started
              </Link>
              <Link href="/" className="btn secondary">
                Talk to sales
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

// Disable static generation to prevent build errors
export async function getServerSideProps() {
  return {
    props: {},
  };
}
