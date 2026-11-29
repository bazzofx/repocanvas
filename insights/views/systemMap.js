// System map: architecture lanes, animated data flow, selection walkthrough and detail panel.
import { createCanvas } from '../canvas.js';
import { h, icon, chip, countBadge, copyButton, storage, fileLoc, fill } from '../ui.js';
import { LANES, KIND_LABEL, SEVERITY_CHIP, statusChip, routeOf, fixPrompt, CATEGORY_LABEL } from '../engine.js';

const CARD_W = 240;
const LANE_GAP = 110;
const ROW_GAP = 18;
const TOP = 96;

const filters = { problemsOnly: false, lanesOff: new Set(), scope: 'all', motion: true };

function laneColor(kind) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--lane-${kind}`).trim() || '#888';
}

export const systemMapView = {
  id: 'map',
  label: 'System map',
  icon: 'map',
  badge: (ctx) => ({ n: ctx.d.blocks.length }),

  mount(main, side, ctx, params = {}) {
    const { project, d } = ctx;
    const posKey = `rc-insights:pos:${project.rootPath || project.id}`;
    let saved = storage(posKey) || {};
    let selected = null;

    const host = h('div', { style: { position: 'absolute', inset: '0' } });
    main.append(host);
    const canvas = createCanvas(host, { onBackgroundClick: () => clearSelection(true) });
    canvas.setMotion(filters.motion);

    /* ---------- toolbar ---------- */
    const clearBtn = h('button.btn.btn-sm.btn-primary', { type: 'button', hidden: true, onclick: () => clearSelection(true) }, icon('back'), 'Clear selection');
    const motionBtn = h('button.btn.btn-sm', { type: 'button', title: 'Toggle flow animation', onclick: () => {
      filters.motion = !filters.motion;
      canvas.setMotion(filters.motion);
      renderMotionBtn();
    } });
    const renderMotionBtn = () => motionBtn.replaceChildren(icon(filters.motion ? 'pause' : 'play'), filters.motion ? 'Pause flow' : 'Animate flow');
    renderMotionBtn();
    const resetBtn = h('button.btn.btn-sm', { type: 'button', title: 'Forget dragged positions', onclick: () => {
      saved = {};
      storage(posKey, null);
      layout(true);
      canvas.fit();
    } }, icon('layout'), 'Reset layout');
    host.append(h('div.canvas-toolbar', clearBtn, motionBtn, resetBtn));
    const caption = h('div.caption', { hidden: true });
    host.append(caption);

    /* ---------- nodes ---------- */
    const laneHeads = new Map();
    LANES.forEach((lane, li) => {
      const count = d.blocks.filter((b) => b.kind === lane.kind).length;
      const el = h(`div.lane-head.lane-${lane.kind}`,
        h('div.lane-head-title', h('span.dot'), `${lane.idx} · ${lane.title}`, countBadge(count)),
        h('p', lane.desc));
      laneHeads.set(lane.kind, canvas.addNode(`lane:${lane.kind}`, el, li * (CARD_W + LANE_GAP), 0, { dimmable: false, color: laneColor(lane.kind) }));
    });

    for (const b of d.blocks) {
      const issues = d.findingsByBlock.get(b.id) || [];
      const [statusLabel, statusCls] = statusChip(b, d);
      const route = routeOf(b);
      const card = h(`div.card.lane-${b.kind}`,
        h('div.card-top',
          h('span.chip.chip-kind', icon(b.kind), KIND_LABEL[b.kind] || b.kind),
          issues.length ? chip(`${issues.length} issue${issues.length > 1 ? 's' : ''}`, issues.some((f) => f.severity === 'critical') ? 'chip-crit' : 'chip-bad') : null,
          h('span.spacer'),
          route ? h('span.route-badge', { title: route }, icon(route.startsWith('/') ? 'globe' : 'screen'), route) : null),
        h('p.card-title', b.title),
        b.summary ? h('p.card-sum', b.summary) : null,
        h('div.card-foot', chip(statusLabel, `${statusCls} chip-dot`)));
      const n = canvas.addNode(b.id, card, 0, 0, {
        draggable: true,
        color: laneColor(b.kind),
        kind: b.kind,
        className: d.brokenBlocks.has(b.id) ? 'has-broken' : '',
        onClick: () => select(b.id),
        onMove: (x, y) => { saved[b.id] = { x, y }; storage(posKey, saved); },
      });
      n.block = b;
    }

    const edgeDefs = d.connections.map((c) => ({
      id: c.id,
      from: c.source,
      to: c.target,
      color: c.broken ? 'var(--crit)' : laneColor(d.blockById.get(c.source)?.kind),
      cls: c.broken ? 'edge-broken' : '',
      conn: c,
    }));

    /* ---------- layout ---------- */
    function visibleBlock(b) {
      if (filters.lanesOff.has(b.kind)) return false;
      if (filters.scope !== 'all' && b.scope !== filters.scope) return false;
      if (filters.problemsOnly && !d.problemBlocks.has(b.id)) return false;
      return true;
    }

    function layout(autoOnly = false) {
      const visible = d.blocks.filter(visibleBlock);
      const visibleIds = new Set(visible.map((b) => b.id));
      for (const n of canvas.nodes.values()) {
        if (n.block) n.el.hidden = !visibleIds.has(n.id);
      }
      for (const [kind, n] of laneHeads) n.el.hidden = filters.lanesOff.has(kind);

      // Lane x positions skip hidden lanes so the map stays compact.
      const laneX = new Map();
      let col = 0;
      for (const lane of LANES) {
        if (filters.lanesOff.has(lane.kind)) continue;
        laneX.set(lane.kind, col * (CARD_W + LANE_GAP));
        canvas.moveNode(`lane:${lane.kind}`, col * (CARD_W + LANE_GAP), 0);
        col++;
      }

      // Barycentric ordering within lanes to reduce crossings.
      const lanes = new Map(LANES.map((l) => [l.kind, visible.filter((b) => b.kind === l.kind)]));
      const neighbors = new Map(visible.map((b) => [b.id, []]));
      for (const c of d.connections) {
        if (visibleIds.has(c.source) && visibleIds.has(c.target)) {
          neighbors.get(c.source).push(c.target);
          neighbors.get(c.target).push(c.source);
        }
      }
      const order = new Map();
      for (const list of lanes.values()) {
        list.sort((a, b) => (d.problemBlocks.has(b.id) - d.problemBlocks.has(a.id)) || a.title.localeCompare(b.title));
        list.forEach((b, i) => order.set(b.id, i / Math.max(1, list.length - 1)));
      }
      for (let sweep = 0; sweep < 6; sweep++) {
        const seq = sweep % 2 ? [...LANES].reverse() : LANES;
        for (const lane of seq) {
          const list = lanes.get(lane.kind);
          const score = new Map(list.map((b) => {
            const ns = neighbors.get(b.id).filter((id) => d.blockById.get(id)?.kind !== lane.kind);
            return [b.id, ns.length ? ns.reduce((s, id) => s + order.get(id), 0) / ns.length : order.get(b.id)];
          }));
          list.sort((a, b) => score.get(a.id) - score.get(b.id));
          list.forEach((b, i) => order.set(b.id, i / Math.max(1, list.length - 1)));
        }
      }

      canvas.measure();
      for (const [kind, list] of lanes) {
        let y = TOP;
        for (const b of list) {
          const n = canvas.nodes.get(b.id);
          const pos = saved[b.id];
          if (pos && !autoOnly) canvas.moveNode(b.id, pos.x, pos.y);
          else if (pos && autoOnly) canvas.moveNode(b.id, laneX.get(kind), y);
          else canvas.moveNode(b.id, laneX.get(kind), y);
          y += n.h + ROW_GAP;
        }
      }
      canvas.setEdges(edgeDefs);
      if (selected) select(selected.id, { keepView: true });
    }

    /* ---------- selection ---------- */
    function chainFrom(id) {
      const ins = new Map(), outs = new Map();
      for (const e of edgeDefs) {
        if (!ins.has(e.to)) ins.set(e.to, []);
        if (!outs.has(e.from)) outs.set(e.from, []);
        ins.get(e.to).push(e);
        outs.get(e.from).push(e);
      }
      const nodeIds = new Set([id]);
      const up = [], down = [];
      const walk = (start, map, key, acc) => {
        const seen = new Set([start]);
        let frontier = [start], depth = 0;
        while (frontier.length && depth < 4) {
          const next = [];
          for (const nid of frontier) {
            for (const e of map.get(nid) || []) {
              const other = e[key];
              acc.push({ e, depth });
              nodeIds.add(other);
              if (!seen.has(other)) { seen.add(other); next.push(other); }
            }
          }
          frontier = next; depth++;
        }
      };
      walk(id, ins, 'from', up);
      walk(id, outs, 'to', down);
      const ordered = [...up.sort((a, b) => b.depth - a.depth), ...down.sort((a, b) => a.depth - b.depth)];
      const seenE = new Set();
      const edgesOrdered = ordered.map((x) => x.e).filter((e) => !seenE.has(e.id) && seenE.add(e.id));
      return { nodeIds, edgesOrdered };
    }

    function select(id, { keepView = false } = {}) {
      const b = d.blockById.get(id);
      if (!b) return;
      const node = canvas.nodes.get(id);
      if (node?.el.hidden) {
        filters.problemsOnly = false; filters.lanesOff.delete(b.kind); filters.scope = 'all';
        renderSidebar(); layout();
      }
      for (const n of canvas.nodes.values()) n.el.classList.toggle('selected', n.id === id);
      selected = b;
      const { nodeIds, edgesOrdered } = chainFrom(id);
      canvas.highlight(nodeIds, new Set(edgesOrdered.map((e) => e.id)));
      canvas.setLabels(edgesOrdered.slice(0, 14).map((e, i) => ({ edgeId: e.id, step: i + 1, text: e.conn.label })));
      clearBtn.hidden = false;
      caption.hidden = false;
      caption.textContent = narrate(b);
      ctx.openPanel(blockPanel(b));
      if (!keepView) canvas.centerOn(id);
    }

    function selectChain(chain) {
      const ids = (chain.orderedBlockIds || []).filter((x) => d.blockById.has(x));
      if (!ids.length) return;
      filters.problemsOnly = false; filters.lanesOff.clear(); filters.scope = 'all';
      renderSidebar(); layout();
      for (const n of canvas.nodes.values()) n.el.classList.toggle('selected', ids.includes(n.id));
      const edgeIds = new Set(), labels = [];
      for (let i = 0; i < ids.length - 1; i++) {
        const e = edgeDefs.find((x) => x.from === ids[i] && x.to === ids[i + 1]);
        if (e) {
          edgeIds.add(e.id);
          labels.push({ edgeId: e.id, step: labels.length + 1, text: e.conn.label });
        }
      }
      selected = null;
      canvas.highlight(new Set(ids), edgeIds);
      canvas.setLabels(labels);
      clearBtn.hidden = false;
      caption.hidden = false;
      caption.textContent = `${chain.title}: ${(chain.stepVerbs || []).join(' → ') || chain.summary}${chain.hasBreak ? ' — this flow has a break.' : ''}`;
      ctx.openPanel(chainPanel(chain, ids));
      canvas.fit(60, (n) => ids.includes(n.id), 0.62);
    }

    function clearSelection(closePanel) {
      selected = null;
      for (const n of canvas.nodes.values()) n.el.classList.remove('selected');
      canvas.clearHighlight();
      clearBtn.hidden = true;
      caption.hidden = true;
      if (closePanel) ctx.closePanel();
    }

    function narrate(b) {
      const ins = d.connections.filter((c) => c.target === b.id).map((c) => d.blockById.get(c.source)?.title).filter(Boolean);
      const outs = d.connections.filter((c) => c.source === b.id);
      const outText = outs.map((c) => `${c.label.toLowerCase()} → ${d.blockById.get(c.target)?.title}`).join(', ');
      const list = (arr) => (arr.length > 2 ? `${arr.slice(0, -1).join(', ')} and ${arr.at(-1)}` : arr.join(' and '));
      if (ins.length && outs.length) return `Info arrives from ${list(ins)} into ${b.title}, which ${outText}.`;
      if (outs.length) return `${b.title} ${outText}.`;
      if (ins.length) return `${list(ins)} ${ins.length > 1 ? 'feed' : 'feeds'} into ${b.title}.`;
      return `${b.title} has no detected connections yet.`;
    }

    /* ---------- panels ---------- */
    function blockPanel(b) {
      const issues = d.findingsByBlock.get(b.id) || [];
      const [statusLabel, statusCls] = statusChip(b, d);
      const why = b.why || {};
      const spec = why.screenSpec;
      const ins = d.connections.filter((c) => c.target === b.id);
      const outs = d.connections.filter((c) => c.source === b.id);
      const connRow = (c, otherId, dir) => {
        const o = d.blockById.get(otherId);
        return h('li', chip(dir, c.broken ? 'chip-crit' : 'chip-muted'),
          h('button.link-btn', { type: 'button', onclick: () => select(otherId) }, o?.title || otherId),
          h('span', { style: { color: 'var(--muted)', fontSize: '12px' } }, c.label));
      };
      return h('div',
        h('div.chips', h(`span.chip.chip-kind.lane-${b.kind}`, icon(b.kind), KIND_LABEL[b.kind]), chip(statusLabel, `${statusCls} chip-dot`)),
        h('h2', b.title),
        b.summary ? h('p.lead', b.summary) : null,
        b.statusReason ? h('div.callout.bad', b.statusReason) : null,
        why.whyItExists || why.userJob ? h('div', h('h3', 'Why it exists'),
          why.whyItExists ? h('p', why.whyItExists) : null,
          why.userJob ? h('p.lead', why.userJob) : null) : null,
        h('dl.kv', { style: { marginTop: '12px' } },
          routeOf(b) ? [h('dt', 'Route'), h('dd.mono', routeOf(b))] : null,
          b.domainLabel ? [h('dt', 'Area'), h('dd', b.domainLabel)] : null,
          b.scope ? [h('dt', 'Scope'), h('dd', b.scope)] : null,
          why.tableSchema ? [h('dt', 'Table'), h('dd.mono', `${why.tableSchema.tableName} · ${why.tableSchema.readCount || 0} reads · ${why.tableSchema.writeCount || 0} writes`)] : null,
          why.serviceDetail ? [h('dt', 'Service'), h('dd', why.serviceDetail)] : null),
        b.technicalFiles?.length ? h('div', h('h3', 'Files'), h('div', { style: { display: 'grid', gap: '6px' } }, b.technicalFiles.map((f) => h('div.file-row', f)))) : null,
        spec?.controls?.length ? h('div', h('h3', 'Controls on this screen'),
          h('ul.list', spec.controls.map((c) => h('li', chip(c.kind, 'chip-muted'), h('span', c.label),
            c.targetRoute ? h('span.mono', { style: { color: 'var(--muted)' } }, `${c.method || ''} ${c.targetRoute}`) : null)))) : null,
        ins.length || outs.length ? h('div', h('h3', 'Connections'),
          h('ul.list', ins.map((c) => connRow(c, c.source, 'from')), outs.map((c) => connRow(c, c.target, 'to')))) : null,
        h('h3', `Verified problems (${issues.length})`),
        issues.length ? issues.map((f) => problemCard(f, project)) : h('p.lead', 'No problems detected for this piece.'),
      );
    }

    function chainPanel(chain, ids) {
      return h('div',
        h('div.chips', chip('End-to-end flow', 'chip-accent'), chain.hasBreak ? chip('Has a break', 'chip-crit chip-dot') : chip('Complete', 'chip-ok chip-dot')),
        h('h2', chain.title),
        chain.triggerLabel ? h('p.lead', `Starts when someone uses “${chain.triggerLabel}”.`) : null,
        h('h3', 'Steps'),
        h('ol', { style: { paddingLeft: '20px', margin: 0, display: 'grid', gap: '6px' } },
          (chain.stepVerbs || []).map((s, i) => h('li', h('button.link-btn', { type: 'button', onclick: () => ids[i] && select(ids[i]) }, s)))),
      );
    }

    /* ---------- sidebar ---------- */
    function renderSidebar() {
      const opt = (label, active, onclick, extra = {}) => h('button.side-option', { type: 'button', class: active ? 'active' : '', onclick, ...extra.attrs },
        extra.dot ? h('span.dot', { style: { background: extra.dot } }) : null,
        extra.idx ? h('span.idx', extra.idx) : null,
        label,
        extra.count != null ? h('span.count', String(extra.count)) : null);
      const scopes = [...new Set(d.blocks.map((b) => b.scope).filter(Boolean))];
      const chains = (project.productStory?.capabilityChains || []).slice(0, 12);
      fill(side, 
        h('div.side-section',
          h('div.side-section-title', 'Map filters'),
          opt('All pieces', !filters.problemsOnly, () => { filters.problemsOnly = false; refresh(); }, { count: d.blocks.length }),
          opt('Problems only', filters.problemsOnly, () => { filters.problemsOnly = true; refresh(); }, { count: d.problemBlocks.size })),
        h('div.side-section',
          h('div.side-section-title', 'Architecture lanes'),
          LANES.map((l) => {
            const b = opt(l.short, false, () => {
              filters.lanesOff.has(l.kind) ? filters.lanesOff.delete(l.kind) : filters.lanesOff.add(l.kind);
              refresh();
            }, { dot: laneColor(l.kind), idx: l.idx, count: d.blocks.filter((x) => x.kind === l.kind).length, attrs: { 'aria-pressed': String(!filters.lanesOff.has(l.kind)) } });
            if (filters.lanesOff.has(l.kind)) b.classList.add('off');
            return b;
          })),
        scopes.length > 1 ? h('div.side-section',
          h('div.side-section-title', 'Project scope'),
          opt('All scopes', filters.scope === 'all', () => { filters.scope = 'all'; refresh(); }, { count: d.blocks.length }),
          scopes.map((s) => opt(s[0].toUpperCase() + s.slice(1), filters.scope === s, () => { filters.scope = s; refresh(); }, { count: d.blocks.filter((b) => b.scope === s).length }))) : null,
        chains.length ? h('div.side-section',
          h('div.side-section-title', 'End-to-end flows'),
          chains.map((c) => opt(c.title, false, () => selectChain(c), { dot: c.hasBreak ? 'var(--crit)' : 'var(--ok)' }))) : null,
      );
    }
    function refresh() {
      clearSelection(true);
      renderSidebar();
      layout();
      canvas.fit();
    }

    renderSidebar();
    layout();
    requestAnimationFrame(() => {
      canvas.fit();
      if (params.select) select(params.select);
      else if (params.chain) {
        const c = (project.productStory?.capabilityChains || []).find((x) => x.id === params.chain);
        if (c) selectChain(c);
      }
    });

    return {
      select,
      clearSelection: () => clearSelection(false),
      unmount() { canvas.destroy(); host.remove(); },
    };
  },
};

export function problemCard(f, project, { onLocate } = {}) {
  return h('div.problem',
    h('div.problem-head',
      chip(f.severity[0].toUpperCase() + f.severity.slice(1), SEVERITY_CHIP[f.severity] || 'chip-muted'),
      f.category ? chip(CATEGORY_LABEL[f.category] || f.category, 'chip-muted') : null,
      h('span.loc', fileLoc(f))),
    h('h4', f.title),
    f.explanation ? h('p', f.explanation) : null,
    f.snippet ? h('pre.snippet', f.snippet) : null,
    f.recommendation ? h('p.rec', f.recommendation) : null,
    h('div.actions-row',
      copyButton('Copy fix prompt', () => fixPrompt(f, project)),
      onLocate && f.blockId ? h('button.btn.btn-sm', { type: 'button', onclick: () => onLocate(f.blockId) }, icon('pin'), 'Locate on map') : null),
  );
}
