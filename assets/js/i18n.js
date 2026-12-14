(function () {
  'use strict';

  const SUPPORTED = ['es', 'en'];

  // Español por defecto. Solo se recuerda el idioma que la persona elige con el botón;
  // la clave antigua 'lang' guardaba el idioma del navegador, por eso ya no se lee.
  const STORAGE_KEY = 'lang-elegido';

  function detectLang() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return SUPPORTED.includes(stored) ? stored : 'es';
  }

  let strings = {};
  let currentLang = 'es';

  function t(key) {
    return key.split('.').reduce(function (o, k) {
      return o && o[k] !== undefined ? o[k] : key;
    }, strings);
  }

  function applyTranslations() {
    // textContent
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.dataset.i18n);
      if (val !== el.dataset.i18n) el.textContent = val;
    });

    // innerHTML — for headings with <br> tags
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var val = t(el.dataset.i18nHtml);
      if (val !== el.dataset.i18nHtml) el.innerHTML = val;
    });

    // placeholder attribute
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var val = t(el.dataset.i18nPlaceholder);
      if (val !== el.dataset.i18nPlaceholder) el.placeholder = val;
    });

    // aria-label attribute
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var val = t(el.dataset.i18nAria);
      if (val !== el.dataset.i18nAria) el.setAttribute('aria-label', val);
    });

    // Update <html lang> for screen readers and SEO
    document.documentElement.lang = currentLang;

    // Update switcher button display
    var btn = document.getElementById('lang-switcher');
    if (btn) {
      var next = currentLang === 'es' ? 'en' : 'es';
      var activeEl = btn.querySelector('[data-lang-active]');
      var nextEl   = btn.querySelector('[data-lang-next]');
      if (activeEl) activeEl.textContent = currentLang.toUpperCase();
      if (nextEl)   nextEl.textContent   = next.toUpperCase();
      btn.setAttribute(
        'aria-label',
        currentLang === 'es' ? 'ES EN, switch to English' : 'EN ES, cambiar a español'
      );
    }

    // Notify main.js to refresh the typed-text roles
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: currentLang } }));
  }

  async function loadLang(lang) {
    try {
      var res = await fetch('assets/i18n/' + lang + '.json');
      strings     = await res.json();
      currentLang = lang;
      applyTranslations();
    } catch (e) {
      console.warn('[i18n] Failed to load', lang, e);
    }
  }

  function toggle() {
    const next = currentLang === 'es' ? 'en' : 'es';
    localStorage.setItem(STORAGE_KEY, next);
    loadLang(next);
  }

  window.i18n = { t: t, toggle: toggle, current: function () { return currentLang; } };

  document.addEventListener('DOMContentLoaded', async function () {
    await loadLang(detectLang());
    var switcher = document.getElementById('lang-switcher');
    if (switcher) switcher.addEventListener('click', toggle);
  });
})();
