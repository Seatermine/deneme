// Node 18+ gerekir. Çalıştır: node server.js  ->  http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path');

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (u.pathname === '/api/search') {
    try {
      const r = await fetch('https://jisho.org/api/v1/search/words?keyword=' + encodeURIComponent(u.searchParams.get('q') || ''), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9',
          'Referer': 'https://jisho.org/'
        }
      });
      const t = await r.text();
      let ok = true; try { JSON.parse(t); } catch { ok = false; }
      if (!ok) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Jisho JSON dışında bir yanıt verdi', status: r.status, body: t.slice(0, 150) }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(t);
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: "Sunucu Jisho'ya bağlanamadı: " + ((e.cause && (e.cause.code || e.cause.message)) || e.message) }));
    }
    return;
  }
  if (u.pathname === '/api/sentences') {
    try {
      const r = await fetch('https://tatoeba.org/en/api_v0/search?from=jpn&to=eng&orphans=no&unapproved=no&sort=relevance&query=' + encodeURIComponent(u.searchParams.get('q') || ''), {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept': 'application/json' }
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(await r.text());
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end('{"results":[]}');
    }
    return;
  }
  const files = { '/manifest.json': 'application/manifest+json', '/sw.js': 'text/javascript', '/icon-192.png': 'image/png', '/icon-512.png': 'image/png' };
  if (files[u.pathname]) {
    res.writeHead(200, { 'Content-Type': files[u.pathname], 'Cache-Control': 'no-cache' });
    res.end(fs.readFileSync(path.join(__dirname, u.pathname.slice(1))));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(process.env.PORT || 3000, () => console.log('Hazır: http://localhost:' + (process.env.PORT || 3000)));
