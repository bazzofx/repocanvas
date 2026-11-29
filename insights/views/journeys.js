// User journeys: how visitors move between screens (links, popups, redirects, forms).
import { createCanvas } from '../canvas.js';
import { h, icon, chip, storage, fill } from '../ui.js';

const CARD_W = 240;
const COL_GAP = 120;
const ROW_GAP = 22;
const TOP = 84;

const filter = { mode: 'all' }; // all | problems | dead-end | unlinked | dead-cta

const EDGE_KIND = {
  link: { label: 'Link', var: '--lane-screen' },
  'modal-open': { label: 'Opens popup', var: '--lane-memory' },
  redirect: { label: 'Redirect', var: '--lane-action' },
  form: { label: 'Form submit', var: '--lane-helper' },
  'router-push': { label: 'Navigates in code', var: '--lane-vault' },
};
const cssVar = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888';
const ACCESS = {
  public: ['Public', 'chip-ok', 'globe'],
  'auth-entry': ['Sign-in entry', 'chip-accent', 'lock'],
  protected: ['Signed-in only', 'chip-accent', 'lock'],
  modal: ['Popup', 'chip-muted', 'screen'],
  outcome: ['Outcome page', 'chip-muted', 'check'],
};

function flags(m) {
  const out = [];
  if (m.isDeadEnd) out.push(['Dead end', 'chip-crit']);
  if (m.isUnlinked) out.push(['Unlinked', 'chip-warn']);
  if (m.deadCtaCount) out.push([`${m.deadCtaCount} dead button${m.deadCtaCount > 1 ? 's' : ''}`, 'chip-crit']);
  return out;
}

