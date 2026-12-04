// Light / dark switch. The page's <head> sets data-theme before first paint (saved choice, else the device setting);
// this file adds the sun/moon button to the header and remembers the visitor's choice.
(function () {
  var root = document.documentElement, KEY = 'yr-theme';
  var MOON = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/></svg>';
  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function label(btn) {
    var next = current() === 'light' ? 'dark' : 'light';
    btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    btn.setAttribute('title', 'Switch to ' + next + ' mode');
  }
  function add() {
    var host = document.querySelector('.nav-right');
    if (!host || host.querySelector('.theme-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'theme-toggle';
    btn.innerHTML = MOON + SUN;
    label(btn);
    btn.addEventListener('click', function () {
      var t = current() === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', t);
      try { localStorage.setItem(KEY, t); } catch (e) {}
      label(btn);
    });
    host.insertBefore(btn, host.firstChild);
  }
  // Follow the device setting live until the visitor picks one.
  try {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onChange = function (e) {
      try { if (localStorage.getItem(KEY)) return; } catch (x) {}
      root.setAttribute('data-theme', e.matches ? 'light' : 'dark');
      var b = document.querySelector('.theme-toggle'); if (b) label(b);
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
