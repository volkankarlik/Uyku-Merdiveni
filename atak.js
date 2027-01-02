/* Atak (gelişim sıçraması) göstergesi: Şimdi ekranının üstünde ☀️ / ⛅ durum çipi ve "Atak haftalarını göster" sayfası.
   Tarihler popüler bir yaklaşıma dayanır, bilimsel olarak tartışmalıdır; ekranda bu açıkça yazılıdır. Yaş beklenen doğum tarihinden (varsa) hesaplanır. */
(function () {
  var T = window.T || function (a) { return a; };
  var W = [5, 8, 12, 19, 26, 37, 46, 55, 64, 75];
  var MO = ['1 ay', '2 ay', '3 ay', '4,5 ay', '6 ay', '8,5 ay', '10,5 ay', '12,5 ay', '14,5 ay', '17 ay'];
  var MOE = ['1 mo', '2 mo', '3 mo', '4.5 mo', '6 mo', '8.5 mo', '10.5 mo', '12.5 mo', '14.5 mo', '17 mo'];
  var D = [
    ['Duyular keskinleşir. Ses, ışık ve dokunuşa daha duyarlı olabilir, kucak ve temas isteği artabilir.', 'The senses sharpen. Your baby may be more sensitive to sound, light and touch and want to be held more.'],
    ['Tekrar eden şekil, ses ve hareketleri fark etmeye başlar. Huzursuzluk ve sık uyanma görülebilir.', 'Starts noticing repeating shapes, sounds and movements. Fussiness and frequent waking can appear.'],
    ['Hareketler akıcılaşır, yüzleri ve sesleri daha çok fark eder. Akşam huysuzluğu ve kısa uykular olabilir.', 'Movements become smoother and faces and voices stand out more. Evening fussiness and short naps can happen.'],
    ['Hareket ve olay zincirlerini anlamaya çalışır: uzanma, tutma, yuvarlanma. Uyku düzeni bozulabilir, 4. ay uyku gerilemesiyle örtüşebilir.', 'Tries to understand chains of movement and events: reaching, grasping, rolling. Sleep can get disrupted and may overlap with the 4-month sleep regression.'],
    ['Mesafe ve ayrılık fikri belirir. Ayrılık kaygısı, yanından ayrılmak istememe ve gece uyanmaları olabilir.', 'The idea of distance and separation appears. Separation anxiety, clinginess and night waking can happen.'],
    ['Nesneleri ve insanları ayırt etmeye başlar, yeni beceriler gelir (oturma, emekleme). Geceleri pratik yapmak için uyanabilir.', 'Starts telling things and people apart and new skills arrive (sitting, crawling). May wake at night to practise.'],
    ['Adım adım yapılan işleri fark eder, ayağa kalkma ve yürüme denemeleri başlar. Uykuya direnç olabilir.', 'Notices step-by-step routines, starts pulling up and trying to walk. Resisting sleep can happen.'],
    ['Rutinleri ve sıraları kavrar, kendi istediğini yapmak ister. İnat ve uykuya direnç artabilir.', 'Grasps routines and sequences and wants their own way. Stubbornness and bedtime resistance can increase.'],
    ['“Hayır” ve sınırlar gündeme gelir. Huysuzluk ve gece uyanmaları görülebilir.', '“No” and limits come up. Fussiness and night waking can appear.'],
    ['Taklit, oyun ve karmaşık düşünme gelişir. Yatışta oyalanma ve gece uyanmaları olabilir.', 'Imitation, play and more complex thinking develop. Stalling at bedtime and night waking can happen.']
  ];
  function pd(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function info() {
    var st = {}; try { st = JSON.parse(localStorage.getItem('uyku-merdiveni-ayar') || '{}') || {}; } catch (e) {}
    var b = pd(st.birth), du = pd(st.due); if (!b) return null;
    var corr = false;
    if (du && du.getTime() > b.getTime() && du.getTime() - b.getTime() <= 150 * 864e5) { b = du; corr = true; }
    var now = new Date(), days = (new Date(now.getFullYear(), now.getMonth(), now.getDate()) - b) / 864e5;
    if (days < 0) return null;
    var w = days / 7, cur = -1, next = -1;
    for (var i = 0; i < W.length; i++) { if (Math.abs(w - W[i]) <= 1) cur = i; }
    for (var j = 0; j < W.length; j++) { if (W[j] - 1 > w) { next = j; break; } }
    return { w: w, cur: cur, next: next, corr: corr, key: (st.birth || '') + '|' + (st.due || '') };
  }

  var css = document.createElement('style');
  css.textContent = '#atak{display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:10px 12px 10px 14px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}'
    + '#atak[hidden]{display:none}#atak .ai{font-size:26px;line-height:1;flex:none}'
    + '#atak .at{flex:1;min-width:0}#atak .at b{display:block;font:700 15px var(--font-body);color:var(--fg)}#atak .at span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px;line-height:1.35}'
    + '#atak button{flex:none;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:none;color:var(--accent);font:600 13px var(--font-body);cursor:pointer}'
    + '#akov{position:fixed;inset:0;z-index:99998}#akov[hidden]{display:none}#akov .smback{position:absolute;inset:0;background:rgba(5,10,16,.6)}'
    + '#akov .smsheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;overflow:auto;background:var(--bg);color:var(--fg);border-radius:24px 24px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.35);padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));animation:smup .22s ease-out}'
    + '#akov h3{font:700 21px var(--font-display);margin:0 0 4px}#akov .ak-sub{color:var(--muted);font-size:13.5px;line-height:1.45;margin:0 0 12px}'
    + '#akov .ak-row{border:1px solid var(--line);border-radius:14px;padding:11px 13px;margin:0 0 8px;background:var(--surface)}'
    + '#akov .ak-row.cur{border-color:var(--accent);border-width:2px}#akov .ak-row.past{opacity:.55}'
    + '#akov .ak-h{display:flex;justify-content:space-between;gap:10px;font-weight:700;font-size:14.5px}#akov .ak-h span{color:var(--muted);font-weight:600;font-size:12.5px}'
    + '#akov .ak-d{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:var(--muted)}#akov .ak-tag{display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:var(--accent)}'
    + '#akov .ak-note{font-size:12.5px;line-height:1.5;color:var(--muted);margin:12px 0}#akov .ak-act{display:flex;gap:10px;margin-top:12px}#akov .ak-act .btn{flex:1}'
    + '@media (prefers-reduced-motion:reduce){#akov .smsheet{animation:none}}';
  document.head.appendChild(css);

  var el = null, ov = null, lastKey = '', pushed = false;
  function ensure() {
    if (el) return true;
    var st = document.getElementById('status'); if (!st || !st.parentNode) return false;
    el = document.createElement('div'); el.id = 'atak'; el.hidden = true;
    st.parentNode.insertBefore(el, st);
    return true;
  }
  function paint() {
    if (!ensure()) return;
    var f = info();
    if (!f || f.w > 80) { el.hidden = true; return; }
    var icon, t, s;
    if (f.cur >= 0) {
      icon = '⛅'; t = T('Atak dönemi olabilir', 'Could be a leap period');
      s = T(W[f.cur] + '. hafta civarı. Kesin değildir, tahminidir.', 'Around week ' + W[f.cur] + '. Not certain, just an estimate.');
    } else {
      icon = '☀️'; t = T('Sakin dönem', 'Calm period');
      if (f.next >= 0) { var n = Math.max(1, Math.round(W[f.next] - f.w)); s = T('Sıradaki: yaklaşık ' + W[f.next] + '. hafta (' + n + ' hafta sonra). Kesin değildir.', 'Next: around week ' + W[f.next] + ' (in about ' + n + ' weeks). Not certain.'); }
      else s = T('Takvimdeki son dönemi geçtiniz.', 'You have passed the last period on the calendar.');
    }
    el.innerHTML = '<span class="ai" aria-hidden="true">' + icon + '</span><div class="at"><b></b><span></span></div><button type="button">' + T('Atak haftaları', 'Leap weeks') + '</button>';
    el.querySelector('b').textContent = t; el.querySelector('.at span').textContent = s;
    el.querySelector('button').onclick = open;
    el.hidden = false; lastKey = f.key;
  }
  function row(i, f) {
    var cls = 'ak-row' + (i === f.cur ? ' cur' : (W[i] + 1 < f.w ? ' past' : ''));
    var tag = i === f.cur ? '<div class="ak-tag">' + T('Şu an bu civardasınız', 'You are around here now') + '</div>' : (i === f.next ? '<div class="ak-tag">' + T('Sıradaki', 'Next') + '</div>' : '');
    return '<div class="' + cls + '"><div class="ak-h"><b>' + T(W[i] + '. hafta', 'Week ' + W[i]) + '</b><span>' + T('yaklaşık ' + MO[i], 'about ' + MOE[i]) + '</span></div><p class="ak-d">' + T(D[i][0], D[i][1]) + '</p>' + tag + '</div>';
  }
  function open() {
    var f = info(); if (!f) return;
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'akov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T('Atak haftaları', 'Leap weeks'));
      ov.innerHTML = '<div class="smback"></div><div class="smsheet"><div id="akbody"></div></div>';
      document.body.appendChild(ov);
      ov.querySelector('.smback').onclick = function () { close(false); };
      ov.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-ak]'); if (!b) return;
        if (b.getAttribute('data-ak') === 'mola' && window.sleepMola) { window.sleepMola.on(); close(false); }
        else close(false);
      });
      window.addEventListener('popstate', function () { close(true); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
    }
    var h = '<h3>' + T('Atak haftaları', 'Leap weeks') + '</h3>';
    h += '<p class="ak-sub">' + T('Bebeğiniz şu an yaklaşık ' + Math.floor(f.w) + '. haftada' + (f.corr ? ' (beklenen doğum tarihine göre)' : '') + '. Bu dönemlerde bebekler daha huzursuz, yapışık ve uykuları düzensiz olabilir.', 'Your baby is about ' + Math.floor(f.w) + ' weeks old' + (f.corr ? ' (from the due date)' : '') + '. In these periods babies may be fussier, clingier and sleep less regularly.') + '</p>';
    for (var i = 0; i < W.length; i++) h += row(i, f);
    h += '<p class="ak-note">' + T('<b>Uyku için:</b> Rutini sabit tutun. Bebek daha fazla desteğe ihtiyaç duyuyorsa destek basamağında bir adım geri gitmek normaldir, bu geçicidir.', '<b>For sleep:</b> Keep the routine steady. If your baby needs more support, going back a step on the ladder is normal and temporary.') + '</p>';
    h += '<p class="ak-note">' + T('<b>Unutmayın:</b> Bu takvim popüler bir yaklaşıma dayanır ve bilimsel olarak tartışmalıdır. Tarihler yaklaşıktır, her bebek farklıdır, kesinlikle olacak demek değildir. Huzursuzluğun nedeni hastalık, diş ya da açlık da olabilir. Ateş, beslenmeyi reddetme, alışılmadık ağlama ya da endişeniz varsa doktorunuza danışın.', '<b>Note:</b> This calendar is based on a popular approach and is scientifically debated. Dates are approximate, every baby is different, and it does not mean it will definitely happen. Fussiness can also be illness, teething or hunger. If there is fever, refusal to feed, unusual crying or any worry, talk to your doctor.') + '</p>';
    h += '<div class="ak-act">' + (f.w >= 17 && window.sleepMola ? '<button type="button" class="btn sec" data-ak="mola">' + T('Mola modunu aç', 'Turn on break mode') + '</button>' : '') + '<button type="button" class="btn" data-ak="x">' + T('Kapat', 'Close') + '</button></div>';
    document.getElementById('akbody').innerHTML = h;
    ov.hidden = false; document.body.style.overflow = 'hidden';
    try { var c = ov.querySelector('.ak-row.cur') || ov.querySelector('.ak-row:not(.past)'); if (c) ov.querySelector('.smsheet').scrollTop = Math.max(0, c.offsetTop - 120); } catch (e) {}
    try { history.pushState({ ak: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (!ov || ov.hidden) return; ov.hidden = true; document.body.style.overflow = '';
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
  }
  window.sleepAtak = { open: open };
  paint();
  setInterval(function () { var f = info(); var k = f ? f.key : ''; if (k !== lastKey || !el || (f && el.hidden)) paint(); }, 3000);
  setInterval(paint, 3600e3);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
})();
