try {
  var stored = localStorage.getItem('color-scheme');
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored === 'dark' ? 'dark' : stored === 'system' ? 'light dark' : 'light';
  }
} catch (e) {
  // Ignore storage restrictions
}
