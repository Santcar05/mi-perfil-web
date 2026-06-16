(function () {
  'use strict';

  // ─── Custom cursor ───────────────────────────────────────────────────────────
  function initCursor() {
    const cursor = document.getElementById('cursor');
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    let curX = 0;
    let curY = 0;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let rafId;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function tick() {
      curX += (mouseX - curX) * 0.11;
      curY += (mouseY - curY) * 0.11;
      cursor.style.left = curX + 'px';
      cursor.style.top = curY + 'px';
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    const hoverTargets = document.querySelectorAll(
      'a, button, .btn, .projects__card, .contact__social, .skill-tag, .skills__list-item, .exp-item'
    );
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  }

  // ─── Scroll progress bar ─────────────────────────────────────────────────────
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    window.addEventListener(
      'scroll',
      () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width = progress + '%';
      },
      { passive: true }
    );
  }

  // ─── Navbar ──────────────────────────────────────────────────────────────────
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!navbar) return;

    // Glass effect on scroll
    window.addEventListener(
      'scroll',
      () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
      },
      { passive: true }
    );

    // Hamburger toggle
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
          hamburger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });

      // Close on Escape
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
          hamburger.click();
        }
      });
    }

    // Active section highlight via IntersectionObserver
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar__links a');

    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link => {
              link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
            });
          }
        });
      },
      { threshold: 0.45 }
    );

    sections.forEach(s => sectionObserver.observe(s));
  }

  // ─── Typing effect ───────────────────────────────────────────────────────────
  function initTyped() {
    const el = document.getElementById('typed-text');
    if (!el) return;

    let roles = window.i18n
      ? window.i18n.t('hero.roles')
      : ['Desarrollador Full Stack', 'Ingeniero de Prompts', 'Dev Mobile & AI'];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer;

    function type() {
      const current = Array.isArray(roles) ? roles[roleIndex] : roles;

      if (isDeleting) {
        charIndex--;
      } else {
        charIndex++;
      }

      el.textContent = current.slice(0, charIndex);

      let delay = isDeleting ? 35 + Math.random() * 25 : 75 + Math.random() * 35;

      if (!isDeleting && charIndex === current.length) {
        delay = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % (Array.isArray(roles) ? roles.length : 1);
        delay = 350;
      }

      timer = setTimeout(type, delay);
    }

    // Delay start until hero animation completes
    timer = setTimeout(type, 750);

    // Restart with new language roles on lang change
    document.addEventListener('langchange', function () {
      clearTimeout(timer);
      roles = window.i18n ? window.i18n.t('hero.roles') : roles;
      roleIndex = 0;
      charIndex = 0;
      isDeleting = false;
      el.textContent = '';
      timer = setTimeout(type, 350);
    });
  }

  // ─── Scroll-reveal animations ────────────────────────────────────────────────
  function initScrollAnimations() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );

    reveals.forEach(el => observer.observe(el));
  }

  // ─── Magnetic buttons ────────────────────────────────────────────────────────
  function initMagneticButtons() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('.btn-magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px) scale(1.03)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ─── Project card tilt ───────────────────────────────────────────────────────
  function initProjectCards() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('.projects__card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-4px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ─── Smooth scroll ───────────────────────────────────────────────────────────
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', e => {
        const selector = anchor.getAttribute('href');
        if (selector === '#') return;
        const target = document.querySelector(selector);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ─── Contact form ────────────────────────────────────────────────────────────
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = form.querySelector('#name');
    const emailInput = form.querySelector('#email');
    const messageInput = form.querySelector('#message');
    const submitBtn = form.querySelector('#submit-btn');
    const statusEl = form.querySelector('#form-status');

    function showError(input, errorId) {
      input.classList.add('error');
      const err = document.getElementById(errorId);
      if (err) err.classList.add('visible');
    }

    function clearError(input, errorId) {
      input.classList.remove('error');
      const err = document.getElementById(errorId);
      if (err) err.classList.remove('visible');
    }

    [nameInput, emailInput, messageInput].forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => {
        clearError(input, input.id + '-error');
      });
    });

    // Ripple effect on button click
    submitBtn.addEventListener('click', (e) => {
      const rect   = submitBtn.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
      submitBtn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 620);
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;

      if (!nameInput.value.trim()) {
        showError(nameInput, 'name-error');
        valid = false;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
      if (!emailOk) {
        showError(emailInput, 'email-error');
        valid = false;
      }

      if (!messageInput.value.trim()) {
        showError(messageInput, 'message-error');
        valid = false;
      }

      if (!valid) return;

      const i = window.i18n;

      // Sending state
      submitBtn.disabled = true;
      submitBtn.textContent = i ? i.t('contact.form.sending') : 'Enviando';
      submitBtn.classList.add('btn--sending');
      if (statusEl) statusEl.textContent = '';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(form),
        });
        const data = await response.json();

        if (data.success) {
          const sentLabel  = i ? i.t('contact.form.sent')      : '¡Enviado!';
          const resetLabel = i ? i.t('contact.form.reset_btn') : 'Enviar mensaje';
          submitBtn.classList.remove('btn--sending');
          submitBtn.classList.add('btn--success');
          submitBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            ${sentLabel}
          `;
          form.reset();

          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.classList.remove('btn--success');
            submitBtn.textContent = resetLabel;
          }, 3000);
        } else {
          throw new Error(data.message || 'Error');
        }
      } catch (err) {
        const errLabel   = i ? i.t('contact.form.reset_btn') : 'Enviar mensaje';
        submitBtn.classList.remove('btn--sending');
        submitBtn.disabled = false;
        submitBtn.textContent = errLabel;
        if (statusEl) {
          statusEl.textContent = i
            ? (i.current() === 'es'
                ? 'Error al enviar. Inténtalo de nuevo o escríbeme directamente.'
                : 'Failed to send. Try again or email me directly.')
            : 'Error al enviar.';
          statusEl.style.color = '#f87171';
        }
      }
    });
  }

  // ─── Footer reveal ───────────────────────────────────────────────────────────
  function initFooterReveal() {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            footer.classList.add('footer--visible');
            observer.unobserve(footer);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(footer);
  }

  // ─── Boot ────────────────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initScrollProgress();
    initNavbar();
    initTyped();
    initScrollAnimations();
    initMagneticButtons();
    initProjectCards();
    initSmoothScroll();
    initContactForm();
    initFooterReveal();
  });
})();
