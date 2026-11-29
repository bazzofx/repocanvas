// Data layer: talks to the local bridge and runs RepoCanvas's own analyzer worker.

const WORKER_URL = '/assets/scannerWorker-BhUdcf-F.js';

async function getJson(url, init) {
  const res = await fetch(url, init);
  let body = null;
  try { body = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error((body && body.error) || `${url} failed (${res.status})`);
  return body;
}

export const bridge = {
  status: () => getJson('/api/live/status'),
  workspaces: () => getJson('/api/live/workspaces').then((r) => r.workspaces || []),
  /** Read a project's files. Prefers the Insights helper, which leaves the board's watched project alone. */
  watch: async (folderPath) => {
    const init = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderPath }) };
    const res = await fetch('/__rc_insights/scan', init).catch(() => null);
    if (res && res.status !== 404) {
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error((body && body.error) || `Scan failed (${res.status})`);
      return body;
    }
    return getJson('/api/live/watch', init); // bridge started without repocanvas.mjs
  },
  proxyHealth: (targetUrl) => getJson(`/api/live/proxy-health?targetUrl=${encodeURIComponent(targetUrl)}`),
};

/** Run the analyzer worker. Resolves with the analysed project model. */
export function analyzeFiles({ folderName, files, rootPath, scanStats }, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = new Worker(WORKER_URL, { type: 'module' });
    } catch (err) {
      reject(new Error(`Could not start the analyzer (${err.message}).`));
      return;
    }
    const requestId = Date.now();
    const finish = (fn, value) => { worker.terminate(); fn(value); };
    signal?.addEventListener('abort', () => finish(reject, new DOMException('Aborted', 'AbortError')), { once: true });
    worker.onmessage = (e) => {
      const msg = e.data;
      if (!msg || msg.requestId !== requestId) return;
      if (msg.type === 'progress') onProgress?.(msg.info);
      else if (msg.type === 'result') finish(resolve, msg.project);
      else if (msg.type === 'error') finish(reject, new Error(msg.message || 'Analysis failed.'));
    };
    worker.onerror = (e) => finish(reject, new Error(e.message || 'The analyzer worker crashed.'));
    worker.postMessage({
      type: 'analyze',
      requestId,
      folderName,
      rawFiles: files,
      options: { rootPath, scanStats },
    });
  });
}

/** Scan a folder through the bridge and analyse it. */
export async function analyzeFolder(folderPath, opts = {}) {
  opts.onProgress?.({ stageLabel: 'Reading project files…', percent: 3 });
  const scan = await bridge.watch(folderPath);
  const files = scan.files || [];
  if (!files.length) throw new Error('No code files were found in that folder.');
  const project = await analyzeFiles(
    { folderName: scan.folderName, files, rootPath: scan.folderPath, scanStats: scan.stats },
    opts,
  );
  return { project, folderPath: scan.folderPath, folderName: scan.folderName, fileCount: files.length };
}

/* ---------------- Derived model ---------------- */

export const LANES = [
  { kind: 'screen', idx: '01', title: 'Screens', short: 'Screens', desc: 'Pages & views visitors interact with' },
  { kind: 'memory', idx: '02', title: 'App State', short: 'State', desc: 'Client state kept active during a session' },
  { kind: 'action', idx: '03', title: 'Actions', short: 'Actions', desc: 'API routes and server work triggered by actions' },
  { kind: 'vault', idx: '04', title: 'Data & Vaults', short: 'Data', desc: 'Database tables, files, and browser storage' },
  { kind: 'helper', idx: '05', title: 'Services', short: 'Services', desc: 'AI models, payments, auth, and outside APIs' },
];
export const KIND_LABEL = { screen: 'Screen', memory: 'State', action: 'Action', vault: 'Data', helper: 'Service' };

export const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };
export const SEVERITY_CHIP = { critical: 'chip-crit', high: 'chip-bad', medium: 'chip-warn', low: 'chip-info' };

export const PROBLEM_GROUPS = [
  { id: 'all', label: 'All findings', match: () => true },
  { id: 'broken', label: 'Broken & security', match: (f) => f.category === 'broken-flow' || f.category === 'security' },
  { id: 'mock', label: 'Mock or hollow', match: (f) => f.category === 'mock-or-hollow' },
  { id: 'config', label: 'Config hazard', match: (f) => f.category === 'config-hazard' },
  { id: 'unused', label: 'Unused code', match: (f) => f.category === 'unused-code' },
];

