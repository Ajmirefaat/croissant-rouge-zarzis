/* Croissant-Rouge Zarzis — dashboard core: layout, login, roles, routing, shared helpers */
(function () {
  'use strict';
  var C = window.CRZ, esc = C.esc;
  var A = window.ADM = { pages: {}, state: {} };
  var LKEY = 'crz-admin-lang', SKEY = 'crz-admin-user';
  var AL = 'ar';
  try { AL = localStorage.getItem(LKEY) === 'fr' ? 'fr' : 'ar'; } catch (e) {}
  A.lang = AL;
  document.documentElement.lang = AL;
  document.documentElement.dir = AL === 'ar' ? 'rtl' : 'ltr';
  function T(ar, fr) { return AL === 'fr' ? fr : ar; }
  A.T = T; A.esc = esc;
  A.tl = function (o) { return C.tx(o, AL); };
  A.db = function () { return C.load(); };
  A.ARROW = AL === 'ar' ? '←' : '→';
  A.BACK = AL === 'ar' ? '→' : '←';

  /* ---------- roles ---------- */
  A.ROLES = {
    super: { label: T('مشرف عام', 'Super admin'), cls: 'c-super' },
    editor: { label: T('محرر الأخبار', 'Éditeur d’actualités'), cls: 'c-editor' },
    manager: { label: T('مسؤول المتطوعين', 'Responsable bénévoles'), cls: 'c-manager' }
  };
  A.user = function () {
    var id = null; try { id = localStorage.getItem(SKEY); } catch (e) {}
    var u = id && C.byId(A.db().users, id);
    return u && u.active ? u : null;
  };
  A.can = function (perm) {
    var u = A.user(); if (!u) return false;
    var P = {
      overview: ['super', 'editor', 'manager'], news: ['super', 'editor'], applications: ['super', 'manager'], form: ['super', 'manager'],
      messages: ['super', 'manager'], events: ['super', 'editor', 'manager'], outbox: ['super', 'editor', 'manager'], site: ['super'], users: ['super']
    };
    return (P[perm] || []).indexOf(u.role) >= 0;
  };

  /* ---------- small helpers ---------- */
  A.uname = function (id) { var u = C.byId(A.db().users, id); return u ? u.name : T('[مستخدم]', '[utilisateur]'); };
  A.initial = function (name) { return (String(name || '?').trim()[0] || '?'); };
  A.rel = function (iso) {
    if (!iso) return '';
    var d = new Date(iso), now = new Date();
    var diff = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
    if (diff <= 0) { var mins = Math.round((now - d) / 6e4); if (mins < 60) return mins <= 1 ? T('الآن', 'à l’instant') : T('منذ ' + mins + ' دقيقة', 'il y a ' + mins + ' min'); return T('اليوم ', 'Aujourd’hui ') + C.fmtTime(iso); }
    if (diff === 1) return T('أمس', 'Hier');
    if (diff < 7) return T('منذ ' + diff + ' أيام', 'il y a ' + diff + ' jours');
    return C.fmtDate(iso, AL);
  };
  A.date = function (iso) { return C.fmtDate(iso, AL); };
  A.STATUS = {
    new: T('جديد', 'Nouveau'), review: T('قيد المراجعة', 'En cours'), accepted: T('مقبول', 'Accepté'), refused: T('مرفوض', 'Refusé'),
    open: T('مفتوح', 'Ouvert'), closed: T('مغلق', 'Fermé'), hidden: T('مخفي', 'Masqué'),
    published: T('منشور', 'Publié'), draft: T('مسودة', 'Brouillon'), scheduled: T('مجدول', 'Programmé'),
    mnew: T('جديدة', 'Nouveau'), doing: T('قيد المتابعة', 'En cours'), done: T('تمّت المعالجة', 'Traité')
  };
  A.chip = function (key, label) { return '<span class="chip c-' + key + '">' + esc(label || A.STATUS[key] || key) + '</span>'; };
  A.progName = function (id) { var p = C.program(id); return p ? A.tl(p.title) : ''; };
  A.TYPES = {
    text: ['Aa', T('نص قصير', 'Texte court')], long: ['¶', T('نص طويل', 'Texte long')], number: ['12', T('رقم', 'Nombre')], date: ['31', T('تاريخ', 'Date')],
    tel: ['#', T('هاتف', 'Téléphone')], email: ['@', T('بريد إلكتروني', 'E-mail')], radio: ['○', T('اختيار واحد', 'Choix unique')], multi: ['□', T('اختيارات متعددة', 'Choix multiples')],
    select: ['▾', T('قائمة منسدلة', 'Liste déroulante')], consent: ['✓', T('موافقة', 'Consentement')]
  };
  A.FORM_TYPES = { training: T('طلب تكوين', 'Demande de formation'), request: T('طلب', 'Demande'), event: T('فعالية', 'Événement') };
  A.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  A.save = function () { return C.save(); };
  A.log = function (text) { var u = A.user(); C.log(u ? u.id : null, text); };

  A.toast = function (msg) {
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600);
  };
  A.modal = function (title, body, buttons, wide) {
    var bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal-hd"><h2>' + esc(title) + '</h2><button class="icon-btn" data-x aria-label="' + T('إغلاق', 'Fermer') + '">' + A.ICONS.x + '</button></div><div class="modal-bd">' + body + '</div>' +
      (buttons && buttons.length ? '<div class="modal-ft">' + buttons.map(function (b, i) { return '<button class="btn ' + (b.cls || '') + '" data-b="' + i + '">' + esc(b.label) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    document.body.appendChild(bg);
    function close() { bg.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (e) {
      if (e.target === bg || e.target.closest('[data-x]')) return close();
      var b = e.target.closest('[data-b]'); if (b) { var fn = buttons[+b.dataset.b].onClick; if (!fn || fn(bg) !== false) close(); }
    });
    var first = bg.querySelector('input,select,textarea'); if (first) setTimeout(function () { first.focus(); }, 30);
    return { el: bg, close: close };
  };
  A.confirm = function (title, text, okLabel, onOk, danger) {
    A.modal(title, '<p>' + esc(text) + '</p>', [{ label: T('إلغاء', 'Annuler') }, { label: okLabel, cls: danger ? 'btn-red' : 'btn-dark', onClick: onOk }]);
  };
  A.pickImage = function (cb, maxSide) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () { if (inp.files[0]) C.shrinkImage(inp.files[0], maxSide || 1400, function (url) { if (url) cb(url); else A.toast(T('تعذّر قراءة الصورة', 'Image illisible')); }); };
    inp.click();
  };
  A.langTabs = function (cur, attr, objFor) {
    return '<div class="langseg" role="group" aria-label="' + T('اللغة', 'Langue') + '">' + [['ar', 'عربي'], ['fr', 'FR'], ['en', 'EN']].map(function (l) {
      var miss = objFor && objFor.some(function (o) { return !C.hasLang(o, l[0]); });
      return '<button type="button" ' + attr + '="' + l[0] + '" aria-pressed="' + (cur === l[0]) + '">' + l[1] + (miss && l[0] !== 'ar' ? ' •' : '') + '</button>';
    }).join('') + '</div>';
  };
  A.printUrl = function (q) { return 'print.html?' + q + '&autoprint=1'; };

  var I = function (d, extra) { return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '><path d="' + d + '"/></svg>'; };
  A.ICONS = {
    overview: I('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),
    news: I('M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM18 8h2v10a2 2 0 0 1-2 2M8 8h7M8 12h7M8 16h4'),
    applications: I('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8zM19 8v6M22 11h-6'),
    form: I('M9 3h6v3H9zM6 5h12v16H6zM9 11h6M9 15h6'),
    messages: I('M4 6h16v12H4zM4 7l8 6 8-6'),
    events: I('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'),
    outbox: I('M22 2L11 13M22 2l-7 20-4-9-9-4z'),
    site: I('M3 5h18v14H3zM3 9h18M7 7h.01'),
    users: I('M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM9 12l2 2 4-4'),
    ext: I('M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'),
    logout: I('M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11'),
    x: I('M6 6l12 12M18 6L6 18'), plus: I('M12 5v14M5 12h14'), pdf: I('M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6'),
    search: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A5D66" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    lock: I('M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', ' width="16" height="16"'),
    up: I('M12 19V5M6 11l6-6 6 6', ' width="16" height="16"'), down: I('M12 5v14M6 13l6 6 6-6', ' width="16" height="16"'),
    bell: I('M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0'),
    menu: I('M4 7h16M4 12h16M4 17h16'), mail: I('M4 6h16v12H4zM4 7l8 6 8-6', ' width="16" height="16"'), phone: I('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2', ' width="16" height="16"')
  };

  /* ---------- counts for badges ---------- */
  A.counts = function () {
    var d = A.db(), weekAgo = Date.now() - 7 * 864e5;
    return {
      apps: d.responses.filter(function (r) { return r.formId === 'volunteer' && r.status === 'new'; }).length,
      msgs: d.messages.filter(function (m) { return !m.read && !m.archived; }).length,
      events: d.responses.filter(function (r) { return r.formId !== 'volunteer' && new Date(r.createdAt).getTime() > weekAgo; }).length
    };
  };

  /* ---------- layout ---------- */
  function sidebar(active) {
    var u = A.user(), k = A.counts();
    var items = [
      ['overview', '#overview', T('نظرة عامة', 'Vue d’ensemble')], ['news', '#news', T('الأخبار', 'Actualités')],
      ['applications', '#applications', T('طلبات التطوع', 'Demandes bénévoles'), k.apps], ['form', '#builder/volunteer', T('استمارة التطوع', 'Formulaire bénévole')],
      ['messages', '#messages', T('الرسائل', 'Messages'), k.msgs], ['events', '#forms', T('النماذج والفعاليات', 'Formulaires & événements'), k.events],
      ['outbox', '#outbox', T('صندوق الإرسال (تجريبي)', 'Boîte d’envoi (test)')],
      ['site', '#site', T('أقسام الموقع', 'Sections du site')], ['users', '#users', T('المستخدمون والصلاحيات', 'Utilisateurs & droits')]
    ].filter(function (i) { return A.can(i[0]); });
    return '<aside class="side" id="side"><a class="side-brand" href="#overview"><img src="../assets/img/emblem.png" alt=""><span><b>' + T('لوحة التحكم', 'Tableau de bord') + '</b><span>' + T('الهيئة المحلية بجرجيس', 'Comité local de Zarzis') + '</span></span></a>' +
      '<nav aria-label="' + T('القائمة الرئيسية', 'Menu principal') + '"><ul>' + items.map(function (i) {
        return '<li><a href="' + i[1] + '"' + (i[0] === active ? ' aria-current="page"' : '') + '>' + A.ICONS[i[0]] + '<span class="lbl">' + i[2] + '</span>' + (i[3] ? '<span class="badge">' + i[3] + '</span>' : '') + '</a></li>';
      }).join('') + '</ul></nav>' +
      '<a class="side-site" href="../index.html" target="_blank" rel="noopener">' + A.ICONS.ext + T('عرض الموقع', 'Voir le site') + '</a>' +
      '<div class="side-user"><span class="avatar">' + esc(A.initial(u.name)) + '</span><span class="who"><b>' + esc(u.name) + '</b>' + A.chip(u.role.replace(/^/, ''), A.ROLES[u.role].label).replace('c-' + u.role, A.ROLES[u.role].cls) + '</span>' +
      '<button class="icon-btn" type="button" id="logout" aria-label="' + T('تسجيل الخروج', 'Se déconnecter') + '" title="' + T('تسجيل الخروج', 'Se déconnecter') + '">' + A.ICONS.logout + '</button></div></aside>';
  }
  A.layout = function (active, view) {
    var u = A.user();
    var langSeg = '<div class="langseg" role="group" aria-label="' + T('لغة اللوحة', 'Langue du tableau de bord') + '"><button type="button" data-al="ar" aria-pressed="' + (AL === 'ar') + '">عربي</button><button type="button" data-al="fr" aria-pressed="' + (AL === 'fr') + '">FR</button></div>';
    var html = '<div class="app">' + sidebar(active) + '<div class="main">' +
      '<div class="mob-bar"><span class="b"><img src="../assets/img/emblem.png" alt="">' + T('لوحة التحكم', 'Tableau de bord') + '</span><button class="icon-btn" id="mobMenu" aria-label="' + T('القائمة', 'Menu') + '">' + A.ICONS.menu + '</button></div>' +
      '<div class="demo-note"><span>' + T('وضع تجريبي: البيانات محفوظة في هذا المتصفح فقط، ولا تُرسَل رسائل حقيقية.', 'Mode démo : les données restent dans ce navigateur et aucun e-mail réel n’est envoyé.') + '</span>' +
      (u.role === 'super' ? '<button type="button" id="resetDemo">' + T('إعادة البيانات التجريبية', 'Réinitialiser les données de démo') + '</button>' : '') + '</div>' +
      '<div class="topbar"><h1>' + view.title + (view.sub ? '<div class="sub">' + view.sub + '</div>' : '') + '</h1>' + (view.actions || '') + langSeg + '</div>' +
      '<div class="content">' + view.body + '</div></div></div>';
    document.getElementById('app').innerHTML = html;
    document.title = (view.plainTitle || '') + ' — ' + T('لوحة التحكم', 'Tableau de bord');
    document.getElementById('logout').onclick = function () { try { localStorage.removeItem(SKEY); } catch (e) {} location.hash = '#login'; };
    Array.prototype.forEach.call(document.querySelectorAll('[data-al]'), function (b) { b.onclick = function () { setLang(b.dataset.al); }; });
    var mm = document.getElementById('mobMenu'); if (mm) mm.onclick = function () { document.getElementById('side').classList.toggle('open'); };
    var rd = document.getElementById('resetDemo');
    if (rd) rd.onclick = function () { A.confirm(T('إعادة البيانات التجريبية', 'Réinitialiser la démo'), T('ستُحذف كل التغييرات التي أجريتها في هذا المتصفح وتعود البيانات التجريبية الأصلية.', 'Toutes vos modifications dans ce navigateur seront effacées et les données d’origine reviendront.'), T('إعادة', 'Réinitialiser'), function () { var uid = A.user().id; C.reset(); try { localStorage.setItem(SKEY, C.byId(C.load().users, uid) ? uid : 'u1'); } catch (e) {} A.toast(T('تمت الإعادة', 'Données réinitialisées')); A.route(); }, true); };
  };
  function setLang(l) { try { localStorage.setItem(LKEY, l); } catch (e) {} location.reload(); }
  A.setLang = setLang;

  /* ---------- dirty guard ---------- */
  A.dirty = null; // function returning true when unsaved
  window.addEventListener('beforeunload', function (e) { if (A.dirty && A.dirty()) { e.preventDefault(); e.returnValue = ''; } });
  var lastHash = location.hash;
  window.addEventListener('hashchange', function () {
    if (A.dirty && A.dirty() && !A._skipGuard) {
      if (!window.confirm(T('لديك تغييرات غير محفوظة. هل تريد المغادرة دون حفظ؟', 'Vous avez des modifications non enregistrées. Quitter sans enregistrer ?'))) { A._skipGuard = true; location.hash = lastHash; setTimeout(function () { A._skipGuard = false; }, 0); return; }
    }
    if (A._skipGuard) return;
    lastHash = location.hash; A.dirty = null;
    ['news', 'builder', 'fedit', 'site'].forEach(function (k) { if (A.state[k]) { A.state[k].draft = null; A.state[k].work = null; } });
    A.route();
  });
  A.go = function (hash) { A.dirty = null; if (location.hash === hash) A.route(); else location.hash = hash; };

  /* ---------- router ---------- */
  A.route = function () {
    var h = (location.hash || '#overview').slice(1).split('/');
    var name = h[0] || 'overview', arg = h.slice(1).join('/');
    if (!A.user() && name !== 'login') { location.replace('#login'); return; }
    if (name === 'login') { if (A.user()) { location.replace('#overview'); return; } return A.pages.login(); }
    var page = A.pages[name];
    var isVol = arg === 'volunteer' || arg.indexOf('volunteer/') === 0;
    var perm = { builder: isVol ? 'form' : 'events', forms: isVol ? 'form' : 'events' }[name] || name;
    if (!page) { location.replace('#overview'); return; }
    if (!A.can(perm)) {
      A.layout('', { title: T('غير مسموح', 'Accès refusé'), plainTitle: T('غير مسموح', 'Accès refusé'), body: '<div class="card empty">' + T('دورك لا يسمح بفتح هذا القسم. اطلب من المشرف العام تعديل صلاحياتك.', 'Votre rôle ne donne pas accès à cette rubrique. Demandez au super administrateur.') + '</div>' });
      return;
    }
    window.scrollTo(0, 0);
    page(arg);
  };

  /* ---------- login ---------- */
  A.pages.login = function () {
    var d = A.db();
    var demo = d.users.filter(function (u) { return u.active; });
    document.title = T('تسجيل الدخول', 'Connexion') + ' — ' + T('لوحة التحكم', 'Tableau de bord');
    document.getElementById('app').innerHTML = '<div class="login"><section class="login-side"><div class="brand"><span class="em"><img src="../assets/img/emblem.png" alt=""></span><span><b>' + T('الهلال الأحمر التونسي', 'Croissant-Rouge Tunisien') + '</b><span>' + T('الهيئة المحلية بجرجيس', 'Comité local de Zarzis') + '</span></span></div>' +
      '<div><h1>' + T('لوحة التحكم', 'Tableau de bord') + '</h1><p>' + T('إدارة الأخبار وطلبات التطوع والرسائل وأقسام الموقع، في مكان واحد.', 'Gérez les actualités, les demandes de bénévolat, les messages et les sections du site, au même endroit.') + '</p></div>' +
      '<div class="note">' + T('هذه الصفحة مخصّصة لأعضاء الهيئة فقط.', 'Cette page est réservée aux membres du comité.') + '</div></section>' +
      '<section class="login-main"><div class="langseg" style="align-self:flex-end"><button type="button" data-al="ar" aria-pressed="' + (AL === 'ar') + '">عربي</button><button type="button" data-al="fr" aria-pressed="' + (AL === 'fr') + '">FR</button></div>' +
      '<form id="loginForm" novalidate><div><h2>' + T('تسجيل الدخول', 'Connexion') + '</h2><p class="muted" style="margin-top:6px">' + T('أدخل البريد وكلمة المرور اللذين أرسلهما لك المشرف العام.', 'Saisissez l’e-mail et le mot de passe envoyés par le super administrateur.') + '</p></div>' +
      '<div id="loginErr"></div>' +
      '<label class="f">' + T('البريد الإلكتروني', 'E-mail') + '<input type="email" name="email" dir="ltr" autocomplete="username" required></label>' +
      '<label class="f">' + T('كلمة المرور', 'Mot de passe') + '<input type="password" name="pw" autocomplete="current-password"></label>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><label class="check"><input type="checkbox" checked>' + T('تذكّرني على هذا الجهاز', 'Se souvenir de moi') + '</label><button type="button" class="link" id="forgot">' + T('نسيت كلمة المرور؟', 'Mot de passe oublié ?') + '</button></div>' +
      '<button class="btn btn-red" type="submit" style="min-height:48px">' + T('دخول', 'Se connecter') + '</button>' +
      '<div class="info-box">' + T('لا يوجد تسجيل مفتوح للعموم: المشرف العام هو من يُنشئ الحسابات ويحدّد دور كل مستخدم (محرر الأخبار، مسؤول المتطوعين…).', 'Pas d’inscription libre : le super administrateur crée les comptes et attribue un rôle à chacun (éditeur d’actualités, responsable bénévoles…).') + '</div>' +
      '<div class="demo-acc"><b>' + T('حسابات تجريبية (كلمة المرور غير مطلوبة في الوضع التجريبي)', 'Comptes de démo (mot de passe non vérifié en mode démo)') + '</b>' +
      demo.map(function (u) { return '<button type="button" data-demo="' + u.id + '"><span>' + esc(u.name) + ' <span class="muted ltr">' + esc(u.email) + '</span></span>' + A.chip(u.role, A.ROLES[u.role].label).replace('c-' + u.role, A.ROLES[u.role].cls) + '</button>'; }).join('') + '</div>' +
      '</form><a href="../index.html" style="font-size:14px">' + A.BACK + ' ' + T('العودة إلى الموقع', 'Retour au site') + '</a></section></div>';
    Array.prototype.forEach.call(document.querySelectorAll('[data-al]'), function (b) { b.onclick = function () { setLang(b.dataset.al); }; });
    function login(u) {
      u.lastLogin = new Date().toISOString(); C.save();
      try { localStorage.setItem(SKEY, u.id); } catch (e) {}
      location.hash = '#overview';
    }
    document.getElementById('forgot').onclick = function () { A.toast(T('اطلب من المشرف العام إعادة تعيين كلمة المرور.', 'Demandez au super administrateur de réinitialiser votre mot de passe.')); };
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = this.email.value.trim().toLowerCase();
      var u = A.db().users.filter(function (x) { return x.email.toLowerCase() === email; })[0];
      var err = document.getElementById('loginErr');
      if (!u) { err.innerHTML = '<div class="err-box" role="alert">' + T('لا يوجد حساب بهذا البريد.', 'Aucun compte avec cet e-mail.') + '</div>'; return; }
      if (!u.active) { err.innerHTML = '<div class="err-box" role="alert">' + T('هذا الحساب معطّل. اتصل بالمشرف العام.', 'Ce compte est désactivé. Contactez le super administrateur.') + '</div>'; return; }
      login(u);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-demo]'), function (b) { b.onclick = function () { login(C.byId(A.db().users, b.dataset.demo)); }; });
  };

  /* ---------- overview ---------- */
  A.pages.overview = function () {
    var d = A.db(), u = A.user(), k = A.counts();
    var vol = d.responses.filter(function (r) { return r.formId === 'volunteer'; }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    var vf = C.form('volunteer');
    var year = String(new Date().getFullYear());
    var accepted = vol.filter(function (r) { return r.status === 'accepted' && r.createdAt.slice(0, 4) === year; });
    var monthAgo = Date.now() - 30 * 864e5;
    var pub = d.news.filter(function (n) { return n.status === 'published'; }), drafts = d.news.filter(function (n) { return n.status === 'draft'; });
    var missing = d.news.filter(function (n) { return n.status !== 'draft' && (!C.hasLang(n.title, 'fr') || !C.hasLang(n.title, 'en')); });
    var oldest = vol.filter(function (r) { return r.status === 'new'; }).slice(-1)[0];
    var quick = '';
    if (A.can('news')) quick += '<a class="btn btn-red" href="#news/new">' + A.ICONS.plus + T('خبر جديد', 'Nouvelle actualité') + '</a>';
    if (A.can('form')) quick += '<a class="btn" href="#builder/volunteer">' + T('تعديل الاستمارة', 'Modifier le formulaire') + '</a>';
    if (A.can('site')) quick += '<a class="btn" href="#site">' + T('تعديل الصفحة الرئيسية', 'Modifier l’accueil') + '</a>';
    if (!A.can('news') && A.can('events')) quick += '<a class="btn btn-red" href="#forms">' + T('النماذج والفعاليات', 'Formulaires & événements') + '</a>';
    var body = '<div class="welcome"><div><h2>' + T('مرحباً، ', 'Bonjour, ') + esc(u.name) + '</h2><div class="muted">' + T('هذا ملخص ما يحدث في الموقع اليوم', 'Voici ce qui se passe sur le site aujourd’hui') + '</div></div><div style="display:flex;gap:8px;flex-wrap:wrap">' + quick + '</div></div>';
    if (A.can('applications') && k.apps) {
      body += '<a class="alert-bar" href="#applications"><span class="n">' + k.apps + '</span><span><strong>' + T(k.apps + ' طلب تطوع جديد', k.apps + ' nouvelles demandes de bénévolat') + '</strong> ' + T('بانتظار المراجعة', 'en attente') + (oldest ? ' — ' + T('أقدمها ', 'la plus ancienne ') + A.rel(oldest.createdAt) : '') + '</span><span class="go">' + T('مراجعة الطلبات', 'Voir les demandes') + ' ' + A.ARROW + '</span></a>';
    }
    var kpis = [];
    if (A.can('applications')) {
      kpis.push([T('طلبات جديدة', 'Nouvelles demandes'), k.apps, T('بانتظار المراجعة', 'à traiter')]);
      kpis.push([T('متطوعون مقبولون هذه السنة', 'Bénévoles acceptés cette année'), accepted.length, '+' + accepted.filter(function (r) { return new Date(r.createdAt).getTime() > monthAgo; }).length + ' ' + T('هذا الشهر', 'ce mois-ci')]);
    }
    if (A.can('news')) {
      kpis.push([T('أخبار منشورة', 'Actualités publiées'), pub.length, drafts.length + ' ' + T('مسودات', 'brouillons')]);
      kpis.push([T('أخبار ناقصة الترجمة', 'Actualités à traduire'), missing.length, T('بدون نسخة FR أو EN', 'sans version FR ou EN')]);
    }
    if (A.can('events')) kpis.push([T('تسجيلات هذا الأسبوع', 'Inscriptions cette semaine'), k.events, T('في النماذج والفعاليات', 'formulaires & événements')]);
    if (A.can('messages')) kpis.push([T('رسائل غير مقروءة', 'Messages non lus'), k.msgs, T('من نموذج «اتصل بنا»', 'du formulaire de contact')]);
    body += '<div class="kpis">' + kpis.slice(0, 4).map(function (x) { return '<div class="card kpi"><div class="k">' + x[0] + '</div><div class="v num">' + x[1] + '</div><span class="s">' + x[2] + '</span></div>'; }).join('') + '</div>';
    var left = '', right = '';
    if (A.can('applications')) {
      left = '<section class="card"><div class="card-hd"><h2>' + T('آخر طلبات التطوع', 'Dernières demandes') + '</h2><a class="link" href="#applications">' + T('عرض الكل', 'Tout voir') + ' ' + A.ARROW + '</a></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + T('الاسم واللقب', 'Nom') + '</th><th>' + T('البرنامج', 'Programme') + '</th><th>' + T('التاريخ', 'Date') + '</th><th>' + T('الحالة', 'Statut') + '</th></tr></thead><tbody>' +
        vol.slice(0, 5).map(function (r) { var pf = C.fieldByRole(vf, 'program'); var p = pf && r.data[pf.id] && r.data[pf.id].length ? A.tl(pf.options[r.data[pf.id][0]]) : '—';
          return '<tr class="click" data-go="#applications/' + r.id + '"><th>' + esc(C.personName(vf, r)) + '</th><td>' + esc(p) + '</td><td>' + A.rel(r.createdAt) + '</td><td>' + A.chip(r.status) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    } else if (A.can('events')) {
      var evs = d.forms.filter(function (f) { return f.kind === 'event'; });
      left = '<section class="card"><div class="card-hd"><h2>' + T('النماذج والفعاليات', 'Formulaires & événements') + '</h2><a class="link" href="#forms">' + T('إدارة', 'Gérer') + ' ' + A.ARROW + '</a></div><div class="tbl-wrap"><table class="tbl"><tbody>' +
        evs.map(function (f) { return '<tr class="click" data-go="#forms/' + f.id + '"><th>' + esc(A.tl(f.title)) + '</th><td>' + A.chip(C.effectiveStatus(f)) + '</td><td class="num">' + C.responsesOf(f.id).length + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    }
    if (A.can('news')) {
      right += '<section class="card"><div class="card-hd"><h2>' + T('آخر الأخبار', 'Dernières actualités') + '</h2><a class="link" href="#news">' + T('إدارة', 'Gérer') + ' ' + A.ARROW + '</a></div><ul class="ulist" style="padding:0 20px">' +
        d.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 3).map(function (n) {
          return '<li style="padding:14px 0"><a href="#news/' + n.id + '" style="color:inherit;text-decoration:none;font-weight:500">' + esc(C.tx(n.title, 'ar')) + '</a><div style="margin-top:6px;display:flex;gap:6px;align-items:center;font-size:12px">' + A.chip(n.status) + langChips(n) + '</div></li>';
        }).join('') + '</ul></section>';
    }
    right += '<section class="card"><div class="card-hd"><h2>' + T('سجل النشاط', 'Journal d’activité') + '</h2></div><ul class="ulist log" style="padding:8px 20px 14px">' +
      d.activity.slice(0, 6).map(function (a) { return '<li><span class="dot"></span><span><strong>' + esc(A.uname(a.user)) + '</strong> ' + esc(A.tl(a.text)) + '<span class="when">' + A.rel(a.at) + '</span></span></li>'; }).join('') + '</ul></section>';
    body += '<div class="cols"><div class="grow">' + left + '</div><div class="aside">' + right + '</div></div>';
    A.layout('overview', { title: T('نظرة عامة', 'Vue d’ensemble'), plainTitle: T('نظرة عامة', 'Vue d’ensemble'), body: body });
    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (tr) { tr.onclick = function () { location.hash = tr.dataset.go; }; });
  };
  function langChips(n) { return ['ar', 'fr', 'en'].map(function (l) { var ok = C.hasLang(n.title, l) && C.hasLang(n.body, l); return '<span class="lang-chip' + (ok ? '' : ' miss') + '">' + (l === 'ar' ? 'ع' : l.toUpperCase()) + '</span>'; }).join(''); }
  A.langChips = langChips;

  /* ---------- applications ---------- */
  A.state.apps = { tab: 'all', prog: '', q: '', page: 0, checked: {} };
  A.pages.applications = function (arg) {
    var S = A.state.apps, d = A.db(), f = C.form('volunteer');
    if (arg) S.sel = arg;
    var pf = C.fieldByRole(f, 'program');
    var all = d.responses.filter(function (r) { return r.formId === 'volunteer'; }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    var count = function (st) { return all.filter(function (r) { return !st || r.status === st; }).length; };
    var q = S.q.trim().toLowerCase();
    var list = all.filter(function (r) {
      if (S.tab !== 'all' && r.status !== S.tab) return false;
      if (S.prog !== '' && pf && (r.data[pf.id] || []).indexOf(+S.prog) < 0) return false;
      if (q) { var hay = (r.ref + ' ' + C.personName(f, r) + ' ' + C.personPhone(f, r) + ' ' + C.personEmail(f, r)).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
      return true;
    });
    var per = 8, pages = Math.max(1, Math.ceil(list.length / per)); if (S.page >= pages) S.page = pages - 1;
    var rows = list.slice(S.page * per, S.page * per + per);
    var sel = S.sel && C.byId(d.responses, S.sel);
    var tabs = [['all', T('الكل', 'Toutes')], ['new', A.STATUS.new], ['review', A.STATUS.review], ['accepted', A.STATUS.accepted], ['refused', A.STATUS.refused]];
    var checkedIds = Object.keys(S.checked).filter(function (id) { return S.checked[id]; });
    var table = '<section class="card grow" style="flex:2 1 560px;min-width:0"><div class="card-hd"><div class="tabs" role="tablist">' + tabs.map(function (t) { var n = count(t[0] === 'all' ? '' : t[0]); return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + ' <span class="cnt' + (t[0] === 'new' && n ? ' red' : '') + '">' + n + '</span></button>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><select class="inp" id="progSel" style="min-height:36px;width:auto" aria-label="' + T('البرنامج', 'Programme') + '"><option value="">' + T('كل البرامج', 'Tous les programmes') + '</option>' + (pf ? pf.options.map(function (o, i) { return '<option value="' + i + '"' + (String(i) === S.prog ? ' selected' : '') + '>' + esc(A.tl(o)) + '</option>'; }).join('') : '') + '</select>' +
      '<a class="btn btn-sm" href="' + A.printUrl('ids=' + (checkedIds.length ? checkedIds : list.map(function (r) { return r.id; })).join(',')) + '" target="_blank" id="expSel">' + A.ICONS.pdf + (checkedIds.length ? T('تصدير المحدد PDF', 'Exporter la sélection') + ' (' + checkedIds.length + ')' : T('تصدير القائمة PDF', 'Exporter la liste')) + '</a></div></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th><input type="checkbox" id="checkAll" aria-label="' + T('تحديد الكل', 'Tout sélectionner') + '"' + (rows.every(function (r) { return S.checked[r.id]; }) ? ' checked' : '') + '></th><th>' + T('رقم الطلب', 'N°') + '</th><th>' + T('الاسم / التاريخ', 'Nom / date') + '</th><th>' + T('الهاتف', 'Téléphone') + '</th><th>' + T('البرنامج المفضّل', 'Programme') + '</th><th>' + T('الحالة', 'Statut') + '</th><th>' + T('إجراءات', 'Actions') + '</th></tr></thead><tbody>' +
        rows.map(function (r) {
          var progs = pf ? (r.data[pf.id] || []).map(function (i) { return A.tl(pf.options[i]); }) : [];
          return '<tr class="' + (sel && sel.id === r.id ? 'on' : '') + '"><td><input type="checkbox" data-check="' + r.id + '"' + (S.checked[r.id] ? ' checked' : '') + ' aria-label="' + T('تحديد', 'Sélectionner') + '"></td><td class="ltr num">' + r.ref + '</td><th>' + esc(C.personName(f, r)) + '<span class="sub">' + A.rel(r.createdAt) + '</span></th><td class="ltr-r num" dir="ltr">' + esc(C.personPhone(f, r)) + '</td><td>' + esc(progs[0] || '—') + (progs.length > 1 ? ' <span class="muted">+' + (progs.length - 1) + '</span>' : '') + '</td><td>' + A.chip(r.status) + '</td><td><button class="btn btn-sm" data-open="' + r.id + '">' + T('عرض', 'Voir') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty">' + T('لا توجد طلبات بهذه المعايير.', 'Aucune demande ne correspond.') + '</div>') +
      '<div class="tbl-foot"><span>' + T('عرض', 'Affichage') + ' ' + (list.length ? S.page * per + 1 : 0) + '–' + Math.min(list.length, S.page * per + per) + ' ' + T('من', 'sur') + ' ' + list.length + '</span><div style="display:flex;gap:8px"><button class="btn btn-sm" id="prev"' + (S.page ? '' : ' disabled') + '>' + T('السابق', 'Précédent') + '</button><button class="btn btn-sm" id="next"' + (S.page < pages - 1 ? '' : ' disabled') + '>' + T('التالي', 'Suivant') + '</button></div></div></section>';
    var panel = sel ? appPanel(sel, f) : '';
    A.layout('applications', {
      title: T('طلبات التطوع', 'Demandes de bénévolat'), plainTitle: T('طلبات التطوع', 'Demandes de bénévolat'),
      actions: '<label class="searchbox">' + A.ICONS.search + '<input type="search" id="appQ" placeholder="' + T('ابحث بالاسم أو الهاتف أو رقم الطلب', 'Nom, téléphone ou n° de demande') + '" value="' + esc(S.q) + '" aria-label="' + T('بحث', 'Rechercher') + '"></label>',
      body: '<div class="cols">' + table + panel + '</div>'
    });
    var $ = function (id) { return document.getElementById(id); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { S.tab = b.dataset.tab; S.page = 0; A.pages.applications(); }; });
    $('progSel').onchange = function () { S.prog = this.value; S.page = 0; A.pages.applications(); };
    var qt; $('appQ').oninput = function () { var v = this.value; clearTimeout(qt); qt = setTimeout(function () { S.q = v; S.page = 0; A.pages.applications(); var i = $('appQ'); i.focus(); i.setSelectionRange(v.length, v.length); }, 250); };
    if ($('prev')) $('prev').onclick = function () { S.page--; A.pages.applications(); };
    if ($('next')) $('next').onclick = function () { S.page++; A.pages.applications(); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-open]'), function (b) { b.onclick = function () { S.sel = b.dataset.open; history.replaceState(null, '', '#applications/' + S.sel); A.pages.applications(); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-check]'), function (c) { c.onchange = function () { S.checked[c.dataset.check] = c.checked; A.pages.applications(); }; });
    if ($('checkAll')) $('checkAll').onchange = function () { var on = this.checked; rows.forEach(function (r) { S.checked[r.id] = on; }); A.pages.applications(); };
    if ($('expSel')) $('expSel').addEventListener('click', function () { A.log({ ar: 'صدّر ' + (checkedIds.length || list.length) + ' طلبات تطوع PDF', fr: 'a exporté ' + (checkedIds.length || list.length) + ' demandes en PDF', en: 'exported applications' }); C.save(); });
    if (sel) bindPanel(sel, f);
  };
  function appPanel(r, f) {
    var st = [['new', A.STATUS.new], ['review', A.STATUS.review], ['accepted', A.STATUS.accepted], ['refused', A.STATUS.refused]];
    var skip = { firstName: 1, lastName: 1, name: 1 };
    var kv = '', groups = '';
    f.fields.forEach(function (fl) {
      if (skip[fl.role] || fl.type === 'consent') return;
      var v = r.data[fl.id];
      if (fl.type === 'multi') { groups += '<div><div class="lbl-sm">' + esc(A.tl(fl.label)) + '</div><div class="pills">' + ((v || []).length ? v.map(function (i) { return '<span class="pill">' + esc(A.tl(fl.options[i])) + '</span>'; }).join('') : '<span class="muted">—</span>') + '</div></div>'; return; }
      var txt = (fl.type === 'radio' || fl.type === 'select') ? (v == null ? '—' : A.tl(fl.options[v])) : fl.type === 'date' ? (v ? C.fmtShort(v) : '—') : (v || '—');
      var extra = fl.role === 'email' && r.mailId ? '<span style="display:block;font-size:12px;color:var(--ok);font-weight:600">' + T('رسالة التأكيد أُرسلت', 'Confirmation envoyée') + (r.mailId !== 'seed' ? ' · <a href="#outbox/' + r.mailId + '">' + T('عرض', 'voir') + '</a>' : '') + '</span>' : '';
      var ltr = (fl.type === 'email' || fl.type === 'tel' || fl.ltr || fl.type === 'number');
      kv += '<dt>' + esc(A.tl(fl.pdfLabel || fl.label)) + '</dt><dd>' + (ltr ? '<span class="ltr-r" dir="ltr" style="display:block">' + esc(txt) + '</span>' : esc(txt)) + extra + '</dd>';
    });
    return '<aside class="card panel" aria-label="' + T('تفاصيل الطلب', 'Détail de la demande') + '"><div class="panel-hd"><div><div class="ltr muted num">' + r.ref + ' · ' + A.date(r.createdAt) + '</div><h2>' + esc(C.personName(f, r)) + '</h2></div><button class="icon-btn" id="closePanel" aria-label="' + T('إغلاق', 'Fermer') + '">' + A.ICONS.x + '</button></div>' +
      '<div class="panel-bd"><div><div class="lbl-sm">' + T('حالة الطلب', 'Statut de la demande') + '</div><div class="stbtns">' + st.map(function (s) { return '<button type="button" class="k-' + s[0] + '" data-st="' + s[0] + '" aria-pressed="' + (r.status === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
      '<dl class="kv">' + kv + '</dl>' + groups +
      '<label class="f">' + T('ملاحظة داخلية (لا تظهر للمتطوع)', 'Note interne (invisible pour le bénévole)') + '<textarea rows="3" id="appNote">' + esc(r.note || '') + '</textarea><span class="hint" id="noteSaved"></span></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-red" href="' + A.printUrl('ids=' + r.id) + '" target="_blank" id="exp1">' + A.ICONS.pdf + T('تصدير PDF (A4)', 'Exporter en PDF (A4)') + '</a>' +
      (A.user().role === 'super' ? '<button class="btn btn-danger" id="delApp">' + T('حذف الطلب', 'Supprimer') + '</button>' : '') + '</div></div></aside>';
  }
  function bindPanel(r, f) {
    document.getElementById('closePanel').onclick = function () { A.state.apps.sel = null; history.replaceState(null, '', '#applications'); A.pages.applications(); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-st]'), function (b) {
      b.onclick = function () {
        if (r.status === b.dataset.st) return;
        r.status = b.dataset.st;
        A.log({ ar: 'غيّر حالة الطلب ' + r.ref + ' إلى «' + { new: 'جديد', review: 'قيد المراجعة', accepted: 'مقبول', refused: 'مرفوض' }[r.status] + '»', fr: 'a passé la demande ' + r.ref + ' en « ' + { new: 'Nouveau', review: 'En cours', accepted: 'Accepté', refused: 'Refusé' }[r.status] + ' »', en: '' });
        C.save(); A.pages.applications(); A.toast(T('تم تحديث الحالة', 'Statut mis à jour'));
      };
    });
    var nt; document.getElementById('appNote').oninput = function () { var v = this.value; clearTimeout(nt); nt = setTimeout(function () { r.note = v; C.save(); var s = document.getElementById('noteSaved'); if (s) s.textContent = T('حُفظت الملاحظة', 'Note enregistrée'); }, 500); };
    document.getElementById('exp1').addEventListener('click', function () { A.log({ ar: 'صدّر الطلب ' + r.ref + ' PDF', fr: 'a exporté la demande ' + r.ref + ' en PDF', en: '' }); C.save(); });
    var del = document.getElementById('delApp');
    if (del) del.onclick = function () { A.confirm(T('حذف الطلب', 'Supprimer la demande'), T('سيُحذف الطلب ' + r.ref + ' نهائياً.', 'La demande ' + r.ref + ' sera supprimée définitivement.'), T('حذف', 'Supprimer'), function () { var d = A.db(); d.responses = d.responses.filter(function (x) { return x !== r; }); A.state.apps.sel = null; C.save(); history.replaceState(null, '', '#applications'); A.pages.applications(); }, true); };
  }

  /* ---------- messages ---------- */
  A.state.msgs = { tab: 'all', q: '', sel: null };
  A.pages.messages = function () {
    var S = A.state.msgs, d = A.db();
    var q = S.q.trim().toLowerCase();
    var tabs = [['all', T('الكل', 'Tous')], ['unread', T('غير مقروءة', 'Non lus')], ['done', T('تمّت معالجتها', 'Traités')], ['archive', T('الأرشيف', 'Archives')]];
    function inTab(m, t) { if (t === 'archive') return m.archived; if (m.archived) return false; if (t === 'unread') return !m.read; if (t === 'done') return m.status === 'done'; return true; }
    var list = d.messages.filter(function (m) { return inTab(m, S.tab) && (!q || (m.name + ' ' + m.subject + ' ' + m.body + ' ' + m.contact).toLowerCase().indexOf(q) >= 0); });
    if (!S.sel || !list.some(function (m) { return m.id === S.sel; })) S.sel = list[0] ? list[0].id : null;
    var sel = S.sel && C.byId(d.messages, S.sel);
    if (sel && !sel.read) { sel.read = true; C.save(); }
    var left = '<section class="card" style="flex:1 1 340px;min-width:0;max-width:440px"><div class="card-hd"><div class="tabs" role="tablist">' + tabs.map(function (t) { var n = d.messages.filter(function (m) { return inTab(m, t[0]); }).length; return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + (t[0] === 'unread' && n ? ' <span class="cnt red">' + n + '</span>' : '') + '</button>'; }).join('') + '</div></div>' +
      (list.length ? '<ul class="ulist">' + list.map(function (m) {
        return '<li><button type="button" class="item-btn" data-m="' + m.id + '" aria-pressed="' + (sel && sel.id === m.id) + '"><span class="msg-li"><span class="ud" style="background:' + (!m.read ? 'var(--red)' : 'transparent') + '"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="top"><span>' + esc(m.name) + '</span><span>' + A.rel(m.createdAt) + '</span></span><span class="t1" style="font-weight:' + (!m.read ? 700 : 500) + '">' + esc(m.subject) + '</span><span class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(m.body) + '</span></span></span></button></li>';
      }).join('') + '</ul>' : '<div class="empty">' + T('لا توجد رسائل.', 'Aucun message.') + '</div>') + '</section>';
    var right = '';
    if (sel) {
      var isMail = /@/.test(sel.contact), tel = sel.contact.replace(/[^\d+]/g, '');
      var staff = d.users.filter(function (u) { return u.active && (u.role === 'super' || u.role === 'manager'); });
      right = '<article class="card" style="flex:2 1 480px;min-width:0"><div class="card-hd" style="display:block"><h2 style="font-size:20px">' + esc(sel.subject) + '</h2><div class="muted" style="margin-top:8px;display:flex;gap:16px;flex-wrap:wrap;font-size:13px"><span>' + T('من:', 'De :') + ' <b style="color:var(--ink)">' + esc(sel.name) + '</b></span><span>' + T('الهاتف أو البريد:', 'Contact :') + ' <span dir="ltr">' + esc(sel.contact) + '</span></span><span>' + T('وصلت:', 'Reçu :') + ' ' + A.rel(sel.createdAt) + '</span></div></div>' +
        '<div class="card-pad stack"><p class="msg-body">' + esc(sel.body) + '</p><div><div class="lbl-sm">' + T('الحالة', 'Statut') + '</div><div class="stbtns three">' + [['new', A.STATUS.mnew], ['doing', A.STATUS.doing], ['done', A.STATUS.done]].map(function (s) { return '<button type="button" class="k-' + s[0] + '" data-st="' + s[0] + '" aria-pressed="' + (sel.status === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="frow"><label class="f">' + T('تحويل إلى', 'Transférer à') + '<select id="fwd"><option value="">' + T('— بدون —', '— Personne —') + '</option>' + staff.map(function (u) { return '<option value="' + u.id + '"' + (sel.forward === u.id ? ' selected' : '') + '>' + esc(u.name) + ' — ' + A.ROLES[u.role].label + '</option>'; }).join('') + '</select></label>' +
        '<label class="f">' + T('ملاحظة داخلية', 'Note interne') + '<input type="text" id="mnote" value="' + esc(sel.note || '') + '" placeholder="' + T('مثال: اتصلت به يوم …', 'Ex. : rappelé le …') + '"></label></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (isMail ? '<a class="btn btn-red" href="mailto:' + esc(sel.contact) + '?subject=' + encodeURIComponent('Re: ' + sel.subject) + '">' + A.ICONS.mail + T('الرد من بريدي', 'Répondre par e-mail') + '</a>' : '') + (tel.length >= 6 ? '<a class="btn' + (isMail ? '' : ' btn-red') + '" href="tel:' + esc(tel) + '">' + A.ICONS.phone + T('اتصال', 'Appeler') + '</a>' : '') +
        '<button class="btn" id="arch">' + (sel.archived ? T('إخراج من الأرشيف', 'Désarchiver') : T('أرشفة', 'Archiver')) + '</button>' + (A.user().role === 'super' ? '<button class="btn btn-danger" id="delMsg">' + T('حذف', 'Supprimer') + '</button>' : '') + '</div>' +
        '<p class="small muted">' + T('الموقع لا يرسل ردوداً آلية: يكون الرد من بريدك أو بالهاتف، ثم تغيّر الحالة هنا ليعرف بقية الفريق.', 'Le site n’envoie pas de réponse automatique : répondez par e-mail ou téléphone, puis changez le statut ici pour informer l’équipe.') + '</p></div></article>';
    } else right = '<div class="card empty" style="flex:2 1 480px">' + T('اختر رسالة لعرضها.', 'Choisissez un message.') + '</div>';
    A.layout('messages', { title: T('رسائل «اتصل بنا»', 'Messages « Contact »'), sub: T('كل ما يُرسَل من نموذج الاتصال في الموقع يصل إلى هنا', 'Tout ce qui est envoyé depuis le formulaire de contact arrive ici'), plainTitle: T('الرسائل', 'Messages'),
      actions: '<label class="searchbox">' + A.ICONS.search + '<input type="search" id="mq" value="' + esc(S.q) + '" placeholder="' + T('ابحث في الرسائل', 'Rechercher') + '"></label>', body: '<div class="cols">' + left + right + '</div>' });
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { S.tab = b.dataset.tab; S.sel = null; A.pages.messages(); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { S.sel = b.dataset.m; A.pages.messages(); }; });
    var qt; document.getElementById('mq').oninput = function () { var v = this.value; clearTimeout(qt); qt = setTimeout(function () { S.q = v; A.pages.messages(); var i = document.getElementById('mq'); i.focus(); i.setSelectionRange(v.length, v.length); }, 250); };
    if (!sel) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { sel.status = b.dataset.st; C.save(); A.pages.messages(); }; });
    document.getElementById('fwd').onchange = function () { sel.forward = this.value; C.save(); A.toast(T('تم التحويل', 'Message transféré')); };
    var nt; document.getElementById('mnote').oninput = function () { var v = this.value; clearTimeout(nt); nt = setTimeout(function () { sel.note = v; C.save(); }, 400); };
    document.getElementById('arch').onclick = function () { sel.archived = !sel.archived; C.save(); S.sel = null; A.pages.messages(); A.toast(sel.archived ? T('أُرشفت الرسالة', 'Message archivé') : T('أُخرجت من الأرشيف', 'Message désarchivé')); };
    var dm = document.getElementById('delMsg'); if (dm) dm.onclick = function () { A.confirm(T('حذف الرسالة', 'Supprimer le message'), T('ستُحذف هذه الرسالة نهائياً.', 'Ce message sera supprimé définitivement.'), T('حذف', 'Supprimer'), function () { var d2 = A.db(); d2.messages = d2.messages.filter(function (m) { return m !== sel; }); S.sel = null; C.save(); A.pages.messages(); }, true); };
  };

  /* ---------- users ---------- */
  A.pages.users = function () {
    var d = A.db(), me = A.user();
    var ok = '<svg aria-label="' + T('مسموح', 'Autorisé') + '" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F6B43" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', no = '<span class="muted" aria-label="' + T('غير مسموح', 'Non autorisé') + '">—</span>';
    var M = [
      [T('الدخول إلى لوحة التحكم والنظرة العامة', 'Accéder au tableau de bord'), 1, 1, 1], [T('كتابة الأخبار وتعديلها ونشرها', 'Rédiger, modifier et publier les actualités'), 1, 1, 0],
      [T('حذف الأخبار', 'Supprimer des actualités'), 1, T('المسودات فقط', 'Brouillons seulement'), 0], [T('مراجعة طلبات التطوع وتغيير حالتها', 'Traiter les demandes de bénévolat'), 1, 0, 1],
      [T('تصدير الطلبات PDF (A4) وطباعتها', 'Exporter les demandes en PDF (A4)'), 1, 0, 1], [T('تعديل استمارة التطوع (الحقول والخيارات)', 'Modifier le formulaire bénévole'), 1, 0, 1],
      [T('قراءة رسائل «اتصل بنا» ومتابعتها', 'Lire et suivre les messages de contact'), 1, 0, 1], [T('إنشاء النماذج والفعاليات وإدارة طلباتها', 'Créer des formulaires et événements et gérer les inscriptions'), 1, 1, 1],
      [T('تعديل أقسام الموقع والفريق ومعلومات الاتصال', 'Modifier les sections du site, l’équipe et les coordonnées'), 1, 0, 0], [T('إدارة المستخدمين والصلاحيات', 'Gérer les utilisateurs et les droits'), 1, 0, 0]
    ];
    var body = '<section class="card"><div class="card-hd"><div><h2>' + T('الحسابات', 'Comptes') + '</h2><div class="sub">' + T('كل مستخدم يرى في القائمة الجانبية الأقسام المسموح له بها فقط', 'Chaque utilisateur ne voit que les rubriques autorisées pour son rôle') + '</div></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + T('المستخدم', 'Utilisateur') + '</th><th>' + T('البريد الإلكتروني', 'E-mail') + '</th><th>' + T('الدور', 'Rôle') + '</th><th>' + T('آخر دخول', 'Dernière connexion') + '</th><th>' + T('الحالة', 'Statut') + '</th><th>' + T('إجراءات', 'Actions') + '</th></tr></thead><tbody>' +
      d.users.map(function (u) { return '<tr><th><span style="display:inline-flex;gap:10px;align-items:center"><span class="avatar" style="width:32px;height:32px;font-size:13px">' + esc(A.initial(u.name)) + '</span>' + esc(u.name) + (u.id === me.id ? ' <span class="muted small">(' + T('أنت', 'vous') + ')</span>' : '') + '</span></th><td class="ltr-r" dir="ltr">' + esc(u.email) + '</td><td>' + '<span class="chip ' + A.ROLES[u.role].cls + '">' + A.ROLES[u.role].label + '</span></td><td>' + (u.lastLogin ? A.rel(u.lastLogin) : '—') + '</td><td>' + (u.active ? A.chip('active', T('نشط', 'Actif')) : A.chip('inactive', T('معطّل', 'Désactivé'))) + '</td><td><button class="btn btn-sm" data-edit="' + u.id + '">' + T('تعديل', 'Modifier') + '</button></td></tr>'; }).join('') +
      '</tbody></table></div></section>' +
      '<section class="card"><div class="card-hd"><div><h2>' + T('ماذا يستطيع كل دور أن يفعل؟', 'Que peut faire chaque rôle ?') + '</h2><div class="sub">' + T('الصلاحيات المعتمدة في هذه النسخة', 'Les droits appliqués dans cette version') + '</div></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:46%">' + T('الصلاحية', 'Droit') + '</th><th>' + A.ROLES.super.label + '</th><th>' + A.ROLES.editor.label + '</th><th>' + A.ROLES.manager.label + '</th></tr></thead><tbody>' +
      M.map(function (r) { return '<tr><th>' + r[0] + '</th>' + [1, 2, 3].map(function (i) { return '<td>' + (r[i] === 1 ? ok : r[i] === 0 ? no : '<span class="small">' + r[i] + '</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>';
    A.layout('users', { title: T('المستخدمون والصلاحيات', 'Utilisateurs & droits'), plainTitle: T('المستخدمون', 'Utilisateurs'), actions: '<button class="btn btn-red" id="addUser">' + A.ICONS.plus + T('إضافة مستخدم', 'Ajouter un utilisateur') + '</button>', body: body });
    document.getElementById('addUser').onclick = function () { userModal(null); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-edit]'), function (b) { b.onclick = function () { userModal(C.byId(A.db().users, b.dataset.edit)); }; });
  };
  function userModal(u) {
    var me = A.user(), isNew = !u;
    var body = '<div id="uErr"></div><label class="f">' + T('الاسم واللقب', 'Nom et prénom') + '<input type="text" id="uName" value="' + esc(u ? u.name : '') + '"></label>' +
      '<label class="f">' + T('البريد الإلكتروني', 'E-mail') + '<input type="email" id="uMail" dir="ltr" value="' + esc(u ? u.email : '') + '"></label>' +
      '<label class="f">' + T('الدور', 'Rôle') + '<select id="uRole"' + (u && u.id === me.id ? ' disabled' : '') + '>' + Object.keys(A.ROLES).map(function (r) { return '<option value="' + r + '"' + (u && u.role === r ? ' selected' : '') + '>' + A.ROLES[r].label + '</option>'; }).join('') + '</select></label>' +
      (u && u.id !== me.id ? '<div class="sw-row"><span>' + T('الحساب نشط', 'Compte actif') + '</span><button type="button" class="switch" role="switch" id="uActive" aria-checked="' + u.active + '"></button></div>' : '') +
      '<div class="info-box">' + (isNew ? T('في النسخة النهائية يصل إلى المستخدم بريد لاختيار كلمة المرور. في الوضع التجريبي يكفي البريد للدخول.', 'Dans la version finale, l’utilisateur reçoit un e-mail pour choisir son mot de passe. En démo, l’e-mail suffit pour se connecter.') : T('لا يمكنك تغيير دورك بنفسك.', 'Vous ne pouvez pas changer votre propre rôle.')) + '</div>';
    var btns = [{ label: T('إلغاء', 'Annuler') }];
    if (u && u.id !== me.id) btns.push({ label: T('حذف الحساب', 'Supprimer le compte'), cls: 'btn-danger', onClick: function () { A.confirm(T('حذف الحساب', 'Supprimer le compte'), T('سيُحذف حساب ' + u.name + ' نهائياً.', 'Le compte de ' + u.name + ' sera supprimé définitivement.'), T('حذف', 'Supprimer'), function () { var d = A.db(); d.users = d.users.filter(function (x) { return x !== u; }); C.save(); A.pages.users(); }, true); } });
    btns.push({ label: isNew ? T('إضافة', 'Ajouter') : T('حفظ', 'Enregistrer'), cls: 'btn-red', onClick: function (m) {
      var name = m.querySelector('#uName').value.trim(), mail = m.querySelector('#uMail').value.trim(), role = m.querySelector('#uRole').value;
      var err = m.querySelector('#uErr');
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { err.innerHTML = '<div class="err-box">' + T('أدخل الاسم وبريداً صحيحاً.', 'Saisissez un nom et un e-mail valide.') + '</div>'; return false; }
      var d = A.db();
      if (d.users.some(function (x) { return x !== u && x.email.toLowerCase() === mail.toLowerCase(); })) { err.innerHTML = '<div class="err-box">' + T('هذا البريد مستعمل في حساب آخر.', 'Cet e-mail est déjà utilisé.') + '</div>'; return false; }
      if (isNew) { d.users.push({ id: C.uid('u'), name: name, email: mail, role: role, active: true, lastLogin: null }); A.log({ ar: 'أضاف المستخدم ' + name, fr: 'a ajouté l’utilisateur ' + name, en: '' }); }
      else { u.name = name; u.email = mail; if (u.id !== me.id) { u.role = role; var sw = m.querySelector('#uActive'); if (sw) u.active = sw.getAttribute('aria-checked') === 'true'; } }
      C.save(); A.pages.users(); A.toast(T('تم الحفظ', 'Enregistré'));
    } });
    var md = A.modal(isNew ? T('إضافة مستخدم', 'Ajouter un utilisateur') : T('تعديل المستخدم', 'Modifier l’utilisateur'), body, btns);
    var sw = md.el.querySelector('#uActive'); if (sw) sw.onclick = function () { sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') !== 'true'); };
  }

  /* ---------- outbox (test emails) ---------- */
  A.mailPreview = function (m) {
    return '<div class="mailprev" dir="' + (m.lang === 'ar' ? 'rtl' : 'ltr') + '"><div class="meta"><div>' + (m.lang === 'ar' ? 'إلى:' : m.lang === 'fr' ? 'À :' : 'To:') + ' <span dir="ltr">' + esc(m.to) + '</span></div><div>' + (m.lang === 'ar' ? 'الموضوع:' : m.lang === 'fr' ? 'Objet :' : 'Subject:') + ' ' + esc(m.subject) + '</div></div>' +
      '<div class="mc"><div class="mh"><img src="../assets/img/emblem.png" alt=""><div><b>' + (m.lang === 'ar' ? 'الهلال الأحمر التونسي' : m.lang === 'fr' ? 'Croissant-Rouge Tunisien' : 'Tunisian Red Crescent') + '</b><span>' + (m.lang === 'ar' ? 'الهيئة المحلية بجرجيس' : m.lang === 'fr' ? 'Comité local de Zarzis' : 'Zarzis Local Committee') + '</span></div></div><div class="mb"><h3>' + esc(m.subject) + '</h3>' + esc(m.body) + '</div></div></div>';
  };
  A.pages.outbox = function (arg) {
    var d = A.db();
    var list = d.outbox.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var body = '<div class="warn-box">' + T('هذه نسخة تجريبية: الرسائل لا تُرسَل فعلياً، بل تُحفظ هنا كما سيستلمها الشخص. عند ربط خدمة بريد (مثل Brevo) تُرسَل الرسائل نفسها تلقائياً.', 'Version de test : les e-mails ne sont pas réellement envoyés ; ils sont gardés ici tels que la personne les recevra. Une fois un service d’envoi branché (ex. Brevo), ces mêmes e-mails partiront automatiquement.') + '</div>' +
      '<section class="card"><div class="tbl-wrap">' + (list.length ? '<table class="tbl"><thead><tr><th>' + T('التاريخ', 'Date') + '</th><th>' + T('إلى', 'Destinataire') + '</th><th>' + T('الموضوع', 'Objet') + '</th><th>' + T('النموذج', 'Formulaire') + '</th><th>' + T('الرقم', 'N°') + '</th><th></th></tr></thead><tbody>' +
        list.map(function (m) { var f = C.form(m.formId); return '<tr class="click" data-mail="' + m.id + '"><td>' + A.rel(m.at) + '</td><td class="ltr-r" dir="ltr">' + esc(m.to) + '</td><td>' + esc(m.subject) + (m.test ? ' ' + A.chip('scheduled', T('تجربة', 'Test')) : '') + '</td><td>' + esc(f ? A.tl(f.title) : '—') + '</td><td class="ltr num">' + esc(m.ref || '') + '</td><td><button class="btn btn-sm" data-mail="' + m.id + '">' + T('عرض', 'Voir') + '</button></td></tr>'; }).join('') +
        '</tbody></table>' : '<div class="empty">' + T('لا توجد رسائل بعد. أرسل استمارة من الموقع لتظهر رسالة التأكيد هنا.', 'Aucun e-mail pour l’instant. Envoyez un formulaire depuis le site pour voir la confirmation ici.') + '</div>') + '</div></section>';
    A.layout('outbox', { title: T('صندوق الإرسال (تجريبي)', 'Boîte d’envoi (test)'), sub: T('رسائل التأكيد التي كان الموقع سيرسلها', 'Les confirmations que le site aurait envoyées'), plainTitle: T('صندوق الإرسال', 'Boîte d’envoi'), body: body });
    function open(id) { var m = C.byId(A.db().outbox, id); if (!m) return; A.modal(T('رسالة التأكيد', 'E-mail de confirmation'), A.mailPreview(m) + '<a class="link" href="../email.html?id=' + encodeURIComponent(m.id) + '" target="_blank">' + T('فتحها كما يراها المستلم', 'L’ouvrir comme le destinataire') + ' ' + A.ARROW + '</a>', null, true); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-mail]'), function (el) { el.onclick = function (e) { e.stopPropagation(); open(el.dataset.mail); }; });
    if (arg) open(arg);
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.getAttribute('data-page') === 'admin') A.route();
  });
})();
