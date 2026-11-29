// Runs before first paint: applies the same colour-scheme preference the board uses
// (localStorage "color-scheme": "light" | "dark" | "system").
(function () {
  var pref = 'light';
  try { pref = localStorage.getItem('color-scheme') || 'light'; } catch (e) { /* storage blocked */ }
  var dark = pref === 'dark' || (pref === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
})();
