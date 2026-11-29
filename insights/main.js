// RepoCanvas Insights — boot, project selection, routing, search and shared chrome.
//
// Which project is analysed:
//   1. ?path=<folder> or ?site=<url> in the address bar (pinned), else
//   2. whatever is selected in the board's project dropdown (read from the board's localStorage,
//      same origin) — a folder project, or a running site such as http://localhost:3000 that is
//      mapped to its source folder — and Insights follows it live when the board switches, else
//   3. the folder the bridge is watching.
import { bridge, analyzeFolder, derive, KIND_LABEL } from './engine.js';
import { h, icon, chip, countBadge, storage, toast } from './ui.js';
import { systemMapView } from './views/systemMap.js';
import { healthView } from './views/health.js';
import { journeysView } from './views/journeys.js';

const VIEWS = [healthView, journeysView, systemMapView];
const $ = (id) => document.getElementById(id);
const els = {
  shell: $('shell'), main: $('main'), state: $('state'), views: $('views'), filters: $('view-filters'),
  panel: $('panel'), panelBody: $('panel-body'), projectName: $('project-name'), fileCount: $('file-count'),
  siteChip: $('site-chip'), modeChip: $('mode-chip'), search: $('search'), results: $('search-results'),
};

const app = { project: null, d: null, folderPath: null, site: null, fileCount: 0, view: null, controller: null, targetKey: null, loading: null };
const samePath = (a, b) => !!a && !!b && a.replace(/[\\/]+$/, '').toLowerCase() === b.replace(/[\\/]+$/, '').toLowerCase();
const portOf = (url) => { try { const u = new URL(url); return Number(u.port || (u.protocol === 'https:' ? 443 : 80)); } catch { return null; } };
const isLocal = (url) => { try { return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/i.test(new URL(url).hostname); } catch { return false; } };
const shortUrl = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/* ---------------- target resolution ---------------- */

function pinnedTarget() {
  const q = new URLSearchParams(location.search);
  if (q.get('path')) return { folder: q.get('path'), source: 'pinned' };
  if (q.get('site')) return { site: q.get('site'), source: 'pinned' };
  return null;
}

/**
 * What the board is showing (this browser): the selected project, plus the app open in its preview.
 * Picking an entry under "Other local servers" (e.g. http://localhost:3000) keeps the project but points
 * the preview at that app — saved as `activeSiteUrl` in `repocanvas.wsState.v1:<project folder>`.
 */
function boardTarget() {
  try {
    const p = JSON.parse(localStorage.getItem('vibemap.workspace.v11') || 'null');
    let rootPath = p && !p.isDemo ? p.rootPath : null;
    if (!rootPath) {
      if (p && !p.isDemo && p.liveSiteUrl && isLocal(p.liveSiteUrl)) return { site: p.liveSiteUrl, source: 'board' };
      const last = JSON.parse(localStorage.getItem('vibemap.lastWorkspace.v3') || 'null');
      rootPath = last?.rootPath;
    }
    if (!rootPath) return null;
    const ws = JSON.parse(localStorage.getItem(`repocanvas.wsState.v1:${rootPath}`) || 'null') || {};
    const preview = ws.activeSiteUrl;
    // The preview shows a different local app than the project's own preview server → analyse that app.
    if (preview && isLocal(preview) && portOf(preview) !== ws.preferredDevPort && String(portOf(preview)) !== location.port) {
      return { site: preview, folder: rootPath, source: 'board' };
    }
    return { folder: rootPath, source: 'board' };
  } catch { /* unreadable board state */ }
  return null;
}

async function fallbackTarget() {
  const st = await bridge.status();
  if (st.watchedPath) return { folder: st.watchedPath, source: 'bridge' };
  return null;
}

const keyOf = (t) => (t ? (t.site ? `site:${t.site}` : `folder:${(t.folder || '').toLowerCase()}`) : null);

