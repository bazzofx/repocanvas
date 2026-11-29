// Health & flows: verified problems, production flow blueprints, project brief & env, live site check.
import { h, icon, chip, copyButton, fill } from '../ui.js';
import { PROBLEM_GROUPS, SEVERITY_ORDER, stagePrompt } from '../engine.js';
import { problemCard } from './systemMap.js';

const state = { group: 'all' };

const STAGE_META = {
  verified: { label: 'Verified', chip: 'chip-ok', icon: 'check' },
  issue: { label: 'Needs fix', chip: 'chip-crit', icon: 'alert' },
  missing: { label: 'Not wired yet', chip: 'chip-warn', icon: 'dashed' },
};

export const healthView = {
  id: 'health',
  label: 'Health & flows',
  icon: 'health',
  badge: (ctx) => ({ n: ctx.d.findings.length, tone: ctx.d.findings.some((f) => f.severity === 'critical') ? 'bad' : ctx.d.findings.length ? 'warn' : '' }),

  mount(main, side, ctx, params = {}) {
    const { project, d } = ctx;
    const doc = h('div.doc');
    const inner = h('div.doc-inner');
    doc.append(inner);
    main.append(doc);
    if (params.group) state.group = params.group;

    const locate = (blockId) => ctx.navigate('map', { select: blockId });
    const sections = {};

    function render() {
      const group = PROBLEM_GROUPS.find((g) => g.id === state.group) || PROBLEM_GROUPS[0];
      const list = d.findings.filter(group.match);
      const sev = (s) => d.findings.filter((f) => f.severity === s).length;
      const gaps = project.blueprints?.reduce((n, b) => n + (b.gapCount || 0), 0) || 0;
      const verified = project.blueprints?.reduce((n, b) => n + (b.verifiedCount || 0), 0) || 0;

      sections.problems = h('section.section', { id: 'verified-problems' },
        h('div.section-head',
          h('div', h('h2', 'Verified problems'), h('p', 'Problems the analyzer confirmed in your code, most severe first.')),
          h('span.right', chip(`${list.length} of ${d.findings.length}`, 'chip-muted'))),
        list.length ? list.map((f) => problemCard(f, project, { onLocate: locate }))
          : h('div.empty', d.findings.length ? 'No findings in this category.' : 'No problems detected. Nice.'));

      sections.blueprints = h('section.section', { id: 'flow-blueprints' },
        h('div.section-head',
          h('div', h('h2', 'Production flow blueprints'),
            h('p', 'Compares each critical capability in your codebase against what complete, production-safe flows require stage by stage.')),
          h('span.right', chip(`${project.blueprints?.length || 0} detected flows`, 'chip-muted'))),
        project.blueprints?.length ? [...project.blueprints]
          .sort((a, b) => (b.gapCount || 0) - (a.gapCount || 0))
          .map((bp) => blueprintCard(bp))
          : h('div.empty', 'No capability flows detected yet.'));

      sections.brief = briefSection();
      sections.live = liveSection();

      inner.replaceChildren(
        h('h1', 'Health & flows'),
        h('p.sub', project.brief?.summarySentence || `${project.name}`),
        h('div.stats',
          stat(sev('critical'), 'Critical problems', 'crit'),
          stat(sev('high'), 'High severity', 'bad'),
          stat(sev('medium') + sev('low'), 'Medium & low', ''),
          stat(gaps, 'Blueprint gaps', gaps ? 'bad' : 'ok'),
          stat(verified, 'Verified stages', 'ok')),
        sections.problems, sections.blueprints, sections.brief, sections.live);
    }

    function stat(n, label, tone) {
      return h(`div.stat${tone ? '.' + tone : ''}`, h('b', String(n)), h('span', label));
    }

    function blueprintCard(bp) {
      const total = bp.stages?.length || 0;
      const gaps = bp.gapCount || 0;
      return h('article.bp',
        h('div.bp-head',
          h('h3', bp.title),
          bp.providerLabel ? chip(bp.providerLabel, 'chip-muted') : null,
          h('span.right', chip(gaps ? `${gaps} gap${gaps > 1 ? 's' : ''} · ${bp.verifiedCount}/${total} verified` : `${bp.verifiedCount}/${total} verified`, gaps ? 'chip-crit' : 'chip-ok'))),
        h('p', bp.summary),
        (bp.stages || []).map((s, i) => stageCard(s, i, bp)));
    }

    function stageCard(s, i, bp) {
      const meta = STAGE_META[s.status] || STAGE_META.missing;
      const ev = Array.isArray(s.evidence) ? s.evidence : s.evidence ? [s.evidence] : [];
      const related = (s.findingIds || []).map((id) => d.findings.find((f) => f.id === id)).filter(Boolean);
      return h(`div.stage.${s.status}`,
        h('div.stage-head',
          h('span.stage-num', String(i + 1).padStart(2, '0')),
          icon(meta.icon, 'stage-icon'),
          h('h4', s.label),
          h('span.right', chip(meta.label, meta.chip))),
        s.whatGoodLooksLike ? h('p.good', h('b', 'What good looks like: '), s.whatGoodLooksLike) : null,
        ev.map((e) => h('div.evidence',
          h('div', h('span.what', e.detail || 'Evidence'), h('span.where', `${e.filePath || ''}${e.line ? `:${e.line}` : ''}`)),
          e.blockId ? h('button.btn.btn-sm.right', { type: 'button', onclick: () => locate(e.blockId) }, icon('pin'), 'Locate on map') : null)),
        related.map((f) => h('div.evidence',
          h('div', h('span.what', f.title), h('span.where', `${f.filePath}${f.line ? `:${f.line}` : ''}`)),
          f.blockId ? h('button.btn.btn-sm.right', { type: 'button', onclick: () => locate(f.blockId) }, icon('pin'), 'Locate on map') : null)),
        s.status !== 'verified' ? h('div.gap-row',
          h('span', s.gapExplanation || 'This stage is not wired up yet.'),
          h('span.right', copyButton('Copy stage prompt', () => stagePrompt(s, bp, d, project)))) : null);
    }

    function briefSection() {
      const brief = project.brief || {};
      const counts = brief.counts || {};
      const env = brief.envKeys || [];
      const story = project.productStory || {};
      const envStatus = { 'required-in-prod': ['Required in prod', 'chip-warn'], 'guarded-in-code': ['Has fallback', 'chip-ok'] };
      return h('section.section', { id: 'project-brief' },
        h('div.section-head', h('div', h('h2', 'Project brief & env'), h('p', 'What the scanner understood about your stack and the configuration it needs.'))),
        h('div.bp',
          story.headline ? h('h3', { style: { margin: '0 0 4px', font: '700 17px/1.25 var(--font-display)' } }, story.headline) : null,
          story.elevatorPitch ? h('p', { style: { color: 'var(--muted)', margin: '0 0 12px' } }, story.elevatorPitch) : null,
          brief.stackLabels?.length ? h('div.chips', { style: { marginBottom: '14px' } }, brief.stackLabels.map((s) => chip(s, 'chip-accent'))) : null,
          h('div.stats',
            stat(counts.screens || 0, 'Screens', ''), stat(counts.memory || 0, 'State stores', ''),
            stat(counts.actions || 0, 'Actions', ''), stat(counts.vaults || 0, 'Data tables', ''), stat(counts.helpers || 0, 'Services', ''))),
        h('h3', { style: { margin: '18px 0 8px', fontSize: '14px' } }, 'Environment variables ',
          chip(brief.hasLocalEnvFile ? '.env file found' : 'No local .env file', brief.hasLocalEnvFile ? 'chip-ok' : 'chip-warn')),
        env.length ? h('div.table-wrap', h('table',
          h('thead', h('tr', h('th', 'Key'), h('th', 'Status'), h('th', 'Referenced in'))),
          h('tbody', env.map((k) => {
            const [label, cls] = envStatus[k.status] || [k.status || 'unknown', 'chip-muted'];
            return h('tr',
              h('td.mono', k.key),
              h('td', chip(label, cls)),
              h('td.mono', (k.referencedIn || []).map((r) => `${r.filePath}:${r.line}`).join(', ')));
          }))))
          : h('div.empty', 'No environment variables referenced.'),
        brief.largeFiles?.length ? h('div', h('h3', { style: { margin: '18px 0 8px', fontSize: '14px' } }, 'Large files'),
          h('div', { style: { display: 'grid', gap: '6px' } }, brief.largeFiles.map((f) => h('div.file-row', typeof f === 'string' ? f : `${f.path || f.filePath} ${f.lines ? `· ${f.lines} lines` : ''}`)))) : null);
    }

    function liveSection() {
      const url = project.liveSiteUrl;
      const out = h('div');
      const run = async (btn) => {
        btn.disabled = true;
        out.replaceChildren(h('p', { style: { color: 'var(--muted)' } }, `Checking ${url}…`));
        try {
          const r = await ctx.bridge.proxyHealth(url);
          const ok = r && (r.ok === true || r.reachable === true || (r.status >= 200 && r.status < 400));
          out.replaceChildren(h('div.callout', { class: ok ? '' : 'bad' },
            h('b', ok ? 'Reachable' : 'Problem reaching the site'),
            h('pre.snippet', { style: { margin: '8px 0 0' } }, JSON.stringify(r, null, 2))));
        } catch (err) {
          out.replaceChildren(h('div.callout.bad', err.message));
        } finally { btn.disabled = false; }
      };
      return h('section.section', { id: 'live-site' },
        h('div.section-head', h('div', h('h2', 'Live site check'), h('p', 'Asks the local bridge to load your deployed site and report whether it responds.'))),
        url ? h('div.bp',
          h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
            icon('globe'), h('span.mono', url),
            h('button.btn.btn-sm', { type: 'button', style: { marginLeft: 'auto' }, onclick: (e) => run(e.currentTarget) }, 'Check now')),
          h('div', { style: { marginTop: '10px' } }, out))
          : h('div.empty', 'No deployed URL was found in the project (homepage, canonical link or env).'));
    }

    function renderSidebar() {
      const jump = [['Verified problems', 'verified-problems'], ['Flow blueprints', 'flow-blueprints'], ['Project brief & env', 'project-brief'], ['Live site check', 'live-site']];
      fill(side, 
        h('div.side-section',
          h('div.side-section-title', 'Problem category'),
          PROBLEM_GROUPS.map((g) => h('button.side-option', {
            type: 'button', class: state.group === g.id ? 'active' : '',
            onclick: () => { state.group = g.id; renderSidebar(); render(); sections.problems.scrollIntoView({ behavior: 'smooth' }); },
          }, g.label, h('span.count', String(d.findings.filter(g.match).length))))),
        h('div.side-section',
          h('div.side-section-title', 'Jump to section'),
          jump.map(([label, id]) => h('button.side-option', { type: 'button', onclick: () => doc.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }) }, label))));
    }

    renderSidebar();
    render();
    if (params.finding) {
      requestAnimationFrame(() => {
        const idx = d.findings.filter((PROBLEM_GROUPS.find((g) => g.id === state.group) || PROBLEM_GROUPS[0]).match).findIndex((f) => f.id === params.finding);
        const card = sections.problems.querySelectorAll('.problem')[idx];
        card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card?.animate([{ boxShadow: '0 0 0 3px var(--accent)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1600 });
      });
    }
    return { unmount() { doc.remove(); } };
  },
};

export { SEVERITY_ORDER };
