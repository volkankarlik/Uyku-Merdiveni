/* Kullanım turu: yeni kullanıcıya doğum tarihini girdikten sonra bir kez gösterilen 5 kartlık kısa tanıtım.
   Eski kullanıcılara otomatik gösterilmez. Menü > "Kullanım turu" ile tekrar açılır. */
(function () {
  var T = window.T || function (a) { return a; };
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var KF = 'uyku-tur';
  var IS_NAT = false; try { IS_NAT = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) {}
  function hasBirth() { try { var o = JSON.parse(lget('uyku-merdiveni-ayar') || '{}') || {}; return !!o.birth; } catch (e) { return false; } }

  var A = 'var(--accent)', L = 'var(--line)', M = 'var(--muted)', F = 'var(--fg)', SF = 'var(--soft)';
  function svg(inner) { return '<svg viewBox="0 0 240 130" role="img" aria-hidden="true" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto">' + inner + '</svg>'; }
  function txt(x, y, s, sz, w, c, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="var(--font-body)" font-size="' + sz + '" font-weight="' + (w || 600) + '" fill="' + c + '">' + s + '</text>'; }

  var SL = [
    { t: ['Halka bebeğin durumunu gösterir', 'The ring shows your baby’s state'],
      d: ['Halkada bebeğin uyanık mı uyuyor mu olduğunu ve ne kadardır öyle olduğunu görürsünüz. Uyanıklık penceresi ilerledikçe halka dolar.', 'The ring shows whether your baby is awake or asleep and for how long. It fills as the wake window goes on.'],
      s: function () {
        return svg('<circle cx="120" cy="65" r="48" fill="none" stroke="' + L + '" stroke-width="9"/><circle cx="120" cy="65" r="48" fill="none" stroke="' + A + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="190 302" transform="rotate(-90 120 65)"/>' +
          txt(120, 58, T('UYANIK', 'AWAKE'), 9, 700, M) + txt(120, 80, T('1sa 20dk', '1h 20m'), 16, 700, F) + '<circle cx="196" cy="28" r="9" fill="' + SF + '" stroke="' + A + '" stroke-width="2"/>');
      } },
    { t: ['Tek dokunuşla kaydedin', 'Log with one tap'],
      d: ['Bebek uyuyunca “Uykuya geç”e, uyanınca “Uyandı”ya dokunun. Gece uyanırsa “Ara uyanma” var. Unuttuysanız kaydı sonradan düzenleyebilirsiniz.', 'Tap “Fell asleep” when your baby sleeps and “Woke up” when they wake. Use “Night waking” for wake-ups at night. You can edit entries later.'],
      s: function () {
        function tile(x, lab, on) { return '<rect x="' + x + '" y="30" width="64" height="62" rx="14" fill="' + (on ? A : SF) + '" stroke="' + L + '"/>' + txt(x + 32, 77, lab, 9.5, 700, on ? 'var(--accent-fg)' : F) + '<circle cx="' + (x + 32) + '" cy="52" r="8" fill="none" stroke="' + (on ? 'var(--accent-fg)' : M) + '" stroke-width="2"/>'; }
        return svg(tile(14, T('Uykuya geç', 'Fell asleep'), true) + tile(88, T('Uyandı', 'Woke up'), false) + tile(162, T('Ara uyanma', 'Night waking'), false));
      } },
    { t: ['Uyku penceresini takip edin', 'Follow the sleep window'],
      d: ['Bebek yaşına göre bir sonraki uykunun ne zaman açıldığını görürsünüz. Ana ekranın altında örnek günlük program ve uyku rutini önerisi var.', 'You see when the next sleep opens for your baby’s age. Below the main screen you will find a sample daily plan and sleep routine ideas.'],
      s: function () {
        return svg('<rect x="14" y="58" width="212" height="14" rx="7" fill="' + L + '"/><rect x="104" y="58" width="62" height="14" rx="7" fill="' + A + '"/>' +
          txt(135, 50, T('uyku penceresi', 'sleep window'), 10, 700, F) + txt(14, 96, T('uyandı', 'woke up'), 9.5, 600, M, 'start') + txt(226, 96, T('yatış', 'bedtime'), 9.5, 600, M, 'end') +
          '<circle cx="104" cy="65" r="9" fill="' + SF + '" stroke="' + A + '" stroke-width="2"/>');
      } },
    { t: ['Hızlı yollar', 'Quick ways in'],
      d: IS_NAT ? ['Uygulama simgesine uzun basın: “Uykuya geç” ve “Uyandı” ekranı açmadan kaydeder. Üst sağdaki zZ düğmesi karanlık, tek düğmeli Gece modunu açar. Yanlış olduysa “Geri al” var.', 'Long-press the app icon: “Fell asleep” and “Woke up” log instantly. The zZ button at the top right opens a dark one-button Night mode. Use “Undo” if you tapped by mistake.']
                : ['Üst sağdaki zZ düğmesi karanlık, tek düğmeli Gece modunu açar: bebek uyurken tek dokunuşla uyudu/uyandı kaydedersiniz. Yanlış olduysa “Geri al” var.', 'The zZ button at the top right opens a dark one-button Night mode: log fell asleep / woke up with one tap. Use “Undo” if you tapped by mistake.'],
      s: function () {
        var left = IS_NAT ? '<rect x="14" y="14" width="104" height="52" rx="12" fill="' + SF + '" stroke="' + L + '"/>' + txt(66, 36, T('Uykuya geç', 'Fell asleep'), 10, 700, F) + txt(66, 55, T('Uyandı', 'Woke up'), 10, 700, F) +
          '<rect x="46" y="78" width="40" height="40" rx="11" fill="' + A + '"/><path d="M58 92h10l-10 12h10" fill="none" stroke="var(--accent-fg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' : '';
        var cx = IS_NAT ? 182 : 120;
        return svg(left + '<circle cx="' + cx + '" cy="62" r="30" fill="' + SF + '" stroke="' + A + '" stroke-width="2"/><path d="M' + (cx - 11) + ' 55h12l-12 14h12" fill="none" stroke="' + A + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M' + (cx + 4) + ' 48h8l-8 9h8" fill="none" stroke="' + A + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' + txt(cx, 114, T('Gece modu', 'Night mode'), 10, 700, F));
      } },
    { t: ['Gerisi Ses ve Menü’de', 'The rest is in Sound and Menu'],
      d: ['Ses sekmesinde beyaz gürültü ve ninni önerileri, Menü’de bildirimler, aile kodu, makaleler ve “Ne giydirelim?” bulunur. Bu turu Menü’den tekrar açabilirsiniz.', 'The Sound tab has white noise and lullaby ideas. Menu has notifications, family code, articles and “What to dress baby in”. You can reopen this tour from Menu.'],
      s: function () {
        function t(x, lab, on) { return '<rect x="' + x + '" y="38" width="48" height="52" rx="14" fill="' + (on ? A : SF) + '" stroke="' + L + '"/><circle cx="' + (x + 24) + '" cy="58" r="7" fill="none" stroke="' + (on ? 'var(--accent-fg)' : M) + '" stroke-width="2"/>' + txt(x + 24, 80, lab, 9.5, 700, on ? 'var(--accent-fg)' : F); }
        return svg(t(14, T('Şimdi', 'Now'), false) + t(70, T('Uyut', 'Settle'), false) + t(126, T('Ses', 'Sound'), true) + t(182, T('Menü', 'Menu'), true));
      } }
  ];

  var S = { i: 0 };
  function draw() {
    var s = SL[S.i], last = S.i === SL.length - 1, h = '';
    h += '<div class="tr-art">' + s.s() + '</div><h3 class="tr-t">' + T(s.t[0], s.t[1]) + '</h3><p class="tr-d">' + T(s.d[0], s.d[1]) + '</p>';
    h += '<div class="tr-dots" aria-hidden="true">' + SL.map(function (_, k) { return '<i' + (k === S.i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
    h += '<div class="tr-act"><button type="button" class="btn sec" data-tr="skip">' + (last ? T('Kapat', 'Close') : T('Geç', 'Skip')) + '</button><button type="button" class="btn" data-tr="next">' + (last ? T('Başla', 'Start') : T('İleri', 'Next')) + '</button></div>';
    document.getElementById('trbody').innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent =
    '#trov{position:fixed;inset:0;z-index:99999}#trov[hidden]{display:none}' +
    '#trov .smback{position:absolute;inset:0;background:rgba(5,10,16,.6)}' +
    '#trov .smsheet{position:absolute;left:0;right:0;bottom:0;background:var(--bg);color:var(--fg);border-radius:24px 24px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.35);padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));animation:smup .22s ease-out}' +
    '.tr-art{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 10px;margin:0 0 16px}' +
    '.tr-t{font:700 21px var(--font-display);margin:0 0 8px}.tr-d{margin:0 0 14px;line-height:1.5;color:var(--muted);font-size:15px;min-height:92px}' +
    '.tr-dots{display:flex;gap:7px;justify-content:center;margin:0 0 16px}.tr-dots i{width:8px;height:8px;border-radius:50%;background:var(--line)}.tr-dots i.on{width:22px;border-radius:5px;background:var(--accent)}' +
    '.tr-act{display:flex;gap:10px}.tr-act .btn{flex:1}' +
    '@media (prefers-reduced-motion:reduce){#trov .smsheet{animation:none}}';
  document.head.appendChild(css);

  var ov = document.createElement('div'); ov.id = 'trov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T('Kullanım turu', 'Quick tour'));
  ov.innerHTML = '<div class="smback"></div><div class="smsheet"><div id="trbody"></div></div>';
  document.body.appendChild(ov);

  var pushed = false;
  function open() {
    S.i = 0; draw(); ov.hidden = false; document.body.style.overflow = 'hidden';
    try { history.pushState({ tr: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (ov.hidden) return; ov.hidden = true; document.body.style.overflow = '';
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
  }
  ov.querySelector('.smback').onclick = function () { close(false); };
  window.addEventListener('popstate', function () { close(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
  ov.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tr]'); if (!b) return;
    if (b.getAttribute('data-tr') === 'skip') { close(false); return; }
    if (S.i >= SL.length - 1) { close(false); return; }
    S.i++; draw();
  });

  window.sleepTour = { open: open };

  /* Otomatik gösterim: sadece bu cihazda doğum tarihi hiç girilmemişse, girildikten sonra bir kez */
  if (lget(KF)) return;
  if (hasBirth()) { lset(KF, 'eski'); return; }
  var tries = 0, iv = setInterval(function () {
    tries++;
    if (hasBirth()) { clearInterval(iv); lset(KF, 'gosterildi'); setTimeout(open, 700); }
    else if (tries > 1800) clearInterval(iv);
  }, 1000);
})();
