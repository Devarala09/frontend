import { useEffect } from 'react';
import { useRouter } from 'next/router';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

/**
 * This route only handles the stats page for codes
 * Short code redirects are handled by the custom server
 */
export default function CodeStats() {
  const router = useRouter();
  const { code } = router.query;

  // Prevent SSR/SSG for this page
  if (typeof window === 'undefined') {
    return null;
  }

  useEffect(() => {
    // This page should only be accessed via /code/:code
    // If accessed directly, redirect to stats page
    if (code && !router.asPath.startsWith('/code/')) {
      router.push(`/code/${code}`);
    }
  }, [code, router]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Redirecting...</h1>
        <p>This page should not be accessed directly.</p>
        <p>Use /code/:code for stats or /:code for redirects.</p>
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
