/* Croissant-Rouge Zarzis — public pages */
(function () {
  'use strict';
  var I = window.CRZ_I18N, C = window.CRZ, esc = C.esc;
  var D = C.load();
  var params = new URLSearchParams(location.search);
  var LANGS = ['ar', 'fr', 'en'];
  var lang = params.get('lang');
  if (LANGS.indexOf(lang) < 0) { try { lang = localStorage.getItem('crz-lang'); } catch (e) { lang = null; } }
  if (LANGS.indexOf(lang) < 0) lang = 'ar';
  try { localStorage.setItem('crz-lang', lang); } catch (e) {}
  var li = LANGS.indexOf(lang), rtl = lang === 'ar';
  document.documentElement.lang = lang;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  var ARROW = rtl ? '←' : '→';

  function t(key, vars) {
    var row = I[key]; var s = row ? (row[li] || row[0]) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function tx(o) { return C.tx(o, lang); }
  function txe(o) { return esc(tx(o)); }
  function prog(id) { return C.program(id); }
  function progTag(id) { var p = prog(id); return p ? '<span class="tag"><span class="num">' + p.n + '</span>' + txe(p.title) + '</span>' : ''; }
  function slot(img, label, cls) { return '<div class="slot ' + (cls || '') + '">' + (img ? '<img src="' + img + '" alt="">' : esc(label)) + '</div>'; }
  function pageTitle(s) { document.title = s + ' — ' + t('org1') + ' · ' + t('org2'); }
  function paras(s) { return String(s || '').split(/\n\s*\n|\n/).filter(function (x) { return x.trim(); }).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join(''); }
  function md(src) {
    var lines = String(src || '').split('\n'), out = '', list = false, para = [];
    function inline(x) { return esc(x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'); }
    function flush() { if (para.length) { out += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } }
    function endList() { if (list) { out += '</ul>'; list = false; } }
    lines.forEach(function (l) {
      var t = l.trim();
      if (!t) { flush(); endList(); return; }
      if (/^##\s+/.test(t)) { flush(); endList(); out += '<h2>' + inline(t.replace(/^##\s+/, '')) + '</h2>'; return; }
      if (/^[-•]\s+/.test(t)) { flush(); if (!list) { out += '<ul>'; list = true; } out += '<li>' + inline(t.replace(/^[-•]\s+/, '')) + '</li>'; return; }
      endList(); para.push(t);
    });
    flush(); endList();
    return out;
  }
  function langHref(code) { var p = new URLSearchParams(location.search); p.set('lang', code); return location.pathname.split('/').pop() + '?' + p.toString() + location.hash; }
  var ICON_SEARCH = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6E665B" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  var ICON_OK = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- header & footer ---------- */
  function header(active) {
    var nav = [['home', 'index.html', 'nav_home'], ['about', 'about.html', 'nav_about'], ['programs', 'programs.html', 'nav_programs'], ['news', 'news.html', 'nav_news'], ['volunteer', 'volunteer.html', 'nav_volunteer'], ['contact', 'index.html#contact', 'nav_contact']];
    var langs = [['ar', 'عربي'], ['fr', 'FR'], ['en', 'EN']];
    return '<div class="demo-bar"><div class="wrap"><span>' + t('test_banner') + '</span><a href="admin/">' + t('test_admin') + ' ' + ARROW + '</a></div></div>' +
      '<header class="hd"><div class="wrap hd-top">' +
      '<a class="brand" href="index.html"><img src="assets/img/emblem.png" alt=""><span><b>' + t('org1') + '</b><span>' + t('org2') + '</span></span></a>' +
      '<div class="hd-actions"><div class="langs" role="group" aria-label="Language">' + langs.map(function (l) { return '<a href="' + esc(langHref(l[0])) + '" lang="' + l[0] + '" aria-current="' + (l[0] === lang) + '">' + l[1] + '</a>'; }).join('') + '</div>' +
      '<a class="btn btn-red btn-sm" href="volunteer.html">' + t('cta') + '</a>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mainnav" aria-label="' + t('menu') + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></div>' +
      '<nav class="hd-nav" id="mainnav" aria-label="' + t('menu') + '"><div class="wrap"><div class="nav-links">' +
      nav.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + t(n[2]) + '</a>'; }).join('') +
      '</div><form class="search" role="search" action="news.html"><span>' + ICON_SEARCH + '</span><input type="search" name="q" placeholder="' + t('search') + '" aria-label="' + t('search') + '" value="' + esc(params.get('q') || '') + '"></form>' +
      '<a class="btn btn-red mob-only" href="volunteer.html">' + t('cta') + '</a></div></nav></header>';
  }
  function footer() {
    var c = D.settings.contact;
    return '<footer class="ft"><div class="wrap ft-grid">' +
      '<div><div class="ft-brand"><img src="assets/img/emblem.png" alt=""><div><b>' + t('org1') + '</b><span>' + t('org2') + '</span></div></div><p>' + t('footer_about') + '</p></div>' +
      '<div><h2>' + t('quick_links') + '</h2><ul><li><a href="about.html">' + t('nav_about') + '</a></li><li><a href="programs.html">' + t('nav_programs') + '</a></li><li><a href="news.html">' + t('nav_news') + '</a></li><li><a href="volunteer.html">' + t('volunteer_form') + '</a></li></ul></div>' +
      '<div><h2>' + t('nav_contact') + '</h2><ul><li>' + txe(c.address) + '</li><li class="ltr-r" dir="ltr">' + esc(c.phone) + '</li><li class="ltr-r" dir="ltr">' + esc(c.email) + '</li></ul></div>' +
      '<div><h2>' + t('follow') + '</h2><div class="social">' +
      (c.facebook ? '<a href="' + esc(c.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg></a>' : '') +
      (c.instagram ? '<a href="' + esc(c.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg></a>' : '') +
      '</div></div></div><div class="ft-bottom"><div class="wrap"><span>' + t('copyright', { y: new Date().getFullYear() }) + '</span><a href="admin/">' + t('admin_login') + '</a></div></div></footer>';
  }
  function mount(active, main) {
    document.getElementById('app').innerHTML = header(active) + '<main id="main">' + main + '</main>' + footer();
    var btn = document.querySelector('.menu-btn'), nav = document.getElementById('mainnav');
    btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  }
  function crumbs(items) {
    return '<nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('nav_home') + '</a>' + items.map(function (i) { return ' / ' + (i[1] ? '<a href="' + i[1] + '">' + esc(i[0]) + '</a>' : esc(i[0])); }).join('') + '</nav>';
  }

  /* ---------- events (forms shown on the site) ---------- */
  function typeLabel(f) { return t(f.type === 'training' ? 'type_training' : f.type === 'request' ? 'type_request' : 'type_event'); }
  function statusTag(f, st) {
    if (st === 'open') return '<span class="tag tag-ok">' + (f.type === 'request' && !f.deadline ? t('st_allyear') : t('st_open')) + '</span>';
    return '<span class="tag tag-off">' + t('st_closed') + '</span>';
  }
  function placesInfo(f) {
    if (!(f.capacity > 0)) return null;
    var taken = C.responsesOf(f.id).length, left = Math.max(0, f.capacity - taken);
    return { taken: taken, left: left, total: f.capacity, full: left === 0 };
  }
  function eventCard(f) {
    var st = C.effectiveStatus(f), pl = placesInfo(f);
    var dl = '';
    if (tx(f.when) && f.type !== 'request') dl += '<dt>' + t('lbl_date') + '</dt><dd class="num">' + txe(f.when) + '</dd>';
    if (f.deadline && st === 'open') dl += '<dt>' + t('lbl_deadline') + '</dt><dd class="num">' + esc(C.fmtDate(f.deadline, lang)) + '</dd>';
    if (pl) dl += '<dt>' + t('lbl_places') + '</dt><dd class="num">' + (pl.full ? t('places_full') : t('places_left', { n: pl.left, t: pl.total })) + '</dd>';
    var href = 'event.html?id=' + encodeURIComponent(f.id);
    var foot = st === 'open'
      ? '<a class="btn btn-red btn-sm" href="' + href + '">' + t(f.type === 'request' ? 'send_request' : 'register_now') + '</a>'
      : '<span class="btn btn-off btn-sm" aria-disabled="true">' + t('st_closed') + '</span><a class="link-more" href="' + href + '">' + t('details') + ' ' + ARROW + '</a>';
    return '<article class="ev"><div class="tags"><span class="tag">' + typeLabel(f) + '</span>' + progTag(f.program) + statusTag(f, st) + '</div>' +
      '<h3>' + txe(f.title) + '</h3>' + (dl ? '<dl class="dl">' + dl + '</dl>' : '<p>' + txe(f.desc) + '</p>') + '<div class="ev-foot">' + foot + '</div></article>';
  }

  /* ---------- home slides ---------- */
  var CHEV = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  function slideData(sl) {
    if (!sl || !sl.on) return null;
    if (sl.type === 'activity') {
      var f = C.form(sl.form);
      if (!f || f.kind !== 'event' || f.status === 'hidden') return null;
      var st = C.effectiveStatus(f), pl = placesInfo(f), href = 'event.html?id=' + encodeURIComponent(f.id), dl = '';
      if (tx(f.when) && f.type !== 'request') dl += '<div><dt>' + t('lbl_date') + '</dt><dd class="num">' + txe(f.when) + '</dd></div>';
      if (tx(f.place)) dl += '<div><dt>' + t('lbl_place') + '</dt><dd>' + txe(f.place) + '</dd></div>';
      if (pl && st === 'open') dl += '<div><dt>' + t('lbl_places') + '</dt><dd class="num">' + t('places_left', { n: pl.left, t: pl.total }) + '</dd></div>';
      return {
        act: true, image: sl.image || f.cover,
        title: tx(sl.title) ? txe(sl.title) : txe(f.title), text: tx(sl.text) ? txe(sl.text) : txe(f.desc),
        top: '<div class="hero-tags"><span class="htag">' + typeLabel(f) + '</span><span class="htag ' + (st === 'open' ? 'ok' : 'off') + '">' + (st === 'open' ? (f.type === 'request' && !f.deadline ? t('st_allyear') : t('st_open')) : t('st_closed')) + '</span></div>',
        meta: dl ? '<dl class="hero-dl">' + dl + '</dl>' : '',
        btns: st === 'open'
          ? '<a class="btn btn-white" href="' + href + '#evMain">' + (tx(sl.btn1) ? txe(sl.btn1) : t(f.type === 'request' ? 'send_request' : 'register_now')) + '</a><a class="btn btn-ghost-light" href="' + href + '">' + t('details') + '</a>'
          : '<a class="btn btn-ghost-light" href="' + href + '">' + t('details') + '</a>'
      };
    }
    var b = '';
    if (tx(sl.btn1)) b += '<a class="btn btn-white" href="' + esc(sl.link1 || 'volunteer.html') + '">' + txe(sl.btn1) + '</a>';
    if (tx(sl.btn2)) b += '<a class="btn btn-ghost-light" href="' + esc(sl.link2 || 'about.html') + '">' + txe(sl.btn2) + '</a>';
    if (!tx(sl.title) && !tx(sl.text)) return null;
    return { image: sl.image, title: txe(sl.title), text: txe(sl.text), top: '', meta: '', btns: b };
  }
  function wireSlider() {
    var el = document.getElementById('hero'); if (!el || !el.classList.contains('many')) return;
    var slides = el.querySelectorAll('.slide'), bars = el.querySelectorAll('.sbar'), cnt = el.querySelector('.cnt b'), n = slides.length, cur = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, secs = +D.settings.slideSeconds || 0;
    if (secs && !reduce) { el.classList.add('auto'); el.style.setProperty('--secs', secs + 's'); }
    function go(i) {
      cur = (i + n) % n;
      for (var k = 0; k < n; k++) {
        var on = k === cur;
        slides[k].classList.toggle('on', on);
        if (on) { slides[k].removeAttribute('aria-hidden'); slides[k].removeAttribute('inert'); } else { slides[k].setAttribute('aria-hidden', 'true'); slides[k].setAttribute('inert', ''); }
        bars[k].classList.remove('on', 'done'); bars[k].removeAttribute('aria-current');
        if (k < cur) bars[k].classList.add('done');
      }
      void bars[cur].offsetWidth; bars[cur].classList.add('on'); bars[cur].setAttribute('aria-current', 'true');
      cnt.textContent = (cur < 9 ? '0' : '') + (cur + 1);
    }
    el.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'), st = e.target.closest('[data-step]');
      if (g) go(+g.getAttribute('data-go')); else if (st) go(cur + +st.getAttribute('data-step'));
    });
    el.addEventListener('animationend', function (e) { if (e.target.parentNode && e.target.parentNode.classList.contains('on') && e.target.parentNode.classList.contains('sbar')) go(cur + 1); });
    el.addEventListener('keydown', function (e) {
      if (e.target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowLeft') { go(cur + (rtl ? 1 : -1)); e.preventDefault(); }
      if (e.key === 'ArrowRight') { go(cur + (rtl ? -1 : 1)); e.preventDefault(); }
    });
    var x0 = null, y0 = 0;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + ((dx > 0) === rtl ? 1 : -1));
    });
    document.addEventListener('visibilitychange', function () { el.classList.toggle('paused', document.hidden); });
  }

  /* ---------- news helpers ---------- */
  function published() {
    var today = new Date().toISOString().slice(0, 10);
    return D.news.filter(function (n) { return n.status === 'published' || (n.status === 'scheduled' && n.date <= today); })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }
  function newsCard(n) {
    return '<a class="card" href="article.html?id=' + encodeURIComponent(n.id) + '">' + slot(n.cover, t('photo'), 'r-4-3') +
      '<div class="meta">' + progTag(n.program) + '<span class="num">' + esc(C.fmtDate(n.date, lang)) + '</span></div><h3>' + txe(n.title) + '</h3></a>';
  }

  /* ---------- pages ---------- */
  var pages = {};

  pages.home = function () {
    var s = D.settings, out = '';
    var blocks = {
      hero: function () {
        var list = (s.slides || []).map(slideData).filter(Boolean);
        if (!list.length) return '';
        var many = list.length > 1, n = list.length;
        return '<section class="wrap"><div class="slider' + (many ? ' many' : '') + '" id="hero" role="region" aria-roledescription="carousel" aria-label="' + t('slides_label') + '">' +
          '<div class="slides">' + list.map(function (x, i) {
            var h = i ? 'h2' : 'h1';
            return '<div class="slide' + (i ? '' : ' on') + (x.act ? ' act' : '') + '" role="group" aria-roledescription="slide" aria-label="' + t('slide_n', { n: i + 1, t: n }) + '"' + (i ? ' aria-hidden="true" inert' : '') + '>' +
              '<div class="hero-red">' + x.top + '<' + h + ' class="hero-h">' + x.title + '</' + h + '>' + (x.text ? '<p>' + x.text + '</p>' : '') + x.meta + (x.btns ? '<div class="hero-btns">' + x.btns + '</div>' : '') + '</div>' +
              '<div class="hero-pic">' + slot(x.image, t('photo_field')) + '</div></div>';
          }).join('') + '</div>' +
          (many ? '<div class="hero-ctl"><div class="bars">' + list.map(function (x, i) { return '<button type="button" class="sbar' + (i ? '' : ' on') + '" data-go="' + i + '" aria-label="' + t('slide_n', { n: i + 1, t: n }) + '"' + (i ? '' : ' aria-current="true"') + '><i></i></button>'; }).join('') + '</div>' +
            '<span class="cnt num" aria-hidden="true"><b>01</b> / ' + (n < 10 ? '0' : '') + n + '</span>' +
            '<button type="button" class="hc" data-step="-1" aria-label="' + t('slide_prev') + '">' + CHEV + '</button><button type="button" class="hc nx" data-step="1" aria-label="' + t('slide_next') + '">' + CHEV + '</button></div>' : '') +
          '</div></section>';
      },
      events: function () {
        var list = D.forms.filter(function (f) { return f.kind === 'event' && f.showHome && f.status !== 'hidden'; });
        if (!list.length) return '';
        return '<section class="wrap sec"><div class="sec-head"><div><h2 class="h2s">' + t('events_title') + '</h2><p class="sec-sub">' + t('events_sub') + '</p></div></div>' +
          '<div class="grid-340">' + list.map(eventCard).join('') + '</div></section>';
      },
      news: function () {
        var list = published(); if (!list.length) return '';
        var feat = list.filter(function (n) { return n.pinned; })[0] || list[0];
        var rest = list.filter(function (n) { return n !== feat; }).slice(0, Math.max(0, (s.newsCount || 4) - 1));
        return '<section class="wrap sec"><div class="sec-head" style="align-items:center"><h2 class="h2s">' + t('news_title') + '</h2><a class="link-more" href="news.html">' + t('all_news') + ' ' + ARROW + '</a></div>' +
          '<article class="feat">' + slot(feat.cover, t('photo_news'), 'r-16-7') + '<div class="feat-body"><div class="meta">' + progTag(feat.program) + '<span class="num">' + esc(C.fmtDate(feat.date, lang)) + '</span></div>' +
          '<h3>' + txe(feat.title) + '</h3><p>' + txe(feat.summary) + '</p><div style="margin-top:8px"><a class="btn btn-red" href="article.html?id=' + encodeURIComponent(feat.id) + '">' + t('read_news') + '</a></div></div></article>' +
          (rest.length ? '<div class="cards">' + rest.map(newsCard).join('') + '</div>' : '') + '</section>';
      },
      programs: function () {
        return '<section class="wrap sec"><div class="sec-head"><div><h2 class="h2s">' + t('programs_title') + '</h2><p class="sec-sub">' + t('programs_sub') + '</p></div><a class="link-more" href="programs.html">' + t('all_programs') + ' ' + ARROW + '</a></div>' +
          '<div class="grid-340">' + D.programs.map(function (p) { return '<a class="pcard" href="programs.html#' + p.id + '"><span class="num">' + p.n + '</span><h3>' + txe(p.title) + '</h3><p>' + txe(p.short) + '</p></a>'; }).join('') + '</div></section>';
      },
      principles: function () {
        var li7 = ''; for (var i = 1; i <= 7; i++) li7 += '<li><span class="num">0' + i + '</span><span>' + t('p' + i) + '</span></li>';
        return '<section class="band-dark"><div class="wrap"><div style="flex:1 1 340px"><h2>' + t('principles_title') + '</h2><p>' + t('principles_text') + '</p><a class="btn btn-ghost-dark btn-sm" style="margin-top:24px" href="about.html">' + t('nav_about') + '</a></div><ol class="plist">' + li7 + '</ol></div></section>';
      },
      cta: function () {
        return '<section class="wrap sec"><div class="cta"><div style="flex:1 1 480px"><h2>' + txe(s.cta.title) + '</h2><p>' + txe(s.cta.text) + '</p></div><a class="btn btn-white btn-lg" href="volunteer.html">' + txe(s.cta.btn) + '</a></div></section>';
      },
      contact: function () {
        var c = s.contact;
        return '<section class="wrap sec" id="contact"><div class="sec-head"><h2 class="h2s">' + t('contact_title') + '</h2></div><div class="contact">' +
          '<div class="contact-info"><div class="slot r-16-10">' + (c.maps ? '<a class="btn btn-outline btn-sm" href="' + esc(c.maps) + '" target="_blank" rel="noopener">' + t('open_map') + '</a>' : esc(t('photo_map'))) + '</div>' +
          '<dl class="dl-lg"><dt>' + t('lbl_address') + '</dt><dd>' + txe(c.address) + '</dd><dt>' + t('lbl_phone') + '</dt><dd class="ltr-r" dir="ltr">' + esc(c.phone) + '</dd><dt>' + t('lbl_email') + '</dt><dd class="ltr-r" dir="ltr">' + esc(c.email) + '</dd><dt>' + t('lbl_hours') + '</dt><dd>' + txe(c.hours) + '</dd></dl></div>' +
          '<form class="form" id="contactForm" novalidate><div class="row"><label class="fld">' + t('c_name') + '<input type="text" name="name" required></label><label class="fld">' + t('c_contact') + '<input type="text" name="contact" required></label></div>' +
          '<label class="fld">' + t('c_subject') + '<input type="text" name="subject" required></label><label class="fld">' + t('c_message') + '<textarea name="body" rows="6" required></textarea></label>' +
          '<div id="contactMsg"></div><div style="margin-top:8px"><button class="btn btn-red" type="submit">' + t('c_send') + '</button></div></form></div></section>';
      }
    };
    s.sections.forEach(function (sec) { if (sec.on && blocks[sec.key]) out += blocks[sec.key](); });
    pageTitle(t('nav_home'));
    mount('home', out + '<div class="main-end" style="height:0"></div>');
    wireSlider();
    var cf = document.getElementById('contactForm');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      Array.prototype.forEach.call(cf.querySelectorAll('[required]'), function (el) { var bad = !el.value.trim(); el.parentNode.classList.toggle('err', bad); if (bad) ok = false; });
      if (!ok) { document.getElementById('contactMsg').innerHTML = '<div class="form-err">' + t('err_form') + '</div>'; return; }
      C.addMessage({ name: cf.name.value.trim(), contact: cf.contact.value.trim(), subject: cf.subject.value.trim(), body: cf.body.value.trim() });
      cf.reset();
      document.getElementById('contactMsg').innerHTML = '<div class="msg-ok" role="status">' + t('c_sent') + '</div>';
    });
    if (location.hash === '#contact') setTimeout(function () { var el = document.getElementById('contact'); if (el) el.scrollIntoView(); }, 50);
  };

  pages.about = function () {
    var a = D.settings.about, p7 = '';
    for (var i = 1; i <= 7; i++) p7 += '<div class="pbox"><div class="num">0' + i + '</div><h3>' + t('p' + i) + '</h3><p>' + t('p' + i + 'd') + '</p></div>';
    var html = '<div class="wrap">' + crumbs([[t('about_title')]]) +
      '<section class="about-hero"><div><h1 class="page-h1">' + t('about_title') + '</h1><p class="lead">' + txe(a.intro) + '</p></div><div>' + slot(a.image, t('photo_group'), 'r-3-2') + '</div></section>' +
      '<section class="sec"><div class="split"><div class="side"><div class="sec-head" style="border-top:0;padding-top:0"><h2 class="h2s">' + t('history') + '</h2></div></div><ol class="timeline">' +
      a.timeline.map(function (x) { return '<li><span class="yr num">' + txe(x.year) + '</span><span>' + txe(x.text) + '</span></li>'; }).join('') + '</ol></div></section>' +
      '<section class="partner"><h2>' + t('partner_title') + '</h2><p>' + t('partner_text') + '</p></section>' +
      '<section class="sec"><div class="sec-head"><h2 class="h2s">' + t('principles_title') + '</h2></div><div class="pgrid">' + p7 + '</div></section>' +
      '<section class="sec"><div class="sec-head"><div><h2 class="h2s">' + t('team_title') + '</h2><p class="sec-sub">' + t('team_sub') + '</p></div></div><div class="team">' +
      a.team.map(function (m) { return '<div>' + slot(m.photo, t('photo'), 'r-1-1') + '<div class="nm">' + txe(m.name) + '</div><div class="rl">' + txe(m.role) + '</div></div>'; }).join('') + '</div></section>' +
      '<section class="sec"><div class="sec-head"><h2 class="h2s">' + t('movement') + '</h2></div><div class="mv">' +
      [1, 2, 3].map(function (k) { return '<div><h3>' + t('mv' + k) + '</h3><p>' + t('mv' + k + 'd') + '</p></div>'; }).join('') + '</div></section></div>';
    pageTitle(t('about_title')); mount('about', html);
  };

  pages.programs = function () {
    var html = '<div class="wrap">' + crumbs([[t('nav_programs')]]) + '<h1 class="page-h1" style="margin-top:20px">' + t('nav_programs') + '</h1><p class="lead" style="margin-top:16px;max-width:760px">' + t('programs_intro') + '</p>' +
      '<div class="pjump">' + D.programs.map(function (p) { return '<a href="#' + p.id + '"><span class="num">' + p.n + '</span>' + txe(p.title) + '</a>'; }).join('') + '</div>' +
      '<div class="parts">' + D.programs.map(function (p) {
        var b = (p.bullets[lang] && p.bullets[lang].length ? p.bullets[lang] : p.bullets.ar) || [];
        return '<article class="part" id="' + p.id + '"><div class="pic">' + slot(p.image, t('photo') + ' — ' + tx(p.title), 'r-3-2') + '</div><div class="txt"><span class="num">' + p.n + '</span><h2>' + txe(p.title) + '</h2><p>' + txe(p.long) + '</p><ul>' +
          b.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><a class="link-more" href="volunteer.html?program=' + p.id + '">' + t('volunteer_here') + ' ' + ARROW + '</a></div></article>';
      }).join('') + '</div></div>';
    pageTitle(t('nav_programs')); mount('programs', html);
    if (location.hash) setTimeout(function () { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }, 50);
  };

  pages.news = function () {
    var q = (params.get('q') || '').trim().toLowerCase();
    var state = { prog: params.get('program') || '', year: '', shown: 6 };
    var all = published();
    var years = []; all.forEach(function (n) { var y = n.date.slice(0, 4); if (years.indexOf(y) < 0) years.push(y); });
    var html = '<div class="wrap">' + crumbs([[t('nav_news')]]) +
      '<div class="news-top"><h1 class="page-h1">' + t('news_page') + '</h1><label>' + t('year') + '<select id="yearSel"><option value="">' + t('all_years') + '</option>' + years.map(function (y) { return '<option>' + y + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="filters" role="group" aria-label="' + t('program') + '"><button type="button" data-p="">' + t('all') + '</button>' + D.programs.map(function (p) { return '<button type="button" data-p="' + p.id + '"><span class="num">' + p.n + '</span>' + txe(p.title) + '</button>'; }).join('') + '</div>' +
      (q ? '<p class="sec-sub">' + esc(t('results_for', { q: params.get('q') })) + ' · <a href="news.html">' + t('clear_search') + '</a></p>' : '') +
      '<div id="newsList"></div></div>';
    pageTitle(t('nav_news')); mount('news', html);
    function draw() {
      Array.prototype.forEach.call(document.querySelectorAll('.filters button'), function (b) { b.setAttribute('aria-pressed', b.dataset.p === state.prog); });
      var list = all.filter(function (n) {
        if (state.prog && n.program !== state.prog) return false;
        if (state.year && n.date.slice(0, 4) !== state.year) return false;
        if (q) { var hay = (tx(n.title) + ' ' + tx(n.summary) + ' ' + tx(n.body) + ' ' + C.tx(n.title, 'ar')).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
        return true;
      });
      var out = '';
      if (!list.length) out = '<p class="empty">' + t('no_news') + '</p>';
      else {
        var feat = (!state.prog && !state.year && !q) ? (list.filter(function (n) { return n.pinned; })[0]) : null;
        var rest = list.filter(function (n) { return n !== feat; });
        if (feat) out += '<section style="margin-top:32px"><a class="feat-row" href="article.html?id=' + encodeURIComponent(feat.id) + '">' + slot(feat.cover, t('photo_news')) +
          '<div class="feat-body"><div class="meta"><span class="tag tag-red">' + t('pinned') + '</span>' + progTag(feat.program) + '<span class="num">' + esc(C.fmtDate(feat.date, lang)) + '</span></div><h2 class="disp" style="font-weight:400;font-size:32px;line-height:1.4">' + txe(feat.title) + '</h2><p>' + txe(feat.summary) + '</p><div><span class="btn btn-red">' + t('read_news') + '</span></div></div></a></section>';
        out += '<section class="cards" style="margin-top:48px">' + rest.slice(0, state.shown).map(newsCard).join('') + '</section>';
        if (rest.length > state.shown) out += '<div class="center" style="margin-top:48px"><button class="btn btn-outline" type="button" id="more">' + t('load_more') + '</button></div>';
      }
      document.getElementById('newsList').innerHTML = out;
      var more = document.getElementById('more'); if (more) more.onclick = function () { state.shown += 6; draw(); };
    }
    document.querySelector('.filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.prog = b.dataset.p; state.shown = 6; draw(); });
    document.getElementById('yearSel').addEventListener('change', function () { state.year = this.value; state.shown = 6; draw(); });
    draw();
  };

  pages.article = function () {
    var n = C.byId(D.news, params.get('id') || '');
    var ok = n && published().indexOf(n) >= 0;
    if (!ok && n && params.get('preview') !== '1') n = null;
    if (!n) { pageTitle(t('not_found')); mount('news', '<div class="wrap">' + crumbs([[t('nav_news'), 'news.html']]) + '<p class="empty">' + t('not_found') + '</p></div>'); return; }
    var missing = lang !== 'ar' && !C.hasLang(n.body, lang);
    var others = published().filter(function (x) { return x !== n; }).slice(0, 3);
    var html = '<div class="wrap">' + crumbs([[t('nav_news'), 'news.html'], [tx(n.title)]]) + '<article class="article" style="margin-top:32px">' +
      '<div class="meta">' + progTag(n.program) + '<span class="num">' + esc(C.fmtDate(n.date, lang)) + '</span></div><h1' + (missing ? ' dir="rtl" lang="ar"' : '') + '>' + txe(n.title) + '</h1>' +
      (missing ? '<p class="note-box">' + t('only_ar') + '</p>' : '') +
      '<div style="margin-top:32px">' + slot(n.cover, t('photo_news'), 'r-16-7') + '</div><div class="body"' + (missing ? ' dir="rtl" lang="ar"' : '') + '>' + md(tx(n.body)) + '</div>' +
      (n.gallery && n.gallery.length ? '<div class="gallery">' + n.gallery.map(function (g) { return '<div class="slot r-4-3"><img src="' + g + '" alt=""></div>'; }).join('') + '</div>' : '') +
      '<p style="margin-top:40px"><a class="link-more" href="news.html">' + (rtl ? '→ ' : '← ') + t('back_news') + '</a></p></article>' +
      (others.length ? '<section class="sec"><div class="sec-head"><h2 class="h2s">' + t('more_news') + '</h2></div><div class="cards">' + others.map(newsCard).join('') + '</div></section>' : '') + '</div>';
    pageTitle(tx(n.title)); mount('news', html);
  };

  /* ---------- dynamic form rendering (volunteer & event forms) ---------- */
  function isOptionalLabel(s) { return /اختياري|facultatif|optional/i.test(s); }
  function fieldHTML(f, preset) {
    var label = txe(f.label), opt = (!f.req && !isOptionalLabel(tx(f.label)) && f.type !== 'consent') ? ' <span class="opt">(' + t('optional') + ')</span>' : '';
    var span = (f.width === 'full' || ['long', 'consent', 'multi'].indexOf(f.type) >= 0) ? ' span2' : '';
    var hint = f.hint && tx(f.hint) ? '<span class="hint">' + txe(f.hint) + '</span>' : '';
    var ph = f.placeholder ? ' placeholder="' + txe(f.placeholder) + '"' : (f.type === 'tel' ? ' placeholder="+216"' : '');
    var common = ' name="' + f.id + '" id="fld-' + f.id + '"' + (f.req ? ' required' : '');
    var ltr = (f.ltr || f.type === 'email' || f.type === 'tel') ? ' dir="ltr"' : '';
    switch (f.type) {
      case 'long': return '<label class="fld' + span + '" data-f="' + f.id + '"><span>' + label + opt + '</span><textarea rows="4"' + common + '></textarea>' + hint + '</label>';
      case 'radio':
        return '<div class="fld' + span + '" data-f="' + f.id + '" role="radiogroup" aria-label="' + label + '"><div class="choice-row"><span class="lbl">' + label + opt + '</span>' +
          f.options.map(function (o, i) { return '<label class="choice"><input type="radio" name="' + f.id + '" value="' + i + '">' + txe(o) + '</label>'; }).join('') + '</div>' + hint + '</div>';
      case 'select':
        return '<label class="fld' + span + '" data-f="' + f.id + '"><span>' + label + opt + '</span><select' + common + '><option value="">' + t('choose') + '</option>' + f.options.map(function (o, i) { return '<option value="' + i + '">' + txe(o) + '</option>'; }).join('') + '</select>' + hint + '</label>';
      case 'multi':
        if (f.options.length >= 4) {
          return '<div class="fld span2" data-f="' + f.id + '" data-multi="chips"><div class="q-label">' + label + (f.hint && tx(f.hint) ? ' <span class="opt">(' + txe(f.hint) + ')</span>' : opt) + '</div><div class="chips" role="group" aria-label="' + label + '">' +
            f.options.map(function (o, i) { var on = preset && preset.indexOf(i) >= 0; return '<button type="button" class="chip' + (f.numbered ? '' : ' sq') + '" data-i="' + i + '" aria-pressed="' + !!on + '">' + (f.numbered ? '<span class="num">0' + (i + 1) + '</span>' : '') + txe(o) + '</button>'; }).join('') + '</div></div>';
        }
        return '<div class="fld span2" data-f="' + f.id + '" data-multi="boxes"><div class="choice-row"><span class="lbl">' + label + opt + '</span>' +
          f.options.map(function (o, i) { return '<label class="choice"><input type="checkbox" value="' + i + '">' + txe(o) + '</label>'; }).join('') + '</div></div>';
      case 'consent': return '<label class="consent span2" data-f="' + f.id + '"><input type="checkbox" name="' + f.id + '"><span>' + label + '</span></label>';
      default:
        var type = { email: 'email', tel: 'tel', date: 'date', number: 'text' }[f.type] || 'text';
        return '<label class="fld' + span + '" data-f="' + f.id + '"><span>' + label + opt + '</span><input type="' + type + '"' + (f.type === 'number' ? ' inputmode="numeric"' : '') + common + ltr + ph + '>' + hint + '</label>';
    }
  }
  function formBody(form, mode, preset) {
    var html = '';
    form.sections.forEach(function (sec) {
      var fields = form.fields.filter(function (f) { return f.sec === sec.id; });
      if (!fields.length) return;
      var inner = '<div class="fgrid">' + fields.map(function (f) { return fieldHTML(f, preset && preset[f.id]); }).join('') + '</div>';
      html += mode === 'legend' ? '<fieldset class="fs"><legend>' + txe(sec.title) + '</legend>' + inner + '</fieldset>' : inner;
    });
    return html;
  }
  function wireForm(root) {
    root.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); var w = c.closest('.fld'); if (w) clearErr(w); });
    root.addEventListener('input', function (e) { var w = e.target.closest('[data-f]'); if (w) clearErr(w); });
    root.addEventListener('change', function (e) { var w = e.target.closest('[data-f]'); if (w) clearErr(w); });
  }
  function clearErr(w) { w.classList.remove('err'); var m = w.querySelector('.err-msg'); if (m) m.remove(); }
  function collect(root, form) {
    var data = {}, errors = [];
    form.fields.forEach(function (f) {
      var w = root.querySelector('[data-f="' + f.id + '"]'); if (!w) return;
      clearErr(w);
      var v, empty;
      if (f.type === 'radio') { var r = w.querySelector('input:checked'); v = r ? +r.value : null; empty = v === null; }
      else if (f.type === 'select') { var s = w.querySelector('select').value; v = s === '' ? null : +s; empty = v === null; }
      else if (f.type === 'multi') {
        v = w.dataset.multi === 'chips' ? Array.prototype.map.call(w.querySelectorAll('.chip[aria-pressed=true]'), function (c) { return +c.dataset.i; })
          : Array.prototype.map.call(w.querySelectorAll('input:checked'), function (c) { return +c.value; });
        empty = !v.length;
      } else if (f.type === 'consent') { v = w.querySelector('input').checked; empty = !v; }
      else { v = (w.querySelector('input,textarea').value || '').trim(); empty = !v; }
      var msg = null;
      if (f.req && empty) msg = t('err_required');
      else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = t('err_email');
      if (msg) { errors.push(w); w.classList.add('err'); if (f.type !== 'consent') w.insertAdjacentHTML('beforeend', '<span class="err-msg">' + msg + '</span>'); }
      data[f.id] = v;
    });
    return { data: data, errors: errors };
  }

  pages.volunteer = function () {
    var form = C.form('volunteer'), vp = D.settings.volunteerPage;
    var preset = {}; var pp = params.get('program');
    if (pp) { var idx = D.programs.map(function (p) { return p.id; }).indexOf(pp); var pf = C.fieldByRole(form, 'program'); if (idx >= 0 && pf) preset[pf.id] = [idx]; }
    var html = '<div class="wrap">' + crumbs([[t('nav_volunteer')]]) + '<h1 class="page-h1" style="margin-top:20px;font-size:56px">' + t('join_title') + '</h1>' +
      '<div class="join"><aside><div class="steps"><h2>' + t('how_join') + '</h2><ol>' + vp.steps.map(function (s, i) { return '<li><span class="num">' + (i + 1) + '</span><span>' + txe(s) + '</span></li>'; }).join('') + '</ol></div><div class="privacy">' + txe(vp.privacy) + '</div></aside>' +
      '<div class="join-main" id="joinMain"></div></div></div>';
    pageTitle(t('join_title')); mount('volunteer', html);
    var main = document.getElementById('joinMain');
    function showForm() {
      main.innerHTML = '<form id="vform" novalidate>' + formBody(form, 'legend', preset) + '<div id="vErr"></div><div class="form-foot"><span class="note">' + t('required_note') + '</span><button class="btn btn-red btn-lg" type="submit">' + t('send_application') + '</button></div></form>';
      var f = document.getElementById('vform'); wireForm(f);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = collect(f, form);
        if (r.errors.length) { document.getElementById('vErr').innerHTML = '<div class="form-err" role="alert">' + t('err_form') + '</div>'; r.errors[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        var res = C.submit('volunteer', r.data, lang);
        main.innerHTML = '<div class="done" role="status"><span class="ico">' + ICON_OK + '</span><h2>' + t('thanks_title') + '</h2><p>' + t('thanks_text', { ref: '<strong dir="ltr">' + esc(res.ref) + '</strong>' }) + '</p><div class="acts">' +
          (res.mailId ? '<a class="link-more" href="email.html?id=' + encodeURIComponent(res.mailId) + '">' + t('view_email') + ' ' + ARROW + '</a>' : '') + '<button class="btn btn-outline btn-sm" type="button" id="again">' + t('back_form') + '</button></div></div>';
        document.getElementById('again').onclick = showForm;
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    showForm();
  };

  pages.event = function () {
    var f = C.form(params.get('id') || '');
    if (!f || f.kind !== 'event' || (f.status === 'hidden' && params.get('preview') !== '1')) {
      pageTitle(t('not_found')); mount('home', '<div class="wrap">' + crumbs([[t('events_title'), 'index.html']]) + '<p class="empty">' + t('hidden_form') + '</p></div>'); return;
    }
    var st = C.effectiveStatus(f); if (f.status === 'hidden') st = 'open';
    var pl = placesInfo(f), c = D.settings.contact;
    var dl = '';
    if (tx(f.when)) dl += '<div><dt>' + t('lbl_date') + '</dt><dd class="num">' + txe(f.when) + '</dd></div>';
    if (tx(f.place)) dl += '<div><dt>' + t('lbl_place') + '</dt><dd>' + txe(f.place) + '</dd></div>';
    if (f.deadline) dl += '<div><dt>' + t('lbl_deadline_long') + '</dt><dd class="num">' + esc(C.fmtDate(f.deadline, lang)) + '</dd></div>';
    if (pl) dl += '<div><dt>' + t('lbl_places') + '</dt><dd><div class="bar"><div style="width:' + Math.round(Math.min(1, pl.taken / pl.total) * 100) + '%"></div></div><div class="bar-txt num">' + (pl.full ? t('places_full_long', { t: pl.total }) : t('places_left_long', { n: pl.left, t: pl.total })) + '</div></dd></div>';
    var html = '<div class="wrap">' + crumbs([[t('events_title'), 'index.html'], [tx(f.title)]]) +
      '<section class="ev-head"><div class="txt"><div class="tags"><span class="tag">' + typeLabel(f) + '</span>' + progTag(f.program) + statusTag(f, st) + '</div><h1>' + txe(f.title) + '</h1><p class="lead" style="font-size:17px">' + txe(f.desc) + '</p>' + (dl ? '<dl class="ev-dl">' + dl + '</dl>' : '') + '</div>' +
      '<div class="pic">' + slot(f.cover, t('photo_course'), 'r-4-3') + '</div></section>' +
      '<section class="ev-body"><div class="ev-main" id="evMain"></div><aside class="ev-aside"><h2>' + t('question_title') + '</h2><p>' + t('question_text', { p: '<span dir="ltr">' + esc(c.phone) + '</span>' }) + '</p><a class="link-more" href="index.html#contact">' + t('nav_contact') + ' ' + ARROW + '</a></aside></section></div>';
    pageTitle(tx(f.title)); mount('home', html);
    var main = document.getElementById('evMain');
    function show() {
      if (st !== 'open') { main.innerHTML = '<div class="closed-box"><h2>' + t('st_closed') + '</h2><p>' + txe(f.closedText) + '</p><a class="btn btn-outline btn-sm" href="index.html">' + t('back_home') + '</a></div>'; return; }
      main.innerHTML = '<form id="eform" class="form" novalidate style="gap:24px"><h2 class="h2s">' + txe(f.sections[0] && f.sections[0].title || { ar: t('reg_form') }) + '</h2>' + formBody(f, 'plain') +
        '<div id="eErr"></div><div><button class="btn btn-red btn-lg" type="submit">' + t(f.type === 'request' ? 'send_req' : 'confirm_reg') + '</button></div></form>';
      var fm = document.getElementById('eform'); wireForm(fm);
      fm.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = collect(fm, f);
        if (r.errors.length) { document.getElementById('eErr').innerHTML = '<div class="form-err" role="alert">' + t('err_form') + '</div>'; r.errors[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        var res = C.submit(f.id, r.data, lang);
        if (res.closed) { st = 'closed'; show(); return; }
        main.innerHTML = '<div class="done" role="status"><span class="ico">' + ICON_OK + '</span><h2>' + t(f.type === 'request' ? 'done_req_title' : 'done_title') + '</h2><p>' + t('done_text', { ref: '<strong dir="ltr">' + esc(res.ref) + '</strong>' }) + '</p><div class="acts">' +
          (res.mailId ? '<a class="link-more" href="email.html?id=' + encodeURIComponent(res.mailId) + '">' + t('view_email') + ' ' + ARROW + '</a>' : '') + '<button class="btn btn-outline btn-sm" type="button" id="again">' + t('register_other') + '</button></div></div>';
        document.getElementById('again').onclick = function () { st = f.status === 'hidden' ? 'open' : C.effectiveStatus(f); show(); };
      });
    }
    show();
    if (location.hash === '#evMain') setTimeout(function () { main.scrollIntoView({ block: 'start' }); }, 60);
  };

  pages.email = function () {
    var m = C.byId(D.outbox, params.get('id') || '');
    if (!m) { document.getElementById('app').innerHTML = '<p class="empty">' + t('not_found') + '</p>'; return; }
    var ml = m.lang || 'ar', mli = LANGS.indexOf(ml);
    function tm(k) { return I[k][mli] || I[k][0]; }
    document.documentElement.lang = ml; document.documentElement.dir = ml === 'ar' ? 'rtl' : 'ltr';
    var f = C.form(m.formId);
    var link = f && f.kind === 'event' ? 'event.html?id=' + encodeURIComponent(f.id) : 'volunteer.html';
    document.body.classList.add('mail-page');
    document.getElementById('app').innerHTML = '<div class="mail-demo">' + tm('email_demo') + '</div><div class="mail"><div class="mail-meta"><div><span>' + tm('email_from') + '</span> ' + I.org1[mli] + ' — ' + (ml === 'ar' ? 'جرجيس' : 'Zarzis') + '</div><div><span>' + tm('email_to') + '</span> <span dir="ltr" style="color:inherit">' + esc(m.to) + '</span></div><div><span>' + tm('email_subject') + '</span> ' + esc(m.subject) + '</div></div>' +
      '<div class="mail-card"><div class="mail-hd"><img src="assets/img/emblem.png" alt=""><div><b>' + I.org1[mli] + '</b><span>' + I.org2[mli] + '</span></div></div>' +
      '<div class="mail-body"><h1>' + esc(m.subject) + '</h1>' + paras(m.body) + '<div><a class="btn btn-red btn-sm" href="' + link + '">' + tm('email_details') + '</a></div></div>' +
      '<div class="mail-ft">' + I.org1[mli] + ' — ' + I.org2[mli] + ' · ' + esc(C.tx(D.settings.contact.address, ml)) + ' · <span dir="ltr">' + esc(D.settings.contact.phone) + '</span></div></div>' +
      '<p class="mail-note">' + tm('email_note') + '</p></div>';
    document.title = m.subject;
  };

  var page = document.body.getAttribute('data-page');
  if (pages[page]) pages[page]();
})();