/** Map a running local site to the folder that holds its code. */
async function siteToFolder(site) {
  const map = storage('rc-insights:sites') || {};
  const origin = (() => { try { return new URL(site).origin; } catch { return site; } })();
  if (map[origin]) return { folder: map[origin], via: 'remembered' };
  const port = portOf(site);
  const ws = await bridge.workspaces().catch(() => []);
  const known = ws.find((w) => w.devServerPort && w.devServerPort === port);
  if (known) return { folder: known.path, via: 'RepoCanvas project' };
  try {
    const r = await fetch(`/__rc_insights/resolve-site?url=${encodeURIComponent(site)}`).then((x) => (x.ok ? x.json() : null));
    if (r?.ok && r.folder) return { folder: r.folder, via: `process ${r.process?.name || ''} on port ${r.port}` };
    if (r && !r.ok) return { folder: null, reason: r.reason };
  } catch { /* helper not mounted (bridge started with open.mjs directly) */ }
  return { folder: null, reason: 'RepoCanvas could not tell which folder this site runs from.' };
}

function rememberSite(site, folder) {
  const map = storage('rc-insights:sites') || {};
  try { map[new URL(site).origin] = folder; } catch { map[site] = folder; }
  storage('rc-insights:sites', map);
}

async function openTarget(t, { force = false } = {}) {
  app.targetKey = keyOf(t);
  if (!t.site) return load(t.folder, { force, site: null, source: t.source });
  showState(h('div.spinner'), h('p.state-title', `Finding the code for ${shortUrl(t.site)}…`), h('p.state-sub', 'Looking up which folder this local server runs from.'));
  const r = await siteToFolder(t.site);
  if (app.targetKey !== keyOf(t)) return; // the board switched again meanwhile
  if (r.folder) return load(r.folder, { force, site: t.site, source: t.source, via: r.via });
  if (t.folder) {
    // The preview app's folder is unknown (e.g. it stopped) — fall back to the selected project.
    toast(`Couldn't find the code for ${shortUrl(t.site)}; showing ${t.folder.split(/[\\/]/).pop()} instead.`);
    return load(t.folder, { force, site: null, source: t.source });
  }
  showPicker({ message: `${r.reason || ''} Which folder holds the code for ${shortUrl(t.site)}?`, forSite: t.site });
}

/* ---------------- state screens ---------------- */
function showState(...children) {
  els.state.hidden = false;
  els.state.replaceChildren(h('div.state-card', children));
}
function hideState() { els.state.hidden = true; }

function showProgress(title) {
  const bar = h('span');
  const label = h('p.state-sub', 'Preparing…');
  showState(h('div.spinner'), h('p.state-title', title), h('div.progress', bar), label);
  return (info) => {
    if (info?.stageLabel) label.textContent = info.stageLabel;
    if (typeof info?.percent === 'number') bar.style.width = `${Math.max(3, Math.min(100, info.percent))}%`;
  };
}

