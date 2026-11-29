(function (w, d, s, l, i) {
  w[l] = w[l] || [];
  w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  var current = d.currentScript;
  var f = d.getElementsByTagName(s)[0],
    j = d.createElement(s),
    dl = l != 'dataLayer' ? '&l=' + l : '';
  j.async = true;
  if (current && current.nonce && current.nonce !== '__CSP_NONCE__') {
    j.setAttribute('nonce', current.nonce);
  }
  j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
  if (f && f.parentNode) {
    f.parentNode.insertBefore(j, f);
  } else {
    d.head.appendChild(j);
  }
})(window, document, 'script', 'dataLayer', 'GTM-P2RNMK5R');
