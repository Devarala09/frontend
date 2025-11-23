const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const httpProxy = require('http-proxy');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);
const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL ;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Create proxy instance
const proxy = httpProxy.createProxyServer({
  target: backendUrl,
  changeOrigin: true,
  followRedirects: true,
});

// Handle proxy errors
proxy.on('error', (err, req, res) => {
  console.error('Proxy error:', err.message);
  res.writeHead(500, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Proxy error' }));
});

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      const { pathname } = parsedUrl;

      // Intercept short code requests (/:code)
      // Exclude: /api, /code, /_next, /static, /favicon, /how-it-works, and other Next.js routes
      const excludedPaths = ['/api', '/code', '/_next', '/static', '/favicon', '/how-it-works', '/'];
      const isExcluded = excludedPaths.some(path => pathname === path || pathname.startsWith(path + '/'));
      
      // Check if this looks like a short code (6-8 alphanumeric characters)
      const shortCodeMatch = pathname.match(/^\/([A-Za-z0-9]{6,8})$/);
      
      if (!isExcluded && shortCodeMatch) {
        const code = shortCodeMatch[1];
        console.log(`\n🔀 [${new Date().toLocaleString()}] Proxying short code to backend: /${code}`);
        console.log(`   → Forwarding to: ${backendUrl}/${code}`);
        
        // Proxy the request to the backend
        proxy.web(req, res, {
          target: `${backendUrl}/${code}`,
          ignorePath: true,
        });
      } else {
        // Let Next.js handle all other routes
        await handle(req, res, parsedUrl);
      }
    } catch (err) {
      console.error('Error occurred handling request:', err);
      res.statusCode = 500;
      res.end('Internal server error');
    }
  })
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log('\n╔════════════════════════════════════════════╗');
      console.log('║     🚀 TinyLink Frontend Server         ║');
      console.log('╚════════════════════════════════════════════╝');
      console.log(`\n✅ Server running on: http://${hostname}:${port}`);
      console.log(`🔗 Backend API: ${backendUrl}`);
      console.log(`📡 Proxy enabled for short codes`);
      console.log(`📝 Environment: ${dev ? 'development' : 'production'}`);
      console.log(`\n⏳ Ready to handle requests...\n`);
    });
});