export const CATEGORY_LABEL = {
  'broken-flow': 'Broken flow',
  security: 'Security',
  'mock-or-hollow': 'Mock or hollow',
  'config-hazard': 'Config hazard',
  'unused-code': 'Unused code',
};

export function derive(project) {
  const blocks = project.blocks || [];
  const connections = project.connections || [];
  const findings = [...(project.findings || [])].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9),
  );
  const blockById = new Map(blocks.map((b) => [b.id, b]));
  const findingsByBlock = new Map();
  for (const f of findings) {
    if (!f.blockId) continue;
    if (!findingsByBlock.has(f.blockId)) findingsByBlock.set(f.blockId, []);
    findingsByBlock.get(f.blockId).push(f);
  }
  const brokenBlocks = new Set();
  for (const c of connections) if (c.broken) { brokenBlocks.add(c.source); brokenBlocks.add(c.target); }

  const journey = project.journeyData || {};
  const metas = Object.values(journey.pageMetaByBlockId || {});
  const journeyProblems = {
    deadEnds: metas.filter((m) => m.isDeadEnd).length,
    unlinked: metas.filter((m) => m.isUnlinked).length,
    deadCtas: metas.reduce((n, m) => n + (m.deadCtaCount || 0), 0),
    loops: (journey.redirectLoops || []).length,
  };
  journeyProblems.total = journeyProblems.deadEnds + journeyProblems.unlinked + journeyProblems.deadCtas + journeyProblems.loops;

  const problemBlocks = new Set(blocks.filter((b) => b.status !== 'healthy' || findingsByBlock.has(b.id) || brokenBlocks.has(b.id)).map((b) => b.id));

  return { blocks, connections, findings, blockById, findingsByBlock, brokenBlocks, journeyProblems, problemBlocks, journey };
}

/** Status chip shown on cards: [label, chipClass]. */
export function statusChip(block, d) {
  const issues = d.findingsByBlock.get(block.id) || [];
  if (block.status === 'fake-data' || issues.some((f) => f.category === 'mock-or-hollow')) return ['Mock or hollow', 'chip-warn'];
  if (d.brokenBlocks.has(block.id) && issues.length) return ['Broken flow', 'chip-crit'];
  if (issues.some((f) => f.category === 'broken-flow' || f.category === 'security')) return ['Broken flow', 'chip-crit'];
  if (block.status === 'not-deployed') return ['Not deployed', 'chip-bad'];
  if (block.status === 'disconnected') return ['Disconnected', 'chip-bad'];
  if (block.status === 'needs-setup' || issues.length) return ['Needs setup', 'chip-warn'];
  return ['Wired & real', 'chip-ok'];
}

export function routeOf(block) {
  return block?.why?.routePath || null;
}

/* ---------------- Prompts ---------------- */

export function fixPrompt(f, project) {
  const lines = [
    `Fix this problem in ${project?.name || 'my project'}:`,
    '',
    `Problem (${f.severity}): ${f.title}`,
    `Location: ${f.filePath}${f.line ? `:${f.line}` : ''}`,
  ];
  if (f.snippet) lines.push('', 'Code:', '```', f.snippet, '```');
  if (f.explanation) lines.push('', `Why it matters: ${f.explanation}`);
  if (f.recommendation) lines.push('', `What to do: ${f.recommendation}`);
  if (f.filesToTouch?.length) lines.push('', `Files to touch: ${f.filesToTouch.join(', ')}`);
  lines.push('', 'Keep the change minimal, then tell me how to verify it.');
  return lines.join('\n');
}

export function stagePrompt(stage, bp, d, project) {
  const related = (stage.findingIds || []).map((id) => d.findings.find((f) => f.id === id)).filter(Boolean);
  const lines = [
    `In ${project?.name || 'my project'}, complete the "${stage.label}" stage of the ${bp.title} flow.`,
    '',
    `What good looks like: ${stage.whatGoodLooksLike}`,
  ];
  if (stage.gapExplanation) lines.push(`Current gap: ${stage.gapExplanation}`);
  if (stage.promptGoal) lines.push(`Goal: ${stage.promptGoal}`);
  for (const f of related) {
    lines.push('', `Related problem: ${f.title} (${f.filePath}${f.line ? `:${f.line}` : ''})`);
    if (f.recommendation) lines.push(`Suggested fix: ${f.recommendation}`);
  }
  lines.push('', 'Keep the change minimal, then tell me how to verify it.');
  return lines.join('\n');
}
