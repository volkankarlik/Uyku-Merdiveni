/* "Ne giydirelim?": oda sıcaklığına göre gece kıyafeti önerisi (alttan açılan pencere).
   Kaynaklar: oda 16-20 °C (Lullaby Trust), "yetişkinden en fazla bir kat fazla" (AAP).
   TOG değerleri resmi bir tablo değildir, üretici kılavuzlarındaki yaklaşık tablodur. */
(function () {
  var T = window.T || function (a) { return a; };
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KT = 'uyku-oda-sicak';

  /* Sıcaklık bantları: [etiket, renk tonu, başlık TR, EN, katmanlar [[TR, EN, opsiyonel?]], tulum TOG metni, not TR, EN] */
  var BANDS = [
    ['≤15', 210, 'Oda serin', 'The room is cool',
      [['Bez', 'Nappy'], ['Uzun kollu body', 'Long-sleeve bodysuit'], ['Ayaklı pijama', 'Footed sleepsuit']], '2.5–3.5 TOG',
      'Önce odayı 16–20 °C aralığına yaklaştırmayı deneyin. Isıtıcı geceyi açık geçirecekse düşük ayarda ve 20 °C’yi geçmeyecek şekilde tutun.',
      'Try bringing the room closer to 16–20 °C first. If a heater stays on overnight, keep it low and no higher than 20 °C.'],
    ['16–17', 200, 'Serin ve uygun', 'Cool and fine',
      [['Bez', 'Nappy'], ['Uzun kollu body ya da ayaklı pijama', 'Long-sleeve bodysuit or footed sleepsuit']], '2.5 TOG',
      'Uyku için önerilen oda sıcaklığı 16–20 °C.', 'The recommended sleeping room temperature is 16–20 °C.'],
    ['18–19', 190, 'İdeal aralık', 'Ideal range',
      [['Bez', 'Nappy'], ['Uzun kollu body ya da ayaklı pijama', 'Long-sleeve bodysuit or footed sleepsuit']], '2.5 TOG',
      'Uyku için önerilen oda sıcaklığı 16–20 °C. Ense ve göğsüne dokunarak kontrol edin, sıcaksa bir kat azaltın.',
      'The recommended sleeping room temperature is 16–20 °C. Check the neck and chest, and remove a layer if warm.'],
    ['20–21', 45, 'Biraz ılık', 'Slightly warm',
      [['Bez', 'Nappy'], ['Kısa kollu body', 'Short-sleeve bodysuit']], '1.0 TOG',
      'Oda 20 °C’nin üstüne çıktıkça hafifletin. Beşiği ısıtıcıdan ve güneşten uzak tutun.', 'Go lighter as the room goes above 20 °C. Keep the cot away from heaters and sun.'],
    ['22–23', 35, 'Ilık', 'Warm',
      [['Bez', 'Nappy'], ['Kısa kollu body', 'Short-sleeve bodysuit']], '1.0 TOG',
      'Terleme olursa tulumu daha ince olanla değiştirin.', 'If your baby sweats, switch to a thinner sleep sack.'],
    ['24–26', 22, 'Sıcak oda', 'Hot room',
      [['Bez', 'Nappy'], ['Kısa kollu body ya da sadece bez', 'Short-sleeve bodysuit or just a nappy']], '0.5 TOG',
      'Mümkünse odayı serinletin (perde, havalandırma, vantilatör bebeğe doğrudan tutulmadan).', 'Cool the room if you can (curtains, ventilation, a fan not pointed straight at baby).'],
    ['27+', 10, 'Çok sıcak', 'Very hot',
      [['Sadece bez ya da ince body', 'Just a nappy or a thin bodysuit']], '',
      'Uyku tulumu kullanmayın, odayı serinletmeye bakın. Bebeğin ense ve göğsünü sık kontrol edin.', 'Skip the sleep sack and cool the room. Check baby’s neck and chest often.']
  ];

  function ageMonths() {
    var o = {}; try { o = JSON.parse(lget('uyku-merdiveni-ayar') || '{}') || {}; } catch (e) {}
    if (!o.birth) return -1;
    var d = new Date(o.birth + 'T00:00:00'), n = new Date();
    if (o.due) { var dd = new Date(o.due + 'T00:00:00'); if (dd > d && dd - d <= 150 * 864e5) d = dd; }
    if (isNaN(d.getTime()) || d > n) return -1;
    return (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0);
  }

  var S = { t: 2 };
  try { var sv = parseInt(lget(KT), 10); if (sv >= 0 && sv < BANDS.length) S.t = sv; } catch (e) {}

  function draw() {
    var b = BANDS[S.t], h = '';
    h += '<p class="ds-lead">' + T('Odanın sıcaklığını seçin, gece kıyafetini önerelim.', 'Pick the room temperature and we suggest a night outfit.') + '</p>';
    h += '<div class="ds-scale" role="group" aria-label="' + T('Oda sıcaklığı (°C)', 'Room temperature (°C)') + '">';
    BANDS.forEach(function (x, i) {
      h += '<button type="button" class="ds-p' + (i === S.t ? ' on' : '') + '" data-dt="' + i + '" style="--hue:' + x[1] + '" aria-pressed="' + (i === S.t) + '"><b>' + x[0] + '</b><small>°C</small></button>';
    });
    h += '</div>';
    h += '<div class="ds-card" style="--hue:' + b[1] + '"><div class="ds-top"><b>' + esc(T(b[2], b[3])) + '</b>' + (b[5] ? '<span class="ds-tog">' + esc(b[5]) + '</span>' : '') + '</div>';
    h += '<ol class="ds-steps">';
    b[4].forEach(function (l) { h += '<li><span>' + esc(T(l[0], l[1])) + '</span></li>'; });
    if (b[5]) h += '<li class="ds-top-step"><span>' + T('Uyku tulumu', 'Sleep sack') + ' <em>' + esc(b[5]) + '</em></span></li>';
    h += '</ol>';
    h += '<p class="ds-note">' + esc(T(b[6], b[7])) + '</p></div>';

    var am = ageMonths();
    if (am < 0 || am < 6) h += '<p class="ds-tip">' + T('Kundak kullanıyorsanız, bebek yuvarlanmaya çalışmaya başladığında bırakın.', 'If you swaddle, stop once your baby starts trying to roll over.') + '</p>';
    h += '<div class="ds-checks"><b>' + T('Her gece kontrol', 'Check every night') + '</b><ul>' +
      '<li>' + T('Ense ya da göğsüne dokunun. Sıcak ya da terliyse bir kat azaltın, soğuksa bir kat ekleyin. Eller ve ayaklar biraz serin olabilir, bu normaldir.', 'Feel the neck or chest. If hot or sweaty, remove a layer; if cold, add one. Cool hands and feet are normal.') + '</li>' +
      '<li>' + T('Kural olarak, sizin giyeceğinizden en fazla bir kat fazlası yeterli.', 'As a rule, one layer more than you would wear is enough.') + '</li>' +
      '<li>' + T('İçeride şapka giydirmeyin.', 'No hats indoors.') + '</li>' +
      '<li>' + T('Tulum boyun ve omuzda iyi otursun, bebek içine kayamasın. Bebeğin kilosuna uygun beden seçin, etiketi kontrol edin.', 'The sleep sack should fit well at neck and shoulders so baby cannot slip down. Pick the size by weight and check the label.') + '</li>' +
      '<li>' + T('Bir yaşından küçük bebeğin yatağında battaniye, yastık ve kalın örtü olmasın.', 'No blankets, pillows or duvets in the cot under one year.') + '</li>' +
      '<li>' + T('Odaya bir termometre koyun, sıcaklığı tahmin etmek zor.', 'Put a thermometer in the room, temperature is hard to guess.') + '</li></ul></div>';
    h += '<p class="ds-src">' + T('Kaynaklar: oda sıcaklığı 16–20 °C (Lullaby Trust), “bir kat fazla” kuralı (AAP). TOG değerleri resmi bir tablo değil, üretici kılavuzlarındaki yaklaşık değerlerdir, tulumun etiketine bakın. Bebek hasta, ateşli ya da kararsızsanız doktorunuza danışın.',
      'Sources: room temperature 16–20 °C (Lullaby Trust), “one layer more” rule (AAP). TOG values are approximate figures from manufacturer guides, not an official chart, so check the sleep sack label. If your baby is unwell, feverish or you are unsure, ask your doctor.') + '</p>';
    document.getElementById('dsbody').innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent =
    '#dsov{position:fixed;inset:0;z-index:99998}#dsov[hidden]{display:none}' +
    '#dsov .smback{position:absolute;inset:0;background:rgba(5,10,16,.55)}' +
    '#dsov .smsheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);border-radius:24px 24px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.35);padding-bottom:env(safe-area-inset-bottom,0px);animation:smup .22s ease-out}' +
    '#dsov .smhead{display:flex;align-items:center;justify-content:space-between;padding:14px 12px 6px 18px}#dsov .smhead b{font:700 19px var(--font-display)}' +
    '#dsov .smhead button{width:44px;height:44px;border:0;border-radius:50%;background:var(--surface);color:var(--fg);font-size:17px;cursor:pointer}' +
    '#dsbody{overflow:auto;padding:4px 16px 22px;-webkit-overflow-scrolling:touch}' +
    '.ds-lead{margin:0 0 12px;color:var(--muted);font-size:14px}' +
    '.ds-scale{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}' +
    '.ds-p{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:54px;border-radius:14px;border:2px solid transparent;background:hsl(var(--hue) 45% 50%/.16);color:var(--fg);cursor:pointer;font:inherit;transition:transform .12s ease}' +
    '.ds-p b{font:700 16px var(--font-body)}.ds-p small{font-size:11px;color:var(--muted)}' +
    '.ds-p:active{transform:scale(.96)}.ds-p.on{border-color:hsl(var(--hue) 60% 55%);background:hsl(var(--hue) 55% 50%/.32)}' +
    '.ds-card{background:var(--surface);border:1px solid var(--line);border-left:5px solid hsl(var(--hue) 60% 55%);border-radius:18px;padding:16px;margin:0 0 12px}' +
    '.ds-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.ds-top b{font:700 20px var(--font-display)}' +
    '.ds-tog{font-weight:700;font-size:15px;color:var(--accent-fg);background:var(--accent);border-radius:20px;padding:4px 12px;white-space:nowrap}' +
    '.ds-steps{list-style:none;margin:8px 0 0;padding:0 0 0 4px;position:relative}' +
    '.ds-steps li{position:relative;padding:9px 0 9px 34px;line-height:1.35}' +
    '.ds-steps li:before{content:"";position:absolute;left:5px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:var(--soft);border:2px solid hsl(var(--hue) 60% 55%)}' +
    '.ds-steps li:after{content:"";position:absolute;left:11px;top:50%;height:100%;width:2px;background:var(--line);z-index:0}' +
    '.ds-steps li:before{z-index:1}' +
    '.ds-steps li:last-child:after{display:none}' +
    '.ds-top-step span{font-weight:700}.ds-top-step em{font-style:normal;color:var(--muted);font-weight:600;margin-left:4px}' +
    '.ds-top-step:before{background:hsl(var(--hue) 60% 55%)}' +
    '.ds-note{margin:10px 0 0;color:var(--muted);font-size:13.5px;line-height:1.45}' +
    '.ds-tip{margin:0 0 12px;font-size:13.5px;line-height:1.45;background:var(--soft);border-radius:12px;padding:10px 12px}' +
    '.ds-checks{margin:0 0 4px}.ds-checks b{font:700 16px var(--font-display)}.ds-checks ul{margin:8px 0 0;padding-left:20px;font-size:14px;line-height:1.45}.ds-checks li{margin:0 0 6px}' +
    '.ds-src{color:var(--muted);font-size:12.5px;line-height:1.45;margin:12px 0 0}' +
    '@media (prefers-reduced-motion:reduce){#dsov .smsheet{animation:none}}';
  document.head.appendChild(css);

  var ov = document.createElement('div'); ov.id = 'dsov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = '<div class="smback"></div><div class="smsheet"><div class="smhead"><b>' + T('Ne giydirelim?', 'What to dress baby in') + '</b><button type="button" id="dsx" aria-label="' + T('Kapat', 'Close') + '">✕</button></div><div id="dsbody"></div></div>';
  document.body.appendChild(ov);

  var pushed = false;
  function open() {
    draw(); ov.hidden = false; document.body.style.overflow = 'hidden';
    try { history.pushState({ ds: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (ov.hidden) return; ov.hidden = true; document.body.style.overflow = '';
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
  }
  document.getElementById('dsx').onclick = function () { close(false); };
  ov.querySelector('.smback').onclick = function () { close(false); };
  window.addEventListener('popstate', function () { close(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
  ov.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-dt]'); if (!b) return;
    S.t = +b.getAttribute('data-dt'); lset(KT, String(S.t)); draw();
  });

  window.sleepDress = { open: open, bands: BANDS };
})();
