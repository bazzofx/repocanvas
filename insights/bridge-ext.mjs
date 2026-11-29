// Server-side helpers for RepoCanvas Insights, mounted into the local bridge by ../repocanvas.mjs.
//   GET  /__rc_insights/resolve-site?url=http://localhost:3000  → which local folder serves that port
//   POST /__rc_insights/forget {path}                            → unlink a project from the board's list
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const PREFIX = '/__rc_insights/';

const run = (cmd, args, timeout = 10000) => new Promise((resolve) => {
  execFile(cmd, args, { windowsHide: true, timeout, maxBuffer: 8 * 1024 * 1024 }, (err, stdout) => resolve(err ? '' : String(stdout)));
});

const PROJECT_MARKERS = ['package.json', 'pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml', 'composer.json', 'Gemfile', '.git'];
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const norm = (p) => (process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));

function excluded(dir) {
  const d = norm(dir);
  const bad = [os.homedir(), path.dirname(process.execPath), path.parse(d).root].map(norm);
  if (bad.includes(d)) return true;
  const s = d.replace(/\\/g, '/');
  return /\/(program files|windows|appdata\/roaming\/npm|appdata\/local\/programs|\.nvm|nvm4w|usr\/lib|usr\/local\/lib|opt\/homebrew)(\/|$)/i.test(s)
    || s.includes('/node_modules/');
}

/** Walk up from a path to the nearest folder that looks like a project root. */
function projectRootFrom(p) {
  let dir = isFile(p) ? path.dirname(p) : p;
  if (!isDir(dir)) return null;
  for (let i = 0; i < 8; i++) {
    if (excluded(dir)) return null;
    if (PROJECT_MARKERS.some((m) => fs.existsSync(path.join(dir, m)))) return dir;
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return null;
}

/** Absolute paths mentioned in a command line (incl. file:/// URLs), trimmed to before node_modules. */
function pathsInCommand(cmd) {
  if (!cmd) return [];
  const out = [];
  const re = process.platform === 'win32'
    ? /file:\/\/\/[A-Za-z]:\/[^"'\s]+|[A-Za-z]:[\\/][^"'\s]*/g
    : /file:\/\/\/[^"'\s]+|\/[^"'\s]+/g;
  for (let m of cmd.match(re) || []) {
    if (m.startsWith('file:')) { try { m = decodeURIComponent(new URL(m).pathname).replace(/^\/([A-Za-z]:)/, '$1'); } catch { continue; } }
    const nm = m.search(/[\\/]node_modules[\\/]/i);
    out.push(nm > 0 ? m.slice(0, nm) : m);
  }
  return out;
}

async function processChain(port) {
  if (process.platform === 'win32') {
    const ps = [
      `$c = Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1;`,
      'if (-not $c) { exit 0 };',
      '$out = @(); $cur = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)";',
      'for ($i = 0; $i -lt 4 -and $cur; $i++) {',
      '  $out += [pscustomobject]@{ pid = $cur.ProcessId; name = $cur.Name; cmd = $cur.CommandLine };',
      '  $cur = Get-CimInstance Win32_Process -Filter "ProcessId=$($cur.ParentProcessId)" };',
      'ConvertTo-Json -InputObject $out -Compress',
    ].join(' ');
    const raw = (await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps])).trim();
    if (!raw) return [];
    try { const j = JSON.parse(raw); return Array.isArray(j) ? j : [j]; } catch { return []; }
  }
  const pid = parseInt((await run('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'])).trim().split('\n')[0], 10);
  if (!Number.isInteger(pid)) return [];
  const chain = [];
  let cur = pid;
  for (let i = 0; i < 4 && cur > 1; i++) {
    const cmd = (await run('ps', ['-o', 'command=', '-p', String(cur)])).trim();
    let cwd = '';
    try { cwd = fs.readlinkSync(`/proc/${cur}/cwd`); } catch {
      const l = await run('lsof', ['-a', '-p', String(cur), '-d', 'cwd', '-Fn']);
      cwd = (l.split('\n').find((x) => x.startsWith('n')) || '').slice(1);
    }
    chain.push({ pid: cur, name: cmd.split(/\s+/)[0], cmd, cwd });
    cur = parseInt((await run('ps', ['-o', 'ppid=', '-p', String(cur)])).trim(), 10);
  }
  return chain;
}

