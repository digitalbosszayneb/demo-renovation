// Petit serveur local sans dépendance pour prévisualiser le dossier docs/ : npm run serve  (http://localhost:8080/)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'docs');
const PORT = Number(process.env.PORT || process.argv[2] || 8080);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
// Imite GitHub Pages : le site peut être servi sous un sous-dossier (/demo-renovation/).
const BASE = process.env.BASE || '';

createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || '/';
    else if (BASE) { res.writeHead(404); return res.end('404'); }
    let f = normalize(join(ROOT, p));
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    let s = await stat(f).catch(() => null);
    if (s && s.isDirectory()) { if (!p.endsWith('/')) { res.writeHead(301, { Location: BASE + p + '/' }); return res.end(); } f = join(f, 'index.html'); s = await stat(f).catch(() => null); }
    if (!s) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(await readFile(join(ROOT, '404.html')).catch(() => '404')); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(await readFile(f));
  } catch (e) { res.writeHead(500); res.end(String(e)); }
}).listen(PORT, () => console.log(`Prévisualisation : http://localhost:${PORT}${BASE}/`));
