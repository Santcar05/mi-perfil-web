(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ─── Entrada ─────────────────────────────────────────────────────────────────
  function initIntro() {
    const intro = document.getElementById('intro');
    const root = document.documentElement;
    if (!intro || !root.classList.contains('has-intro')) return;

    // La cortina se retira sola; un toque o una tecla la saltan
    const skip = () => {
      intro.remove();
      root.classList.remove('has-intro');
    };
    intro.addEventListener('click', skip);
    document.addEventListener('keydown', skip, { once: true });
    intro.addEventListener('animationend', e => {
      if (e.target === intro) intro.remove();
    });
  }

  // ─── El bloque del nombre es el origen de la cortina del inicio ──────────────
  function initHeroCurtain() {
    const hero = document.getElementById('hero');
    const block = document.getElementById('hero-cursor');
    if (!hero || !block) return;
    const stage = hero.querySelector('.k-stage');

    function measure() {
      // offsetLeft/Top ignoran las transformaciones, así la medida no depende del scroll
      let x = 0;
      let y = 0;
      for (let el = block; el && el !== stage; el = el.offsetParent) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      hero.style.setProperty('--bl', x + 'px');
      hero.style.setProperty('--bt', y + 'px');
      hero.style.setProperty('--br', stage.clientWidth - x - block.offsetWidth + 'px');
      hero.style.setProperty('--bb', stage.clientHeight - y - block.offsetHeight + 'px');
      hero.classList.add('is-measured');
    }

    measure();
    if (document.fonts) document.fonts.ready.then(measure);
    new ResizeObserver(measure).observe(stage);
    new ResizeObserver(measure).observe(block.parentElement);
  }

  // ─── Navbar, menú y progreso ─────────────────────────────────────────────────
  function initNavbar() {
    const bar = document.getElementById('scroll-progress');
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobile-menu');

    function progress() {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${range > 0 ? window.scrollY / range : 0})`;
    }
    window.addEventListener('scroll', progress, { passive: true });
    progress();

    function setMenu(open) {
      hamburger.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    hamburger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        hamburger.focus();
      }
    });

    const links = document.querySelectorAll('.navbar__links a');
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
          });
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    document.querySelectorAll('section[id]').forEach(s => observer.observe(s));
  }

  // ─── Rol que se escribe ──────────────────────────────────────────────────────
  function initTyped() {
    const el = document.getElementById('typed-text');
    if (!el) return;

    const fallback = ['Desarrollador Full Stack', 'Ingeniero de Prompts', 'Dev Mobile & AI'];
    // Mientras las traducciones no cargan, t() devuelve la clave y no una lista
    const readRoles = () => {
      const value = window.i18n && window.i18n.t('hero.roles');
      return Array.isArray(value) ? value : fallback;
    };

    let roles = readRoles();
    let role = 0;
    let chars = 0;
    let deleting = false;
    let timer;

    function type() {
      const current = roles[role];
      chars += deleting ? -1 : 1;
      el.textContent = current.slice(0, chars);

      let delay = deleting ? 35 : 80;
      if (!deleting && chars >= current.length) {
        delay = 2200;
        deleting = true;
      } else if (deleting && chars <= 0) {
        deleting = false;
        role = (role + 1) % roles.length;
        delay = 350;
      }
      timer = setTimeout(type, delay);
    }

    function restart(wait) {
      clearTimeout(timer);
      roles = readRoles();
      role = 0;
      chars = 0;
      deleting = false;
      if (reducedMotion.matches) {
        el.textContent = roles[0];
        return;
      }
      el.textContent = '';
      timer = setTimeout(type, wait);
    }

    restart(document.documentElement.classList.contains('has-intro') ? 2400 : 400);
    document.addEventListener('langchange', () => restart(350));
  }

  // ─── Formulario de contacto ──────────────────────────────────────────────────
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = form.querySelector('#name');
    const emailInput = form.querySelector('#email');
    const messageInput = form.querySelector('#message');
    const submitBtn = form.querySelector('#submit-btn');
    const statusEl = form.querySelector('#form-status');
    const t = (key, fallback) => (window.i18n ? window.i18n.t(key) : fallback);

    function setError(input, show) {
      input.classList.toggle('error', show);
      input.setAttribute('aria-invalid', String(show));
      document.getElementById(input.id + '-error').classList.toggle('visible', show);
    }

    [nameInput, emailInput, messageInput].forEach(input => {
      input.addEventListener('input', () => setError(input, false));
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();

      const checks = [
        [nameInput, !!nameInput.value.trim()],
        [emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())],
        [messageInput, !!messageInput.value.trim()]
      ];
      checks.forEach(([input, ok]) => setError(input, !ok));
      if (checks.some(([, ok]) => !ok)) return;

      submitBtn.disabled = true;
      submitBtn.textContent = t('contact.form.sending', 'Enviando');
      statusEl.textContent = '';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(form)
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message || 'Error');

        submitBtn.textContent = t('contact.form.sent', '¡Enviado!');
        form.reset();
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = t('contact.form.reset_btn', 'Enviar mensaje');
        }, 3000);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = t('contact.form.reset_btn', 'Enviar mensaje');
        statusEl.textContent =
          window.i18n && window.i18n.current() === 'en'
            ? 'Failed to send. Try again or email me directly.'
            : 'Error al enviar. Inténtalo de nuevo o escríbeme directamente.';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIntro();
    initHeroCurtain();
    initNavbar();
    initTyped();
    initContactForm();
  });
})();
