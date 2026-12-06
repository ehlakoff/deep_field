/* ============================================================
   DFA — Monochrome Product Sheet
   Theme · Nav · Reveal · Canvas
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== THEME ==================== */
  var THEME_KEY = 'dfa_theme';
  var currentTheme = localStorage.getItem(THEME_KEY) || 'dark';

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content',
        currentTheme === 'dark' ? '#000000' : '#ffffff');
    }
  }

  function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, currentTheme);
    applyTheme();
    rebuildParticles();
  }

  applyTheme();

  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  /* ==================== NAV ==================== */
  var island = document.getElementById('island');
  var burger = document.getElementById('burger');
  var overlay = document.getElementById('overlay');
  var lastY = window.scrollY;

  var isMobile = function () {
    return window.matchMedia('(max-width: 1024px)').matches;
  };

  function onScroll() {
    var y = window.scrollY;
    if (!island) return;
    /* On mobile the island stays put — it is the only navigation */
    if (isMobile()) {
      island.classList.remove('is-hidden');
      lastY = y;
      return;
    }
    if (y > 220 && y > lastY + 6) {
      island.classList.add('is-hidden');
    } else if (y < lastY - 6 || y < 220) {
      island.classList.remove('is-hidden');
    }
    lastY = y;
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  function setMenu(open) {
    if (!overlay || !burger) return;
    overlay.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!overlay.classList.contains('is-open'));
    });
  }

  if (overlay) {
    overlay.querySelectorAll('[data-close]').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
        /* Let the overlay finish closing before the jump */
        var target = link.getAttribute('href');
        if (target && target.charAt(0) === '#') {
          var node = document.querySelector(target);
          if (node) {
            window.setTimeout(function () {
              node.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 120);
          }
        }
      });
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setMenu(false);
  });

  /* Reset menu state when rotating to desktop */
  var resizeMode = null;
  window.addEventListener('resize', function () {
    var mode = isMobile();
    if (resizeMode !== null && resizeMode !== mode && !mode) setMenu(false);
    resizeMode = mode;
  });
  resizeMode = isMobile();

  /* ==================== SCROLL REVEAL ==================== */
  var revealItems = document.querySelectorAll('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (el) { observer.observe(el); });
  }

  /* ==================== CANVAS ==================== */
  var canvas = document.getElementById('heroCanvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var particles = [];
  var animationId = null;
  var pointer = { x: -9999, y: -9999 };
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var touchDevice = window.matchMedia('(hover: none)').matches;

  function resizeCanvas() {
    if (!canvas) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rebuildParticles() {
    if (!canvas || !ctx) return;
    var width = canvas.width / dpr;
    var height = canvas.height / dpr;

    /* Mobile: fewer particles, no pointer pull — saves battery and
       keeps the frame budget on low-end phones. */
    var narrow = width < 700;
    var density = narrow ? 26000 : 18000;
    var cap = narrow ? 26 : 64;

    var target = Math.min(cap, Math.floor((width * height) / density));
    particles = [];

    for (var i = 0; i < target; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (narrow ? 0.1 : 0.14),
        vy: (Math.random() - 0.5) * (narrow ? 0.1 : 0.14),
        r: 0.7 + Math.random() * (narrow ? 0.8 : 1.0)
      });
    }
  }

  function draw() {
    if (!canvas || !ctx) return;

    var width = canvas.width / dpr;
    var height = canvas.height / dpr;
    ctx.clearRect(0, 0, width, height);

    var dark = currentTheme === 'dark';
    var rgb = dark ? '255, 255, 255' : '0, 0, 0';
    var lineAlpha = dark ? 0.10 : 0.08;
    var dotAlpha = dark ? 0.45 : 0.32;

    for (var i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var dx = particles[i].x - particles[j].x;
        var dy = particles[i].y - particles[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 126) {
          var alpha = (1 - dist / 126) * lineAlpha;
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 0.55;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    for (var k = 0; k < particles.length; k++) {
      var p = particles[k];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      var pdx = pointer.x - p.x;
      var pdy = pointer.y - p.y;
      var pd = Math.sqrt(pdx * pdx + pdy * pdy);

      /* Pointer attraction only where a real cursor exists */
      if (!touchDevice && pd < 160 && pd > 0.1) {
        var pull = (1 - pd / 160) * 0.3;
        p.x += (pdx / pd) * pull;
        p.y += (pdy / pd) * pull;
      }

      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + rgb + ',' + dotAlpha + ')';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    animationId = window.requestAnimationFrame(draw);
  }

  function startCanvas() {
    if (!canvas || !ctx) return;
    resizeCanvas();
    rebuildParticles();

    if (reduceMotion) {
      draw();
      if (animationId) window.cancelAnimationFrame(animationId);
      animationId = null;
      return;
    }

    if (animationId) window.cancelAnimationFrame(animationId);
    draw();
  }

  if (canvas) {
    startCanvas();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(startCanvas, 180);
    });

    window.addEventListener('pointermove', function (event) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (animationId) window.cancelAnimationFrame(animationId);
        animationId = null;
      } else if (!reduceMotion && !animationId) {
        draw();
      }
    });
  }

})();