export const journeysView = {
  id: 'journeys',
  label: 'User journeys',
  icon: 'journeys',
  badge: (ctx) => ({ n: ctx.d.journeyProblems.total, tone: ctx.d.journeyProblems.total ? 'bad' : '', pip: ctx.d.journeyProblems.total > 0 }),

  mount(main, side, ctx) {
    const { project, d } = ctx;
    const journey = d.journey;
    const metas = journey.pageMetaByBlockId || {};
    const screens = d.blocks.filter((b) => metas[b.id]);
    const posKey = `rc-insights:jpos:${project.rootPath || project.id}`;
    const saved = storage(posKey) || {};

    const host = h('div', { style: { position: 'absolute', inset: '0' } });
    main.append(host);

    if (!screens.length) {
      host.append(h('div.state', h('div.state-card',
        h('p.state-title', 'No screens found'),
        h('p.state-sub', 'The analyzer did not detect any pages or routes to map journeys between.'))));
      fill(side, );
      return { unmount() { host.remove(); } };
    }

    const canvas = createCanvas(host, { onBackgroundClick: () => clear(true) });
    const caption = h('div.caption', { hidden: true });
    const clearBtn = h('button.btn.btn-sm.btn-primary', { type: 'button', hidden: true, onclick: () => clear(true) }, icon('back'), 'Clear selection');
    host.append(h('div.canvas-toolbar', clearBtn), caption);

    // Columns come from the analyzer's journey layout.
    const cols = [...new Set(screens.map((b) => metas[b.id].column ?? 0))].sort((a, b) => a - b);
    const colX = new Map(cols.map((c, i) => [c, i * (CARD_W + COL_GAP)]));
    for (const c of cols) {
      const labels = [...new Set(screens.filter((b) => (metas[b.id].column ?? 0) === c).map((b) => metas[b.id].clusterLabel).filter(Boolean))];
      const el = h('div.lane-head.lane-screen',
        h('div.lane-head-title', h('span.dot'), `Step ${cols.indexOf(c) + 1}`),
        h('p', labels.join(' · ') || 'Screens'));
      canvas.addNode(`col:${c}`, el, colX.get(c), 0, { dimmable: false, color: cssVar('--lane-screen') });
    }

    for (const b of screens) {
      const m = metas[b.id];
      const [accLabel, accCls, accIcon] = ACCESS[m.accessKind] || [m.accessKind || 'Page', 'chip-muted', 'screen'];
      const metric = (ic, n, label) => (n ? h('span', { title: label }, icon(ic), `${n} ${label}`) : null);
      const card = h('div.card.lane-screen',
        h('div.card-top', chip(accLabel, accCls, accIcon), h('span.spacer'),
          m.routePath ? h('span.route-badge', { title: m.routePath }, m.routePath) : null),
        h('p.card-title', b.title),
        h('div.metrics',
          metric('link', m.linkCount, 'links'), metric('click', m.buttonCount, 'buttons'), metric('form', m.formCount, 'forms'),
          metric('api', m.apiCount, 'API calls'), metric('table', m.tableCount, 'tables')),
        flags(m).length ? h('div.card-foot', flags(m).map(([t, c]) => chip(t, `${c} chip-dot`))) : null);
      const n = canvas.addNode(b.id, card, colX.get(m.column ?? 0), 0, {
        draggable: true,
        color: cssVar(m.isDeadEnd || m.deadCtaCount ? '--crit' : '--lane-screen'),
        className: m.isDeadEnd || m.deadCtaCount ? 'has-broken' : '',
        onClick: () => select(b.id),
        onMove: (x, y) => { saved[b.id] = { x, y }; storage(posKey, saved); },
      });
      n.block = b;
    }

    const transitions = journey.transitions || [];
    const chrome = journey.sharedChromeLinks || [];
    const edgeDefs = [
      ...transitions.filter((t) => metas[t.sourceId] && metas[t.targetId]).map((t) => ({
        id: t.id, from: t.sourceId, to: t.targetId, t,
        color: cssVar((EDGE_KIND[t.kind] || EDGE_KIND.link).var),
        cls: t.kind === 'redirect' ? 'edge-dashed' : '',
      })),
      ...chrome.filter((t) => metas[t.sourceId] && metas[t.targetId]).map((t, i) => ({
        id: t.id || `chrome-${i}`, from: t.sourceId, to: t.targetId, t: { ...t, label: t.label || 'Shared nav link' },
        color: cssVar('--muted'), cls: 'edge-dashed', particle: false,
      })),
    ];

    function visible(b) {
      const m = metas[b.id];
      switch (filter.mode) {
        case 'problems': return m.isDeadEnd || m.isUnlinked || m.deadCtaCount > 0;
        case 'dead-end': return m.isDeadEnd;
        case 'unlinked': return m.isUnlinked;
        case 'dead-cta': return m.deadCtaCount > 0;
        default: return true;
      }
    }

    function layout() {
      for (const n of canvas.nodes.values()) if (n.block) n.el.hidden = !visible(n.block);
      canvas.measure();
      for (const c of cols) {
        let y = TOP;
        const list = screens.filter((b) => (metas[b.id].column ?? 0) === c && visible(b))
          .sort((a, b) => (metas[a.id].clusterLabel || '').localeCompare(metas[b.id].clusterLabel || '') || a.title.localeCompare(b.title));
        for (const b of list) {
          const pos = saved[b.id];
          canvas.moveNode(b.id, pos ? pos.x : colX.get(c), pos ? pos.y : y);
          y += canvas.nodes.get(b.id).h + ROW_GAP;
        }
      }
      canvas.setEdges(edgeDefs);
    }

    function select(id) {
      const b = d.blockById.get(id);
      const m = metas[id];
      for (const n of canvas.nodes.values()) n.el.classList.toggle('selected', n.id === id);
      const related = edgeDefs.filter((e) => e.from === id || e.to === id);
      canvas.highlight(new Set([id, ...related.flatMap((e) => [e.from, e.to])]), new Set(related.map((e) => e.id)));
      canvas.setLabels(related.slice(0, 12).map((e, i) => ({ edgeId: e.id, step: i + 1, text: e.t.label || EDGE_KIND[e.t.kind]?.label || 'Goes to' })));
      clearBtn.hidden = false;
      const ins = related.filter((e) => e.to === id).length, outs = related.filter((e) => e.from === id).length;
      caption.hidden = false;
      caption.textContent = `${b.title} is reached from ${ins} place${ins === 1 ? '' : 's'} and leads to ${outs} other screen${outs === 1 ? '' : 's'}.${m.isDeadEnd ? ' Visitors can get stuck here.' : ''}`;
      ctx.openPanel(panel(b, m, related));
    }

    function clear(closePanel) {
      for (const n of canvas.nodes.values()) n.el.classList.remove('selected');
      canvas.clearHighlight();
      clearBtn.hidden = true;
      caption.hidden = true;
      if (closePanel) ctx.closePanel();
    }

    function panel(b, m, related) {
      const [accLabel, accCls] = ACCESS[m.accessKind] || [m.accessKind || 'Page', 'chip-muted'];
      const controls = b.why?.screenSpec?.controls || [];
      return h('div',
        h('div.chips', chip('Screen', 'chip-accent'), chip(accLabel, accCls), flags(m).map(([t, c]) => chip(t, `${c} chip-dot`))),
        h('h2', b.title),
        b.summary ? h('p.lead', b.summary) : null,
        h('dl.kv', { style: { marginTop: '10px' } },
          h('dt', 'Route'), h('dd.mono', m.routePath || '—'),
          h('dt', 'Group'), h('dd', m.clusterLabel || '—'),
          h('dt', 'On page'), h('dd', `${m.linkCount} links · ${m.buttonCount} buttons · ${m.formCount} forms · ${m.apiCount} API calls`)),
        m.isDeadEnd ? h('div.callout.bad', { style: { marginTop: '12px' } }, 'Dead end: nothing on this screen leads anywhere else.') : null,
        m.isUnlinked ? h('div.callout', { style: { marginTop: '12px' } }, 'Unlinked: no other screen links here, so visitors can only reach it by typing the URL.') : null,
        related.length ? h('div', h('h3', 'Journeys'),
          h('ul.list', related.map((e) => {
            const out = e.from === b.id;
            const other = d.blockById.get(out ? e.to : e.from);
            return h('li', chip(out ? 'to' : 'from', 'chip-muted'),
              h('button.link-btn', { type: 'button', onclick: () => select(other.id) }, other?.title),
              h('span', { style: { color: 'var(--muted)', fontSize: '12px' } }, `${e.t.label || ''}${e.t.filePath ? ` · ${e.t.filePath}:${e.t.line}` : ''}`));
          }))) : null,
        controls.length ? h('div', h('h3', 'Controls'),
          h('ul.list', controls.map((c) => h('li', chip(c.kind, 'chip-muted'), c.label, c.targetRoute ? h('span.mono', { style: { color: 'var(--muted)' } }, c.targetRoute) : null)))) : null,
        h('div.actions-row', { style: { marginTop: '18px' } },
          h('button.btn.btn-sm', { type: 'button', onclick: () => ctx.navigate('map', { select: b.id }) }, icon('map'), 'Show on System map')));
    }

    function renderSidebar() {
      const jp = d.journeyProblems;
      const opt = (mode, label, n) => h('button.side-option', {
        type: 'button', class: filter.mode === mode ? 'active' : '',
        onclick: () => { filter.mode = mode; clear(true); renderSidebar(); layout(); canvas.fit(); },
      }, label, h('span.count', String(n)));
      const loops = journey.redirectLoops || [];
      fill(side, 
        h('div.side-section',
          h('div.side-section-title', 'Journey filters'),
          opt('all', 'All screens', screens.length),
          opt('problems', 'Problems only', screens.filter((b) => { const m = metas[b.id]; return m.isDeadEnd || m.isUnlinked || m.deadCtaCount > 0; }).length)),
        h('div.side-section',
          h('div.side-section-title', 'Journey problems'),
          opt('dead-end', 'Dead ends', jp.deadEnds),
          opt('unlinked', 'Unlinked pages', jp.unlinked),
          opt('dead-cta', 'Screens with dead buttons', screens.filter((b) => metas[b.id].deadCtaCount > 0).length),
          h('div.side-option', { style: { cursor: 'default' } }, 'Redirect loops', h('span.count', String(loops.length)))),
        h('div.side-section',
          h('div.side-section-title', 'Connection types'),
          Object.entries(EDGE_KIND).filter(([k]) => edgeDefs.some((e) => e.t.kind === k)).map(([, v]) =>
            h('div.side-option', { style: { cursor: 'default' } }, h('span.dot', { style: { background: cssVar(v.var) } }), v.label)),
          chrome.length ? h('div.side-option', { style: { cursor: 'default' } }, h('span.dot', { style: { background: cssVar('--muted') } }), 'Shared nav link') : null),
        loops.length ? h('div.side-section',
          h('div.side-section-title', 'Redirect loops'),
          loops.map((l) => h('div.side-option', { style: { cursor: 'default', color: 'var(--crit)' } },
            Array.isArray(l) ? l.join(' → ') : (l.routes || l.blockIds || []).join(' → ') || JSON.stringify(l)))) : null,
      );
    }

    renderSidebar();
    layout();
    requestAnimationFrame(() => canvas.fit());
    return { clearSelection: () => clear(false), unmount() { canvas.destroy(); host.remove(); } };
  },
};
