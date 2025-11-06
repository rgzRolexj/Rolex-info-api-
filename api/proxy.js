// api/proxy.js
// Simple Vercel Node.js serverless proxy (no environment variables)
// Hard-coded target API (key + default number). You can override number by ?number=...

export default async function handler(req, res) {
  try {
    // Default values (hard-coded as you requested)
    const DEFAULT_NUMBER = '6202233602';
    const TARGET_KEY = 'vishalboss_key_e44bb10fcf8f9c61f5033111ba88882e1c471edb';
    const TARGET_BASE = 'https://numberimfo.vishalboss.sbs/api.php';

    // If caller provides ?number=, use it; otherwise use DEFAULT_NUMBER
    const number = (req.query && req.query.number) ? String(req.query.number) : DEFAULT_NUMBER;

    // Build target URL
    const targetUrl = ${TARGET_BASE}?number=${encodeURIComponent(number)}&key=${encodeURIComponent(TARGET_KEY)};

    // Fetch upstream
    const resp = await fetch(targetUrl, { method: 'GET' });
    const text = await resp.text();

    // Set CORS (change '*' to your domain in production)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    // Try parse JSON, otherwise return raw text
    try {
      const json = JSON.parse(text);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      // Optional caching for short time (Vercel CDN will respect)
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
      return res.status(resp.status || 200).json(json);
    } catch (e) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(resp.status || 200).send(text);
    }
  } catch (err) {
    console.error('Proxy error:', err);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Proxy failed', details: String(err) });
  }
  }
