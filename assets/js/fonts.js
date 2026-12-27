/* Arabic font trial — test version only.
   Choice comes from ?font=<id> (saved) or localStorage 'crz-font'. Applies to Arabic pages only. */
(function () {
  var FB = ", 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
  var FONTS = [
    { id: 'plex', name: 'IBM Plex Sans Arabic', sub: 'Readex Pro (titres)', body: "'IBM Plex Sans Arabic'", disp: "'Readex Pro'",
      q: 'IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Readex+Pro:wght@300;400',
      ar: 'الخط الحالي. محايد وتقني، والعناوين بخط Readex.', fr: 'Police actuelle. Neutre et technique, titres en Readex Pro.' },
    { id: 'kufi', name: 'Noto Kufi Arabic', body: "'Noto Kufi Arabic'", disp: "'Noto Kufi Arabic'",
      q: 'Noto+Kufi+Arabic:wght@300;400;500;600;700',
      ar: 'رسمي وواضح جداً، روح المؤسسات واللافتات.', fr: 'Institutionnel et très lisible, esprit signalétique.' },
    { id: 'cairo', name: 'Cairo', body: "'Cairo'", disp: "'Cairo'",
      q: 'Cairo:wght@300;400;500;600;700',
      ar: 'عصري ومألوف، منتشر كثيراً في المواقع العربية.', fr: 'Moderne et familier, très répandu sur le web arabe.' },
    { id: 'tajawal', name: 'Tajawal', body: "'Tajawal'", disp: "'Tajawal'",
      q: 'Tajawal:wght@300;400;500;700',
      ar: 'خفيف وأنيق، حروفه أصغر قليلاً.', fr: 'Léger et élégant, lettres un peu plus petites.' },
    { id: 'almarai', name: 'Almarai', body: "'Almarai'", disp: "'Almarai'",
      q: 'Almarai:wght@300;400;700',
      ar: 'دافئ ومريح، ممتاز للنصوص الطويلة.', fr: 'Chaleureux et confortable pour les longs textes.' },
    { id: 'alexandria', name: 'Alexandria', body: "'Alexandria'", disp: "'Alexandria'",
      q: 'Alexandria:wght@300;400;500;600;700',
      ar: 'هندسي وحديث، قوي جداً في العناوين.', fr: 'Géométrique et actuel, très fort dans les titres.' },
    { id: 'rubik', name: 'Rubik', body: "'Rubik'", disp: "'Rubik'",
      q: 'Rubik:wght@300;400;500;600;700',
      ar: 'زوايا مستديرة، ودود وقريب من الناس.', fr: 'Angles arrondis, accueillant et proche.' },
    { id: 'naskh', name: 'Noto Naskh Arabic', sub: 'Noto Kufi (titres)', body: "'Noto Naskh Arabic'", disp: "'Noto Kufi Arabic'",
      q: 'Noto+Naskh+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@300;400',
      ar: 'كلاسيكي: نسخ للنص وكوفي للعناوين.', fr: 'Classique : naskh pour le texte, coufique pour les titres.' }
  ];
  var KEY = 'crz-font', DEF = 'plex', head = document.head || document.documentElement;
  function find(id) { for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i]; return null; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var loaded = {};
  function load(q) {
    if (loaded[q]) return; loaded[q] = 1;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; head.appendChild(l);
  }
  function vars(f) { return '--ar:' + f.body + FB + ';--font:' + f.body + FB + ';--display:' + f.disp + ',' + f.body + FB; }
  var style = document.createElement('style'); style.id = 'crz-font-style'; head.appendChild(style);
  var cur = DEF;
  function apply(id) {
    var f = find(id) || find(DEF); cur = f.id;
    if (f.id !== DEF) load(f.q);
    style.textContent = f.id === DEF ? '' : 'html[lang="ar"]{' + vars(f) + '}';
    var b = document.getElementById('fpick-cur'); if (b) b.textContent = pad(FONTS.indexOf(f) + 1) + ' · ' + f.name;
    var rows = document.querySelectorAll('[data-font-id]');
    for (var i = 0; i < rows.length; i++) rows[i].setAttribute('aria-pressed', rows[i].getAttribute('data-font-id') === f.id ? 'true' : 'false');
  }
  function set(id) { if (!find(id)) return; put(KEY, id); apply(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function loadAll() { for (var i = 0; i < FONTS.length; i++) load(FONTS[i].q); }

  var m = /[?&]font=([a-z]+)/.exec(location.search);
  if (m && find(m[1])) put(KEY, m[1]);
  apply(get(KEY) || DEF);
  window.CRZ_FONTS = { list: FONTS, current: function () { return cur; }, set: set, vars: vars, loadAll: loadAll, pad: pad };

  /* floating picker on Arabic public pages */
  var CSS = '#fpick{position:fixed;left:16px;bottom:16px;z-index:60;font-family:var(--ar);direction:rtl}' +
    '#fpick-btn{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 18px 0 14px;border-radius:999px;border:0;background:#1F1B16;color:#EFE9DE;font:inherit;font-size:14px;cursor:pointer;box-shadow:0 6px 20px rgba(31,27,22,.25)}' +
    '#fpick-btn b{font-family:Georgia,serif;font-weight:400;font-size:18px;line-height:1}' +
    '#fpick-btn span{color:#AAA398;font-size:12px;direction:ltr}' +
    '#fpick-pan{position:absolute;left:0;bottom:56px;width:min(380px,calc(100vw - 32px));max-height:min(620px,calc(100vh - 96px));overflow:auto;background:#fff;border-radius:14px;box-shadow:0 18px 50px rgba(31,27,22,.28);padding:8px}' +
    '#fpick-pan[hidden]{display:none}' +
    '.fp-hd{display:flex;justify-content:space-between;align-items:center;padding:10px 12px 8px;font-size:13px;color:#6E665B}' +
    '.fp-hd button{border:0;background:none;font-size:22px;line-height:1;color:#6E665B;cursor:pointer;padding:4px 8px}' +
    '.fp-row{display:grid;grid-template-columns:28px 1fr;gap:2px 10px;width:100%;text-align:right;border:1px solid transparent;background:none;border-radius:10px;padding:7px 12px;cursor:pointer;color:#1F1B16}' +
    '.fp-row:hover{background:#F7F4EE}' +
    '.fp-row[aria-pressed=true]{border-color:#D7141A;background:#FDF3F3}' +
    '.fp-n{grid-row:span 2;font-family:Georgia,serif;color:#6E665B;font-size:14px;padding-top:4px;direction:ltr}' +
    '.fp-s{font-family:var(--ar);font-size:20px;line-height:1.4}' +
    '.fp-m{font-family:Georgia,serif;font-size:12px;color:#6E665B;direction:ltr;text-align:right}' +
    '.fp-ft{display:block;margin:6px 4px 4px;padding:12px;border-radius:10px;background:#F7F4EE;color:#B00F14;font-size:14px;text-align:center;text-decoration:none}' +
    '@media print{#fpick{display:none}}';
  function picker() {
    if (document.documentElement.lang !== 'ar') return;
    var pg = document.body && document.body.getAttribute('data-page');
    if (!pg || pg === 'fonts' || pg === 'print' || window.CRZ_BASE || document.getElementById('fpick')) return;
    var s = document.createElement('style'); s.textContent = CSS; head.appendChild(s);
    var w = document.createElement('div'); w.id = 'fpick';
    var rows = '';
    for (var i = 0; i < FONTS.length; i++) {
      var f = FONTS[i];
      rows += '<button type="button" class="fp-row" data-font-id="' + f.id + '" style="' + vars(f) + '"><span class="fp-n">' + pad(i + 1) + '</span>' +
        '<span class="fp-s">الهلال الأحمر التونسي بجرجيس</span><span class="fp-m">' + f.name + (f.sub ? ' + ' + f.sub : '') + '</span></button>';
    }
    w.innerHTML = '<div id="fpick-pan" hidden role="dialog" aria-label="الخط العربي"><div class="fp-hd"><span>جرّب خطاً عربياً للموقع · Police arabe</span><button type="button" id="fpick-x" aria-label="إغلاق">×</button></div>' +
      rows + '<a class="fp-ft" href="fonts.html">قارن كل الخطوط في صفحة واحدة ←</a></div>' +
      '<button type="button" id="fpick-btn" aria-expanded="false"><b>Aa</b>الخط<span id="fpick-cur"></span></button>';
    document.body.appendChild(w);
    var pan = document.getElementById('fpick-pan'), btn = document.getElementById('fpick-btn');
    function toggle(open) { pan.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) loadAll(); }
    btn.onclick = function () { toggle(pan.hidden); };
    document.getElementById('fpick-x').onclick = function () { toggle(false); };
    w.addEventListener('click', function (e) { var r = e.target.closest('[data-font-id]'); if (r) set(r.getAttribute('data-font-id')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
    apply(cur);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', picker); else picker();
})();