async function showPicker({ message, forSite } = {}) {
  let workspaces = [], servers = [];
  try { workspaces = await bridge.workspaces(); } catch { /* bridge missing */ }
  try { servers = (await fetch('/api/live/detect-servers').then((r) => r.json())).servers || []; } catch { /* ignore */ }

  const pinTo = (params) => {
    const q = new URLSearchParams(params);
    history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
    renderMode();
  };
  const chooseFolder = (folder) => {
    if (forSite) { rememberSite(forSite, folder); openTarget({ site: forSite, source: app.targetSource || 'board' }, { force: true }); return; }
    pinTo({ path: folder });
    openTarget({ folder, source: 'pinned' }, { force: true });
  };
  const chooseSite = (url) => { pinTo({ site: url }); openTarget({ site: url, source: 'pinned' }, { force: true }); };

  const removeBtn = (w) => {
    const btn = h('button.icon-btn.remove-btn', { type: 'button', title: `Remove ${w.name} from the project list`, 'aria-label': `Remove ${w.name} from the project list` }, icon('close'));
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!btn.classList.contains('confirm')) { btn.classList.add('confirm'); btn.replaceChildren('Remove?'); return; }
      btn.disabled = true;
      const r = await forgetProject(w.path);
      if (r) { toast(`Removed ${w.name}${r.notes?.length ? ` — ${r.notes.join(' ')}` : ''}`); showPicker({ message, forSite }); }
      else btn.disabled = false;
    });
    return btn;
  };

  const input = h('input', { type: 'text', placeholder: 'C:\\path\\to\\your\\project', 'aria-label': 'Project folder path', value: '' });
  const err = h('p.error-text', { hidden: true });
  const form = h('form.path-form', input, h('button.btn.btn-primary', { type: 'submit' }, forSite ? 'Use folder' : 'Analyze'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const p = input.value.trim().replace(/^"|"$/g, '');
    if (!p) { err.hidden = false; err.textContent = 'Enter a folder path.'; return; }
    chooseFolder(p);
  });
  const board = boardTarget();
  showState(
    h('p.state-title', forSite ? `Where is the code for ${shortUrl(forSite)}?` : 'Choose what to analyze'),
    h('p.state-sub', message || 'Insights normally follows the project selected on the board. You can also pick one here.'),
    !forSite && board ? h('button.picker-item', { type: 'button', onclick: () => followBoard() },
      icon('link'), h('span', h('b', 'Follow the board selection'), h('small', board.folder || board.site))) : null,
    workspaces.length ? h('div.side-label', { style: { marginTop: '14px' } }, 'Projects') : null,
    workspaces.length ? h('div.picker', workspaces.map((w) => h('div.picker-row',
      h('button.picker-item', { type: 'button', onclick: () => chooseFolder(w.path) },
        icon('map'), h('span', h('b', w.name, w.devServerPort ? h('span.chip.chip-muted', { style: { marginLeft: '6px' } }, `:${w.devServerPort}`) : null), h('small', w.path))),
      removeBtn(w)))) : null,
    !forSite && servers.length ? h('div.side-label', { style: { marginTop: '6px' } }, 'Running local apps') : null,
    !forSite && servers.length ? h('div.picker', servers.map((s) => h('button.picker-item', { type: 'button', onclick: () => chooseSite(s.url) },
      icon('globe'), h('span', h('b', s.title || shortUrl(s.url)), h('small', `${s.url}${s.frameworkHint ? ` · ${s.frameworkHint}` : ''}`))))) : null,
    h('div.side-label', { style: { marginTop: '6px' } }, forSite ? 'Folder path' : 'Or paste a folder path'),
    form, err,
    app.project ? h('p', { style: { marginTop: '14px' } }, h('button.link-btn', { type: 'button', onclick: hideState }, 'Cancel')) : null,
  );
}

async function forgetProject(path) {
  try {
    const r = await fetch('/__rc_insights/forget', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) });
    if (!r.ok) throw new Error(r.status === 404 ? 'Start RepoCanvas with repocanvas.mjs to enable removing projects.' : `Remove failed (${r.status})`);
    return await r.json();
  } catch (err) {
    toast(err.message);
    return null;
  }
}

function showBridgeMissing(err) {
  showState(
    h('p.state-title', 'The local RepoCanvas bridge is not reachable'),
    h('p.state-sub', 'Insights reads your project through the local bridge. Start it from this folder, then reload:'),
    h('pre.snippet', { style: { textAlign: 'left', whiteSpace: 'pre-wrap' } },
      'node repocanvas.mjs --keep-alive --no-open --dist "<this folder>" "<your project>"'),
    h('p.error-text', String(err?.message || err)),
  );
}

/* ---------------- loading ---------------- */
async function load(folderPath, { force = false, site = null, source = 'board', via = null } = {}) {
  closePanel();
  app.site = site;
  app.targetSource = source;
  app.via = via;
  const cacheKey = `rc-insights:project:${folderPath.toLowerCase()}`;
  if (!force) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (cached?.project) { setProject(cached); return; }
    } catch { /* ignore cache problems */ }
  }
  const token = Symbol('load');
  app.loading = token;
  const onProgress = showProgress(`Analyzing ${folderPath.split(/[\\/]/).pop()}${site ? ` (${shortUrl(site)})` : ''}…`);
  try {
    const result = await analyzeFolder(folderPath, { onProgress });
    if (app.loading !== token) return;
    try { sessionStorage.setItem(`rc-insights:project:${result.folderPath.toLowerCase()}`, JSON.stringify(result)); } catch { /* too big for session cache */ }
    setProject(result);
  } catch (err) {
    if (app.loading !== token) return;
    showPicker({ message: `Could not analyze “${folderPath}”: ${err.message}`, forSite: site || undefined });
  }
}

