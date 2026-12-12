// Servidor local: sirve la interfaz y hace de proxy de SOLO LECTURA hacia la API de SonarQube.
// El token nunca sale de esta máquina salvo hacia el servidor SonarQube configurado.
const http = require('http');
const fs = require('fs');
const path = require('path');

for (const f of [path.join(__dirname, '.env'), path.join(process.cwd(), '.env'), path.join(path.dirname(process.execPath), '.env')]) {
  if (fs.existsSync(f)) { loadEnv(f); break; }
}

const PORT = Number(process.env.PORT) || 4000;
const SONAR_URL = normalizeBaseUrl(process.env.SONAR_URL || '');
const ENV_TOKEN = process.env.SONAR_TOKEN || '';
const PUBLIC_DIR = path.join(__dirname, 'public');

// Únicos endpoints permitidos (todos de lectura).
const ALLOWED_API = new Set([
  '/api/authentication/validate',
  '/api/server/version',
  '/api/components/search_projects',
  '/api/components/show',
  '/api/measures/component',
  '/api/measures/search',
  '/api/measures/search_history',
  '/api/qualitygates/project_status',
  '/api/project_analyses/search',
  '/api/new_code_periods/show',
  '/api/project_branches/list',
]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

function normalizeBaseUrl(raw) {
  if (!raw) return '';
  try {
    const u = new URL(String(raw).trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return (u.origin + u.pathname).replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function proxy(req, res, url) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Solo se permiten peticiones GET' });
  const apiPath = url.pathname.replace(/^\/sonar/, '');
  if (!ALLOWED_API.has(apiPath)) return sendJson(res, 403, { error: `Endpoint no permitido: ${apiPath}` });

  // URL del servidor elegida en la interfaz (o la de .env por defecto).
  const custom = req.headers['x-sonar-url'];
  const base = custom ? normalizeBaseUrl(custom) : SONAR_URL;
  if (!base) return sendJson(res, 400, { error: 'URL de SonarQube inválida (debe empezar con http:// o https://)' });

  // El token de .env solo se usa con la URL de .env, nunca se envía a otro servidor.
  const token = req.headers['x-sonar-token'] || (base === SONAR_URL ? ENV_TOKEN : '');
  if (!token) return sendJson(res, 401, { error: 'Falta el token de SonarQube' });

  try {
    const upstream = await fetch(base + apiPath + url.search, {
      headers: { Authorization: 'Basic ' + Buffer.from(token + ':').toString('base64') },
    });
    const body = await upstream.text();
    res.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
    });
    res.end(body);
  } catch (err) {
    sendJson(res, 502, { error: `No se pudo contactar SonarQube en ${base}: ${err.cause?.code || err.message}` });
  }
}

function serveStatic(res, url) {
  const rel = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('No encontrado');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/config') return sendJson(res, 200, { sonarUrl: SONAR_URL, hasEnvToken: !!ENV_TOKEN });
    if (url.pathname.startsWith('/sonar/api/')) return proxy(req, res, url);
    serveStatic(res, url);
  })
  .listen(PORT, '127.0.0.1', () => {
    const url = `http://localhost:${PORT}`;
    console.log(`Sonar Report disponible en ${url}` + (SONAR_URL ? `  (SonarQube: ${SONAR_URL})` : ''));
    if (typeof process.pkg !== 'undefined') openBrowser(url);
  });

// Al ejecutar el binario empaquetado (exe / dmg / AppImage), abrir el navegador.
function openBrowser(url) {
  const { execFile } = require('child_process');
  const [cmd, args] = process.platform === 'win32'
    ? ['cmd', ['/c', 'start', '', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  execFile(cmd, args, () => {});
}
