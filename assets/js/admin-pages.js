/* Croissant-Rouge Zarzis — dashboard pages: news, form builder, forms & events, form editor, site sections */
(function () {
  'use strict';
  var A = window.ADM, C = window.CRZ, esc = C.esc, T = A.T;
  var $ = function (id) { return document.getElementById(id); };
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
  var LBL = { ar: 'العربية', fr: 'Français', en: 'English' };

  /* ======================= NEWS ======================= */
  A.state.news = { filter: 'all', q: '', lang: 'ar' };
  A.pages.news = function (arg) {
    var S = A.state.news, d = A.db(), u = A.user();
    var work;
    if (arg === 'new') {
      if (!S.draft || S.draft.id !== '__new') S.draft = { id: '__new', program: 'relief', date: new Date().toISOString().slice(0, 10), status: 'draft', pinned: false, cover: null, gallery: [], title: C.L('', '', ''), summary: C.L('', '', ''), body: C.L('', '', ''), author: u.id };
      work = S.draft;
    } else if (arg) {
      var n = C.byId(d.news, arg);
      if (!n) { location.replace('#news'); return; }
      if (!S.draft || S.draft.id !== n.id) S.draft = A.clone(n);
      work = S.draft;
    } else {
      var latest = d.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
      if (latest) { location.replace('#news/' + latest.id); return; }
      location.replace('#news/new'); return;
    }
    var orig = arg === 'new' ? null : C.byId(d.news, arg);
    A.dirty = function () { return orig ? JSON.stringify(orig) !== JSON.stringify(work) : !!(work.title.ar || work.body.ar || work.summary.ar); };
    var q = S.q.trim().toLowerCase();
    var list = d.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (n) { return (S.filter === 'all' || n.status === S.filter) && (!q || C.tx(n.title, 'ar').toLowerCase().indexOf(q) >= 0 || C.tx(n.title, 'fr').toLowerCase().indexOf(q) >= 0); });
    var L = S.lang;
    var missFr = !C.hasLang(work.title, 'fr') || !C.hasLang(work.body, 'fr'), missEn = !C.hasLang(work.title, 'en') || !C.hasLang(work.body, 'en');
    var left = '<section class="card" style="flex:1 1 260px;max-width:320px;min-width:0"><div class="card-pad" style="display:flex;flex-direction:column;gap:10px;border-bottom:1px solid var(--line)"><label class="searchbox" style="min-width:0">' + A.ICONS.search + '<input type="search" id="nq" value="' + esc(S.q) + '" placeholder="' + T('ابحث في الأخبار', 'Rechercher') + '"></label>' +
      '<div class="tabs">' + [['all', T('الكل', 'Tout')], ['published', A.STATUS.published], ['draft', A.STATUS.draft], ['scheduled', A.STATUS.scheduled]].map(function (t) { return '<button type="button" data-nf="' + t[0] + '" aria-selected="' + (S.filter === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
      '<ul class="ulist">' + (arg === 'new' ? '<li><button class="item-btn" aria-pressed="true"><span class="t1">' + (esc(work.title.ar) || T('خبر جديد', 'Nouvelle actualité')) + '</span><span class="t2">' + A.chip('draft') + '</span></button></li>' : '') +
      list.map(function (n) { return '<li><button type="button" class="item-btn" data-n="' + n.id + '" aria-pressed="' + (n.id === work.id) + '"><span class="t1">' + esc(C.tx(n.title, 'ar') || '—') + '</span><span class="t2">' + A.chip(n.status) + (n.pinned ? A.chip('scheduled', T('مثبّت', 'À la une')) : '') + '<span>' + A.date(n.date) + '</span></span></button></li>'; }).join('') + '</ul></section>';
    var tabs = '<div class="ul-tabs" role="tablist" aria-label="' + T('لغة المحتوى', 'Langue du contenu') + '">' + ['ar', 'fr', 'en'].map(function (l) {
      var miss = l === 'fr' ? missFr : l === 'en' ? missEn : !C.hasLang(work.title, 'ar');
      return '<button type="button" role="tab" data-l="' + l + '" aria-selected="' + (L === l) + '">' + LBL[l] + (miss ? ' <span class="miss">' + T('ناقص', 'manquant') + '</span>' : ' <span class="okdot"></span>') + '</button>';
    }).join('') + '</div>';
    var dir = L === 'ar' ? 'rtl' : 'ltr';
    var editor = '<section class="card" style="flex:2 1 460px;min-width:0">' + tabs + '<div class="card-pad stack">' +
      '<label class="f">' + T('عنوان الخبر', 'Titre') + ' (' + LBL[L] + ')<input type="text" id="nTitle" dir="' + dir + '" value="' + esc(work.title[L] || '') + '"></label>' +
      '<label class="f">' + T('ملخص قصير (يظهر في البطاقات)', 'Résumé court (sur les cartes)') + '<textarea rows="2" id="nSum" dir="' + dir + '">' + esc(work.summary[L] || '') + '</textarea></label>' +
      '<div class="f">' + T('صورة الغلاف', 'Image de couverture') + '<div class="upload" id="cover" role="button" tabindex="0">' + (work.cover ? '<img src="' + C.src(work.cover) + '" alt=""><button type="button" class="btn btn-sm rm" id="rmCover">' + T('إزالة', 'Retirer') + '</button>' : '<b>' + T('اضغط لرفع صورة', 'Cliquez pour ajouter une image') + '</b><span class="small">' + T('JPG أو PNG — تُصغَّر تلقائياً', 'JPG ou PNG — réduite automatiquement') + '</span>') + '</div></div>' +
      '<div class="f">' + T('نص الخبر', 'Texte') + '<div class="editor"><div class="toolbar" role="toolbar"><button type="button" data-md="b" title="' + T('عريض', 'Gras') + '">B</button><button type="button" data-md="i" title="' + T('مائل', 'Italique') + '" style="font-style:italic">I</button><button type="button" data-md="h" title="' + T('عنوان فرعي', 'Intertitre') + '">H</button><button type="button" data-md="l" title="' + T('قائمة', 'Liste') + '">•</button></div><textarea id="nBody" dir="' + dir + '" rows="12">' + esc(work.body[L] || '') + '</textarea></div><span class="hint">' + T('اترك سطراً فارغاً بين الفقرات. ## لعنوان فرعي، - لقائمة، **نص** للعريض.', 'Laissez une ligne vide entre les paragraphes. ## intertitre, - liste, **texte** en gras.') + '</span></div>' +
      '<div class="f">' + T('ألبوم صور (اختياري)', 'Galerie (facultatif)') + '<div class="thumbs">' + work.gallery.map(function (g, i) { return '<div class="t"><img src="' + C.src(g) + '" alt=""><button type="button" data-rmg="' + i + '" aria-label="' + T('حذف', 'Supprimer') + '">×</button></div>'; }).join('') + '<button type="button" class="add" id="addG" aria-label="' + T('إضافة صور', 'Ajouter des photos') + '">+</button></div></div></div></section>';
    var canDelete = u.role === 'super' || (work.status === 'draft' && orig);
    var aside = '<div class="aside" style="flex:1 1 260px;max-width:320px"><section class="card"><div class="card-hd"><h2>' + T('النشر', 'Publication') + '</h2></div><div class="card-pad stack">' +
      '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px"><legend class="lbl-sm">' + T('الحالة', 'Statut') + '</legend>' + [['draft', A.STATUS.draft], ['published', A.STATUS.published], ['scheduled', T('مجدول في تاريخ', 'Programmé à une date')]].map(function (s) { return '<label class="check"><input type="radio" name="nst" value="' + s[0] + '"' + (work.status === s[0] ? ' checked' : '') + '>' + s[1] + '</label>'; }).join('') + '</fieldset>' +
      '<label class="f">' + T('تاريخ النشر', 'Date de publication') + '<input type="date" id="nDate" value="' + esc(work.date) + '"></label>' +
      '<label class="f">' + T('التصنيف', 'Programme') + '<select id="nProg">' + d.programs.map(function (p) { return '<option value="' + p.id + '"' + (work.program === p.id ? ' selected' : '') + '>' + p.n + ' ' + esc(A.tl(p.title)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="check"><input type="checkbox" id="nPin"' + (work.pinned ? ' checked' : '') + '>' + T('تثبيته كخبر رئيسي في الصفحة الرئيسية', 'Mettre à la une sur l’accueil') + '</label>' +
      '<div id="nErr"></div><div style="display:flex;flex-direction:column;gap:8px"><button class="btn btn-red" id="nPublish">' + (work.status === 'scheduled' ? T('حفظ وجدولة', 'Enregistrer et programmer') : T('نشر', 'Publier')) + '</button><button class="btn" id="nDraft">' + T('حفظ كمسودة', 'Enregistrer en brouillon') + '</button>' +
      (orig ? '<a class="btn btn-ghost" href="../article.html?id=' + encodeURIComponent(work.id) + '&preview=1" target="_blank">' + T('معاينة في الموقع', 'Aperçu sur le site') + ' ' + A.ICONS.ext + '</a>' : '') +
      (canDelete && orig ? '<button class="btn btn-danger" id="nDel">' + T('حذف الخبر', 'Supprimer') + '</button>' : '') + '</div></div></section>' +
      ((missFr || missEn) ? '<div class="warn-box">' + (missFr && missEn ? T('النسختان الفرنسية والإنجليزية ناقصتان.', 'Les versions française et anglaise manquent.') : missFr ? T('النسخة الفرنسية ناقصة.', 'La version française manque.') : T('النسخة الإنجليزية ناقصة.', 'La version anglaise manque.')) + ' ' + T('سيظهر الخبر بالعربية لزوار هذه اللغات حتى تُكمَل الترجمة.', 'L’actualité s’affichera en arabe pour ces visiteurs tant que la traduction manque.') + '</div>' : '') + '</div>';
    A.layout('news', { title: T('الأخبار', 'Actualités'), plainTitle: T('الأخبار', 'Actualités'), actions: '<a class="btn btn-red" href="#news/new">' + A.ICONS.plus + T('خبر جديد', 'Nouvelle actualité') + '</a>', body: '<div class="cols">' + left + editor + aside + '</div>' });
    each('[data-n]', function (b) { b.onclick = function () { location.hash = '#news/' + b.dataset.n; }; });
    each('[data-nf]', function (b) { b.onclick = function () { S.filter = b.dataset.nf; A.pages.news(arg); }; });
    var qt; $('nq').oninput = function () { var v = this.value; clearTimeout(qt); qt = setTimeout(function () { S.q = v; A.pages.news(arg); var i = $('nq'); i.focus(); i.setSelectionRange(v.length, v.length); }, 250); };
    each('[data-l]', function (b) { b.onclick = function () { S.lang = b.dataset.l; A.pages.news(arg); }; });
    $('nTitle').oninput = function () { work.title[L] = this.value; };
    $('nSum').oninput = function () { work.summary[L] = this.value; };
    $('nBody').oninput = function () { work.body[L] = this.value; };
    each('[data-md]', function (b) { b.onclick = function () {
      var ta = $('nBody'), s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, sel = v.slice(s, e) || T('نص', 'texte');
      var ins = { b: '**' + sel + '**', i: '*' + sel + '*', h: '\n## ' + sel + '\n', l: '\n- ' + sel }[b.dataset.md];
      ta.value = v.slice(0, s) + ins + v.slice(e); work.body[L] = ta.value; ta.focus();
    }; });
    $('cover').onclick = function (e) { if (e.target.id === 'rmCover') { work.cover = null; A.pages.news(arg); return; } A.pickImage(function (url) { work.cover = url; A.pages.news(arg); }); };
    $('addG').onclick = function () { A.pickImage(function (url) { work.gallery.push(url); A.pages.news(arg); }, 1200); };
    each('[data-rmg]', function (b) { b.onclick = function () { work.gallery.splice(+b.dataset.rmg, 1); A.pages.news(arg); }; });
    each('input[name=nst]', function (r) { r.onchange = function () { work.status = this.value; A.pages.news(arg); }; });
    $('nDate').onchange = function () { work.date = this.value || work.date; };
    $('nProg').onchange = function () { work.program = this.value; };
    $('nPin').onchange = function () { work.pinned = this.checked; };
    function commit(status) {
      if (!work.title.ar.trim()) { $('nErr').innerHTML = '<div class="err-box">' + T('العنوان بالعربية إجباري.', 'Le titre en arabe est obligatoire.') + '</div>'; S.lang = 'ar'; return; }
      work.status = status;
      var db = A.db();
      if (work.pinned) db.news.forEach(function (n) { if (n.id !== work.id) n.pinned = false; });
      if (work.id === '__new') { work.id = C.uid('n'); db.news.push(A.clone(work)); }
      else { var i = db.news.findIndex(function (n) { return n.id === work.id; }); db.news[i] = A.clone(work); }
      A.log(status === 'published' ? { ar: 'نشر خبر «' + work.title.ar + '»', fr: 'a publié « ' + (work.title.fr || work.title.ar) + ' »', en: '' } : { ar: 'حفظ خبر «' + work.title.ar + '»', fr: 'a enregistré « ' + (work.title.fr || work.title.ar) + ' »', en: '' });
      C.save(); var id = work.id; S.draft = null; A.dirty = null;
      A.toast(status === 'published' ? T('نُشر الخبر', 'Actualité publiée') : status === 'scheduled' ? T('جُدول الخبر', 'Actualité programmée') : T('حُفظت المسودة', 'Brouillon enregistré'));
      if (location.hash === '#news/' + id) A.pages.news(id); else location.hash = '#news/' + id;
    }
    $('nPublish').onclick = function () { commit(work.status === 'scheduled' ? 'scheduled' : 'published'); };
    $('nDraft').onclick = function () { commit('draft'); };
    var del = $('nDel'); if (del) del.onclick = function () { A.confirm(T('حذف الخبر', 'Supprimer l’actualité'), T('سيُحذف هذا الخبر نهائياً من الموقع.', 'Cette actualité sera supprimée définitivement.'), T('حذف', 'Supprimer'), function () { var db = A.db(); db.news = db.news.filter(function (n) { return n.id !== work.id; }); C.save(); S.draft = null; A.dirty = null; location.hash = '#news'; }, true); };
  };

  /* ======================= FORM BUILDER ======================= */
  A.state.builder = {};
  function newField(type, sec) {
    var L = C.L, label = { text: L('سؤال جديد', 'Nouvelle question', 'New question'), long: L('نص طويل', 'Texte long', 'Long text'), number: L('رقم', 'Nombre', 'Number'), date: L('تاريخ', 'Date', 'Date'), tel: L('الهاتف', 'Téléphone', 'Phone'), email: L('البريد الإلكتروني', 'E-mail', 'Email'), radio: L('اختيار واحد', 'Choix unique', 'Single choice'), multi: L('اختيارات متعددة', 'Choix multiples', 'Multiple choice'), select: L('قائمة منسدلة', 'Liste déroulante', 'Dropdown'), consent: L('أوافق على …', 'J’accepte …', 'I agree …') }[type];
    var f = { id: C.uid('f'), sec: sec, type: type, label: label, req: false, width: ['long', 'consent', 'multi', 'radio'].indexOf(type) >= 0 ? 'full' : 'half', pdf: type !== 'consent', options: [] };
    if (['radio', 'multi', 'select'].indexOf(type) >= 0) f.options = [L('الخيار 1', 'Option 1', 'Option 1'), L('الخيار 2', 'Option 2', 'Option 2')];
    return f;
  }
  A.pages.builder = function (formId) {
    var S = A.state.builder, d = A.db(), orig = C.form(formId);
    if (!orig) { location.replace('#forms'); return; }
    if (!S.work || S.work.id !== formId) { S.work = A.clone(orig); S.sel = (S.work.fields[0] || {}).id; }
    var W = S.work;
    A.dirty = function () { return JSON.stringify(W.fields) !== JSON.stringify(orig.fields) || JSON.stringify(W.sections) !== JSON.stringify(orig.sections); };
    var sel = W.fields.filter(function (f) { return f.id === S.sel; })[0];
    var isVol = W.kind === 'volunteer';
    var palette = '<section class="card palette"><h2>' + T('أضف حقلاً', 'Ajouter un champ') + '</h2><p>' + T('اضغط لإضافته بعد الحقل المحدد', 'Cliquez pour l’ajouter après le champ sélectionné') + '</p><div class="grid">' +
      Object.keys(A.TYPES).map(function (k) { return '<button type="button" data-add="' + k + '"><span class="g">' + A.TYPES[k][0] + '</span>' + A.TYPES[k][1] + '</button>'; }).join('') + '<button type="button" data-add="__section"><span class="g">H</span>' + T('قسم جديد', 'Nouvelle section') + '</button></div></section>';
    var secs = W.sections.map(function (s, si) {
      var fields = W.fields.filter(function (f) { return f.sec === s.id; });
      return '<div class="card bsec"><div class="bsec-hd"><span class="sq"></span><h3>' + esc(A.tl(s.title) || T('قسم بدون عنوان', 'Section sans titre')) + '</h3><span class="small muted">' + fields.length + ' ' + T('حقول', 'champs') + '</span>' +
        '<span class="mv-btns"><button type="button" data-secup="' + si + '" aria-label="' + T('نقل للأعلى', 'Monter') + '"' + (si ? '' : ' disabled') + '>' + A.ICONS.up + '</button><button type="button" data-secdn="' + si + '" aria-label="' + T('نقل للأسفل', 'Descendre') + '"' + (si < W.sections.length - 1 ? '' : ' disabled') + '>' + A.ICONS.down + '</button></span>' +
        '<button class="btn btn-sm btn-ghost" data-secedit="' + s.id + '">' + T('تعديل', 'Modifier') + '</button></div>' +
        fields.map(function (f) {
          return '<button type="button" class="fitem" data-f="' + f.id + '" aria-pressed="' + (f.id === S.sel) + '">' + (f.locked ? '<span class="lock" title="' + T('حقل ثابت', 'Champ fixe') + '">' + A.ICONS.lock + '</span>' : '') + '<span class="fl" id="fl-' + f.id + '">' + esc(A.tl(f.label)) + (f.req ? '<span class="req"> *</span>' : '') + '</span><span class="ty">' + A.TYPES[f.type][1] + '</span><span class="wd">' + (f.width === 'half' ? T('نصف', 'Demi') : T('كامل', 'Pleine')) + '</span></button>';
        }).join('') + (fields.length ? '' : '<div class="empty small">' + T('لا توجد حقول. اضغط نوع حقل لإضافته هنا.', 'Aucun champ. Cliquez un type de champ pour l’ajouter ici.') + '</div>') + '</div>';
    }).join('');
    var settings = '<section class="card settings">' + (sel ? '<div class="hd"><div class="k">' + T('إعدادات الحقل', 'Réglages du champ') + '</div><h2 id="selTitle">' + esc(A.tl(sel.label)) + '</h2></div><div class="bd">' +
      '<div class="stack" style="gap:10px"><div class="lbl-sm" style="margin:0">' + T('نص السؤال باللغات الثلاث', 'Libellé dans les trois langues') + '</div>' +
      ['ar', 'fr', 'en'].map(function (l) { return '<label class="f"' + (l !== 'ar' ? ' dir="ltr"' : '') + '>' + LBL[l] + '<input type="text" data-lab="' + l + '" value="' + esc(sel.label[l] || '') + '"></label>'; }).join('') + '</div>' +
      '<label class="f">' + T('نوع الحقل', 'Type de champ') + '<select id="fType"' + (sel.locked ? ' disabled' : '') + '>' + Object.keys(A.TYPES).map(function (k) { return '<option value="' + k + '"' + (sel.type === k ? ' selected' : '') + '>' + A.TYPES[k][1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">' + T('القسم', 'Section') + '<select id="fSec">' + W.sections.map(function (s) { return '<option value="' + s.id + '"' + (sel.sec === s.id ? ' selected' : '') + '>' + esc(A.tl(s.title)) + '</option>'; }).join('') + '</select></label>' +
      '<div><div class="sw-row"><span>' + T('حقل إجباري', 'Obligatoire') + '</span><button type="button" class="switch red" role="switch" id="fReq" aria-checked="' + sel.req + '"' + (sel.locked ? ' disabled' : '') + '></button></div>' +
      '<div class="sw-row"><span>' + T('يظهر في ورقة PDF', 'Visible sur la fiche PDF') + '</span><button type="button" class="switch" role="switch" id="fPdf" aria-checked="' + (sel.pdf !== false) + '"></button></div>' +
      '<div class="sw-row"><span>' + T('عرض الحقل', 'Largeur') + '</span><div class="seg"><button type="button" data-w="half" class="s-dark" aria-pressed="' + (sel.width === 'half') + '">' + T('نصف', 'Demi') + '</button><button type="button" data-w="full" class="s-dark" aria-pressed="' + (sel.width === 'full') + '">' + T('كامل', 'Pleine') + '</button></div></div></div>' +
      (sel.locked ? '<div class="info-box">' + T('حقل البريد ثابت: تُرسَل إليه رسالة التأكيد، لذلك لا يمكن حذفه أو جعله اختيارياً.', 'Le champ e-mail est fixe : la confirmation y est envoyée, il ne peut donc pas être supprimé ni rendu facultatif.') + '</div>' : '') +
      (['radio', 'multi', 'select'].indexOf(sel.type) >= 0 ? '<div><div class="lbl-sm">' + T('الخيارات (عربي / FR / EN)', 'Options (arabe / FR / EN)') + '</div>' + sel.options.map(function (o, i) {
        return '<div class="card" style="padding:8px;margin-bottom:6px"><div class="opt-row"><input class="inp" data-opt="' + i + '" data-ol="ar" value="' + esc(o.ar) + '" aria-label="' + T('الخيار بالعربية', 'Option en arabe') + '"><span class="mv-btns"><button type="button" data-oup="' + i + '"' + (i ? '' : ' disabled') + '>' + A.ICONS.up + '</button></span><button type="button" class="x" data-odel="' + i + '" aria-label="' + T('حذف الخيار', 'Supprimer l’option') + '">×</button></div><div class="opt-row" dir="ltr"><input class="inp" data-opt="' + i + '" data-ol="fr" value="' + esc(o.fr) + '" placeholder="FR"><input class="inp" data-opt="' + i + '" data-ol="en" value="' + esc(o.en) + '" placeholder="EN"></div></div>';
      }).join('') + '<button type="button" class="btn btn-sm" id="addOpt">+ ' + T('إضافة خيار', 'Ajouter une option') + '</button></div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="mv-btns"><button type="button" id="fUp" aria-label="' + T('نقل للأعلى', 'Monter') + '">' + A.ICONS.up + '</button><button type="button" id="fDn" aria-label="' + T('نقل للأسفل', 'Descendre') + '">' + A.ICONS.down + '</button></span><button type="button" class="btn btn-sm" id="fDup">' + T('نسخ الحقل', 'Dupliquer') + '</button>' + (sel.locked ? '' : '<button type="button" class="btn btn-sm btn-danger" id="fDel">' + T('حذف الحقل', 'Supprimer') + '</button>') + '</div></div>'
      : '<div class="empty">' + T('اختر حقلاً لتعديله.', 'Sélectionnez un champ.') + '</div>') + '</section>';
    var who = orig.updatedBy ? A.uname(orig.updatedBy) : '';
    var preview = isVol ? '../volunteer.html' : '../event.html?id=' + encodeURIComponent(W.id) + '&preview=1';
    A.layout(isVol ? 'form' : 'events', {
      title: (isVol ? T('استمارة التطوع', 'Formulaire bénévole') : esc(A.tl(W.title))), plainTitle: T('مُنشئ الاستمارات', 'Éditeur de formulaire'),
      sub: '<span id="dirtyNote">' + (A.dirty() ? '<b style="color:var(--warn)">● ' + T('تغييرات غير محفوظة', 'Modifications non enregistrées') + '</b>' : '<span style="color:var(--ok)">● ' + T('منشورة', 'Publié') + '</span>') + '</span>' + (orig.updatedAt ? ' · ' + T('آخر تعديل ', 'Modifié ') + A.rel(orig.updatedAt) + (who ? ' ' + T('بواسطة ', 'par ') + esc(who) : '') : ''),
      actions: (isVol ? '' : '<a class="btn" href="#forms/' + W.id + '">' + A.BACK + ' ' + T('إعدادات النموذج', 'Réglages du formulaire') + '</a>') + '<a class="btn" href="#forms/' + W.id + '/mail">' + T('رسالة التأكيد بالبريد', 'E-mail de confirmation') + '</a><a class="btn" href="' + preview + '" target="_blank">' + T('معاينة في الموقع', 'Aperçu') + '</a><a class="btn" href="print.html?form=' + encodeURIComponent(W.id) + '&sample=1" target="_blank">' + T('معاينة ورقة A4', 'Aperçu A4') + '</a><button class="btn btn-red" id="bSave">' + T('حفظ ونشر', 'Enregistrer et publier') + '</button>',
      body: '<div class="builder">' + palette + '<div>' + secs + '</div>' + settings + '</div>'
    });
    function rer() { A.pages.builder(formId); }
    function markDirty() { var n = $('dirtyNote'); if (n) n.innerHTML = '<b style="color:var(--warn)">● ' + T('تغييرات غير محفوظة', 'Modifications non enregistrées') + '</b>'; }
    each('[data-f]', function (b) { b.onclick = function () { S.sel = b.dataset.f; rer(); }; });
    each('[data-add]', function (b) { b.onclick = function () {
      if (b.dataset.add === '__section') { var s = { id: C.uid('s'), title: C.L('قسم جديد', 'Nouvelle section', 'New section') }; W.sections.push(s); rer(); secModal(s); return; }
      if (b.dataset.add === 'email' && W.fields.some(function (f) { return f.role === 'email'; })) { A.toast(T('يوجد حقل بريد ثابت في هذه الاستمارة.', 'Ce formulaire a déjà un champ e-mail.')); }
      var secId = sel ? sel.sec : (W.sections[W.sections.length - 1] || {}).id;
      if (!secId) { var ns = { id: C.uid('s'), title: C.L('قسم', 'Section', 'Section') }; W.sections.push(ns); secId = ns.id; }
      var nf = newField(b.dataset.add, secId), idx = sel ? W.fields.indexOf(sel) + 1 : W.fields.length;
      W.fields.splice(idx, 0, nf); S.sel = nf.id; rer();
    }; });
    each('[data-secedit]', function (b) { b.onclick = function () { secModal(W.sections.filter(function (s) { return s.id === b.dataset.secedit; })[0]); }; });
    each('[data-secup]', function (b) { b.onclick = function () { var i = +b.dataset.secup; var x = W.sections.splice(i, 1)[0]; W.sections.splice(i - 1, 0, x); rer(); }; });
    each('[data-secdn]', function (b) { b.onclick = function () { var i = +b.dataset.secdn; var x = W.sections.splice(i, 1)[0]; W.sections.splice(i + 1, 0, x); rer(); }; });
    function secModal(s) {
      var fieldsIn = W.fields.filter(function (f) { return f.sec === s.id; }).length;
      var btns = [{ label: T('إلغاء', 'Annuler') }];
      if (W.sections.length > 1) btns.push({ label: T('حذف القسم', 'Supprimer la section'), cls: 'btn-danger', onClick: function () {
        if (fieldsIn) { var other = W.sections.filter(function (x) { return x !== s; })[0]; W.fields.forEach(function (f) { if (f.sec === s.id) f.sec = other.id; }); }
        W.sections = W.sections.filter(function (x) { return x !== s; }); rer();
      } });
      btns.push({ label: T('حفظ', 'OK'), cls: 'btn-red', onClick: function (m) { ['ar', 'fr', 'en'].forEach(function (l) { s.title[l] = m.querySelector('[data-st="' + l + '"]').value; }); rer(); } });
      A.modal(T('عنوان القسم', 'Titre de la section'), ['ar', 'fr', 'en'].map(function (l) { return '<label class="f"' + (l !== 'ar' ? ' dir="ltr"' : '') + '>' + LBL[l] + '<input type="text" data-st="' + l + '" value="' + esc(s.title[l] || '') + '"></label>'; }).join('') + (fieldsIn && W.sections.length > 1 ? '<div class="info-box">' + T('عند حذف القسم تُنقل حقوله إلى قسم آخر.', 'Si vous supprimez la section, ses champs seront déplacés.') + '</div>' : ''), btns);
    }
    $('bSave').onclick = function () {
      var db = A.db(), f = C.form(formId);
      f.fields = A.clone(W.fields); f.sections = A.clone(W.sections); f.updatedAt = new Date().toISOString(); f.updatedBy = A.user().id;
      A.log({ ar: 'عدّل حقول «' + C.tx(f.title, 'ar') + '»', fr: 'a modifié les champs de « ' + C.tx(f.title, 'fr') + ' »', en: '' });
      C.save(); S.work = null; A.dirty = null; A.toast(T('حُفظت الاستمارة ونُشرت', 'Formulaire enregistré et publié')); rer();
    };
    if (!sel) return;
    each('[data-lab]', function (inp) { inp.oninput = function () { sel.label[inp.dataset.lab] = inp.value; var el = $('fl-' + sel.id); if (el) el.innerHTML = esc(A.tl(sel.label)) + (sel.req ? '<span class="req"> *</span>' : ''); $('selTitle').textContent = A.tl(sel.label); markDirty(); }; });
    $('fType').onchange = function () { sel.type = this.value; if (['radio', 'multi', 'select'].indexOf(sel.type) >= 0 && !sel.options.length) sel.options = newField(sel.type, sel.sec).options; rer(); };
    $('fSec').onchange = function () { sel.sec = this.value; var i = W.fields.indexOf(sel); W.fields.splice(i, 1); var last = -1; W.fields.forEach(function (f, k) { if (f.sec === sel.sec) last = k; }); W.fields.splice(last + 1, 0, sel); rer(); };
    $('fReq').onclick = function () { if (sel.locked) return; sel.req = !sel.req; rer(); };
    $('fPdf').onclick = function () { sel.pdf = sel.pdf === false; rer(); };
    each('[data-w]', function (b) { b.onclick = function () { sel.width = b.dataset.w; rer(); }; });
    each('[data-opt]', function (inp) { inp.oninput = function () { sel.options[+inp.dataset.opt][inp.dataset.ol] = inp.value; markDirty(); }; });
    each('[data-odel]', function (b) { b.onclick = function () { if (sel.options.length <= 1) return; sel.options.splice(+b.dataset.odel, 1); rer(); }; });
    each('[data-oup]', function (b) { b.onclick = function () { var i = +b.dataset.oup; var x = sel.options.splice(i, 1)[0]; sel.options.splice(i - 1, 0, x); rer(); }; });
    var ao = $('addOpt'); if (ao) ao.onclick = function () { var n = sel.options.length + 1; sel.options.push(C.L('الخيار ' + n, 'Option ' + n, 'Option ' + n)); rer(); };
    function move(dir) { var same = W.fields.filter(function (f) { return f.sec === sel.sec; }); var k = same.indexOf(sel), other = same[k + dir]; if (!other) return; var a = W.fields.indexOf(sel), b = W.fields.indexOf(other); W.fields[a] = other; W.fields[b] = sel; rer(); }
    $('fUp').onclick = function () { move(-1); };
    $('fDn').onclick = function () { move(1); };
    $('fDup').onclick = function () { var c = A.clone(sel); c.id = C.uid('f'); delete c.locked; if (c.role === 'email') delete c.role; W.fields.splice(W.fields.indexOf(sel) + 1, 0, c); S.sel = c.id; rer(); };
    var fd = $('fDel'); if (fd) fd.onclick = function () { var i = W.fields.indexOf(sel); W.fields.splice(i, 1); S.sel = (W.fields[i] || W.fields[i - 1] || {}).id; rer(); };
  };

  /* ======================= FORMS & EVENTS ======================= */
  A.state.forms = { sel: null };
  A.pages.forms = function (arg) {
    if (arg) return A.pages.formEdit(arg);
    var S = A.state.forms, d = A.db();
    var list = d.forms.filter(function (f) { return f.kind === 'event'; });
    if (!S.sel || !C.form(S.sel)) S.sel = list[0] ? list[0].id : null;
    var selF = S.sel && C.form(S.sel);
    var seg = function (f) { return '<div class="seg" role="group" aria-label="' + T('الحالة', 'Statut') + '">' + ['open', 'closed', 'hidden'].map(function (k) { return '<button type="button" class="s-' + k + '" data-seg="' + f.id + '" data-v="' + k + '" aria-pressed="' + (f.status === k) + '">' + A.STATUS[k] + '</button>'; }).join('') + '</div>'; };
    var rows = list.map(function (f) {
      var n = C.responsesOf(f.id).length, eff = C.effectiveStatus(f);
      var sub = f.deadline ? T('آخر أجل ', 'Limite ') + A.date(f.deadline) : (f.status === 'hidden' ? T('مخفي', 'Masqué') : T('بدون أجل', 'Sans date limite'));
      var auto = (f.status === 'open' && eff === 'closed') ? '<span class="sub" style="color:var(--warn)">' + T('أُغلق تلقائياً', 'Fermé automatiquement') + '</span>' : '';
      return '<tr class="' + (f.id === S.sel ? 'on' : '') + '"><th>' + esc(A.tl(f.title)) + '<span class="sub">' + sub + '</span>' + auto + '</th><td>' + A.FORM_TYPES[f.type] + '</td><td>' + seg(f) + '</td><td><button type="button" class="switch" role="switch" data-home="' + f.id + '" aria-checked="' + !!f.showHome + '" aria-label="' + T('إظهار في الرئيسية', 'Afficher sur l’accueil') + '"></button></td><td class="num">' + n + (f.capacity ? ' / ' + f.capacity : '') + '</td><td><div style="display:flex;gap:6px"><a class="btn btn-sm" href="#forms/' + f.id + '">' + T('تعديل', 'Modifier') + '</a><button class="btn btn-sm" data-view="' + f.id + '">' + T('الطلبات', 'Réponses') + '</button></div></td></tr>';
    }).join('');
    var resp = '';
    if (selF) {
      var rs = C.responsesOf(selF.id).slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
      resp = '<section class="card"><div class="card-hd"><div><h2>' + T('الطلبات: ', 'Réponses : ') + esc(A.tl(selF.title)) + '</h2><div class="sub">' + (selF.mail && selF.mail.on ? T('رسالة التأكيد تُرسَل تلقائياً عند كل تسجيل', 'Un e-mail de confirmation part à chaque inscription') : T('رسالة التأكيد معطّلة لهذا النموذج', 'E-mail de confirmation désactivé')) + '</div></div>' +
        (rs.length ? '<a class="btn btn-sm" href="' + A.printUrl('form=' + encodeURIComponent(selF.id)) + '" target="_blank" id="expAll">' + A.ICONS.pdf + T('تصدير الكل PDF (ورقة A4 لكل طلب)', 'Tout exporter en PDF (une fiche A4 par réponse)') + '</a>' : '') + '</div>' +
        (rs.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + T('الرقم', 'N°') + '</th><th>' + T('الاسم واللقب', 'Nom') + '</th><th>' + T('الهاتف', 'Téléphone') + '</th><th>' + T('البريد', 'E-mail') + '</th><th>' + T('التاريخ', 'Date') + '</th><th>' + T('التأكيد', 'Confirmation') + '</th><th>PDF</th></tr></thead><tbody>' +
          rs.map(function (r) { return '<tr><td class="ltr num">' + r.ref + '</td><th>' + esc(C.personName(selF, r)) + '</th><td class="ltr-r" dir="ltr">' + esc(C.personPhone(selF, r)) + '</td><td class="ltr-r" dir="ltr">' + esc(C.personEmail(selF, r)) + '</td><td>' + A.rel(r.createdAt) + '</td><td>' + (r.mailId === 'seed' ? A.chip('done', T('أُرسلت', 'Envoyé')) : r.mailId ? '<a href="#outbox/' + r.mailId + '" style="text-decoration:none">' + A.chip('done', T('أُرسلت', 'Envoyé')) + '</a>' : A.chip('hidden', T('لا', 'Non'))) + '</td><td><a class="icon-btn" href="' + A.printUrl('ids=' + r.id) + '" target="_blank" aria-label="' + T('تصدير PDF', 'Exporter en PDF') + '">' + A.ICONS.pdf + '</a></td></tr>'; }).join('') + '</tbody></table></div>'
          : '<p class="empty">' + T('لا توجد طلبات بعد. يظهر هنا كل تسجيل جديد فور وصوله.', 'Aucune réponse pour l’instant. Chaque inscription apparaîtra ici.') + '</p>') + '</section>';
    }
    var body = '<div class="legend-row"><span>' + A.chip('open') + T('ظاهر في الموقع ويقبل التسجيل', 'Visible et ouvert aux inscriptions') + '</span><span>' + A.chip('closed') + T('ظاهر في الموقع، والتسجيل متوقف', 'Visible, inscriptions fermées') + '</span><span>' + A.chip('hidden') + T('لا يراه الزوار', 'Invisible pour les visiteurs') + '</span></div>' +
      '<section class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + T('النموذج', 'Formulaire') + '</th><th>' + T('النوع', 'Type') + '</th><th>' + T('الحالة في الموقع', 'Statut sur le site') + '</th><th>' + T('في الرئيسية', 'Accueil') + '</th><th>' + T('الطلبات', 'Réponses') + '</th><th>' + T('إجراءات', 'Actions') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' + resp;
    A.layout('events', { title: T('النماذج والفعاليات', 'Formulaires & événements'), sub: T('دورات، طلبات وفعاليات بنماذج تسجيل تظهر في الموقع', 'Formations, demandes et événements avec formulaire d’inscription sur le site'), plainTitle: T('النماذج والفعاليات', 'Formulaires & événements'),
      actions: '<button class="btn btn-red" id="newForm">' + A.ICONS.plus + T('نموذج جديد', 'Nouveau formulaire') + '</button>', body: body });
    each('[data-seg]', function (b) { b.onclick = function () { var f = C.form(b.dataset.seg); f.status = b.dataset.v; A.log({ ar: 'غيّر حالة «' + C.tx(f.title, 'ar') + '» إلى ' + { open: 'مفتوح', closed: 'مغلق', hidden: 'مخفي' }[f.status], fr: 'a passé « ' + C.tx(f.title, 'fr') + ' » en ' + { open: 'ouvert', closed: 'fermé', hidden: 'masqué' }[f.status], en: '' }); C.save(); A.pages.forms(); }; });
    each('[data-home]', function (b) { b.onclick = function () { var f = C.form(b.dataset.home); f.showHome = !f.showHome; C.save(); A.pages.forms(); }; });
    each('[data-view]', function (b) { b.onclick = function () { S.sel = b.dataset.view; A.pages.forms(); }; });
    $('newForm').onclick = function () {
      var db = A.db(), id = C.uid('form'), L = C.L;
      var f = { id: id, kind: 'event', type: 'event', prefix: 'EVT', program: '', cover: null, title: L('نموذج جديد', 'Nouveau formulaire', 'New form'), desc: L('', '', ''), when: L('', '', ''), place: L('مقر الهيئة، جرجيس', 'Locaux du comité, Zarzis', 'Committee office, Zarzis'),
        status: 'hidden', showHome: false, deadline: '', capacity: 0, autoDeadline: true, autoFull: true, closedText: L('التسجيل مغلق.', 'Inscriptions closes.', 'Registration is closed.'),
        sections: [{ id: 's1', title: L('استمارة التسجيل', 'Formulaire d’inscription', 'Registration form') }],
        fields: [
          { id: C.uid('f'), sec: 's1', type: 'text', label: L('الاسم واللقب', 'Nom et prénom', 'Full name'), req: true, width: 'half', pdf: true, options: [], role: 'name' },
          { id: C.uid('f'), sec: 's1', type: 'tel', label: L('الهاتف', 'Téléphone', 'Phone'), req: false, width: 'half', pdf: true, options: [], role: 'phone' },
          { id: C.uid('f'), sec: 's1', type: 'email', label: L('البريد الإلكتروني', 'E-mail', 'Email'), req: true, width: 'full', pdf: true, options: [], role: 'email', locked: true, hint: L('نرسل إليه رسالة التأكيد', 'Nous y envoyons la confirmation', 'We send your confirmation here') }
        ],
        mail: { on: true, subject: L('تم استلام تسجيلك في «{اسم_النموذج}»', 'Votre inscription à « {formulaire} » est bien reçue', 'Your registration for “{form}” is confirmed'), body: L('مرحباً {الاسم}،\nشكراً لتسجيلك في «{اسم_النموذج}».\nرقم التسجيل: {رقم_الطلب}\nالموعد: {الموعد} — المكان: {المكان}', 'Bonjour {nom},\nMerci pour votre inscription à « {formulaire} ».\nNuméro : {numero}\nDate : {date} — Lieu : {lieu}', 'Hello {name},\nThank you for registering for “{form}”.\nNumber: {ref}\nDate: {date} — Place: {place}') },
        createdAt: new Date().toISOString() };
      db.forms.push(f); A.log({ ar: 'أنشأ نموذجاً جديداً', fr: 'a créé un nouveau formulaire', en: '' }); C.save(); location.hash = '#forms/' + id;
    };
  };

  /* ======================= FORM EDIT ======================= */
  A.state.fedit = { lang: 'ar', mlang: 'ar' };
  A.pages.formEdit = function (arg) {
    var parts = arg.split('/'), id = parts[0], focus = parts[1];
    var S = A.state.fedit, orig = C.form(id);
    if (!orig) { location.replace('#forms'); return; }
    if (!S.work || S.work.id !== id) S.work = A.clone(orig);
    var W = S.work, isVol = W.kind === 'volunteer', L = S.lang, ML = S.mlang;
    A.dirty = function () { var a = A.clone(W), b = A.clone(orig); delete a.fields; delete b.fields; delete a.sections; delete b.sections; return JSON.stringify(a) !== JSON.stringify(b); };
    var eff = C.effectiveStatus(W);
    var dir = L === 'ar' ? 'rtl' : 'ltr', mdir = ML === 'ar' ? 'rtl' : 'ltr';
    var info = isVol ? '' : '<section class="card"><div class="card-hd"><h2>' + T('المعلومات', 'Informations') + '</h2>' + A.langTabs(L, 'data-fl', [W.title, W.desc]) + '</div><div class="card-pad stack">' +
      '<div class="frow"><label class="f">' + T('النوع', 'Type') + '<select id="eType">' + Object.keys(A.FORM_TYPES).map(function (k) { return '<option value="' + k + '"' + (W.type === k ? ' selected' : '') + '>' + A.FORM_TYPES[k] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">' + T('البرنامج المرتبط', 'Programme lié') + '<select id="eProg"><option value="">' + T('بدون برنامج', 'Aucun') + '</option>' + A.db().programs.map(function (p) { return '<option value="' + p.id + '"' + (W.program === p.id ? ' selected' : '') + '>' + p.n + ' ' + esc(A.tl(p.title)) + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="f">' + T('العنوان', 'Titre') + ' (' + LBL[L] + ')<input type="text" data-tx="title" dir="' + dir + '" value="' + esc(W.title[L] || '') + '"></label>' +
      '<label class="f">' + T('الوصف', 'Description') + '<textarea rows="3" data-tx="desc" dir="' + dir + '">' + esc(W.desc[L] || '') + '</textarea></label>' +
      '<div class="frow"><label class="f">' + T('الموعد', 'Date et heure') + '<input type="text" data-tx="when" dir="' + dir + '" value="' + esc(W.when[L] || '') + '" placeholder="' + T('مثال: السبت 10 جانفي 2027، 9:00 – 16:00', 'Ex. : samedi 10 janvier 2027, 9h–16h') + '"></label>' +
      '<label class="f">' + T('المكان', 'Lieu') + '<input type="text" data-tx="place" dir="' + dir + '" value="' + esc(W.place[L] || '') + '"></label></div>' +
      '<div class="f">' + T('صورة الغلاف', 'Image de couverture') + '<div class="upload" id="eCover" role="button" tabindex="0">' + (W.cover ? '<img src="' + C.src(W.cover) + '" alt=""><button type="button" class="btn btn-sm rm" id="rmCover">' + T('إزالة', 'Retirer') + '</button>' : '<b>' + T('اضغط لرفع صورة', 'Cliquez pour ajouter une image') + '</b>') + '</div></div></div></section>';
    var fields = '<section class="card"><div class="card-hd"><h2>' + T('حقول الاستمارة', 'Champs du formulaire') + '</h2><a class="link" href="#builder/' + W.id + '">' + T('فتح في مُنشئ الاستمارات', 'Ouvrir dans l’éditeur') + ' ' + A.ARROW + '</a></div><div class="card-pad">' +
      W.fields.map(function (f) { return '<div class="fitem" style="cursor:default">' + (f.locked ? '<span class="lock">' + A.ICONS.lock + '</span>' : '') + '<span class="fl">' + esc(A.tl(f.label)) + (f.req ? '<span class="req"> *</span>' : '') + (f.locked ? ' <span class="small muted">' + T('ثابت: تُرسَل إليه رسالة التأكيد', 'fixe : reçoit la confirmation') + '</span>' : '') + '</span><span class="ty">' + A.TYPES[f.type][1] + '</span></div>'; }).join('') +
      '<p class="small muted" style="margin-top:10px">' + T('كل طلب يُصدَّر في ورقة A4 بتصميم استمارة التطوع نفسه، مع حقول هذا النموذج.', 'Chaque réponse s’exporte sur une fiche A4 au même modèle que le formulaire bénévole.') + '</p></div></section>';
    var modes = [['open', T('ظاهر — التسجيل مفتوح', 'Visible — inscriptions ouvertes'), T('يظهر في الموقع ويقبل التسجيل', 'Visible sur le site et ouvert')], ['closed', T('ظاهر — التسجيل مغلق', 'Visible — inscriptions closes'), T('يبقى ظاهراً مع رسالة الإغلاق، دون استمارة', 'Reste visible avec le message de clôture, sans formulaire')], ['hidden', T('مخفي', 'Masqué'), T('لا يراه الزوار، ويبقى محفوظاً في اللوحة', 'Invisible pour les visiteurs, conservé ici')]];
    var vis = isVol ? '' : '<section class="card"><div class="card-hd"><h2>' + T('الظهور في الموقع', 'Visibilité sur le site') + '</h2></div><div class="card-pad">' +
      modes.map(function (m) { return '<button type="button" class="mode" data-mode="' + m[0] + '" aria-pressed="' + (W.status === m[0]) + '"><span class="dot"></span><span><b>' + m[1] + '</b><span class="h">' + m[2] + '</span></span></button>'; }).join('') +
      (W.status === 'open' && eff === 'closed' ? '<div class="warn-box" style="margin-bottom:8px">' + T('التسجيل مغلق حالياً تلقائياً (انتهى الأجل أو اكتمل العدد).', 'Inscriptions fermées automatiquement (date limite passée ou complet).') + '</div>' : '') +
      '<div class="sw-row"><span>' + T('إظهار في الصفحة الرئيسية', 'Afficher sur l’accueil') + '</span><button type="button" class="switch" role="switch" id="eHome" aria-checked="' + !!W.showHome + '"></button></div>' +
      (A.can('site') ? '<div class="sw-row"><span>' + T('شريحة في الواجهة الرئيسية', 'Diapositive du bandeau d’accueil') + '<span class="small muted" style="display:block">' + T('تُنشر مباشرة · ترتيبها في «أقسام الموقع»', 'Publiée tout de suite · ordre dans « Sections du site »') + '</span></span><button type="button" class="switch" role="switch" id="eSlide" aria-checked="' + (A.db().settings.slides || []).some(function (x) { return x.type === 'activity' && x.form === W.id; }) + '"></button></div>' : '') +
      '<div class="lbl-sm" style="margin-top:12px">' + T('إغلاق التسجيل تلقائياً', 'Fermeture automatique') + '</div>' +
      '<div class="stack" style="gap:10px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="check"><input type="checkbox" id="eAD"' + (W.autoDeadline ? ' checked' : '') + '>' + T('في آخر أجل', 'À la date limite') + '</label><input type="date" class="inp" id="eDeadline" value="' + esc(W.deadline || '') + '" style="width:auto;flex:1" aria-label="' + T('آخر أجل', 'Date limite') + '"></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="check"><input type="checkbox" id="eAF"' + (W.autoFull ? ' checked' : '') + '>' + T('عند اكتمال العدد', 'Quand c’est complet') + '</label><input type="number" min="0" class="inp" id="eCap" value="' + (W.capacity || '') + '" placeholder="' + T('عدد الأماكن', 'Places') + '" style="width:120px" aria-label="' + T('عدد الأماكن', 'Nombre de places') + '"></div>' +
      '<label class="f">' + T('النص الظاهر عند الإغلاق', 'Message affiché à la clôture') + ' (' + LBL[L] + ')<input type="text" data-tx="closedText" dir="' + dir + '" value="' + esc(W.closedText[L] || '') + '"></label></div></div></section>';
    var VARS = ML === 'ar' ? ['{الاسم}', '{رقم_الطلب}', '{اسم_النموذج}', '{الموعد}', '{المكان}'] : ML === 'fr' ? ['{nom}', '{numero}', '{formulaire}', '{date}', '{lieu}'] : ['{name}', '{ref}', '{form}', '{date}', '{place}'];
    var mail = '<section class="card" id="mailCard"><div class="card-hd"><h2>' + T('رسالة التأكيد بالبريد', 'E-mail de confirmation') + '</h2><button type="button" class="switch" role="switch" id="eMail" aria-checked="' + !!W.mail.on + '" aria-label="' + T('إرسال رسالة التأكيد', 'Envoyer la confirmation') + '"></button></div>' +
      (W.mail.on ? '<div class="card-pad stack">' + A.langTabs(ML, 'data-ml', [W.mail.subject, W.mail.body]) +
        '<label class="f">' + T('الموضوع', 'Objet') + '<input type="text" id="mSubj" dir="' + mdir + '" value="' + esc(W.mail.subject[ML] || '') + '"></label>' +
        '<label class="f">' + T('نص الرسالة', 'Texte du message') + '<textarea rows="7" id="mBody" dir="' + mdir + '">' + esc(W.mail.body[ML] || '') + '</textarea></label>' +
        '<div class="vars"><span>' + T('إدراج:', 'Insérer :') + '</span>' + VARS.map(function (v) { return '<button type="button" data-var="' + v + '">' + v + '</button>'; }).join('') + '</div>' +
        (ML !== 'ar' && (!C.hasLang(W.mail.subject, ML) || !C.hasLang(W.mail.body, ML)) ? '<div class="info-box">' + T('إذا تُركت هذه النسخة فارغة تُرسَل الرسالة بالعربية.', 'Si cette version reste vide, le message part en arabe.') + '</div>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn btn-sm" id="mPrev">' + T('معاينة الرسالة', 'Aperçu') + '</button><button class="btn btn-sm" id="mTest">' + T('إرسال نسخة تجريبية إلى بريدي', 'M’envoyer un test') + '</button></div></div>'
        : '<div class="card-pad muted">' + T('لن يتلقى المسجّلون أي رسالة.', 'Les inscrits ne recevront aucun e-mail.') + '</div>') + '</section>';
    var numCard = '<section class="card"><div class="card-hd"><div><h2>' + T('ترقيم الطلبات', 'Numérotation des demandes') + '</h2><div class="sub">' + T('يظهر على الورقة المطبوعة وفي رسالة التأكيد', 'Affiché sur la fiche imprimée et dans l’e-mail') + '</div></div></div><div class="card-pad stack">' +
      '<label class="f">' + T('بادئة الرقم (حروف لاتينية)', 'Préfixe (lettres latines)') + '<input type="text" id="ePrefix" dir="ltr" maxlength="6" autocomplete="off" value="' + esc(W.prefix || '') + '" style="text-transform:uppercase;letter-spacing:.06em"></label>' +
      '<div class="small muted">' + T('الطلب القادم: ', 'Prochain numéro : ') + '<b dir="ltr" id="ePrefixEx" style="color:var(--ink)">' + esc(C.nextRef(W.prefix)) + '</b></div></div></section>';
    var chip = A.chip(eff);
    var preview = isVol ? '../volunteer.html' : '../event.html?id=' + encodeURIComponent(W.id) + '&preview=1';
    A.layout(isVol ? 'form' : 'events', {
      title: '<a href="' + (isVol ? '#builder/volunteer' : '#forms') + '" style="font-size:13px;font-weight:500;text-decoration:none;display:block;margin-bottom:4px">' + A.BACK + ' ' + (isVol ? T('استمارة التطوع', 'Formulaire bénévole') : T('النماذج والفعاليات', 'Formulaires & événements')) + '</a>' + esc(A.tl(W.title)) + (isVol ? '' : ' ' + chip),
      plainTitle: A.tl(W.title),
      sub: '<span id="dirtyNote"></span>',
      actions: '<a class="btn" href="' + preview + '" target="_blank">' + T('معاينة في الموقع', 'Aperçu') + '</a>' + (!isVol && A.user().role !== 'manager' || A.user().role === 'super' ? (isVol ? '' : '<button class="btn btn-danger" id="eDel">' + T('حذف', 'Supprimer') + '</button>') : '') + '<button class="btn btn-red" id="eSave">' + T('حفظ', 'Enregistrer') + '</button>',
      body: '<div class="cols"><div class="grow stack" style="gap:24px">' + info + fields + '</div><div class="aside">' + vis + numCard + mail + '</div></div>'
    });
    function rer() { A.pages.formEdit(arg); }
    function markDirty() { var n = $('dirtyNote'); if (n) n.innerHTML = '<b style="color:var(--warn)">● ' + T('تغييرات غير محفوظة', 'Modifications non enregistrées') + '</b>'; }
    if (A.dirty()) markDirty();
    if (focus === 'mail') setTimeout(function () { var m = $('mailCard'); if (m) m.scrollIntoView({ behavior: 'smooth' }); }, 60);
    each('[data-fl]', function (b) { b.onclick = function () { S.lang = b.dataset.fl; rer(); }; });
    each('[data-ml]', function (b) { b.onclick = function () { S.mlang = b.dataset.ml; rer(); }; });
    each('[data-tx]', function (inp) { inp.oninput = function () { W[inp.dataset.tx][L] = inp.value; markDirty(); }; });
    $('ePrefix').oninput = function () {
      var v = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (v !== this.value) this.value = v;
      if (v.length >= 2) { W.prefix = v; $('ePrefixEx').textContent = C.nextRef(v); this.removeAttribute('aria-invalid'); markDirty(); }
      else { this.setAttribute('aria-invalid', 'true'); $('ePrefixEx').textContent = T('حرفان على الأقل', '2 caractères minimum'); }
    };
    $('ePrefix').onblur = function () { if (this.value.length < 2) { this.value = W.prefix; $('ePrefixEx').textContent = C.nextRef(W.prefix); this.removeAttribute('aria-invalid'); } };
    if (!isVol) {
      $('eType').onchange = function () { W.type = this.value; if (['TRN', 'REQ', 'EVT'].indexOf(W.prefix) >= 0) W.prefix = { training: 'TRN', request: 'REQ', event: 'EVT' }[W.type]; markDirty(); rer(); };
      $('eProg').onchange = function () { W.program = this.value; markDirty(); };
      $('eCover').onclick = function (e) { if (e.target.id === 'rmCover') { W.cover = null; rer(); return; } A.pickImage(function (url) { W.cover = url; rer(); }); };
      each('[data-mode]', function (b) { b.onclick = function () { W.status = b.dataset.mode; rer(); }; });
      $('eHome').onclick = function () { W.showHome = !W.showHome; rer(); };
      if ($('eSlide')) $('eSlide').onclick = function () {
        var db = A.db(), sl = db.settings.slides = db.settings.slides || [], has = sl.some(function (x) { return x.type === 'activity' && x.form === W.id; });
        if (has) db.settings.slides = sl.filter(function (x) { return !(x.type === 'activity' && x.form === W.id); });
        else sl.unshift({ id: 'sl' + C.uid(), type: 'activity', on: true, form: W.id, image: null, title: C.L('', '', ''), text: C.L('', '', ''), btn1: C.L('', '', '') });
        if (C.save()) A.toast(has ? T('أُزيلت الشريحة من الواجهة الرئيسية', 'Diapositive retirée de l’accueil') : (W.status === 'hidden' ? T('أُضيفت الشريحة، وستظهر عندما تجعل النشاط ظاهراً', 'Diapositive ajoutée : elle apparaîtra quand l’activité sera visible') : T('أُضيفت كأول شريحة في الواجهة الرئيسية', 'Ajoutée en première diapositive de l’accueil')));
        rer();
      };
      $('eAD').onchange = function () { W.autoDeadline = this.checked; markDirty(); };
      $('eAF').onchange = function () { W.autoFull = this.checked; markDirty(); };
      $('eDeadline').onchange = function () { W.deadline = this.value; markDirty(); };
      $('eCap').oninput = function () { W.capacity = Math.max(0, parseInt(this.value, 10) || 0); markDirty(); };
    }
    $('eMail').onclick = function () { W.mail.on = !W.mail.on; rer(); };
    if (W.mail.on) {
      $('mSubj').oninput = function () { W.mail.subject[ML] = this.value; markDirty(); };
      $('mBody').oninput = function () { W.mail.body[ML] = this.value; markDirty(); };
      each('[data-var]', function (b) { b.onclick = function () { var ta = $('mBody'), s = ta.selectionStart, e = ta.selectionEnd; ta.value = ta.value.slice(0, s) + b.dataset.var + ta.value.slice(e); W.mail.body[ML] = ta.value; ta.focus(); ta.selectionStart = ta.selectionEnd = s + b.dataset.var.length; markDirty(); }; });
      var sample = function (to) {
        var r = { id: 'sample', ref: W.prefix + '-0042', data: {} };
        W.fields.forEach(function (f) { if (f.role === 'name') r.data[f.id] = ML === 'ar' ? 'سارة بن صالح' : 'Sarra Ben Salah'; if (f.role === 'firstName') r.data[f.id] = ML === 'ar' ? 'سارة' : 'Sarra'; if (f.role === 'lastName') r.data[f.id] = ML === 'ar' ? 'بن صالح' : 'Ben Salah'; if (f.role === 'email') r.data[f.id] = to || 'sarra@example.com'; });
        var tmp = A.clone(W); var keep = tmp.mail.subject.ar; if (!C.hasLang(tmp.mail.subject, ML)) tmp.mail.subject[ML] = ''; tmp.mail.subject.ar = keep;
        var m = C.buildMail(tmp, r, ML, to); return m;
      };
      $('mPrev').onclick = function () { A.modal(T('معاينة الرسالة', 'Aperçu de l’e-mail'), A.mailPreview(sample()), null, true); };
      $('mTest').onclick = function () { var u = A.user(), m = sample(u.email); m.test = true; m.formId = W.id; m.responseId = null; m.ref = ''; A.db().outbox.push(m); C.save(); A.toast(T('أُضيفت نسخة تجريبية إلى صندوق الإرسال', 'Test ajouté à la boîte d’envoi')); };
    }
    $('eSave').onclick = function () {
      if (!C.hasLang(W.title, 'ar')) { A.toast(T('العنوان بالعربية إجباري', 'Le titre en arabe est obligatoire')); return; }
      var db = A.db(), i = db.forms.findIndex(function (f) { return f.id === W.id; });
      var keepFields = db.forms[i].fields, keepSecs = db.forms[i].sections;
      db.forms[i] = A.clone(W); db.forms[i].fields = keepFields; db.forms[i].sections = keepSecs; db.forms[i].updatedAt = new Date().toISOString(); db.forms[i].updatedBy = A.user().id;
      A.log({ ar: 'حفظ إعدادات «' + C.tx(W.title, 'ar') + '»', fr: 'a enregistré « ' + C.tx(W.title, 'fr') + ' »', en: '' });
      C.save(); S.work = null; A.dirty = null; A.toast(T('تم الحفظ', 'Enregistré')); rer();
    };
    var ed = $('eDel'); if (ed) ed.onclick = function () {
      var n = C.responsesOf(W.id).length;
      A.confirm(T('حذف النموذج', 'Supprimer le formulaire'), T('سيُحذف النموذج' + (n ? ' و' + n + ' طلبات مرتبطة به' : '') + ' نهائياً. للإخفاء فقط اختر «مخفي».', 'Le formulaire' + (n ? ' et ses ' + n + ' réponses' : '') + ' seront supprimés définitivement. Pour simplement le cacher, choisissez « Masqué ».'), T('حذف', 'Supprimer'), function () {
        var db = A.db(); db.forms = db.forms.filter(function (f) { return f.id !== W.id; }); db.responses = db.responses.filter(function (r) { return r.formId !== W.id; }); db.settings.slides = (db.settings.slides || []).filter(function (x) { return x.form !== W.id; }); C.save(); S.work = null; A.dirty = null; location.hash = '#forms';
      }, true);
    };
  };

  /* ======================= SITE SECTIONS ======================= */
  A.state.site = { tab: 'home', lang: 'ar', open: { hero: true }, custom: {} };
  A.pages.site = function () {
    var S = A.state.site, d = A.db();
    if (!S.work) S.work = { settings: A.clone(d.settings), programs: A.clone(d.programs) };
    var W = S.work, st = W.settings, L = S.lang, dir = L === 'ar' ? 'rtl' : 'ltr';
    function changes() { var n = 0; if (JSON.stringify(st) !== JSON.stringify(d.settings)) n++; if (JSON.stringify(W.programs) !== JSON.stringify(d.programs)) n++; return n; }
    A.dirty = function () { return changes() > 0; };
    function inp(path, label, opts) { opts = opts || {}; var v = get(path), ph = opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : ''; return '<label class="f"><span>' + label + (opts.l === false ? '' : ' <span class="muted small">(' + LBL[L] + ')</span>') + '</span>' + (opts.area ? '<textarea rows="' + (opts.rows || 3) + '" data-path="' + path + '" dir="' + (opts.l === false ? 'auto' : dir) + '"' + ph + '>' + esc(v || '') + '</textarea>' : '<input type="' + (opts.type || 'text') + '" data-path="' + path + '" dir="' + (opts.l === false ? (opts.ltr ? 'ltr' : 'auto') : dir) + '" value="' + esc(v || '') + '"' + ph + '>') + '</label>'; }
    function get(path) { var p = path.split('.'), o = W; for (var i = 0; i < p.length; i++) { o = o[p[i] === '$L' ? L : p[i]]; if (o == null) return ''; } return o; }
    function set(path, v) { var p = path.split('.'), o = W; for (var i = 0; i < p.length - 1; i++) o = o[p[i] === '$L' ? L : p[i]]; o[p[p.length - 1] === '$L' ? L : p[p.length - 1]] = v; }
    function pic(path, label) { var v = get(path); return '<div class="pic"><span class="lbl-sm" style="margin:0">' + label + '</span><div class="upload" data-pic="' + path + '" role="button" tabindex="0" style="min-height:140px">' + (v ? '<img src="' + C.src(v) + '" alt=""><button type="button" class="btn btn-sm rm" data-rmpic="' + path + '">' + T('إزالة', 'Retirer') + '</button>' : '<b>' + T('اضغط لرفع صورة', 'Cliquez pour ajouter') + '</b>') + '</div></div>'; }
    var NAMES = { hero: [T('الواجهة الرئيسية (شرائح)', 'Bandeau principal (diapositives)'), T('شرائح تتغيّر تلقائياً. الشريحة رسالة بأزرار، أو نشاط بالتسجيل يأخذ استمارته من «النماذج والفعاليات».', 'Diapositives qui défilent : un message avec boutons, ou une activité avec son formulaire d’inscription.')], events: [T('فعاليات وطلبات', 'Activités et demandes'), T('يُملأ تلقائياً بالنماذج المفعّل فيها «إظهار في الرئيسية»', 'Rempli automatiquement avec les formulaires « affichés sur l’accueil »')], news: [T('آخر الأخبار', 'Dernières actualités'), T('يُملأ تلقائياً من قسم الأخبار', 'Rempli automatiquement depuis les actualités')], programs: [T('برامجنا', 'Nos programmes'), T('6 بطاقات — تُعدَّل من تبويب «برامجنا»', '6 cartes — modifiables dans l’onglet « Nos programmes »')], principles: [T('المبادئ الأساسية السبعة', 'Les sept Principes'), T('نص ثابت مع زر «من نحن»', 'Texte fixe avec bouton « Qui sommes-nous »')], cta: [T('دعوة للتطوع', 'Appel aux bénévoles'), T('العنوان، النص، الزر', 'Titre, texte, bouton')], contact: [T('اتصل بنا', 'Contact'), T('الخريطة ونموذج الرسائل — المعلومات من العمود الجانبي', 'Plan et formulaire — coordonnées dans la colonne de droite')] };
    var evForms = d.forms.filter(function (f) { return f.kind === 'event'; });
    var LINKS = [['volunteer.html', T('استمارة التطوع', 'Formulaire bénévole')], ['about.html', T('من نحن', 'Qui sommes-nous')], ['programs.html', T('برامجنا', 'Nos programmes')], ['news.html', T('الأخبار', 'Actualités')], ['index.html#contact', T('اتصل بنا', 'Contact')]]
      .concat(evForms.map(function (f) { return ['event.html?id=' + f.id, T('نشاط: ', 'Activité : ') + A.tl(f.title)]; }))
      .concat(d.news.filter(function (n) { return n.status !== 'draft'; }).slice(0, 12).map(function (n) { return ['article.html?id=' + n.id, T('خبر: ', 'Article : ') + A.tl(n.title)]; }));
    function linkSel(k, which) {
      var key = k + '_' + which, v = st.slides[k]['link' + which] || '', known = LINKS.some(function (o) { return o[0] === v; }), custom = S.custom[key] || (v && !known);
      return '<label class="f">' + T('يفتح', 'Ouvre') + '<select data-sllink="' + k + '.' + which + '">' + LINKS.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (!custom && o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') +
        '<option value="__custom"' + (custom ? ' selected' : '') + '>' + T('رابط آخر…', 'Autre lien…') + '</option></select></label>' +
        (custom ? inp('settings.slides.' + k + '.link' + which, T('الرابط', 'Lien'), { l: false, ltr: true, ph: 'https://…' }) : '');
    }
    function slideState(sl) {
      if (sl.type !== 'activity') return A.chip('draft', T('رسالة', 'Message'));
      var f = C.form(sl.form);
      if (!f) return A.chip('refused', T('النشاط محذوف', 'Activité supprimée'));
      var eff = f.status === 'hidden' ? 'hidden' : C.effectiveStatus(f);
      return A.chip('editor', T('نشاط', 'Activité')) + ' ' + (eff === 'open' ? A.chip('open', T('التسجيل مفتوح', 'Inscriptions ouvertes')) : eff === 'closed' ? A.chip('closed', T('التسجيل مغلق', 'Inscriptions closes')) : A.chip('hidden', T('النشاط مخفي — لن تظهر الشريحة', 'Activité masquée — non affichée')));
    }
    function slidesEditor() {
      var secsOpt = [[5, T('5 ثوانٍ', '5 s')], [7, T('7 ثوانٍ', '7 s')], [10, T('10 ثوانٍ', '10 s')], [0, T('بدون تمرير تلقائي', 'Pas de défilement auto')]];
      return '<div class="sitesec-bd" style="flex-direction:column;gap:10px">' +
        '<div class="sl-top"><span>' + T('كل شريحة تبقى', 'Durée par diapositive') + '</span><select data-path="settings.slideSeconds" data-num="1" style="width:auto">' + secsOpt.map(function (o) { return '<option value="' + o[0] + '"' + ((+st.slideSeconds || 0) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        (st.slides.length ? '' : '<div class="info-box">' + T('لا توجد شرائح. أضف شريحة ليظهر القسم في الموقع.', 'Aucune diapositive : ajoutez-en une pour afficher le bandeau.') + '</div>') +
        st.slides.map(function (sl, k) {
          var f = sl.type === 'activity' ? C.form(sl.form) : null, img = sl.image || (f && f.cover), op = S.open['sl_' + sl.id];
          var title = A.tl(sl.title) || (f ? A.tl(f.title) : '') || T('بدون عنوان', 'Sans titre');
          var hd = '<div class="sl-hd"><span class="mv-btns"><button type="button" data-slmv="' + k + '.-1"' + (k ? '' : ' disabled') + ' aria-label="' + T('نقل للأعلى', 'Monter') + '">' + A.ICONS.up + '</button><button type="button" data-slmv="' + k + '.1"' + (k < st.slides.length - 1 ? '' : ' disabled') + ' aria-label="' + T('نقل للأسفل', 'Descendre') + '">' + A.ICONS.down + '</button></span>' +
            '<span class="sl-thumb">' + (img ? '<img src="' + C.src(img) + '" alt="">' : '') + '</span><div class="grow" style="min-width:0"><b class="sl-t">' + esc(title) + '</b><div class="sl-st">' + slideState(sl) + '</div></div>' +
            '<button class="btn btn-sm btn-ghost" data-toggle="sl_' + sl.id + '">' + (op ? T('إغلاق', 'Fermer') : T('تعديل', 'Modifier')) + '</button>' +
            '<button type="button" class="switch" role="switch" data-slon="' + k + '" aria-checked="' + !!sl.on + '" aria-label="' + T('إظهار الشريحة', 'Afficher la diapositive') + '"></button>' +
            '<button type="button" class="icon-btn" data-sldel="' + k + '" aria-label="' + T('حذف الشريحة', 'Supprimer la diapositive') + '">' + A.ICONS.x + '</button></div>';
          var bd = '';
          if (op && sl.type === 'activity') {
            bd = '<div class="sl-bd"><div class="grow"><label class="f">' + T('النشاط', 'Activité') + '<select data-slform="' + k + '">' + evForms.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sl.form ? ' selected' : '') + '>' + esc(A.tl(x.title)) + (x.status === 'hidden' ? ' — ' + T('مخفي', 'masqué') : '') + '</option>'; }).join('') + '</select></label>' +
              '<div class="info-box">' + T('العنوان والنص والموعد والمكان وعدد الأماكن تُؤخذ تلقائياً من النشاط، والزر يفتح استمارته. اكتب هنا فقط إن أردت نصاً مختلفاً في الشريحة.', 'Titre, texte, date, lieu et places viennent de l’activité ; le bouton ouvre son formulaire. Remplissez ces champs seulement pour un texte différent.') + (f ? ' <a href="#forms/' + f.id + '">' + T('تعديل النشاط', 'Modifier l’activité') + ' ' + A.ARROW + '</a>' : '') + '</div>' +
              inp('settings.slides.' + k + '.title.$L', T('العنوان', 'Titre'), { ph: f ? A.tl(f.title) : '' }) + inp('settings.slides.' + k + '.text.$L', T('النص', 'Texte'), { area: true, rows: 2, ph: f ? A.tl(f.desc) : '' }) +
              inp('settings.slides.' + k + '.btn1.$L', T('نص الزر', 'Texte du bouton'), { ph: f && f.type === 'request' ? T('قدّم طلبك', 'Déposer une demande') : T('سجّل الآن', 'S’inscrire') }) + '</div>' +
              '<div class="pic"><span class="lbl-sm" style="margin:0">' + T('الصورة', 'Image') + '</span><div class="upload" data-pic="settings.slides.' + k + '.image" role="button" tabindex="0" style="min-height:140px">' +
              (sl.image ? '<img src="' + C.src(sl.image) + '" alt=""><button type="button" class="btn btn-sm rm" data-rmpic="settings.slides.' + k + '.image">' + T('إزالة', 'Retirer') + '</button>' : f && f.cover ? '<img src="' + C.src(f.cover) + '" alt=""><span class="upl-note">' + T('صورة النشاط · اضغط للتغيير', 'Image de l’activité · cliquer pour changer') + '</span>' : '<b>' + T('اضغط لرفع صورة', 'Cliquez pour ajouter') + '</b>') + '</div></div></div>';
          } else if (op) {
            bd = '<div class="sl-bd"><div class="grow">' + inp('settings.slides.' + k + '.title.$L', T('العنوان الكبير', 'Grand titre')) + inp('settings.slides.' + k + '.text.$L', T('النص', 'Texte'), { area: true }) +
              '<div class="frow">' + inp('settings.slides.' + k + '.btn1.$L', T('الزر الأول', 'Bouton 1'), { ph: T('اتركه فارغاً لإخفائه', 'Vide = pas de bouton') }) + '<div class="f">' + linkSel(k, 1) + '</div></div>' +
              '<div class="frow">' + inp('settings.slides.' + k + '.btn2.$L', T('الزر الثاني', 'Bouton 2'), { ph: T('اتركه فارغاً لإخفائه', 'Vide = pas de bouton') }) + '<div class="f">' + linkSel(k, 2) + '</div></div></div>' +
              pic('settings.slides.' + k + '.image', T('الصورة', 'Image')) + '</div>';
          }
          return '<div class="sl-item' + (sl.on ? '' : ' off') + '">' + hd + bd + '</div>';
        }).join('') +
        '<div class="sl-add"><button type="button" class="btn btn-sm" data-addslide="message">+ ' + T('شريحة رسالة', 'Diapositive message') + '</button><button type="button" class="btn btn-sm" data-addslide="activity"' + (evForms.length ? '' : ' disabled') + '>+ ' + T('شريحة نشاط بالتسجيل', 'Diapositive activité') + '</button></div></div>';
    }
    var tabBody = '';
    if (S.tab === 'home') {
      tabBody = '<p class="muted" style="margin-bottom:12px">' + T('غيّر ترتيب الأقسام بالأسهم، واستعمل المفتاح لإخفاء قسم أو إظهاره.', 'Réordonnez les sections avec les flèches et masquez-les avec l’interrupteur.') + '</p>' + st.sections.map(function (sec, i) {
        var nm = NAMES[sec.key], open = S.open[sec.key], editable = ['hero', 'cta', 'news'].indexOf(sec.key) >= 0;
        var bd = '';
        if (open && sec.key === 'hero') bd = slidesEditor();
        if (open && sec.key === 'cta') bd = '<div class="sitesec-bd"><div class="grow">' + inp('settings.cta.title.$L', T('العنوان', 'Titre')) + inp('settings.cta.text.$L', T('النص', 'Texte'), { area: true, rows: 2 }) + inp('settings.cta.btn.$L', T('الزر', 'Bouton')) + '</div></div>';
        if (open && sec.key === 'news') bd = '<div class="sitesec-bd"><label class="f" style="max-width:200px">' + T('عدد الأخبار المعروضة', 'Nombre d’actualités') + '<select data-path="settings.newsCount" data-num="1"><option' + (st.newsCount == 4 ? ' selected' : '') + '>4</option><option' + (st.newsCount == 6 ? ' selected' : '') + '>6</option></select></label></div>';
        var link = sec.key === 'events' ? '<a class="link" href="#forms">' + T('إدارة', 'Gérer') + ' ' + A.ARROW + '</a>' : sec.key === 'programs' ? '<button class="link" data-tab="programs">' + T('تعديل', 'Modifier') + '</button>' : '';
        return '<div class="card sitesec' + (sec.on ? '' : ' off') + '"><div class="sitesec-hd"><span class="mv-btns"><button type="button" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="' + T('نقل للأعلى', 'Monter') + '">' + A.ICONS.up + '</button><button type="button" data-dn="' + i + '"' + (i < st.sections.length - 1 ? '' : ' disabled') + ' aria-label="' + T('نقل للأسفل', 'Descendre') + '">' + A.ICONS.down + '</button></span><span class="n num">0' + (i + 1) + '</span><div class="grow"><h2>' + nm[0] + '</h2>' + (nm[1] ? '<div class="d">' + nm[1] + '</div>' : '') + '</div>' + link +
          (editable ? '<button class="btn btn-sm btn-ghost" data-toggle="' + sec.key + '">' + (open ? T('إغلاق', 'Fermer') : T('تعديل', 'Modifier')) + '</button>' : '') + '<button type="button" class="switch" role="switch" data-on="' + i + '" aria-checked="' + sec.on + '" aria-label="' + T('إظهار القسم', 'Afficher la section') + '"></button></div>' + bd + '</div>';
      }).join('');
    } else if (S.tab === 'about') {
      var a = st.about;
      tabBody = '<div class="card sitesec"><div class="sitesec-hd"><h2>' + T('التقديم', 'Présentation') + '</h2></div><div class="sitesec-bd"><div class="grow">' + inp('settings.about.intro.$L', T('نص التقديم', 'Texte de présentation'), { area: true, rows: 4 }) + '</div>' + pic('settings.about.image', T('صورة جماعية', 'Photo de groupe')) + '</div></div>' +
        '<div class="card sitesec"><div class="sitesec-hd"><h2 class="grow">' + T('مسيرتنا', 'Notre histoire') + '</h2><button class="btn btn-sm" data-addrow="timeline">+ ' + T('إضافة محطة', 'Ajouter une étape') + '</button></div><div class="sitesec-bd" style="flex-direction:column">' +
        a.timeline.map(function (x, k) { return '<div style="display:grid;grid-template-columns:120px 1fr auto;gap:8px;align-items:start"><input class="inp" data-path="settings.about.timeline.' + k + '.year.$L" value="' + esc(x.year[L] || '') + '" dir="' + dir + '" aria-label="' + T('السنة', 'Année') + '"><input class="inp" data-path="settings.about.timeline.' + k + '.text.$L" value="' + esc(x.text[L] || '') + '" dir="' + dir + '" aria-label="' + T('النص', 'Texte') + '"><button class="icon-btn" data-delrow="timeline.' + k + '" aria-label="' + T('حذف', 'Supprimer') + '">' + A.ICONS.x + '</button></div>'; }).join('') + '</div></div>' +
        '<div class="card sitesec"><div class="sitesec-hd"><div class="grow"><h2>' + T('فريق الهيئة', 'L’équipe') + '</h2><div class="d">' + T('أعضاء الهيئة المديرة كما يظهرون في صفحة «من نحن»', 'Les membres du bureau affichés dans « Qui sommes-nous »') + '</div></div><button class="btn btn-sm" data-addrow="team">+ ' + T('إضافة عضو', 'Ajouter un membre') + '</button></div><div class="sitesec-bd" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">' +
        a.team.map(function (m, k) { return '<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px"><div class="upload" data-pic="settings.about.team.' + k + '.photo" style="min-height:120px">' + (m.photo ? '<img src="' + C.src(m.photo) + '" alt=""><button type="button" class="btn btn-sm rm" data-rmpic="settings.about.team.' + k + '.photo">' + T('إزالة', 'Retirer') + '</button>' : '<b>' + T('صورة', 'Photo') + '</b>') + '</div><input class="inp" data-path="settings.about.team.' + k + '.name.$L" value="' + esc(m.name[L] || '') + '" dir="' + dir + '" aria-label="' + T('الاسم', 'Nom') + '" placeholder="' + T('الاسم واللقب', 'Nom') + '"><input class="inp" data-path="settings.about.team.' + k + '.role.$L" value="' + esc(m.role[L] || '') + '" dir="' + dir + '" aria-label="' + T('المهمة', 'Fonction') + '" placeholder="' + T('المهمة', 'Fonction') + '"><div style="display:flex;justify-content:space-between"><span class="mv-btns"><button type="button" data-mvrow="team.' + k + '.-1"' + (k ? '' : ' disabled') + '>' + A.ICONS.up + '</button><button type="button" data-mvrow="team.' + k + '.1"' + (k < a.team.length - 1 ? '' : ' disabled') + '>' + A.ICONS.down + '</button></span><button class="btn btn-sm btn-danger" data-delrow="team.' + k + '">' + T('حذف', 'Supprimer') + '</button></div></div>'; }).join('') + '</div></div>';
    } else if (S.tab === 'programs') {
      tabBody = W.programs.map(function (p, k) {
        var open = S.open['p' + k];
        return '<div class="card sitesec"><div class="sitesec-hd"><span class="n num">' + p.n + '</span><h2 class="grow">' + esc(A.tl(p.title)) + '</h2><button class="btn btn-sm btn-ghost" data-toggle="p' + k + '">' + (open ? T('إغلاق', 'Fermer') : T('تعديل', 'Modifier')) + '</button></div>' +
          (open ? '<div class="sitesec-bd"><div class="grow">' + inp('programs.' + k + '.title.$L', T('الاسم', 'Nom')) + inp('programs.' + k + '.short.$L', T('وصف قصير (بطاقة الرئيسية)', 'Description courte (carte d’accueil)'), { area: true, rows: 2 }) + inp('programs.' + k + '.long.$L', T('وصف الصفحة', 'Description de la page'), { area: true, rows: 3 }) +
            '<label class="f"><span>' + T('الأنشطة (سطر لكل نشاط)', 'Activités (une par ligne)') + ' <span class="muted small">(' + LBL[L] + ')</span></span><textarea rows="4" data-bullets="' + k + '" dir="' + dir + '">' + esc((p.bullets[L] || []).join('\n')) + '</textarea></label></div>' + pic('programs.' + k + '.image', T('الصورة', 'Image')) + '</div>' : '') + '</div>';
      }).join('');
    } else if (S.tab === 'volunteer') {
      tabBody = '<div class="card sitesec"><div class="sitesec-hd"><div class="grow"><h2>' + T('كيف يتم الانضمام؟', 'Comment nous rejoindre ?') + '</h2><div class="d">' + T('الخطوات الثلاث في الإطار الأحمر', 'Les trois étapes du cadre rouge') + '</div></div></div><div class="sitesec-bd"><div class="grow">' +
        st.volunteerPage.steps.map(function (s, k) { return inp('settings.volunteerPage.steps.' + k + '.$L', T('الخطوة ', 'Étape ') + (k + 1)); }).join('') + inp('settings.volunteerPage.privacy.$L', T('ملاحظة حماية المعطيات', 'Note sur les données personnelles'), { area: true, rows: 2 }) +
        '<div class="info-box">' + T('حقول الاستمارة نفسها تُعدَّل من «استمارة التطوع».', 'Les champs du formulaire se modifient dans « Formulaire bénévole ».') + ' <a href="#builder/volunteer">' + T('فتح', 'Ouvrir') + ' ' + A.ARROW + '</a></div></div></div></div>';
    }
    var c = st.contact;
    var aside = '<section class="card"><div class="card-hd"><div><h2>' + T('معلومات الاتصال', 'Coordonnées') + '</h2><div class="sub">' + T('تظهر في التذييل وفي قسم «اتصل بنا» بكل اللغات', 'Affichées dans le pied de page et la rubrique Contact') + '</div></div></div><div class="card-pad stack">' +
      inp('settings.contact.address.$L', T('العنوان', 'Adresse')) + inp('settings.contact.phone', T('الهاتف', 'Téléphone'), { l: false, ltr: true, type: 'tel' }) + inp('settings.contact.email', T('البريد الإلكتروني', 'E-mail'), { l: false, ltr: true, type: 'email' }) +
      inp('settings.contact.hours.$L', T('أوقات الاستقبال', 'Horaires')) + inp('settings.contact.facebook', T('رابط فيسبوك', 'Lien Facebook'), { l: false, ltr: true, type: 'url' }) + inp('settings.contact.instagram', T('رابط إنستغرام', 'Lien Instagram'), { l: false, ltr: true, type: 'url' }) + inp('settings.contact.maps', T('رابط الموقع على Google Maps', 'Lien Google Maps'), { l: false, ltr: true, type: 'url' }) + '</div></section>';
    var tabs = [['home', T('الرئيسية', 'Accueil')], ['about', T('من نحن والفريق', 'Qui sommes-nous & équipe')], ['programs', T('برامجنا', 'Nos programmes')], ['volunteer', T('صفحة التطوع', 'Page bénévolat')]];
    var n = changes();
    A.layout('site', {
      title: T('أقسام الموقع', 'Sections du site'), plainTitle: T('أقسام الموقع', 'Sections du site'),
      sub: '<span id="dirtyNote">' + (n ? '<b style="color:var(--warn)">' + T('تغييرات غير منشورة', 'Modifications non publiées') + '</b>' : T('كل التغييرات منشورة', 'Tout est publié')) + '</span> · ' + T('آخر نشر ', 'Dernière publication ') + A.rel(d.settings.lastPublish),
      actions: A.langTabs(L, 'data-sl') + '<a class="btn" href="../index.html" target="_blank">' + T('معاينة', 'Aperçu') + '</a><button class="btn btn-red" id="sPub">' + T('نشر التغييرات', 'Publier les modifications') + '</button>',
      body: '<div class="tabs" role="tablist" aria-label="' + T('الصفحة', 'Page') + '">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="cols"><div class="grow">' + tabBody + '</div><div class="aside">' + aside + '</div></div>'
    });
    function rer() { A.pages.site(); }
    function markDirty() { var el = $('dirtyNote'); if (el) el.innerHTML = '<b style="color:var(--warn)">' + T('تغييرات غير منشورة', 'Modifications non publiées') + '</b>'; }
    each('[data-tab]', function (b) { b.onclick = function () { S.tab = b.dataset.tab; rer(); }; });
    each('[data-sl]', function (b) { b.onclick = function () { S.lang = b.dataset.sl; rer(); }; });
    each('[data-toggle]', function (b) { b.onclick = function () { S.open[b.dataset.toggle] = !S.open[b.dataset.toggle]; rer(); }; });
    each('[data-path]', function (el) { var h = function () { set(el.dataset.path, el.dataset.num ? +el.value : el.value); markDirty(); }; el.oninput = h; el.onchange = h; });
    each('[data-bullets]', function (el) { el.oninput = function () { W.programs[+el.dataset.bullets].bullets[L] = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); markDirty(); }; });
    each('[data-on]', function (b) { b.onclick = function () { var s = st.sections[+b.dataset.on]; s.on = !s.on; rer(); }; });
    each('[data-up]', function (b) { b.onclick = function () { var i = +b.dataset.up, x = st.sections.splice(i, 1)[0]; st.sections.splice(i - 1, 0, x); rer(); }; });
    each('[data-dn]', function (b) { b.onclick = function () { var i = +b.dataset.dn, x = st.sections.splice(i, 1)[0]; st.sections.splice(i + 1, 0, x); rer(); }; });
    each('[data-pic]', function (el) { el.onclick = function (e) { var rm = e.target.closest('[data-rmpic]'); if (rm) { set(rm.dataset.rmpic, null); rer(); return; } A.pickImage(function (url) { set(el.dataset.pic, url); rer(); }); }; });
    each('[data-slon]', function (b) { b.onclick = function () { var x = st.slides[+b.dataset.slon]; x.on = !x.on; rer(); }; });
    each('[data-slmv]', function (b) { b.onclick = function () { var p = b.dataset.slmv.split('.'), i = +p[0], j = i + (+p[1]), x = st.slides[i]; st.slides[i] = st.slides[j]; st.slides[j] = x; rer(); }; });
    each('[data-sldel]', function (b) { b.onclick = function () { st.slides.splice(+b.dataset.sldel, 1); rer(); }; });
    each('[data-slform]', function (el) { el.onchange = function () { st.slides[+el.dataset.slform].form = el.value; rer(); }; });
    each('[data-sllink]', function (el) { el.onchange = function () { var p = el.dataset.sllink.split('.'), key = p[0] + '_' + p[1]; if (el.value === '__custom') { S.custom[key] = true; st.slides[+p[0]]['link' + p[1]] = ''; } else { S.custom[key] = false; st.slides[+p[0]]['link' + p[1]] = el.value; } rer(); }; });
    each('[data-addslide]', function (b) { b.onclick = function () {
      var Lx = C.L, id = 'sl' + C.uid(), act = b.dataset.addslide === 'activity';
      var pickF = evForms.filter(function (f) { return f.status !== 'hidden'; })[0] || evForms[0];
      st.slides.push(act ? { id: id, type: 'activity', on: true, form: pickF ? pickF.id : '', image: null, title: Lx('', '', ''), text: Lx('', '', ''), btn1: Lx('', '', '') }
        : { id: id, type: 'message', on: true, image: null, title: Lx('', '', ''), text: Lx('', '', ''), btn1: Lx('', '', ''), link1: 'volunteer.html', btn2: Lx('', '', ''), link2: '' });
      S.open['sl_' + id] = true; S.open.hero = true; rer();
    }; });
    each('[data-addrow]', function (b) { b.onclick = function () { var Lx = C.L; if (b.dataset.addrow === 'timeline') st.about.timeline.push({ year: Lx('', '', ''), text: Lx('', '', '') }); else st.about.team.push({ name: Lx('', '', ''), role: Lx('', '', ''), photo: null }); rer(); }; });
    each('[data-delrow]', function (b) { b.onclick = function () { var p = b.dataset.delrow.split('.'); st.about[p[0]].splice(+p[1], 1); rer(); }; });
    each('[data-mvrow]', function (b) { b.onclick = function () { var p = b.dataset.mvrow.split('.'), arr = st.about[p[0]], i = +p[1], j = i + (+p[2]); var x = arr[i]; arr[i] = arr[j]; arr[j] = x; rer(); }; });
    $('sPub').onclick = function () {
      var db = A.db(); st.lastPublish = new Date().toISOString();
      db.settings = A.clone(st); db.programs = A.clone(W.programs);
      A.log({ ar: 'نشر تغييرات أقسام الموقع', fr: 'a publié des modifications du site', en: '' });
      if (C.save()) { S.work = null; A.dirty = null; A.toast(T('نُشرت التغييرات في الموقع', 'Modifications publiées')); rer(); }
    };
  };
})();
