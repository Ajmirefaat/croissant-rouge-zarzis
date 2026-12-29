/* Croissant-Rouge Zarzis — A4 sheets (one per application / registration), printed or saved as PDF from the browser */
(function () {
  'use strict';
  var A = window.ADM, C = window.CRZ, esc = C.esc, T = A.T;
  if (document.body.getAttribute('data-page') !== 'print') return;
  var params = new URLSearchParams(location.search);

  function bi(o, sep) { var ar = C.tx(o, 'ar'), fr = o && o.fr; return esc(ar) + (fr && fr !== ar ? (sep || ' / ') + '<span dir="ltr">' + esc(fr) + '</span>' : ''); }
  function val(f, v) {
    if (v == null || v === '') return '';
    if (f.type === 'radio' || f.type === 'select') { var o = f.options[v]; return o ? bi(o) : ''; }
    if (f.type === 'date') return /^\d{4}-\d{2}-\d{2}/.test(v) ? esc(C.fmtShort(v)) : esc(v);
    var ltr = f.type === 'email' || f.type === 'tel' || f.type === 'number' || f.ltr;
    return ltr ? '<span dir="ltr">' + esc(v) + '</span>' : esc(v);
  }
  var ST = { new: 'جديد / Nouveau', review: 'قيد المراجعة / En cours', accepted: 'مقبول / Accepté', refused: 'مرفوض / Refusé' };

  function sheet(f, r) {
    var d = A.db(), c = d.settings.contact, isVol = f.kind === 'volunteer';
    var secs = '', n = 0;
    f.sections.forEach(function (sec) {
      var fields = f.fields.filter(function (x) { return x.sec === sec.id && x.pdf !== false && x.type !== 'consent'; });
      if (!fields.length) return;
      n++;
      var out = '', grid = [], checks = [];
      function flushGrid() { if (grid.length) { out += '<div class="sh-grid">' + grid.join('') + '</div>'; grid = []; } }
      function flushChecks() { if (checks.length) { out += '<div class="sh-checks">' + checks.join('') + '</div>'; checks = []; } }
      fields.forEach(function (x) {
        var label = bi(x.pdfLabel || x.label);
        if (x.type === 'multi') {
          flushGrid();
          var sel = r.data[x.id] || [];
          checks.push('<div class="r"><span class="k">' + label + '</span>' + x.options.map(function (o, i) { var on = sel.indexOf(i) >= 0; return '<span class="o' + (on ? ' on' : '') + '"><i>' + (on ? '✓' : '') + '</i>' + esc(C.tx(o, 'ar')) + '</span>'; }).join('') + '</div>');
          return;
        }
        flushChecks();
        var w = (x.type === 'long' || (x.width === 'full' && x.type !== 'radio' && x.type !== 'select')) ? ' w3' : '';
        grid.push('<div class="sh-cell' + w + '"><div class="l">' + label + '</div><div class="v">' + val(x, r.data[x.id]) + '</div></div>');
      });
      flushGrid(); flushChecks();
      secs += '<section class="sh-sec"><h2><span>' + n + '. ' + esc(C.tx(sec.title, 'ar')) + '</span><span dir="ltr">' + esc(sec.title.fr || '') + '</span></h2>' + out + '</section>';
    });
    var consent = f.fields.filter(function (x) { return x.type === 'consent'; })[0];
    var signs = isVol ? [['إمضاء المتطوع', 'Signature du bénévole'], ['إمضاء مسؤول المتطوعين', 'Signature du responsable'], ['ختم الهيئة', 'Cachet du comité']] : [['إمضاء المشارك', 'Signature du participant'], ['إمضاء المسؤول', 'Signature du responsable'], ['ختم الهيئة', 'Cachet du comité']];
    var titleAr = isVol ? 'استمارة انخراط متطوّع' : C.tx(f.title, 'ar'), titleFr = isVol ? 'Fiche d’adhésion — Bénévole' : (f.title.fr || '');
    return '<article class="sheet" dir="rtl"><header class="sh-head"><div class="sh-org"><img src="../assets/img/emblem.png" alt=""><div><div class="a">الهلال الأحمر التونسي</div><div class="b">الهيئة المحلية بجرجيس</div><div class="c" dir="ltr">Croissant-Rouge Tunisien — Comité local de Zarzis</div></div></div>' +
      '<div class="sh-box"><span>رقم الطلب / N°</span><strong dir="ltr">' + esc(r.ref) + '</strong><span>تاريخ الطلب / Date</span><strong>' + esc(C.fmtShort(r.createdAt)) + '</strong>' + (isVol ? '<span>الحالة / Statut</span><strong>' + (ST[r.status] || '') + '</strong>' : (f.when && C.tx(f.when, 'ar') ? '<span>الموعد / Date</span><strong>' + esc(C.tx(f.when, 'ar')) + '</strong>' : '')) + '</div></header>' +
      '<div class="sh-title"><h1>' + esc(titleAr) + '</h1><span dir="ltr">' + esc(titleFr) + '</span></div>' + secs +
      '<section class="sh-decl">' + (consent ? '<p>' + esc(C.tx(consent.label, 'ar')) + (consent.label.fr ? '<br><span dir="ltr">' + esc(consent.label.fr) + '</span>' : '') + '</p>' : '') +
      '<div class="sh-sign">' + signs.map(function (s) { return '<div>' + s[0] + '<br><span dir="ltr">' + s[1] + '</span></div>'; }).join('') + '</div></section>' +
      '<footer class="sh-foot"><span>' + esc(C.tx(c.address, 'ar')) + ' · <span dir="ltr">' + esc(c.phone) + '</span></span><span>صدرت من لوحة التحكم بتاريخ ' + esc(C.fmtShort(new Date().toISOString())) + '</span></footer></article>';
  }

  function sampleResponse(f) {
    var r = { id: 'sample', ref: f.prefix + '-0000', createdAt: new Date().toISOString(), status: 'accepted', data: {} };
    f.fields.forEach(function (x) {
      if (x.type === 'multi') r.data[x.id] = [0];
      else if (x.type === 'radio' || x.type === 'select') r.data[x.id] = 0;
      else if (x.type === 'consent') r.data[x.id] = true;
      else r.data[x.id] = '[' + C.tx(x.label, 'ar') + ']';
    });
    return r;
  }

  function run() {
    var app = document.getElementById('app');
    if (!A.user()) { app.innerHTML = '<div class="empty" style="background:#fff;max-width:480px;margin:40px auto;border-radius:8px">' + T('يجب تسجيل الدخول أولاً.', 'Connectez-vous d’abord.') + ' <a href="index.html#login">' + T('تسجيل الدخول', 'Connexion') + '</a></div>'; return; }
    var d = A.db(), items = [];
    if (params.get('ids')) params.get('ids').split(',').forEach(function (id) { var r = C.byId(d.responses, id); if (r) items.push([C.form(r.formId), r]); });
    else if (params.get('form')) {
      var f = C.form(params.get('form'));
      if (f && params.get('sample')) items.push([f, sampleResponse(f)]);
      else if (f) C.responsesOf(f.id).slice().sort(function (a, b) { return a.ref < b.ref ? -1 : 1; }).forEach(function (r) { items.push([f, r]); });
    }
    items = items.filter(function (x) { return x[0]; });
    document.title = T('أوراق A4', 'Fiches A4') + ' (' + items.length + ')';
    app.innerHTML = '<div class="print-page"><div class="print-tools"><span>' + (params.get('sample') ? T('معاينة ورقة A4 (بيانات نموذجية)', 'Aperçu de la fiche A4 (exemple)') : T(items.length + ' ورقة A4 — ورقة لكل طلب', items.length + ' fiche(s) A4 — une par réponse')) + '</span><span style="display:flex;gap:8px"><button class="btn btn-red btn-sm" id="doPrint">' + T('طباعة / حفظ PDF', 'Imprimer / enregistrer en PDF') + '</button><button class="btn btn-sm" id="doClose">' + T('إغلاق', 'Fermer') + '</button></span></div>' +
      (items.length ? items.map(function (x) { return sheet(x[0], x[1]); }).join('') : '<div class="empty" style="background:#fff;max-width:480px;margin:0 auto;border-radius:8px">' + T('لا توجد طلبات للتصدير.', 'Aucune réponse à exporter.') + '</div>') + '</div>';
    document.getElementById('doPrint').onclick = function () { window.print(); };
    document.getElementById('doClose').onclick = function () { if (window.opener) window.close(); else location.href = 'index.html'; };
    if (params.get('autoprint') && items.length) (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.print(); }, 400); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
