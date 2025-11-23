import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FiLink, FiCopy, FiTrash2, FiExternalLink, FiSun, FiMoon, FiPlus, FiActivity, FiSearch, FiFilter, FiRefreshCw } from 'react-icons/fi';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [urlError, setUrlError] = useState('');
  const [codeError, setCodeError] = useState('');
  const [existingCode, setExistingCode] = useState('');
  const [filter, setFilter] = useState('');
  const [sortOption, setSortOption] = useState('recent');
  const [metrics, setMetrics] = useState({ totalClicks: 0, activeLinks: 0, recentClicks: 0 });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/links`);
      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }
      const data = await res.json();
      // Ensure data is an array
      if (Array.isArray(data)) {
        setLinks(data);
        const totalClicks = data.reduce((sum, link) => sum + (link.total_clicks || 0), 0);
        const recentClicks = data
          .filter(link => link.last_clicked_at && Date.now() - new Date(link.last_clicked_at).getTime() < 24 * 60 * 60 * 1000)
          .reduce((sum, link) => sum + (link.total_clicks || 0), 0);
        setMetrics({
          totalClicks,
          activeLinks: data.length,
          recentClicks,
        });
      } else if (data && typeof data === 'object') {
        // If response is an object, try to extract array from it
        console.warn('API returned object instead of array:', data);
        setLinks([]);
      } else {
        setLinks([]);
      }
    } catch (e) {
      console.error('Error loading links:', e);
      setError('Failed to load links');
      setLinks([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setUrlError('');
    setCodeError('');

    // Validate URL
    if (!url) {
      setUrlError('URL is required');
      return;
    }
    try {
      new URL(url);
    } catch {
      setUrlError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    // Validate custom code if provided
    if (code) {
      if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
        setCodeError('Code must be 6-8 alphanumeric characters');
        return;
      }
    }

    setCreating(true);
    try {
      const res = await fetch(`${API_BASE}/api/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ long_url: url, short_code: code || undefined })
      });
      
      const j = await res.json().catch(() => ({}));
      
      if (res.status === 201) {
        setUrl('');
        setCode('');
        setSuccess(`Link created! Short code: ${j.short_code}`);
        setTimeout(() => setSuccess(''), 3000);
        await load();
      } else if (res.status === 409) {
        if (j.error === 'url_exists') {
          setExistingCode(j.existingCode);
          setError(`This URL has already been shortened with code: ${j.existingCode}`);
          setUrlError('');
          setCodeError('');
        } else if (j.error === 'code_exists') {
          setCodeError(`❌ Code "${code}" already exists. Please choose a different code.`);
          setError('');
        }
      } else if (res.status === 400) {
        if (j.error === 'invalid_code') {
          setCodeError('Invalid code format. Use 6-8 alphanumeric characters.');
        } else if (j.error === 'invalid_url') {
          setUrlError('Invalid URL. Please check and try again.');
        } else {
          setError(j.error || 'Error creating link');
        }
      } else if (res.status === 404) {
        setError('Unexpected error: Resource not found.');
      } else if (res.status >= 500) {
        setError('Server error. Please try again later.');
      } else if (!res.ok) {
        setError(j.error || `Error creating link (Error ${res.status})`);
      }
    } catch (e) {
      console.error(e);
      setError('Network error. Please try again.');
    }
    setCreating(false);
  }

  async function handleDelete(c) {
    if (!confirm(`Delete link "${c}"?`)) return;
    setDeleting(c);
    try {
      const res = await fetch(`${API_BASE}/api/links/${c}`, { method: 'DELETE' });
      if (res.status === 204) {
        await load();
        setSuccess(`Link "${c}" deleted`);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to delete link');
      }
    } catch (e) {
      console.error(e);
      setError('Network error');
    }
    setDeleting(null);
  }

  function copyToClipboard(code) {
    if (typeof window === 'undefined') return;
    const shortUrl = `${API_BASE.replace('http://localhost:5000', window.location.origin)}/${code}`;
    navigator.clipboard?.writeText(shortUrl).then(() => {
      setSuccess(`Copied: ${shortUrl}`);
      setTimeout(() => setSuccess(''), 2000);
    });
  }

  // Toggle theme function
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
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const filteredLinks = links.filter(link => {
    if (!filter.trim()) return true;
    const term = filter.toLowerCase();
    return (
      link.short_code?.toLowerCase().includes(term) ||
      link.long_url?.toLowerCase().includes(term)
    );
  });

  const sortedLinks = [...filteredLinks].sort((a, b) => {
    if (sortOption === 'clicks-desc') {
      return (b.total_clicks || 0) - (a.total_clicks || 0);
    }

    if (sortOption === 'code-asc') {
      return (a.short_code || '').localeCompare(b.short_code || '');
    }

    const aTime = a.last_clicked_at ? new Date(a.last_clicked_at).getTime() : 0;
    const bTime = b.last_clicked_at ? new Date(b.last_clicked_at).getTime() : 0;
    return bTime - aTime;
  });

  return (
    <div className="page-shell">
      <div className="layout">
      <Head>
        <title>TinyLink - URL Shortener</title>
        <meta name="description" content="Free URL shortener with analytics" />
        <link rel="icon" href="/favicon.ico" />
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
          <Link href="/how-it-works" className="nav-link">How it works</Link>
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
            <FiActivity size={14} /> Smart link management
          </span>
          <h1 className="hero-title">Shorten URLs with insight and speed</h1>
          <p className="hero-subtitle">
            Create branded short links, monitor real-time engagement, and manage your portfolio with a single elegantly designed dashboard.
          </p>
          <div className="hero-actions">
            <a href="#create" className="btn primary">
              <FiPlus size={16} /> Create new link
            </a>
            <a href="#links" className="btn secondary">
              <FiActivity size={16} /> View analytics
            </a>
          </div>
        </section>

        <section className="metrics-grid fade-in" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <article className="metric-card">
            <span className="metric-icon"><FiLink size={16} /></span>
            <p className="metric-value">{metrics.activeLinks}</p>
            <p className="metric-label">Active short links</p>
          </article>
          <article className="metric-card">
            <span className="metric-icon"><FiActivity size={16} /></span>
            <p className="metric-value">{metrics.totalClicks}</p>
            <p className="metric-label">Lifetime clicks</p>
          </article>
          <article className="metric-card">
            <span className="metric-icon"><FiRefreshCw size={16} /></span>
            <p className="metric-value">{metrics.recentClicks}</p>
            <p className="metric-label">Clicks in past 24h</p>
          </article>
        </section>

        <section id="create" className="dashboard-grid">
          <div className="card form-card fade-in" style={{ gridColumn: '1 / -1' }}>
            <div className="section-heading">
              <h2>Create short link</h2>
              <span className="pill accent">Instant redirect</span>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-grid">
                <div className="field-group">
                  <label htmlFor="url">Destination URL *</label>
                  <div className="input-wrapper">
                    <FiLink size={16} className="icon" />
                    <input
                      id="url"
                      type="url"
                      value={url}
                      onChange={e => {
                        setUrl(e.target.value);
                        setUrlError('');
                      }}
                      placeholder="      https://example.com/very/long/url"
                      required
                    />
                  </div>
                  {urlError && <div className="field-error">{urlError}</div>}
                </div>
                <div className="field-group">
                  <div className="field-meta">
                    <label htmlFor="code">Custom code</label>
                    <span>6-8 alphanumeric</span>
                  </div>
                  <input
                    id="code"
                    value={code}
                    onChange={e => {
                      const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
                      setCode(val);
                      setCodeError('');
                    }}
                    placeholder="tiny123"
                    maxLength={8}
                  />
                  {codeError && <div className="field-error">{codeError}</div>}
                  {code && !/^[A-Za-z0-9]{6,8}$/.test(code) && (
                    <div className="field-hint">
                      {code.length < 6 ? `${6 - code.length} more characters needed` : 'Maximum 8 characters'}
                    </div>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="primary" disabled={creating}>
                  <FiPlus size={16} />
                  {creating ? 'Creating…' : 'Create link'}
                </button>
              </div>

              <p className="state-note"><strong>Tip:</strong> Leave the custom code empty to auto-generate a memorable link.</p>

              <div className="message-stack">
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
              </div>
            </form>
          </div>
        </section>

        <section id="links" className="card table-card fade-in">
          <header className="table-header">
            <div className="section-heading">
              <h2>Your links</h2>
              <span className="pill">{links.length} saved</span>
            </div>
          </header>
          <div className="table-toolbar">
            <div className="input-wrapper">
              <FiSearch size={16} className="icon" />
              <input
                className="search-input"
                placeholder="Search by code or URL"
                value={filter}
                onChange={e => setFilter(e.target.value)}
                aria-label="Filter links"
              />
            </div>
            <div className="table-toolbar-actions">
              <button className="toolbar-button" onClick={load} disabled={loading}>
                <FiRefreshCw size={14} /> Refresh
              </button>
              <div className="sort-control">
                <label className="sr-only" htmlFor="sortOption">Sort links</label>
                <select
                  id="sortOption"
                  className="toolbar-button sort-select"
                  value={sortOption}
                  onChange={(event) => setSortOption(event.target.value)}
                >
                  <option value="recent">Recent activity</option>
                  <option value="clicks-desc">Most clicks</option>
                  <option value="code-asc">Code A-Z</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="table-empty">
              <div className="empty-icon">
                <FiRefreshCw size={20} className="animate-spin" />
              </div>
              <h3>Loading your links…</h3>
              <p>Fetching the latest analytics snapshot.</p>
            </div>
          ) : filteredLinks.length === 0 ? (
            <div className="table-empty">
              <div className="empty-icon">
                <FiSearch size={20} />
              </div>
              <h3>No matches found</h3>
              <p>Try a different keyword or reset the filter.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Short code</th>
                    <th>Destination</th>
                    <th>Clicks</th>
                    <th>Last clicked</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedLinks.map(link => (
                    <tr key={link.short_code} className="group">
                      <td data-label="Short code">
                        <a
                          href={`/${link.short_code}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono font-semibold text-accent"
                          style={{ textDecoration: 'underline', cursor: 'pointer' }}
                          title="Click to test redirect (will increment clicks)"
                        >
                          {link.short_code}
                        </a>
                      </td>
                      <td data-label="Destination">
                        <div className="flex items-center gap-2">
                          <span className="truncate max-w-xs" title={link.long_url}>
                            {link.long_url}
                          </span>
                          <a
                            href={link.long_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="icon-button"
                            data-tooltip="Open in new tab"
                          >
                            <FiExternalLink size={14} />
                          </a>
                        </div>
                      </td>
                      <td data-label="Clicks">
                        <span className="font-medium">{link.total_clicks || 0}</span>
                      </td>
                      <td data-label="Last clicked" className="text-muted">
                        {link.last_clicked_at ? (
                          <time dateTime={link.last_clicked_at}>
                            {new Date(link.last_clicked_at).toLocaleDateString()} {new Date(link.last_clicked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </time>
                        ) : '—'}
                      </td>
                      <td data-label="Actions" className="actions">
                        <div className="action-buttons">
                          <a
                            href={`/${link.short_code}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="toolbar-button"
                            data-tooltip="Test short link (will increment clicks)"
                          >
                            <FiExternalLink size={14} /> Test
                          </a>
                          <button
                            onClick={() => copyToClipboard(link.short_code)}
                            className="toolbar-button"
                            data-tooltip="Copy short URL"
                          >
                            <FiCopy size={14} /> Copy
                          </button>
                          <Link
                            href={`/code/${link.short_code}`}
                            className="toolbar-button"
                            data-tooltip="View stats"
                          >
                            <FiActivity size={14} /> Stats
                          </Link>
                          <button
                            onClick={() => handleDelete(link.short_code)}
                            disabled={deleting === link.short_code}
                            className="toolbar-button"
                            data-tooltip="Delete link"
                          >
                            {deleting === link.short_code ? (
                              <>
                                <FiRefreshCw size={14} className="animate-spin" /> Deleting…
                              </>
                            ) : (
                              <>
                                <FiTrash2 size={14} /> Delete
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