function setProject({ project, folderPath, fileCount }) {
  app.project = project;
  app.folderPath = folderPath;
  app.fileCount = fileCount;
  app.d = derive(project);
  els.projectName.textContent = project.name || folderPath;
  els.projectName.title = `${folderPath} — click to change project`;
  els.fileCount.hidden = false;
  els.fileCount.textContent = `${fileCount} files`;
  els.siteChip.hidden = !app.site;
  if (app.site) {
    els.siteChip.href = app.site;
    els.siteChip.replaceChildren(icon('globe'), shortUrl(app.site));
    els.siteChip.title = `Running at ${app.site}${app.via ? ` — code found via ${app.via}` : ''}`;
  }
  renderMode();
  document.title = `${project.name} · RepoCanvas Insights`;
  hideState();
  const want = location.hash.slice(1);
  route(VIEWS.some((v) => v.id === want) ? want : (app.view || 'map'));
}

function renderMode() {
  const pinned = !!pinnedTarget();
  els.modeChip.hidden = !app.project;
  els.modeChip.replaceChildren(icon(pinned ? 'pin' : 'link'), pinned ? 'Pinned · follow board' : 'Following board');
  els.modeChip.title = pinned ? 'This page is pinned to one project. Click to follow the board selection again.' : 'Switch projects in the board\'s top-left dropdown and this page follows.';
  els.modeChip.classList.toggle('chip-accent', !pinned);
  els.modeChip.classList.toggle('chip-muted', pinned);
}

async function followBoard() {
  history.replaceState(null, '', `${location.pathname}${location.hash}`);
  renderMode();
  const t = boardTarget() || await fallbackTarget().catch(() => null);
  if (t) openTarget(t);
  else showPicker({ message: 'Nothing is selected on the board yet.' });
}
els.modeChip.addEventListener('click', () => { if (pinnedTarget()) followBoard(); });

// Follow the board: it saves its current project to localStorage, which fires `storage` here.
function checkBoard() {
  if (pinnedTarget()) return;
  const t = boardTarget();
  if (t && keyOf(t) !== app.targetKey) {
    toast(`Board switched to ${t.site ? shortUrl(t.site) : t.folder.split(/[\\/]/).pop()} — updating Insights`);
    openTarget(t);
  }
}
window.addEventListener('storage', (e) => {
  if (e.key === 'vibemap.workspace.v11' || e.key === 'vibemap.lastWorkspace.v3' || e.key?.startsWith('repocanvas.wsState.v1:')) checkBoard();
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkBoard(); });

/* ---------------- routing ---------------- */
function ctx() {
  return { project: app.project, d: app.d, bridge, openPanel, closePanel, navigate, site: app.site };
}

function renderNav() {
  els.views.replaceChildren(...VIEWS.map((v) => {
    const b = v.badge(ctx());
    const badge = countBadge(b.n, b.tone);
    if (b.pip) badge.prepend(h('span.pip'));
    return h('button.view-item', {
      type: 'button', class: app.view === v.id ? 'active' : '', 'aria-current': app.view === v.id ? 'page' : null,
      onclick: () => navigate(v.id),
    }, icon(v.icon), v.label, badge);
  }));
}

function route(id, params = {}) {
  if (!app.project) return;
  app.controller?.unmount();
  closePanel();
  app.view = id;
  if (location.hash !== `#${id}`) history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
  renderNav();
  els.filters.replaceChildren();
  const v = VIEWS.find((x) => x.id === id);
  app.controller = v.mount(els.main, els.filters, ctx(), params);
  els.shell.classList.remove('sidebar-open');
}

function navigate(id, params) { route(id, params); }

window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (VIEWS.some((v) => v.id === id) && id !== app.view) route(id);
});

/* ---------------- panel ---------------- */
function openPanel(content) {
  els.panelBody.replaceChildren(content);
  els.panel.hidden = false;
  els.panel.scrollTop = 0;
}
function closePanel() {
  els.panel.hidden = true;
  els.panelBody.replaceChildren();
}
$('panel-close').addEventListener('click', () => {
  closePanel();
  app.controller?.clearSelection?.();
});

