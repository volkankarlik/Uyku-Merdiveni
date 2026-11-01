/* Dil altyapısı / Language layer. Türkçe ve İngilizce.
   T(tr, en, vars): kodda kullanılan metinler. {ad} yer tutucuları vars ile doldurulur.
   Sabit HTML metinleri aşağıdaki sözlükten (D) çevrilir. */
(function () {
  var KEY = 'uyku-dil';
  function pref() { try { return localStorage.getItem(KEY) || 'auto'; } catch (e) { return 'auto'; } }
  var nav = 'en';
  try { nav = navigator.language || (navigator.languages && navigator.languages[0]) || 'en'; } catch (e) {}
  var p = pref();
  var lang = (p === 'tr' || p === 'en') ? p : (/^tr(\b|-|_)/i.test(nav) ? 'tr' : 'en');
  var loc = lang === 'tr' ? 'tr-TR' : (/^en/i.test(nav) ? nav : 'en-US');
  var h12 = false;
  if (lang === 'en') {
    try { h12 = !!new Intl.DateTimeFormat(loc, { hour: 'numeric' }).resolvedOptions().hour12; } catch (e) { h12 = true; }
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function T(tr, en, v) {
    var s = (lang === 'en' && en != null) ? en : tr;
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(v, k) ? v[k] : m; });
    return s;
  }
  function clock(h, m) {
    if (!h12) return pad(h) + ':' + pad(m);
    return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  function hm(str) { var q = String(str || '').split(':'); return clock((+q[0] || 0) % 24, +q[1] || 0); }
  function dur(min) {
    min = Math.max(0, Math.round(min));
    var h = Math.floor(min / 60), m = min % 60;
    if (lang === 'en') return h ? h + 'h ' + m + 'm' : m + 'm';
    return h ? h + 'sa ' + m + 'dk' : m + 'dk';
  }
  function num(v, d) { var s = Number(v).toFixed(d == null ? 1 : d); return lang === 'tr' ? s.replace('.', ',') : s; }
  function setPref(v) { try { localStorage.setItem(KEY, v); } catch (e) {} location.reload(); }

  /* Sabit HTML metinleri: Türkçe -> İngilizce */
  var D = {
    'Uyku Merdiveni': 'Sleep Ladder',
    'Şimdi': 'Now', 'Uyut': 'Settle', 'Kayıtlar': 'Log', 'Analiz': 'Insights', 'Ses': 'Sound', 'Ayarlar': 'Settings',
    'Bugünün özeti': 'Today’s summary', 'Uyutma bölümleri': 'Settling sections', 'Ana bölümler': 'Main sections',
    'Merdiven': 'Ladder', 'Kademeli': 'Gradual', 'Bu ay': 'This month',
    'Destek basamakları': 'Support steps', '(hedefinizi seçin)': '(choose your target)',
    'Uyutma sırası': 'Settling steps',
    'Son kayıtlar': 'Recent entries', 'Son 7 gün': 'Last 7 days',
    'Hedef yatış saati': 'Target bedtime',
    'Yatışı her 2-3 günde 15 dakika öne çekin, 19:00-19:30 aralığına kadar.': 'Move bedtime 15 minutes earlier every 2-3 days, down to about 7:00-7:30 pm.',
    'Bebeğin doğum tarihi': 'Baby’s birth date',
    'Uyku penceresi yaşa göre değişir. Bu bilgi yalnızca bu telefonda saklanır, eşinizin telefonunda da girin.': 'The sleep window changes with age. This is stored only on this phone, so enter it on your partner’s phone too.',
    'Bebeğin adı': 'Baby’s name', 'Örn. Ali': 'e.g. Ali',
    'Bildirimlerde ve mesajlarda kullanılır.': 'Used in notifications and messages.',
    'Kayıtları içe aktar': 'Import entries',
    'Eski sayfadaki “Kayıtları kopyala” düğmesiyle kopyaladığınız metni buraya yapıştırın. Aynı kayıt ikinci kez eklenmez.': 'Paste the text you copied with the “Copy entries” button on the old page. The same entry is never added twice.',
    'Kopyaladığınız metni yapıştırın': 'Paste the copied text', 'İçe aktarılacak kayıtlar': 'Entries to import', 'İçe aktar': 'Import',
    'Ateş, nefes tutma, morarma, kusma ya da hiç yatışmayan ağlama görürseniz doktora başvurun. Bu sayfa genel bir rehberdir, doktor önerisinin yerine geçmez.': 'If you see fever, breath-holding, blue color, vomiting or crying that will not settle at all, contact a doctor. This app is a general guide and does not replace medical advice.',
    'Gizlilik politikası': 'Privacy policy',
    'Uyutma seansı': 'Settling session', 'Kapat': 'Close',
    'Ağlıyor: bir önceki aşama': 'Crying: previous stage', 'Sakin: bir sonraki aşama': 'Calm: next stage', 'Uyudu': 'Fell asleep'
  };

  function dom(root) {
    if (lang !== 'en') return;
    root = root || document.body;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var t = n.parentNode && n.parentNode.nodeName;
        return (t === 'SCRIPT' || t === 'STYLE') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    }), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (x) {
      var s = x.nodeValue, t = s.trim();
      if (t && Object.prototype.hasOwnProperty.call(D, t)) x.nodeValue = s.replace(t, D[t]);
    });
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
    Array.prototype.forEach.call(els, function (el) {
      ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && Object.prototype.hasOwnProperty.call(D, v)) el.setAttribute(a, D[v]);
      });
    });
  }

  try { document.documentElement.lang = lang; } catch (e) {}
  if (lang === 'en') {
    try { document.title = D[document.title] || 'Sleep Ladder'; } catch (e) {}
    try {
      var mt = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (mt) mt.setAttribute('content', 'Sleep');
    } catch (e) {}
  }

  window.T = T;
  window.I18N = { lang: lang, loc: loc, h12: h12, pref: pref, setPref: setPref, clock: clock, hm: hm, dur: dur, num: num, dom: dom, D: D };
  if (document.body) dom(document.body);
})();
