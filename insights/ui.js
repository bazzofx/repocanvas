// Small DOM helpers shared by all views.

/** h('div.card.lane-screen', {onclick}, child, 'text', ...) */
export function h(tag, attrs, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    children.unshift(attrs);
    attrs = null;
  }
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  append(el, children);
  return el;
}

/** Replace el's children, skipping null/false entries (unlike replaceChildren, which prints "null"). */
export function fill(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

const ICONS = {
  screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  memory: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  action: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  vault: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M8 4v16"/>',
  helper: '<path d="M12 3a3 3 0 0 0-3 3v1H7a2 2 0 0 0-2 2v2h1a2 2 0 1 1 0 4H5v2a2 2 0 0 0 2 2h2v-1a2 2 0 1 1 4 0v1h2a2 2 0 0 0 2-2v-2h-1a2 2 0 1 1 0-4h1V9a2 2 0 0 0-2-2h-2V6a3 3 0 0 0-3-3Z"/>',
  health: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  journeys: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>',
  map: '<path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  dashed: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  pin: '<path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  form: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/>',
  click: '<path d="m9 9 5 12 1.8-5.2L21 14Z"/><path d="M7.2 2.2 8 5.1M5.1 8 2.2 7.2M14 4.1 12 6.2M6.2 12l-2.1 2"/>',
  api: '<path d="M4 17l6-6-6-6M12 19h8"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>',
  play: '<path d="M7 4v16l13-8Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  layout: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
};

export function icon(name, cls = '') {
  const span = document.createElement('span');
  span.style.display = 'inline-flex';
  span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${ICONS[name] || ''}</svg>`;
  return span.firstChild;
}

export function chip(text, cls = 'chip-muted', iconName) {
  return h(`span.chip.${cls.split(' ').join('.')}`, iconName ? icon(iconName) : null, text);
}

export function countBadge(n, tone) {
  return h(`span.count${tone ? '.' + tone : ''}`, String(n));
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

export async function copyText(text, btn) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  if (btn) {
    const label = btn.querySelector('.label');
    const old = label ? label.textContent : null;
    btn.classList.toggle('copied', ok);
    if (label && ok) label.textContent = 'Copied';
    setTimeout(() => { btn.classList.remove('copied'); if (label) label.textContent = old; }, 1600);
  }
  if (!ok) showCopyDialog(text);
  return ok;
}

/** Fallback when the clipboard is blocked (common in embedded IDE browsers): show the text, pre-selected. */
function showCopyDialog(text) {
  document.getElementById('copy-dialog')?.remove();
  const ta = h('textarea', { readonly: true, 'aria-label': 'Prompt text', style: {
    width: '100%', height: '260px', resize: 'vertical', padding: '10px', borderRadius: '8px',
    border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--ink)', font: '12px/1.5 var(--font-mono)' } });
  ta.value = text;
  const close = () => overlay.remove();
  const overlay = h('div', { id: 'copy-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Copy prompt',
    style: { position: 'fixed', inset: '0', zIndex: '70', display: 'grid', placeItems: 'center', padding: '16px', background: 'rgb(0 0 0 / 40%)' },
    onclick: (e) => { if (e.target === overlay) close(); },
    onkeydown: (e) => { if (e.key === 'Escape') close(); } },
  h('div', { style: { width: 'min(640px, 100%)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', boxShadow: 'var(--shadow-lg)' } },
    h('p', { style: { margin: '0 0 4px', fontWeight: '700' } }, 'Copy this prompt'),
    h('p', { style: { margin: '0 0 10px', color: 'var(--muted)', fontSize: '13px' } }, 'This browser blocked automatic copying. The text is selected — press Ctrl+C (⌘C on Mac).'),
    ta,
    h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '10px' } },
      h('button.btn', { type: 'button', onclick: close }, 'Done'))));
  document.body.append(overlay);
  ta.focus();
  ta.select();
}

export function copyButton(label, getText, cls = 'btn.btn-sm.btn-primary') {
  const btn = h(`button.${cls}`, { type: 'button' }, icon('copy'), h('span.label', label));
  btn.addEventListener('click', (e) => { e.stopPropagation(); copyText(getText(), btn); });
  return btn;
}

export function storage(key, value) {
  try {
    if (value === undefined) {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage blocked — positions just won't persist */ }
  return null;
}

export function fileLoc(f) {
  return `${f.filePath || ''}${f.line ? `:${f.line}` : ''}`;
}
