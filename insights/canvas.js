// Pan / zoom / drag canvas with animated orthogonal connectors and a minimap.
import { h, icon } from './ui.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const GRID = 22;
let uid = 0;

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, String(v));
  return el;
}

/** Turn a polyline into a path with rounded corners. */
function roundedPath(pts, r = 10) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
    const d1 = Math.hypot(p1.x - p0.x, p1.y - p0.y), d2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const rr = Math.min(r, d1 / 2, d2 / 2);
    if (rr < 0.5) { d += ` L${p1.x},${p1.y}`; continue; }
    const a = { x: p1.x + ((p0.x - p1.x) / d1) * rr, y: p1.y + ((p0.y - p1.y) / d1) * rr };
    const b = { x: p1.x + ((p2.x - p1.x) / d2) * rr, y: p1.y + ((p2.y - p1.y) / d2) * rr };
    d += ` L${a.x},${a.y} Q${p1.x},${p1.y} ${b.x},${b.y}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last.x},${last.y}`;
}

export function createCanvas(host, { minimap = true, onBackgroundClick, onChange } = {}) {
  const id = ++uid;
  const root = h('div.canvas');
  const world = h('div.world');
  const svg = svgEl('svg', { class: 'edges' });
  const nodesLayer = h('div.nodes');
  const labelsLayer = h('div.nodes');
  world.append(svg, nodesLayer, labelsLayer);
  root.append(world);

  const controls = h('div.canvas-controls',
    h('button.icon-btn', { type: 'button', title: 'Zoom in', 'aria-label': 'Zoom in', onclick: () => zoomCenter(1.25) }, icon('plus')),
    h('button.icon-btn', { type: 'button', title: 'Zoom out', 'aria-label': 'Zoom out', onclick: () => zoomCenter(0.8) }, icon('minus')),
    h('button.icon-btn', { type: 'button', title: 'Fit to screen', 'aria-label': 'Fit to screen', onclick: () => fit() }, icon('fit')),
  );
  root.append(controls);

  let mini = null, miniCtx = null;
  if (minimap) {
    mini = h('canvas.minimap', { width: 380, height: 240, 'aria-label': 'Minimap — click to move the view' });
    miniCtx = mini.getContext('2d');
    root.append(mini);
  }
  host.append(root);

  const view = { x: 40, y: 40, k: 1 };
  const nodes = new Map();
  let edges = [];
  let rafPending = false;

  /* ---------- transform ---------- */
  function apply() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.k})`;
    const g = GRID * view.k;
    root.style.backgroundSize = `${g}px ${g}px`;
    root.style.backgroundPosition = `${view.x}px ${view.y}px`;
    scheduleMini();
    onChange?.(view);
  }
  function zoomAt(factor, cx, cy) {
    const k = Math.min(2.2, Math.max(0.15, view.k * factor));
    const f = k / view.k;
    view.x = cx - (cx - view.x) * f;
    view.y = cy - (cy - view.y) * f;
    view.k = k;
    apply();
  }
  function zoomCenter(factor) {
    const r = root.getBoundingClientRect();
    zoomAt(factor, r.width / 2, r.height / 2);
  }
  function bounds(filter) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const n of nodes.values()) {
      if (n.el.hidden || (filter && !filter(n))) continue;
      x1 = Math.min(x1, n.x); y1 = Math.min(y1, n.y);
      x2 = Math.max(x2, n.x + n.w); y2 = Math.max(y2, n.y + n.h);
    }
    if (x1 === Infinity) return { x: 0, y: 0, w: 1, h: 1 };
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function fit(pad = 48, filter, minK) {
    const r = root.getBoundingClientRect();
    if (!r.width) return;
    if (minK == null) minK = r.width < 700 ? 0.55 : 0.2; // stay readable on phones; pan from there
    if (r.width < 700) pad = Math.min(pad, 20);
    const b = bounds(filter);
    const k = Math.min(1.15, Math.max(minK, Math.min((r.width - pad * 2) / b.w, (r.height - pad * 2) / b.h)));
    view.k = k;
    view.x = b.w * k > r.width - pad * 2 && r.width < 700 ? pad - b.x * k : (r.width - b.w * k) / 2 - b.x * k;
    view.y = b.h * k > r.height - pad * 2 ? Math.max(pad, 56) - b.y * k : Math.max(pad, (r.height - b.h * k) / 2) - b.y * k;
    apply();
  }
  function centerOn(nodeId) {
    const n = nodes.get(nodeId);
    if (!n) return;
    const r = root.getBoundingClientRect();
    const k = Math.max(view.k, 0.85);
    view.k = k;
    view.x = r.width / 2 - (n.x + n.w / 2) * k;
    view.y = r.height / 2 - (n.y + n.h / 2) * k;
    apply();
  }

  /* ---------- nodes ---------- */
  function addNode(nid, el, x, y, opts = {}) {
    const wrap = h('div.node', { dataset: { id: nid } }, el);
    if (opts.draggable) wrap.classList.add('draggable');
    if (opts.dimmable !== false) wrap.classList.add('dimmable');
    if (opts.className) wrap.classList.add(...opts.className.split(' '));
    nodesLayer.append(wrap);
    const n = { id: nid, el: wrap, x, y, w: 0, h: 0, color: opts.color || '#888', onClick: opts.onClick, onMove: opts.onMove, draggable: !!opts.draggable, kind: opts.kind };
    nodes.set(nid, n);
    place(n);
    return n;
  }
  function place(n) { n.el.style.transform = `translate(${n.x}px, ${n.y}px)`; }
  function measure() {
    for (const n of nodes.values()) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; }
  }
  function moveNode(nid, x, y) {
    const n = nodes.get(nid);
    if (!n) return;
    n.x = x; n.y = y; place(n);
  }
  function clearNodes() { nodesLayer.replaceChildren(); labelsLayer.replaceChildren(); nodes.clear(); }

  /* ---------- edges ---------- */
  function setEdges(list) {
    svg.replaceChildren();
    const defs = svgEl('defs');
    svg.append(defs);
    edges = list.map((e, i) => {
      const pid = `cv${id}-e${i}`;
      const g = svgEl('g', { class: `edge-group ${e.cls || ''}` });
      g.style.setProperty('--edge', e.color);
      const base = svgEl('path', { id: pid, class: `edge ${e.cls || ''}` });
      const flow = svgEl('path', { class: `edge-flow ${e.cls || ''}` });
      const arrow = svgEl('path', { class: 'edge', fill: e.color, stroke: 'none' });
      arrow.style.fill = 'var(--edge)';
      arrow.style.opacity = '0.9';
      g.append(base, flow, arrow);
      let particle = null;
      if (e.particle !== false) {
        particle = svgEl('circle', { r: 3, class: 'edge-particle' });
        const anim = svgEl('animateMotion', { dur: '2.6s', repeatCount: 'indefinite', begin: `-${((i % 7) * 0.37).toFixed(2)}s` });
        anim.append(svgEl('mpath', { href: `#${pid}` }));
        particle.append(anim);
        g.append(particle);
      }
      g.style.setProperty('--edge', e.color);
      svg.append(g);
      return { ...e, g, base, flow, arrow, particle };
    });
    layoutEdges();
  }

  function sideOf(a, b) {
    if (b.x >= a.x + a.w + 16) return 'lr';
    if (b.x + b.w + 16 <= a.x) return 'rl';
    return 'rr';
  }

  function layoutEdges() {
    // Port offsets: spread edges sharing a node side vertically.
    const ports = new Map();
    const addPort = (nid, side, eIdx, otherY) => {
      const key = `${nid}|${side}`;
      if (!ports.has(key)) ports.set(key, []);
      ports.get(key).push({ eIdx, otherY });
    };
    const geo = edges.map((e, i) => {
      const a = nodes.get(e.from), b = nodes.get(e.to);
      if (!a || !b || a.el.hidden || b.el.hidden) return null;
      const mode = sideOf(a, b);
      const outSide = mode === 'rl' ? 'L' : 'R';
      const inSide = mode === 'lr' ? 'L' : 'R';
      addPort(a.id, outSide, i, b.y + b.h / 2);
      addPort(b.id, inSide, i, a.y + a.h / 2);
      return { a, b, mode, outSide, inSide };
    });
    const offset = new Map();
    for (const [key, list] of ports) {
      const nid = key.split('|')[0];
      const n = nodes.get(nid);
      list.sort((p, q) => p.otherY - q.otherY);
      const span = Math.min(n.h * 0.6, list.length * 14);
      list.forEach((p, idx) => {
        const off = list.length === 1 ? 0 : -span / 2 + (span * idx) / (list.length - 1);
        offset.set(`${key}|${p.eIdx}`, off);
      });
    }
    // Route each edge: vertical segments live in the free gap next to the source (and, when the
    // edge has to skip columns, next to the target); a horizontal "channel" avoids cards in between.
    const visible = [...nodes.values()].filter((n) => !n.el.hidden);
    const hits = (o, y, x1, x2) => o.y - 8 < y && y < o.y + o.h + 8 && o.x < Math.max(x1, x2) && o.x + o.w > Math.min(x1, x2);
    const plans = geo.map((g, i) => {
      if (!g || g.mode === 'rr') return null;
      const dir = g.mode === 'lr' ? 1 : -1;
      const { a, b } = g;
      const sx = dir > 0 ? a.x + a.w : a.x;
      const tx = dir > 0 ? b.x - 6 : b.x + b.w + 6;
      const lo = Math.min(sx, tx), hi = Math.max(sx, tx);
      const obs = visible.filter((n) => n !== a && n !== b && n.x < hi && n.x + n.w > lo);
      const g1end = dir > 0
        ? Math.min(tx, ...obs.map((o) => o.x).filter((x) => x >= sx))
        : Math.max(tx, ...obs.map((o) => o.x + o.w).filter((x) => x <= sx));
      const g2start = dir > 0
        ? Math.max(sx, ...obs.map((o) => o.x + o.w).filter((x) => x <= tx))
        : Math.min(sx, ...obs.map((o) => o.x).filter((x) => x >= tx));
      return { dir, sx, tx, obs, g1: [sx, g1end], g2: [g2start, tx], i };
    });
    // Spread verticals that share a gap so parallel edges don't overlap.
    const gapUse = new Map();
    const claim = (gap, i) => {
      const key = `${Math.round(Math.min(...gap))}:${Math.round(Math.max(...gap))}`;
      if (!gapUse.has(key)) gapUse.set(key, []);
      gapUse.get(key).push(i);
      return key;
    };
    plans.forEach((p) => { if (p) { p.k1 = claim(p.g1, p.i); p.k2 = claim(p.g2, `${p.i}b`); } });
    const xIn = (gap, key, tag) => {
      const list = gapUse.get(key);
      const idx = list.indexOf(tag);
      const t = list.length === 1 ? 0.5 : idx / (list.length - 1);
      const [x1, x2] = gap;
      return x1 + (x2 - x1) * (0.28 + 0.44 * t);
    };
    const channelY = (obs, want, sy, ty) => {
      const iv = obs.map((o) => [o.y - 12, o.y + o.h + 12]).sort((p, q) => p[0] - q[0]);
      const merged = [];
      for (const r of iv) {
        if (merged.length && r[0] <= merged[merged.length - 1][1]) merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], r[1]);
        else merged.push([...r]);
      }
      const inside = (y) => merged.some(([s, e]) => y > s && y < e);
      if (!inside(want)) return want;
      const cands = merged.flatMap(([s, e]) => [s, e]).filter((y) => !inside(y));
      cands.sort((p, q) => Math.abs(p - (sy + ty) / 2) - Math.abs(q - (sy + ty) / 2));
      return cands[0] ?? want;
    };

    edges.forEach((e, i) => {
      const g = geo[i];
      e.g.style.display = g ? '' : 'none';
      if (!g) return;
      const { a, b, mode, outSide, inSide } = g;
      const sy = a.y + a.h / 2 + (offset.get(`${a.id}|${outSide}|${i}`) || 0);
      const ty = b.y + b.h / 2 + (offset.get(`${b.id}|${inSide}|${i}`) || 0);
      let pts, dir;
      if (mode === 'lr' || mode === 'rl') {
        const p = plans[i];
        dir = p.dir;
        const s = { x: p.sx, y: sy }, t = { x: p.tx, y: ty };
        const mx1 = xIn(p.g1, p.k1, i);
        const blocked = p.obs.some((o) => hits(o, ty, mx1, p.tx));
        if (!blocked) {
          pts = Math.abs(sy - ty) < 1 ? [s, t] : [s, { x: mx1, y: sy }, { x: mx1, y: ty }, t];
        } else {
          const cy = channelY(p.obs, ty, sy, ty) + ((i % 3) - 1) * 4;
          const mx2 = xIn(p.g2, p.k2, `${i}b`);
          pts = [s, { x: mx1, y: sy }, { x: mx1, y: cy }, { x: mx2, y: cy }, { x: mx2, y: ty }, t];
        }
      } else {
        const s = { x: a.x + a.w, y: sy }, t = { x: b.x + b.w + 6, y: ty };
        const mx = Math.max(s.x, t.x) + 34 + (i % 4) * 6;
        pts = [s, { x: mx, y: sy }, { x: mx, y: ty }, t];
        dir = -1;
      }
      const d = roundedPath(pts, 12);
      e.base.setAttribute('d', d);
      e.flow.setAttribute('d', d);
      const t = pts[pts.length - 1];
      const tipX = t.x + 6 * dir;
      e.arrow.setAttribute('d', `M${tipX},${t.y} L${t.x - 2 * dir},${t.y - 4.5} L${t.x - 2 * dir},${t.y + 4.5} Z`);
      if (e.particle) {
        const len = e.base.getTotalLength();
        e.particle.firstChild.setAttribute('dur', `${Math.min(4.5, Math.max(1.4, len / 140)).toFixed(2)}s`);
      }
    });
    positionLabels();
    scheduleMini();
  }

  /* ---------- labels & highlight ---------- */
  let labelSpecs = [];
  function setLabels(specs) {
    labelSpecs = specs;
    positionLabels();
  }
  function positionLabels() {
    labelsLayer.replaceChildren();
    for (const spec of labelSpecs) {
      const e = edges.find((x) => x.id === spec.edgeId);
      if (!e || e.g.style.display === 'none') continue;
      const len = e.base.getTotalLength();
      if (!len) continue;
      const p = e.base.getPointAtLength(len * (spec.at ?? 0.5));
      const el = h('div.edge-label', spec.step != null ? h('span.step', String(spec.step)) : null, spec.text);
      el.style.setProperty('--edge', e.color);
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      labelsLayer.append(el);
    }
  }
  function highlight(nodeIds, edgeIds) {
    root.classList.add('dim-mode');
    for (const n of nodes.values()) n.el.classList.toggle('hl', nodeIds.has(n.id));
    for (const e of edges) {
      const on = edgeIds.has(e.id);
      for (const el of [e.base, e.flow, e.arrow, e.particle]) el?.classList.toggle('hl', on);
    }
  }
  function clearHighlight() {
    root.classList.remove('dim-mode');
    for (const n of nodes.values()) n.el.classList.remove('hl');
    for (const e of edges) for (const el of [e.base, e.flow, e.arrow, e.particle]) el?.classList.remove('hl');
    setLabels([]);
  }
  function setMotion(on) { root.classList.toggle('no-motion', !on); }

  /* ---------- minimap ---------- */
  function scheduleMini() {
    if (!mini || rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => { rafPending = false; drawMini(); });
  }
  let miniMap = null;
  function drawMini() {
    if (!mini) return;
    const W = mini.width, H = mini.height;
    miniCtx.clearRect(0, 0, W, H);
    const b = bounds();
    const r = root.getBoundingClientRect();
    const vx = -view.x / view.k, vy = -view.y / view.k, vw = r.width / view.k, vh = r.height / view.k;
    const x1 = Math.min(b.x, vx), y1 = Math.min(b.y, vy);
    const x2 = Math.max(b.x + b.w, vx + vw), y2 = Math.max(b.y + b.h, vy + vh);
    const pad = 14;
    const s = Math.min((W - pad * 2) / (x2 - x1), (H - pad * 2) / (y2 - y1));
    const ox = pad - x1 * s + ((W - pad * 2) - (x2 - x1) * s) / 2;
    const oy = pad - y1 * s + ((H - pad * 2) - (y2 - y1) * s) / 2;
    miniMap = { s, ox, oy };
    for (const n of nodes.values()) {
      if (n.el.hidden) continue;
      miniCtx.fillStyle = n.color;
      miniCtx.globalAlpha = root.classList.contains('dim-mode') && !n.el.classList.contains('hl') ? 0.25 : 0.9;
      miniCtx.fillRect(ox + n.x * s, oy + n.y * s, Math.max(3, n.w * s), Math.max(2, n.h * s));
    }
    miniCtx.globalAlpha = 1;
    const accent = getComputedStyle(root).getPropertyValue('--accent').trim() || '#2563eb';
    miniCtx.strokeStyle = accent;
    miniCtx.lineWidth = 3;
    miniCtx.strokeRect(ox + vx * s, oy + vy * s, vw * s, vh * s);
  }
  function miniJump(ev) {
    if (!miniMap) return;
    const rect = mini.getBoundingClientRect();
    const mx = ((ev.clientX - rect.left) / rect.width) * mini.width;
    const my = ((ev.clientY - rect.top) / rect.height) * mini.height;
    const wx = (mx - miniMap.ox) / miniMap.s, wy = (my - miniMap.oy) / miniMap.s;
    const r = root.getBoundingClientRect();
    view.x = r.width / 2 - wx * view.k;
    view.y = r.height / 2 - wy * view.k;
    apply();
  }

  /* ---------- input ---------- */
  const pointers = new Map();
  let drag = null; // {type:'pan'|'node'|'pinch'|'mini', ...}

  function onDown(ev) {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    if (ev.target.closest('.canvas-controls, .canvas-toolbar, .caption, button, a, input')) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    root.setPointerCapture(ev.pointerId);
    if (mini && ev.target === mini) { drag = { type: 'mini' }; miniJump(ev); return; }
    if (pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      drag = { type: 'pinch', dist: Math.hypot(p1.x - p2.x, p1.y - p2.y), k: view.k };
      return;
    }
    const nodeEl = ev.target.closest('.node');
    const n = nodeEl && nodes.get(nodeEl.dataset.id);
    if (n && n.draggable) {
      drag = { type: 'node', n, sx: ev.clientX, sy: ev.clientY, ox: n.x, oy: n.y, moved: false };
    } else if (n && n.onClick) {
      drag = { type: 'click', n, sx: ev.clientX, sy: ev.clientY };
    } else {
      drag = { type: 'pan', sx: ev.clientX, sy: ev.clientY, ox: view.x, oy: view.y, moved: false };
    }
  }
  function onMove(ev) {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (!drag) return;
    if (drag.type === 'mini') { miniJump(ev); return; }
    if (drag.type === 'pinch' && pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const r = root.getBoundingClientRect();
      zoomAt((drag.k * (dist / drag.dist)) / view.k, (p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top);
      return;
    }
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    if (drag.type === 'pan') {
      root.classList.add('panning');
      view.x = drag.ox + dx; view.y = drag.oy + dy; apply();
    } else if (drag.type === 'node') {
      drag.n.el.classList.add('dragging');
      drag.n.x = drag.ox + dx / view.k;
      drag.n.y = drag.oy + dy / view.k;
      place(drag.n);
      layoutEdges();
    }
  }
  function onUp(ev) {
    pointers.delete(ev.pointerId);
    const d = drag;
    if (pointers.size === 0) drag = null;
    root.classList.remove('panning');
    if (!d) return;
    if (d.type === 'node') {
      d.n.el.classList.remove('dragging');
      if (d.moved) d.n.onMove?.(d.n.x, d.n.y);
      else d.n.onClick?.(ev);
    } else if (d.type === 'click' && !d.moved) {
      d.n.onClick?.(ev);
    } else if (d.type === 'pan' && !d.moved) {
      onBackgroundClick?.(ev);
    }
  }
  function onWheel(ev) {
    ev.preventDefault();
    const r = root.getBoundingClientRect();
    const trackpadPan = !ev.ctrlKey && ev.deltaMode === 0 && (Math.abs(ev.deltaX) > 0.5 || Math.abs(ev.deltaY) < 30) && !Number.isInteger(ev.deltaY / 100);
    if (trackpadPan) {
      view.x -= ev.deltaX; view.y -= ev.deltaY; apply();
      return;
    }
    const scale = ev.deltaMode === 1 ? 0.05 : 0.0018;
    zoomAt(Math.exp(-ev.deltaY * scale * (ev.ctrlKey ? 4 : 1)), ev.clientX - r.left, ev.clientY - r.top);
  }
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);
  root.addEventListener('wheel', onWheel, { passive: false });
  const ro = new ResizeObserver(() => scheduleMini());
  ro.observe(root);

  apply();

  return {
    root, world, nodes,
    addNode, moveNode, measure, clearNodes, setEdges, layoutEdges, setLabels,
    highlight, clearHighlight, setMotion, fit, centerOn, zoomCenter, bounds,
    get view() { return view; },
    destroy() { ro.disconnect(); root.remove(); },
  };
}
