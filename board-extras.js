// Small additions to the appXray board (loaded from index.html):
//  1. a floating "Insights" button that opens /insights.html for the project selected on the board;
//  2. a remove (×) button on each entry of the top-left project dropdown that unlinks the project.
// Only active when the page is served by the local bridge.
(function () {
  'use strict';
  var STYLE =
    '#rc-insights-btn{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-radius:999px;background:#1C1917;color:#fff;font:600 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.25)}' +
    '#rc-insights-btn:hover{background:#2f2b28}' +
    '#rc-insights-btn:focus-visible{outline:2px solid #6d9bff;outline-offset:2px}' +
    '.rc-remove{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;margin-left:4px;border-radius:6px;border:1px solid transparent;color:inherit;opacity:.45;font:600 11px/1 system-ui,sans-serif;cursor:pointer;flex:none}' +
    '[role=menuitemradio]:hover .rc-remove,.rc-remove:focus-visible{opacity:.9}' +
    '.rc-remove:hover{opacity:1;color:#dc2626;border-color:rgba(220,38,38,.4)}' +
    '.rc-remove.rc-confirm{opacity:1;color:#fff;background:#dc2626;border-color:#dc2626}' +
    '.rc-remove svg{width:12px;height:12px}' +
    '.rc-toast{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:2147483001;max-width:min(520px,calc(100vw - 32px));padding:9px 14px;border-radius:9px;background:#1C1917;color:#fff;font:500 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'rc-toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

  function addInsightsButton() {
    if (document.getElementById('rc-insights-btn')) return;
    var a = document.createElement('a');
    a.id = 'rc-insights-btn';
    a.href = '/insights.html';
    a.title = 'System map, Health & flows and User journeys for the selected project';
    a.setAttribute('aria-label', 'Open Insights for the selected project');
    a.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></svg><span>Insights</span>';
    document.body.appendChild(a);
  }

  function currentBoardPath() {
    try { var p = JSON.parse(localStorage.getItem('vibemap.workspace.v11') || 'null'); return p && p.rootPath; } catch (e) { return null; }
  }

  function forget(path, item, btn) {
    btn.style.pointerEvents = 'none';
    fetch('/__rc_insights/forget', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: path }) })
      .then(function (r) {
        if (r.status === 404) throw new Error('Start appXray with repocanvas.mjs to enable removing projects.');
        if (!r.ok) throw new Error('Could not remove the project (' + r.status + ').');
        return r.json();
      })
      .then(function (res) {
        var name = (item.querySelector('.font-display') || {}).textContent || path;
        var wasCurrent = currentBoardPath() && currentBoardPath().toLowerCase() === path.toLowerCase();
        item.style.display = 'none';
        toast('Removed ' + name + ' from your projects.' + (res.notes && res.notes.length ? ' ' + res.notes.join(' ') : ''));
        if (wasCurrent) {
          try { localStorage.removeItem('vibemap.workspace.v11'); localStorage.removeItem('vibemap.lastWorkspace.v3'); } catch (e) { /* ignore */ }
          setTimeout(function () { location.reload(); }, 900);
        }
      })
      .catch(function (err) { btn.style.pointerEvents = ''; toast(err.message); });
  }

  function decorate(menu) {
    var items = menu.querySelectorAll('[role="group"][aria-label="Projects"] [role="menuitemradio"][title]');
    Array.prototype.forEach.call(items, function (item) {
      if (item.querySelector('.rc-remove')) return;
      var path = item.getAttribute('title');
      var name = (item.querySelector('.font-display') || {}).textContent || path;
      var btn = document.createElement('span');
      btn.className = 'rc-remove';
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.setAttribute('aria-label', 'Remove ' + name + ' from the project list');
      btn.title = 'Remove from list (does not delete any files)';
      btn.innerHTML = X;
      var act = function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!btn.classList.contains('rc-confirm')) {
          btn.classList.add('rc-confirm');
          btn.textContent = 'Remove?';
          setTimeout(function () { if (btn.isConnected && btn.classList.contains('rc-confirm')) { btn.classList.remove('rc-confirm'); btn.innerHTML = X; } }, 3500);
          return;
        }
        forget(path, item, btn);
      };
      // Stop the menu item (select project) from reacting to our button.
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(function (t) {
        btn.addEventListener(t, function (e) { e.stopPropagation(); });
      });
      btn.addEventListener('click', act);
      btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
      var slot = item.lastElementChild || item;
      slot.appendChild(btn);
    });
  }

  function watchMenus() {
    var obs = new MutationObserver(function () {
      var menu = document.querySelector('[role="menu"][aria-label="Project switcher"]');
      if (menu) decorate(menu);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    var style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);
    addInsightsButton();
    watchMenus();
  }

  if (!/^https?:$/.test(location.protocol)) return;

  // Bundles edited in place keep their hashed names, so browsers that cached them as "immutable"
  // would keep running the old code. Bump ASSET_VERSION whenever an /assets/ file is edited.
  var ASSET_VERSION = 'appxray-3';
  var EDITED_ASSETS = ['/assets/index-B19i2NVc.js', '/assets/SpatialWorkspaceShell-CfEkWY7T.js', '/assets/sampleProject-BaLRInx0.js'];
  try {
    if (localStorage.getItem('appxray.assetVersion') !== ASSET_VERSION) {
      Promise.all(EDITED_ASSETS.map(function (u) { return fetch(u, { cache: 'reload' }).catch(function () {}); }))
        .then(function () {
          localStorage.setItem('appxray.assetVersion', ASSET_VERSION);
          location.reload();
        });
      return;
    }
  } catch (e) { /* storage blocked: rely on the server's no-cache header */ }

  fetch('/api/live/status', { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) return;
      if (document.body) start();
      else document.addEventListener('DOMContentLoaded', start);
    })
    .catch(function () { /* not served by the bridge: leave the board untouched */ });
})();
