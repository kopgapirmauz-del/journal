/* ============================================================
   SCIENCE BULLETIN — main.js
   ============================================================ */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Must match the burger breakpoint in style.css */
  var NAV_BP = 1400;
  var isMobileNav = function () { return window.innerWidth <= NAV_BP; };

  document.addEventListener('DOMContentLoaded', function () {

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
