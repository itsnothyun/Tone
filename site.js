/* Tone site chrome shared by every page: theme and sound preferences.
   Load in <head> so the saved theme applies before first paint. */
(function (global) {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'tone-theme';
  var MUTE_KEY = 'tone-muted';
  var LEGACY_MUTE_KEY = 'unique-icons-muted';

  function read(key) {
    try { return global.localStorage.getItem(key); } catch (error) { return null; }
  }
  function write(key, value) {
    try { global.localStorage.setItem(key, value); } catch (error) { /* private mode */ }
  }

  var system = global.matchMedia ? global.matchMedia('(prefers-color-scheme: light)') : null;
  function systemTheme() { return system && system.matches ? 'light' : 'dark'; }
  function savedTheme() {
    var value = read(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var button = document.getElementById('theme');
    if (button) {
      var next = theme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    }
  }
  applyTheme(savedTheme() || systemTheme());
  if (system && system.addEventListener) {
    system.addEventListener('change', function () { if (!savedTheme()) applyTheme(systemTheme()); });
  }

  function muted() {
    var value = read(MUTE_KEY);
    if (value == null) value = read(LEGACY_MUTE_KEY);
    return value === 'true';
  }

  // Wire a Sound on/off pill to Foley and remember the choice across pages.
  function bindSound(api, button) {
    var state = muted();
    api.foley.set({ muted: state });
    function paint(value) {
      if (!button) return;
      button.setAttribute('aria-pressed', String(value));
      button.textContent = value ? 'Sound off' : 'Sound on';
    }
    paint(state);
    if (button) {
      button.addEventListener('click', function () {
        var next = !api.foley.get().muted;
        api.foley.set({ muted: next });
        write(MUTE_KEY, String(next));
        paint(next);
      });
    }
    global.addEventListener('pointerdown', function () { api.foley.unlock(); }, { once: true });
    global.addEventListener('keydown', function () { api.foley.unlock(); }, { once: true });
  }

  // A quiet, polite status line: announces to screen readers and fades back.
  function status(element, text, ms) {
    if (!element) return;
    element.textContent = text;
    clearTimeout(element._toneTimer);
    if (ms) element._toneTimer = setTimeout(function () { element.textContent = ''; }, ms);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(root.getAttribute('data-theme'));
    var button = document.getElementById('theme');
    if (button) {
      button.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        write(THEME_KEY, next);
        applyTheme(next);
      });
    }
  });

  global.ToneSite = { bindSound: bindSound, muted: muted, status: status, read: read, write: write };
})(window);