const cache = new Map();
export async function resolveSite(siteUrl) {
  let u;
  try { u = new URL(/^https?:\/\//i.test(siteUrl) ? siteUrl : `http://${siteUrl}`); } catch { return { ok: false, reason: 'Invalid URL.' }; }
  const port = Number(u.port || (u.protocol === 'https:' ? 443 : 80));
  if (!/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/i.test(u.hostname)) return { ok: false, url: u.origin, reason: 'Only local sites (localhost) can be mapped to a folder.' };
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { ok: false, reason: 'Invalid port.' };
  const hit = cache.get(port);
  if (hit && Date.now() - hit.at < 30000) return hit.result;

  const chain = await processChain(port);
  let result = { ok: false, url: u.origin, port, reason: chain.length ? 'Could not tell which folder this server runs from.' : `Nothing is listening on port ${port}.`, process: chain[0] ? { pid: chain[0].pid, name: chain[0].name } : null };
  outer: for (const p of chain) {
    for (const cand of [p.cwd, ...pathsInCommand(p.cmd)].filter(Boolean)) {
      const root = projectRootFrom(cand);
      if (root) {
        result = { ok: true, url: u.origin, port, folder: root, name: path.basename(root), process: { pid: p.pid, name: p.name } };
        break outer;
      }
    }
  }
  cache.set(port, { at: Date.now(), result });
  return result;
}

/* ---------------- request handling ---------------- */

function send(res, status, body) {
  const s = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Length': Buffer.byteLength(s) });
  res.end(s);
}

function readJson(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('Body too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}

/** Only accept calls addressed to this local bridge from its own pages (blocks DNS rebinding & CSRF). */
function trusted(req, port) {
  const host = String(req.headers.host || '').toLowerCase();
  const okHost = new Set([`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`]);
  if (!okHost.has(host)) return false;
  const origin = req.headers.origin;
  if (origin && !okHost.has(origin.replace(/^https?:\/\//i, '').toLowerCase())) return false;
  return true;
}

async function self(port, p, init) {
  const r = await fetch(`http://127.0.0.1:${port}${p}`, init);
  return r.json().catch(() => ({}));
}

async function forget(port, target) {
  const key = norm(target);
  const notes = [];
  const prefs = (await self(port, '/api/live/preferences')).preferences || {};
  const recent = (prefs.recentWorkspaces || []).filter((p) => norm(p) !== key);
  const patch = { recentWorkspaces: recent };
  if (prefs.lastWorkspacePath && norm(prefs.lastWorkspacePath) === key) patch.lastWorkspacePath = recent[0] || null;
  await self(port, '/api/live/preferences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });

  const status = await self(port, '/api/live/status');
  if (status.watchedPath && norm(status.watchedPath) === key) {
    await self(port, '/api/live/unwatch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    notes.push('Stopped watching it.');
  }
  const ws = ((await self(port, '/api/live/workspaces')).workspaces || []).find((w) => norm(w.path) === key);
  if (ws?.devServerPort && ws.source !== 'ide') {
    await self(port, '/api/live/stop-project-server', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    notes.push('Stopped its preview server.');
  }
  if (ws?.ideLabel) notes.push(`${ws.ideLabel} is still connected to it, so it may reappear until that IDE disconnects.`);
  return { ok: true, removed: target, notes };
}

/**
 * Read a folder's files for analysis without changing what the board is connected to.
 * The bridge only exposes scanning through /api/live/watch, so we watch, then restore the
 * previous watch target and the saved lastWorkspacePath.
 */
let scanQueue = Promise.resolve();
function scanFolder(port, folder) {
  const job = scanQueue.then(async () => {
    const before = await self(port, '/api/live/status');
    const prefs = (await self(port, '/api/live/preferences')).preferences || {};
    const post = (p, body) => self(port, p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const scan = await post('/api/live/watch', { folderPath: folder });
    const prev = before.watchedPath;
    if (prev && norm(prev) !== norm(folder)) await post('/api/live/watch', { folderPath: prev, watchOnly: true });
    else if (!prev) await post('/api/live/unwatch', {});
    if ((prefs.lastWorkspacePath || null) !== null || prev) {
      await post('/api/live/preferences', { lastWorkspacePath: prefs.lastWorkspacePath ?? null });
    }
    return scan;
  });
  scanQueue = job.catch(() => {});
  return job;
}

export async function handleInsightsRequest(req, res) {
  const port = req.socket.localPort;
  if (!trusted(req, port)) return send(res, 403, { error: 'Forbidden' });
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === 'GET' && url.pathname === `${PREFIX}resolve-site`) {
      return send(res, 200, await resolveSite(url.searchParams.get('url') || ''));
    }
    if (req.method === 'POST' && url.pathname === `${PREFIX}forget`) {
      if (!/application\/json/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Expected JSON' });
      const body = await readJson(req);
      if (typeof body.path !== 'string' || !body.path.trim()) return send(res, 400, { error: 'Missing path' });
      return send(res, 200, await forget(port, body.path.trim()));
    }
    if (req.method === 'POST' && url.pathname === `${PREFIX}scan`) {
      if (!/application\/json/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Expected JSON' });
      const body = await readJson(req);
      if (typeof body.folderPath !== 'string' || !body.folderPath.trim()) return send(res, 400, { error: 'Missing folderPath' });
      const scan = await scanFolder(port, body.folderPath.trim());
      return send(res, scan.files ? 200 : 400, scan);
    }
    if (req.method === 'GET' && url.pathname === `${PREFIX}ping`) return send(res, 200, { ok: true });
    return send(res, 404, { error: 'Not found' });
  } catch (err) {
    return send(res, 500, { error: err instanceof Error ? err.message : String(err) });
  }
}