/* ---------------- search ---------------- */
let results = [], active = 0;
function runSearch(q) {
  q = q.trim().toLowerCase();
  if (!q || !app.d) { els.results.hidden = true; return; }
  const hit = (...xs) => xs.some((x) => x && String(x).toLowerCase().includes(q));
  results = [
    ...app.d.blocks.filter((b) => hit(b.title, b.why?.routePath, b.summary, ...(b.technicalFiles || []))).slice(0, 8)
      .map((b) => ({ kind: KIND_LABEL[b.kind] || b.kind, title: b.title, sub: b.why?.routePath || b.technicalFiles?.[0] || '', go: () => navigate('map', { select: b.id }) })),
    ...app.d.findings.filter((f) => hit(f.title, f.filePath, f.ruleId)).slice(0, 6)
      .map((f) => ({ kind: 'Problem', title: f.title, sub: `${f.filePath}:${f.line}`, go: () => navigate('health', { group: 'all', finding: f.id }) })),
  ];
  active = 0;
  renderResults();
}
function renderResults() {
  els.results.hidden = false;
  els.results.replaceChildren(results.length
    ? h('div', results.map((r, i) => h('button.search-item', {
      type: 'button', class: i === active ? 'active' : '',
      onmousedown: (e) => { e.preventDefault(); pick(i); },
    }, chip(r.kind, 'chip-muted'), h('span', r.title, h('small', r.sub)))))
    : h('div.search-empty', 'No matching pieces or problems.'));
}
function pick(i) {
  const r = results[i];
  if (!r) return;
  els.search.value = '';
  els.results.hidden = true;
  els.search.blur();
  document.querySelector('.search')?.classList.remove('open');
  r.go();
}
els.search.addEventListener('input', () => runSearch(els.search.value));
els.search.addEventListener('blur', () => setTimeout(() => { els.results.hidden = true; document.querySelector('.search')?.classList.remove('open'); }, 120));
els.search.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { active = Math.min(results.length - 1, active + 1); renderResults(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); renderResults(); e.preventDefault(); }
  else if (e.key === 'Enter') { pick(active); e.preventDefault(); }
  else if (e.key === 'Escape') { els.search.blur(); }
});
document.querySelector('.search').addEventListener('click', (e) => {
  const box = e.currentTarget;
  if (window.matchMedia('(max-width: 900px)').matches && !box.classList.contains('open')) {
    box.classList.add('open');
    els.search.focus();
  }
});
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); document.querySelector('.search')?.classList.add('open'); els.search.focus(); }
  else if (e.key === 'Escape' && !typing && !els.panel.hidden) closePanel();
});

/* ---------------- chrome buttons ---------------- */
$('sidebar-toggle').addEventListener('click', () => {
  if (window.matchMedia('(max-width: 900px)').matches) els.shell.classList.toggle('sidebar-open');
  else els.shell.classList.toggle('sidebar-collapsed');
});
$('theme-toggle').addEventListener('click', () => {
  const dark = document.documentElement.getAttribute('data-theme') !== 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  try { localStorage.setItem('color-scheme', dark ? 'dark' : 'light'); } catch { /* blocked */ }
  if (app.view) route(app.view); // lane colours are read from CSS when a view mounts
});
$('refresh').addEventListener('click', () => {
  if (app.folderPath) load(app.folderPath, { force: true, site: app.site, source: app.targetSource, via: app.via });
  else boot();
});
const change = () => showPicker();
$('change-project').addEventListener('click', change);
els.projectName.addEventListener('click', change);

/* ---------------- boot ---------------- */
async function boot() {
  showState(h('div.spinner'), h('p.state-title', 'Connecting to the local bridge…'));
  let target = pinnedTarget() || boardTarget();
  if (!target) {
    try {
      target = await fallbackTarget();
    } catch (err) {
      showBridgeMissing(err);
      return;
    }
  }
  if (target) openTarget(target);
  else showPicker({ message: 'Nothing is selected on the board yet.' });
}

boot();
