/* ============================================================
   TURKOLOGIYA ILMIY TADQIQOTLAR MARKAZI — main.js
   ============================================================ */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Localised date + Tashkent weather (top bar) ---------- */
  var LOC = {
    uz: { locale: 'uz-UZ',
          days: ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'],
          months: ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],
          city: 'Toshkent', fmt: function (d, m, y) { return d + '-' + m + ' ' + y + '-yil'; },
          wx: ['Ochiq','Asosan ochiq','Bulutli','Tumanli','Yomg‘ir','Jala','Qor','Momaqaldiroq'] },
    ru: { locale: 'ru-RU',
          days: ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'],
          months: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
          city: 'Ташкент', fmt: function (d, m, y) { return d + ' ' + m + ' ' + y + ' г.'; },
          wx: ['Ясно','Малооблачно','Облачно','Туман','Дождь','Ливень','Снег','Гроза'] },
    en: { locale: 'en-GB',
          days: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
          months: ['January','February','March','April','May','June','July','August','September','October','November','December'],
          city: 'Tashkent', fmt: function (d, m, y) { return d + ' ' + m + ' ' + y; },
          wx: ['Clear','Mainly clear','Cloudy','Fog','Rain','Showers','Snow','Thunderstorm'] },
    tr: { locale: 'tr-TR',
          days: ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],
          months: ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],
          city: 'Taşkent', fmt: function (d, m, y) { return d + ' ' + m + ' ' + y; },
          wx: ['Açık','Az bulutlu','Bulutlu','Sisli','Yağmurlu','Sağanak','Kar','Gök gürültülü'] }
  };

  function wxIndex(code) {
    if (code === 0) return 0;
    if (code <= 2) return 1;
    if (code === 3) return 2;
    if (code <= 48) return 3;
    if (code <= 67) return 4;
    if (code <= 82) return 5;
    if (code <= 86) return 6;
    return 7;
  }

  function initTopbar() {
    var code = (document.documentElement.lang || 'uz').slice(0, 2).toLowerCase();
    var L = LOC[code] || LOC.uz;
    var now = new Date();

    var dayEl = $('[data-day]');
    var dateEl = $('[data-date]');
    if (dayEl) dayEl.textContent = L.days[now.getDay()];
    if (dateEl) dateEl.textContent = L.fmt(now.getDate(), L.months[now.getMonth()], now.getFullYear());

    var wxEl = $('[data-weather]');
    if (!wxEl || !window.fetch) { if (wxEl) wxEl.textContent = L.city; return; }
    wxEl.textContent = L.city;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=41.3111&longitude=69.2797' +
          '&current=temperature_2m,weather_code&timezone=Asia%2FTashkent')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        var c = d && d.current;
        if (!c) return;
        var t = Math.round(c.temperature_2m);
        wxEl.textContent = L.city + ' ' + (t > 0 ? '+' : '') + t + '°C · ' + L.wx[wxIndex(c.weather_code)];
      })
      .catch(function () { /* offline — the city name stays */ });
  }

  /* Must match the burger breakpoint in style.css */
  var NAV_BP = 1400;
  var isMobileNav = function () { return window.innerWidth <= NAV_BP; };

  /* ---------- Hero slideshow (cross-fade + slow Ken Burns) ---------- */
  function initHero() {
    var hero = $('[data-hero]');
    if (!hero) return;
    var slides = $$('.hero-slide', hero);
    var dots   = $$('.hdot', hero);
    var capBox = $('.hero-cap', hero);
    var capNum = $('.hc-n', hero);
    var capTxt = $('.hc-t', hero);
    if (slides.length < 2) return;

    var DUR = 6000;
    hero.style.setProperty('--hero-dur', (DUR / 1000) + 's');
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var i = 0, timer = null;

    /* Decode the next image ahead of time so the cross-fade never stutters. */
    function preload(n) {
      var bg = slides[n].style.backgroundImage;
      var url = bg.slice(bg.indexOf('(') + 1, bg.lastIndexOf(')')).replace(/['"]/g, '');
      if (url) new Image().src = url;
    }
    preload(1);

    function show(n) {
      if (n === i) return;
      slides[i].classList.remove('on');
      dots[i].classList.remove('on');
      i = n;
      slides[i].classList.add('on');

      /* Restart the progress bar animation from zero. */
      var bar = $('i', dots[i]);
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      dots[i].classList.add('on');

      capBox.classList.add('swap');
      setTimeout(function () {
        capNum.textContent = ('0' + (i + 1)).slice(-2);
        capTxt.textContent = slides[i].getAttribute('data-cap') || '';
        capBox.classList.remove('swap');
      }, 260);

      preload((i + 1) % slides.length);
    }

    function next() { show((i + 1) % slides.length); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { if (calm) return; stop(); timer = setInterval(next, DUR); }

    dots.forEach(function (d) {
      d.addEventListener('click', function () { show(+d.getAttribute('data-i')); start(); });
    });

    /* Let a reader linger on a slide. */
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    /* Horizontal swipe on touch — vertical drags stay scrolls. */
    var x0 = null, y0 = null;
    hero.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; stop();
    }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        show(dx < 0 ? (i + 1) % slides.length : (i - 1 + slides.length) % slides.length);
      }
      x0 = y0 = null;
      start();
    }, { passive: true });

    /* Kick the first progress bar off, then run. */
    var first = $('i', dots[0]);
    if (first && !calm) { first.style.animation = 'none'; void first.offsetWidth; first.style.animation = ''; }
    start();
  }

  document.addEventListener('DOMContentLoaded', function () {

    initTopbar();
    initHero();

    /* ---------- Sticky header shadow ---------- */
    var head = $('.site-head');
    var totop = $('.totop');
    function onScroll() {
      var y = window.pageYOffset;
      if (head) head.classList.toggle('stuck', y > 12);
      if (totop) totop.classList.toggle('on', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (totop) totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ---------- SEARCH PANEL (slides in from the LEFT) ---------- */
    var sOv = $('.search-ov'), sPn = $('.search-panel'), sIn = $('.sp-input');
    function openSearch() {
      if (!sPn) return;
      sOv.classList.add('open'); sPn.classList.add('open');
      document.body.classList.add('no-scroll');
      setTimeout(function () { if (sIn) sIn.focus(); }, 340);
    }
    function closeSearch() {
      if (!sPn) return;
      sOv.classList.remove('open'); sPn.classList.remove('open');
      document.body.classList.remove('no-scroll');
    }
    $$('[data-search-open]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openSearch(); });
    });
    $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', closeSearch); });
    if (sOv) sOv.addEventListener('click', closeSearch);

    /* Live filter over the suggestion list */
    if (sIn) {
      sIn.addEventListener('input', function () {
        var q = this.value.trim().toLowerCase();
        var empty = $('.sp-empty');
        var shown = 0;
        $$('.sp-list a').forEach(function (a) {
          var hit = !q || a.textContent.toLowerCase().indexOf(q) > -1;
          a.style.display = hit ? '' : 'none';
          if (hit) shown++;
        });
        if (empty) empty.style.display = shown ? 'none' : 'block';
      });
    }
    $$('.chip').forEach(function (c) {
      c.addEventListener('click', function () { this.classList.toggle('on'); });
    });

    /* ---------- LANGUAGE SWITCH ---------- */
    var lang = $('.lang');
    if (lang) {
      /* Keep the reader on the same page when they change language */
      var file = (location.pathname.split('/').pop() || 'index.html');
      $$('.lang-menu a', lang).forEach(function (a) {
        var code = a.getAttribute('data-lang');
        if (code) a.setAttribute('href', '../' + code + '/' + file);
      });
      $('.lang-btn', lang).addEventListener('click', function (e) {
        e.stopPropagation(); lang.classList.toggle('open');
      });
      document.addEventListener('click', function () { lang.classList.remove('open'); });
      $('.lang-menu', lang).addEventListener('click', function (e) { e.stopPropagation(); });
      $$('.lang-menu a', lang).forEach(function (a) {
        a.addEventListener('click', function () {
          try { localStorage.setItem('sb-lang', a.getAttribute('data-lang')); } catch (err) {}
        });
      });
    }

    /* ---------- AUTH MODAL ---------- */
    var mOv = $('.modal-ov');
    function openModal(tab) {
      if (!mOv) return;
      mOv.classList.add('open'); document.body.classList.add('no-scroll');
      if (tab) switchTab(tab);
    }
    function closeModal() {
      if (!mOv) return;
      mOv.classList.remove('open'); document.body.classList.remove('no-scroll');
    }
    function switchTab(name) {
      $$('.tab').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-tab') === name); });
      $$('.pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === name); });
      ['.m-title', '.m-sub'].forEach(function (sel) {
        var el = $(sel);
        if (el && el.getAttribute('data-' + name)) el.textContent = el.getAttribute('data-' + name);
      });
    }
    $$('[data-auth]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openModal(b.getAttribute('data-auth')); });
    });
    $$('[data-modal-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
    if (mOv) mOv.addEventListener('click', function (e) { if (e.target === mOv) closeModal(); });
    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () { switchTab(t.getAttribute('data-tab')); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); closeModal(); closeNav(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    });

    /* ---------- MOBILE NAV ---------- */
    var nav = $('.nav'), burger = $('.burger');
    var navOv = document.createElement('div');
    navOv.className = 'nav-ov';
    document.body.appendChild(navOv);

    function setNav(open) {
      if (!nav) return;
      nav.classList.toggle('open', open);
      navOv.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      document.body.classList.toggle('no-scroll', open);
      if (!open) $$('.nav-item').forEach(function (i) { i.classList.remove('open'); });
    }
    function closeNav() { setNav(false); }

    if (burger && nav) {
      burger.addEventListener('click', function (e) {
        e.stopPropagation();
        setNav(!nav.classList.contains('open'));
      });
    }
    navOv.addEventListener('click', closeNav);

    /* Accordion behaviour for dropdowns once the nav has collapsed */
    $$('.nav-item').forEach(function (item) {
      var link = $('.nav-link', item);
      var dd = $('.dropdown', item);
      if (!dd || !link) return;
      link.addEventListener('click', function (e) {
        if (isMobileNav()) {
          e.preventDefault();
          var wasOpen = item.classList.contains('open');
          $$('.nav-item').forEach(function (i) { i.classList.remove('open'); });
          item.classList.toggle('open', !wasOpen);
        }
      });
    });

    /* Tapping a real destination inside the panel should close it */
    $$('.nav a[href]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (isMobileNav() && !$('.dropdown', a.parentNode)) closeNav();
      });
    });

    /* Reset state when resizing back to the desktop nav */
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (!isMobileNav()) closeNav(); }, 150);
    });

    /* ---------- FAQ accordion ---------- */
    $$('.faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.closest('.faq-item');
        var a = $('.faq-a', item);
        var open = item.classList.contains('open');
        item.classList.toggle('open', !open);
        a.style.maxHeight = open ? null : a.scrollHeight + 'px';
      });
    });

    /* ---------- Year filter (archive) ---------- */
    $$('.year').forEach(function (y) {
      y.addEventListener('click', function () {
        $$('.year').forEach(function (o) { o.classList.remove('on'); });
        y.classList.add('on');
        var val = y.getAttribute('data-year');
        $$('.icard').forEach(function (c) {
          c.style.display = (val === 'all' || c.getAttribute('data-year') === val) ? '' : 'none';
        });
      });
    });

    /* ---------- Reveal on scroll ---------- */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      $$('.rv').forEach(function (el, i) {
        el.style.transitionDelay = (i % 4) * 70 + 'ms';
        io.observe(el);
      });
    } else {
      $$('.rv').forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Forms (front-end only demo) ---------- */
    $$('form[data-demo]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button[type=submit]', f);
        if (!btn) return;
        var old = btn.innerHTML;
        btn.innerHTML = btn.getAttribute('data-done') || 'OK';
        btn.style.background = '#B08D57';
        btn.style.borderColor = '#B08D57';
        setTimeout(function () {
          btn.innerHTML = old; btn.style.background = ''; btn.style.borderColor = ''; f.reset();
        }, 2600);
      });
    });

  });
})();
