import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FiArrowLeft, FiCopy, FiExternalLink, FiTrash2, FiSun, FiMoon, FiActivity, FiClock, FiMousePointer } from 'react-icons/fi';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function CodeStats() {
  const router = useRouter();
  const { code } = router.query;

  // Prevent SSR/SSG for this page
  if (typeof window === 'undefined') {
    return null;
  }
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme') || 
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const toggleTheme = () => {
    if (typeof window === 'undefined') return;
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    if (!code) return;
    let mounted = true;
    setLoading(true);
    fetch(`${API_BASE}/api/links/${code}`)
      .then(r => {
        if (r.status === 404) {
          throw new Error('not_found_404');
        }
        if (!r.ok) {
          throw new Error(`error_${r.status}`);
        }
        return r.json();
      })
      .then(d => { 
        if (mounted) {
          // Map database field names to component field names for backward compatibility
          setData({
            ...d,
            code: d.short_code,
            url: d.long_url,
            clicks: d.total_clicks,
            last_clicked: d.last_clicked_at,
          });
          setError(null);
        }
      })
      .catch(e => { 
        if (mounted) {
          if (e.message === 'not_found_404') {
            setError('This link does not exist or has been deleted.');
          } else {
            setError('Link not found or error loading stats.');
          }
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [code]);

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete link "${code}"? This action cannot be undone.`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/links/${code}`, { method: 'DELETE' });
      if (res.status === 204) {
        setSuccess('Link deleted successfully.');
        // After showing success, reload the page to trigger 404 detection
        // This will show the 404 error page on the same URL
        setTimeout(() => {
          // Re-fetch the link data, which will return 404 and trigger error display
          fetch(`${API_BASE}/api/links/${code}`)
            .then(r => {
              if (r.status === 404) {
                throw new Error('not_found_404');
              }
              if (!r.ok) {
                throw new Error(`error_${r.status}`);
              }
              return r.json();
            })
            .catch(e => { 
              if (e.message === 'not_found_404') {
                setError('This link has been deleted and no longer exists.');
                setSuccess(''); // Clear success message
              } else {
                setError('Link not found or error loading stats.');
              }
            });
        }, 1500);
      } else if (res.status === 404) {
        setError('Link not found. It may have already been deleted.');
      } else {
        setError(`Failed to delete link (Error ${res.status})`);
      }
    } catch (e) {
      console.error(e);
      setError('Network error while deleting. Please try again.');
    }
    setDeleting(false);
  }

  function copyToClipboard(text) {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(text).then(() => {
      setSuccess(`Copied: ${text}`);
      setTimeout(() => setSuccess(''), 2000);
    });
  }

  function copyShortUrl() {
    if (typeof window === 'undefined') return;
    const shortUrl = `${window.location.origin}/${code}`;
    copyToClipboard(shortUrl);
  }

  if (!code) {
    return (
      <div className="container">
        <div className="empty">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-muted rounded-full mb-4"></div>
            <div className="h-4 bg-muted rounded w-1/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-shell">
        <div className="layout">
        <Head>
          <title>Link Not Found - TinyLink</title>
        </Head>
        <header className="top-bar">
          <div className="brand">
            <span className="brand-icon">
              <FiActivity size={18} />
            </span>
            <div>
              <Link href="/" className="brand-name">TinyLink</Link>
              <p className="brand-tagline">Shorten. Share. Track.</p>
            </div>
          </div>
          <button 
            onClick={toggleTheme} 
            className="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
          </button>
        </header>
        <div className="card fade-in">
          <Link href="/" className="toolbar-button" style={{ width: 'fit-content' }}>
            <FiArrowLeft size={16} className="mr-2" />
            Back to Dashboard
          </Link>
          
          <div className="error" role="alert">
            <h2 className="font-bold mb-2">Error 404: Link Not Found</h2>
            <p>{error}</p>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-100">
              <strong>Possible reasons:</strong>
            </p>
            <ul className="text-sm text-blue-800 dark:text-blue-100 mt-2 ml-4 list-disc">
              <li>The link may have been deleted from the dashboard</li>
              <li>The short code might be incorrect or invalid</li>
              <li>The database connection may be unavailable</li>
            </ul>
          </div>
          
          <div className="form-actions mt-6">
            <Link href="/" className="btn primary">
              <FiArrowLeft size={16} />
              Go to Dashboard
            </Link>
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="page-shell">
        <div className="layout">
        <Head>
          <title>Link Stats - TinyLink</title>
        </Head>
        <header className="top-bar">
          <div className="brand">
            <span className="brand-icon">
              <FiActivity size={18} />
            </span>
            <div>
              <Link href="/" className="brand-name">TinyLink</Link>
              <p className="brand-tagline">Shorten. Share. Track.</p>
            </div>
          </div>
          <button 
            onClick={toggleTheme} 
            className="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
          </button>
        </header>
        <div className="empty">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-muted rounded-full mb-4"></div>
            <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="layout">
      <Head>
        <title>Stats for {data.code} - TinyLink</title>
        <meta name="description" content={`View statistics for ${data.code}`} />
      </Head>

      <header className="top-bar">
        <div className="brand">
          <span className="brand-icon">
            <FiActivity size={18} />
          </span>
          <div>
            <Link href="/" className="brand-name">TinyLink</Link>
            <p className="brand-tagline">Shorten. Share. Track.</p>
          </div>
        </div>
        <button 
          onClick={toggleTheme} 
          className="theme-toggle"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>
      </header>

      <div className="stat-layout">
        <div className="stat-hero fade-in">
          <div className="pill accent">Analytics snapshot</div>
          <h1 className="stat-hero-title">{typeof window !== 'undefined' ? window.location.origin : ''}/${data.code}</h1>
          <p className="stat-meta">
            <span><strong>{data.clicks || 0}</strong> total clicks</span>
            <span><strong>{data.last_clicked ? new Date(data.last_clicked).toLocaleDateString() : '—'}</strong> last engagement</span>
            <span>Created {new Date(data.created_at).toLocaleDateString()}</span>
          </p>
          <div className="floating-buttons">
            <Link href="/" className="toolbar-button">
              <FiArrowLeft size={14} /> Dashboard
            </Link>
            <button onClick={copyShortUrl} className="btn primary">
              <FiCopy size={16} /> Copy short URL
            </button>
          </div>
        </div>

        <div className="card fade-in">
          <h2>Link details</h2>
          <div className="stat-grid">
            <article className="stat-card">
              <header>
                <label>Short code</label>
                <button onClick={() => copyToClipboard(data.code)} className="icon-button" title="Copy short code">
                  <FiCopy size={14} />
                </button>
              </header>
              <p className="stat-value">
                <code className="stat-code">{data.code}</code>
              </p>
              <p className="state-note">Globally unique across TinyLink</p>
            </article>

            <article className="stat-card">
              <header>
                <label>Destination URL</label>
                <a
                  href={data.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-button"
                  title="Open destination URL"
                >
                  <FiExternalLink size={14} />
                </a>
              </header>
              <p className="stat-url" title={data.url}>{data.url}</p>
              <p className="state-note">Users are redirected here within 302 ms</p>
            </article>

            <article className="stat-card">
              <header>
                <label>Lifetime clicks</label>
                <span className="badge-pill">
                  <FiMousePointer size={12} /> Interaction
                </span>
              </header>
              <p className="stat-value">{data.clicks || 0}</p>
              <p className="state-note">Updates instantly after each redirect</p>
            </article>

            <article className="stat-card">
              <header>
                <label>Created at</label>
                <FiClock size={16} className="text-muted" />
              </header>
              <p className="stat-value">
                <time dateTime={data.created_at}>
                  {new Date(data.created_at).toLocaleDateString()} {new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </time>
              </p>
              <p className="state-note">Captured in UTC timezone</p>
            </article>

            <article className="stat-card">
              <header>
                <label>Last clicked</label>
                <FiClock size={16} className="text-muted" />
              </header>
              <p className="stat-value">
                {data.last_clicked ? (
                  <time dateTime={data.last_clicked}>
                    {new Date(data.last_clicked).toLocaleDateString()} {new Date(data.last_clicked).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                ) : '—'}
              </p>
              <p className="state-note">Shows the most recent redirect timestamp</p>
            </article>
          </div>

          {error && (
            <div className="toast error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="toast success">
              {success}
            </div>
          )}

          <div className="form-actions action-divider">
            <button 
              onClick={handleDelete}
              disabled={deleting}
              className="btn danger"
            >
              <FiTrash2 size={16} />
              {deleting ? 'Deleting…' : 'Delete link'}
            </button>
          </div>
        </div>
      </div>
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
