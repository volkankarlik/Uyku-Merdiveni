(function () {
  var T = window.T || function (a) { return a; };
  var IL = window.I18N || { clock: function (h, m) { return ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2); } };
  var C = window.Capacitor;
  var LN = C && C.Plugins && C.Plugins.LocalNotifications;
  var native = !!(C && C.isNativePlatform && C.isNativePlatform() && LN);
  var box = document.getElementById('remind');
  window.sleepRemind = function () {};
  window.sleepIdle = function () {};
  if (!native && box) {
    // Web sürümü: Android uygulamasına yönlendiren kart (Menü > Android uygulaması)
    var wc = document.createElement('section'); wc.className = 'card'; wc.id = 'ratecard';
    var wh = document.createElement('h2'); wh.style.marginBottom = '8px'; wh.textContent = T('Android uygulaması', 'Android app'); wc.appendChild(wh);
    var wp = document.createElement('p'); wp.className = 'sub'; wp.style.cssText = 'margin:0 0 10px';
    wp.textContent = T('Uyku Merdiveni Google Play’de. Uygulamada uyku vakti bildirimleri de çalışır.', 'Sleep Ladder is on Google Play. In the app, sleep-time reminders work too.');
    wc.appendChild(wp);
    var wa = document.createElement('a'); wa.className = 'btn'; wa.target = '_blank'; wa.rel = 'noopener';
    wa.href = 'https://play.google.com/store/apps/details?id=com.yzwebapps.uykumerdiveni';
    wa.style.cssText = 'display:inline-block;text-decoration:none;text-align:center;padding:12px 22px;line-height:1.3';
    wa.textContent = T('Google Play’de aç', 'Open on Google Play'); wc.appendChild(wa);
    box.insertAdjacentElement('afterend', wc);
    // Web'de bildirim ayarı yok: neden görünmediğini açıkla
    box.hidden = false; box.textContent = '';
    var bh = document.createElement('h2'); bh.style.marginBottom = '8px'; bh.textContent = T('Hatırlatıcılar', 'Reminders'); box.appendChild(bh);
    var bp = document.createElement('p'); bp.className = 'sub'; bp.style.cssText = 'margin:0';
    bp.textContent = T('Uyku vakti ve “uzun süredir kayıt girilmedi” bildirimleri ve ayarları yalnızca Android uygulamasında çalışır. Web sürümünde görünmez.', 'Sleep-time and “nothing logged for a while” notifications and their settings only work in the Android app. They are not available on the web version.');
    box.appendChild(bp);
  }
  if (!native || !box) return;

  var KEY = 'uyku-hatirlat', KPLAN = 'uyku-hat-plan', KLATE = 'uyku-hat-gec', KDISM = 'uyku-hat-gec-x';
  var cfg = { on: true, before: 10, closing: true, bedBefore: 30, idle: true, idleH: 6, dream: { on: false, times: ['23:00'] } };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) for (var k in s) cfg[k] = s[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }
  function lget(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function lset(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function toast(t) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = t; el.hidden = false;
    clearTimeout(toast.h); toast.h = setTimeout(function () { el.hidden = true; }, 3000);
  }
  function hhmm(ms) { var d = new Date(ms); return IL.clock(d.getHours(), d.getMinutes()); }

  /* Planlanan bildirim saatlerini hatırla: gecikmeyi anlamak için */
  var plan = {};
  try { plan = JSON.parse(localStorage.getItem(KPLAN) || '{}') || {}; } catch (e) { plan = {}; }
  function setPlan(items) {
    items.forEach(function (i) { plan[i.id] = i.at; });
    var nowT = Date.now();
    Object.keys(plan).forEach(function (k) { if (!(plan[k] > nowT - 7 * 86400000)) delete plan[k]; });
    try { localStorage.setItem(KPLAN, JSON.stringify(plan)); } catch (e) {}
  }

  var last = null, lastKey = '', channelOK = false;

  function ensureChannel() {
    if (channelOK) return Promise.resolve();
    return Promise.resolve(LN.createChannel({ id: 'uyku', name: T('Uyku hatırlatıcıları', 'Sleep reminders'), description: T('Uyku vakti bildirimleri', 'Sleep time notifications'), importance: 4, visibility: 1, vibration: true }))
      .then(function () { channelOK = true; }, function () { channelOK = true; });
  }
  function ensurePermission() {
    return LN.checkPermissions().then(function (p) {
      if (p.display === 'granted') return true;
      return LN.requestPermissions().then(function (r) { return r.display === 'granted'; });
    });
  }
  function cancelAll() { lastKey = ''; return LN.cancel({ notifications: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 5 }] }).catch(function () {}); }

  function apply(nx) {
    last = nx;
    if (!cfg.on || !nx) { cancelAll(); return; }
    var now = Date.now(), items = [];
    var t1 = nx.ws - cfg.before * 60000;
    if (t1 > now) items.push({ id: 1, at: t1, title: nx.night ? T('Yatış vakti yaklaşıyor', 'Bedtime is coming up') : T('Uyku vakti yaklaşıyor', 'Nap time is coming up'),
      body: T('Uyku penceresi {t}’te açılıyor. Ortamı hazırlayın.', 'The sleep window opens at {t}. Get the room ready.', { t: hhmm(nx.ws) }) });
    if (cfg.closing) {
      var t3 = nx.we - 15 * 60000;
      if (t3 > now) items.push({ id: 3, at: t3, title: T('Uyku penceresi kapanıyor', 'Sleep window is closing'),
        body: T('15 dakika içinde kapanıyor ({t}). Şimdi yatırmayı deneyin.', 'It closes in 15 minutes ({t}). Try putting your baby down now.', { t: hhmm(nx.we) }) });
    }
    var who = nx.who || T('Bebeğiniz', 'Your baby');
    if (cfg.closing && nx.we > now) items.push({ id: 5, at: nx.we, title: T('Uyku penceresi kapandı', 'Sleep window has closed'),
      body: T('{w} yorulmuş olabilir. Şimdi yatırmayı deneyin ❤️', '{w} may be overtired. Try putting them down now ❤️', { w: who }) });
    if (nx.night) {
      var t2 = nx.bed - cfg.bedBefore * 60000;
      if (t2 > now) items.push({ id: 2, at: t2, title: T('Hedef yatışa {m} dk var', '{m} min until target bedtime', { m: cfg.bedBefore }),
        body: T('Hedef yatış saati {t}. Akşam rutinini başlatın.', 'Target bedtime is {t}. Start the evening routine.', { t: hhmm(nx.bed) }) });
    }
    var key = items.map(function (i) { return i.id + ':' + i.at; }).join('|');
    if (key === lastKey) return;
    lastKey = key;
    // Önce iptal bitsin, sonra yenileri kurulsun (yavaş cihazda yeni bildirimler iptal edilmesin)
    cancelAll().then(function () {
      lastKey = key;
      if (!items.length) return;
      setPlan(items);
      return ensureChannel().then(function () {
        return LN.schedule({ notifications: items.map(function (i) {
          return { id: i.id, title: i.title, body: i.body, channelId: 'uyku', schedule: { at: new Date(i.at), allowWhileIdle: true } };
        }) });
      });
    }).catch(function () { lastKey = ''; });
  }
  window.sleepRemind = apply;

  // Uyku bağlama hatırlatıcısı: gündüz uykusunda belirli dakikada bebeğin yanına gitmeyi hatırlatır (id 4)
  var lastCheck = '';
  window.sleepCheck = function (c) {
    if (!cfg.on || !c || c.at <= Date.now()) {
      if (lastCheck !== 'none') { lastCheck = 'none'; LN.cancel({ notifications: [{ id: 4 }] }).catch(function () {}); }
      return;
    }
    var key = c.at + '|' + c.title;
    if (key === lastCheck) return;
    lastCheck = key;
    setPlan([{ id: 4, at: c.at }]);
    ensureChannel().then(function () {
      return LN.cancel({ notifications: [{ id: 4 }] }).catch(function () {});
    }).then(function () {
      return LN.schedule({ notifications: [{ id: 4, title: c.title, body: c.body, channelId: 'uyku', schedule: { at: new Date(c.at), allowWhileIdle: true } }] });
    }).catch(function () { lastCheck = ''; });
  };

  /* ---------- "Uzun süredir kayıt yok" hatırlatıcısı (id 6) ---------- */
  var lastIdle = '', lastInfo = null;
  function inQuiet(ms) { var d = new Date(ms), m = d.getHours() * 60 + d.getMinutes(); return m >= 22 * 60 || m < 7 * 60; }
  function cancelIdle() {
    if (lastIdle === 'none') return;
    lastIdle = 'none';
    LN.cancel({ notifications: [{ id: 6 }] }).catch(function () {});
  }
  window.sleepIdle = function (i) {
    if (!i) return;
    lastInfo = i;
    maybeAskReview(i);
    if (!i.last) return; // kayıtlar henüz yüklenmedi ya da hiç kayıt yok
    if (!cfg.on || !cfg.idle || i.ongoing) { cancelIdle(); return; }
    var at = i.last + cfg.idleH * 3600e3;
    if (at <= Date.now() || inQuiet(at)) { cancelIdle(); return; } // gece 22:00-07:00 arası bildirim gelmez
    var key = at + '|' + i.who + '|' + cfg.idleH;
    if (key === lastIdle) return;
    lastIdle = key;
    setPlan([{ id: 6, at: at }]);
    ensureChannel().then(function () {
      return LN.cancel({ notifications: [{ id: 6 }] }).catch(function () {});
    }).then(function () {
      return LN.schedule({ notifications: [{ id: 6, title: T('{h} saattir kayıt girilmedi', 'No entry for {h} hours', { h: cfg.idleH }),
        body: T('{w} uyuyor mu, uyanık mı? Uykuyu ya da uyanışı işlemeyi unutmayın.', 'Is {w} asleep or awake? Don’t forget to log it.', { w: i.who }),
        channelId: 'uyku', schedule: { at: new Date(at), allowWhileIdle: true } }] });
    }).catch(function () { lastIdle = ''; });
  };

  /* ---------- Play uygulama içi yorum (resmi pencere, önceden soru sorulmaz) ---------- */
  var RV = C.Plugins && C.Plugins.InAppReview;
  var KFIRST = 'uyku-ilk-gun', KREV = 'uyku-yorum-son', KREVN = 'uyku-yorum-sayi', reviewTried = false;
  if (!lget(KFIRST)) lset(KFIRST, Date.now());
  function maybeAskReview(i) {
    if (reviewTried || !RV || i.ongoing || (i.n || 0) < 10) return;
    var now = Date.now(), cnt = lget(KREVN), ts = lget(KREV);
    if (now - lget(KFIRST) < 5 * 86400e3) return;          // en az 5 gün kullanım
    if (cnt >= 2 || (ts && now - ts < 90 * 86400e3)) return; // en fazla 2 kez, 90 gün arayla
    reviewTried = true;
    setTimeout(function () {
      if (document.hidden) return;
      lset(KREV, Date.now()); lset(KREVN, cnt + 1);
      try { Promise.resolve(RV.requestReview()).catch(function () {}); } catch (e) {}
    }, 4000);
  }
  function rateCard() {
    var c = document.createElement('section'); c.className = 'card'; c.id = 'ratecard';
    var h = document.createElement('h2'); h.style.marginBottom = '8px'; h.textContent = T('Uygulamayı değerlendir', 'Rate the app'); c.appendChild(h);
    var p = document.createElement('p'); p.className = 'sub'; p.style.cssText = 'margin:0 0 10px';
    p.textContent = T('Uyku Merdiveni işinize yaradıysa Google Play’de yıldız vermeniz ve birkaç kelime yazmanız başka ebeveynlerin bulmasına yardım eder. Eksik ya da hatalı bir şey varsa yorumda yazabilirsiniz, okuyorum.', 'If Sleep Ladder helped you, a star rating and a few words on Google Play help other parents find it. If something is missing or broken, tell me in a review. I read them all.');
    c.appendChild(p);
    var a = document.createElement('a'); a.className = 'btn sec'; a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://play.google.com/store/apps/details?id=com.yzwebapps.uykumerdiveni';
    a.style.cssText = 'display:inline-block;text-decoration:none;text-align:center';
    a.textContent = T('Play’de değerlendir', 'Rate on Google Play'); c.appendChild(a);
    box.insertAdjacentElement('afterend', c);
  }

  /* ---------- gecikme tespiti ve uyarı ---------- */
  var LATE_MS = 150000; // 2,5 dk üstü gecikme
  function markLate() { lset(KLATE, Date.now()); showWarn(); }
  function checkLate() {
    // Zamanı geçmiş ama hâlâ bekleyen bildirim varsa sistem onu geciktiriyor demektir
    try {
      LN.getPending().then(function (r) {
        var now = Date.now(), late = false;
        ((r && r.notifications) || []).forEach(function (n) {
          var at = plan[n.id];
          if (at && now - at > LATE_MS && now - at < 6 * 3600e3) late = true;
        });
        if (late) markLate();
      }).catch(function () {});
    } catch (e) {}
  }
  try {
    LN.addListener('localNotificationReceived', function (n) {
      var at = n && plan[n.id];
      if (at && Date.now() - at > LATE_MS && Date.now() - at < 6 * 3600e3) markLate();
    });
  } catch (e) {}

  var warn = null;
  function ensureWarn() {
    if (warn) return warn;
    var st = document.getElementById('status'); if (!st || !st.parentNode) return null;
    warn = document.createElement('div'); warn.id = 'rm-warn'; warn.className = 'hint'; warn.hidden = true;
    warn.style.margin = '0 0 14px';
    st.parentNode.insertBefore(warn, st);
    return warn;
  }
  function showWarn() {
    var w = ensureWarn(); if (!w) return;
    if (!(lget(KLATE) > lget(KDISM))) { w.hidden = true; return; }
    w.textContent = '';
    var p = document.createElement('p'); p.style.margin = '0 0 8px';
    p.textContent = T('Hatırlatıcı bildirimi geç gelmiş. Pil tasarrufu ya da uygulama pil kısıtlaması bildirimleri geciktirebilir.', 'A reminder arrived late. Battery saver or an app battery restriction can delay notifications.');
    w.appendChild(p);
    var row = document.createElement('div'); row.className = 'chips';
    var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'chip'; b1.textContent = T('Nasıl düzeltirim', 'How to fix it');
    b1.onclick = function () {
      if (window.sleepMenu) window.sleepMenu('notif'); else if (window.sleepTab) window.sleepTab('set');
      var d = document.getElementById('rm-help'); if (d) { d.open = true; try { d.scrollIntoView({ block: 'center' }); } catch (e) {} }
    };
    var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'chip'; b2.textContent = T('Kapat', 'Dismiss');
    b2.onclick = function () { lset(KDISM, Date.now()); w.hidden = true; };
    row.appendChild(b1); row.appendChild(b2); w.appendChild(row); w.hidden = false;
  }

  /* ---------- tam zamanlı alarm izni (Android 12+) ---------- */
  function exactState() {
    if (!LN.checkExactNotificationSetting) return Promise.resolve(null);
    return LN.checkExactNotificationSetting().then(function (r) { return r && r.exact_alarm; }).catch(function () { return null; });
  }
  function drawExact(el) {
    exactState().then(function (st) {
      el.textContent = '';
      if (!st || st === 'granted') return;
      var p = document.createElement('p'); p.className = 'sub'; p.style.cssText = 'font-size:13px;margin:10px 0 6px';
      p.textContent = T('“Alarmlar ve hatırlatıcılar” izni kapalı. Bildirimler birkaç dakika gecikebilir.', 'The “Alarms & reminders” permission is off. Notifications may be delayed by a few minutes.');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec small'; b.textContent = T('İzni aç', 'Turn on permission');
      b.onclick = function () {
        Promise.resolve(LN.changeExactNotificationSetting()).then(function () { setTimeout(function () { drawExact(el); }, 800); }).catch(function () { toast(T('Ayar açılamadı', 'Could not open the setting')); });
      };
      el.appendChild(p); el.appendChild(b);
    });
  }

  /* ---------- Rüya beslemesi alarmı: annenin seçtiği saatlerde her gün tekrarlanan bildirim (kimlik 21-23) ---------- */
  var DREAM_IDS = [21, 22, 23], dreamChannelOK = {};
  var DREAM_CH = { vib: 'ruya_vib', soft: 'ruya_soft', alarm: 'ruya_alarm' };
  function hasClock() { return !!(window.UykuNative && window.UykuNative.setAlarm); }
  var clockQ = [], clockBusy = false;
  function clockRun() {
    if (clockBusy || !clockQ.length) return; clockBusy = true;
    var f = clockQ.shift(); try { f(); } catch (e) {}
    setTimeout(function () { clockBusy = false; clockRun(); }, 900);
  }
  function clockLabel(t) { return 'Rüya beslemesi ' + t; }
  function syncClock() {
    if (!hasClock()) return;
    var d = dreamCfg(), want = (d.on && d.mode === 'clock') ? d.times.filter(function (x, i, arr) { return arr.indexOf(x) === i; }) : [], have = d.clock.slice();
    have.forEach(function (t) {
      if (want.indexOf(t) < 0 && window.UykuNative.dismissAlarm) clockQ.push(function () { window.UykuNative.dismissAlarm(clockLabel(t)); });
    });
    want.forEach(function (t) {
      if (have.indexOf(t) < 0) { var hm = t.split(':'); clockQ.push(function () { window.UykuNative.setAlarm(+hm[0], +hm[1], clockLabel(t)); }); }
    });
    d.clock = want; save(); clockRun();
  }
  function dreamChId() { var m = dreamCfg().mode; return DREAM_CH[m] || DREAM_CH.soft; }
  function dreamCfg() {
    var d = cfg.dream; if (!d || typeof d !== 'object') d = cfg.dream = { on: false, times: ['23:00'], mode: 'soft' };
    if (!DREAM_CH[d.mode] && !(d.mode === 'clock' && hasClock())) d.mode = 'soft';
    if (!Array.isArray(d.clock)) d.clock = [];
    if (!Array.isArray(d.times)) d.times = [];
    d.times = d.times.filter(function (t) { return /^\d{2}:\d{2}$/.test(t); }).slice(0, 3);
    return d;
  }
  function ensureDreamChannel() {
    var cid = dreamChId();
    if (dreamChannelOK[cid]) return Promise.resolve();
    return Promise.resolve(LN.createChannel({ id: cid, name: T('Rüya beslemesi', 'Dream feed'), description: T('Seçtiğiniz saatlerde alarm', 'Alarm at the times you choose'), importance: 4, visibility: 1, vibration: true }))
      .then(function () { dreamChannelOK[cid] = true; }, function () { dreamChannelOK[cid] = true; });
  }
  function applyDream() {
    var d = dreamCfg();
    syncClock();
    return LN.cancel({ notifications: DREAM_IDS.map(function (i) { return { id: i }; }) }).catch(function () {}).then(function () {
      if (!d.on || !d.times.length || d.mode === 'clock') return;
      return ensurePermission().then(function (ok) {
        if (!ok) return;
        return ensureDreamChannel().then(function () {
          return LN.schedule({ notifications: d.times.map(function (t, i) {
            var hm = t.split(':');
            return { id: DREAM_IDS[i], title: T('Rüya beslemesi vakti', 'Dream feed time'), body: T('Belirlediğiniz saat geldi.', 'The time you set has arrived.'),
              channelId: dreamChId(), schedule: { on: { hour: +hm[0], minute: +hm[1] }, allowWhileIdle: true } };
          }) });
        });
      });
    }).catch(function () {});
  }
  var rmOpen = {};
  function section(parent, key, title, sub, checked, onch) {
    var sec = document.createElement('div'); sec.className = 'rs';
    var h = document.createElement('div'); h.className = 'rh';
    var tx = document.createElement('button'); tx.type = 'button'; tx.className = 'rt';
    var bt = document.createElement('b'); bt.textContent = title;
    var sp = document.createElement('span'); sp.textContent = sub;
    tx.appendChild(bt); tx.appendChild(sp);
    var isOpen = !!checked && !!rmOpen[key];
    if (checked) {
      var ch = document.createElement('i'); ch.className = 'rc'; ch.setAttribute('aria-hidden', 'true'); ch.textContent = '\u203A'; if (isOpen) ch.className += ' o';
      tx.appendChild(ch);
      tx.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      tx.onclick = function () { rmOpen[key] = !rmOpen[key]; render(); };
    } else { tx.disabled = true; }
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'sw'; cb.checked = !!checked; cb.setAttribute('role', 'switch'); cb.setAttribute('aria-label', title);
    cb.onchange = function () { if (cb.checked) rmOpen[key] = true; onch(cb); };
    h.appendChild(tx); h.appendChild(cb); sec.appendChild(h);
    var body = document.createElement('div'); body.className = 'rb';
    if (isOpen) sec.appendChild(body);
    parent.appendChild(sec);
    return body;
  }
  function note(parent, txt) {
    var p = document.createElement('p'); p.className = 'sub'; p.style.cssText = 'font-size:12.5px;margin:0'; p.textContent = txt; parent.appendChild(p);
  }
  function drawDream(parent) {
    var d = dreamCfg();
    var mName = { soft: T('Yumuşak ses', 'Soft sound'), vib: T('Titreşim', 'Vibration'), alarm: T('Yüksek ses', 'Loud'), clock: T('Saat alarmı', 'Clock alarm') }[d.mode];
    var body = section(parent, 'dream', T('Rüya beslemesi alarmı', 'Dream feed alarm'), d.on && d.times.length ? mName + ' · ' + d.times.slice().sort().join(', ') : T('Seçtiğiniz saatlerde her gün', 'Every day at the times you choose'), d.on, function (cb) {
      d.on = cb.checked; save();
      if (d.on) ensurePermission().then(function (ok) {
        if (!ok) { d.on = false; save(); render(); toast(T('Bildirim izni verilmedi. Telefon ayarlarından açın.', 'Notification permission was not granted. Turn it on in phone settings.')); return; }
        applyDream().then(function () { toast(T('Rüya beslemesi alarmı açıldı', 'Dream feed alarm turned on')); });
      }); else applyDream();
      render();
    });
    var secEl = parent.lastChild;
    var lk = document.createElement('button'); lk.type = 'button'; lk.className = 'rk'; lk.textContent = T('Rüya beslemesi nedir?', 'What is a dream feed?');
    lk.onclick = function () { if (window.sleepArticles) window.sleepArticles('ruya'); };
    if (secEl && secEl.className === 'rs') secEl.insertBefore(lk, secEl.children[1] || null);
    if (!d.on || !rmOpen.dream) return;
    var mf = document.createElement('div'); mf.className = 'field'; mf.style.margin = '0';
    var ml = document.createElement('span'); ml.className = 'lb'; ml.textContent = T('Alarm tipi', 'Alarm type'); mf.appendChild(ml);
    var mc = document.createElement('div'); mc.className = 'chips seg';
    [['soft', T('Yumuşak ses', 'Soft sound')], ['vib', T('Titreşim', 'Vibration')], ['alarm', T('Yüksek ses', 'Loud sound')]].concat(hasClock() ? [['clock', T('Saat alarmı', 'Clock alarm')]] : []).forEach(function (o) {
      mc.appendChild(chip(o[1], d.mode === o[0], function () { d.mode = o[0]; save(); applyDream(); render(); }));
    });
    mf.appendChild(mc); body.appendChild(mf);
    note(body, d.mode === 'clock' ? T('Telefonun saat uygulamasına her gün tekrarlayan gerçek alarm kurar, siz kapatana kadar çalar. İpucu: saat uygulamasında bu alarmın sesini kapatıp titreşimi açarsanız bebeği uyandırmadan sizi uyandırır. Saati değiştirirseniz eski alarm silinir; silinmezse saat uygulamasından silin.', 'Sets a real daily alarm in the phone’s clock app that rings until you dismiss it. Tip: in the clock app, turn that alarm’s sound off and vibration on to wake you without waking the baby. If you change the time the old alarm is removed; if it is not, delete it in the clock app.')
      : d.mode === 'vib' ? T('Ses çıkmaz, güçlü titreşim olur. “Rahatsız etmeyin” açıksa duyulmaz.', 'No sound, strong vibration. Not felt if Do Not Disturb is on.')
      : d.mode === 'alarm' ? T('Alarm sesiyle bir kez çalan bildirim, sessizde de duyulur. Ses seviyesini kısık tutun.', 'A notification with the alarm sound, heard even on silent. Keep the volume low.')
      : T('Sakin bir bildirim sesi ve hafif titreşim. “Rahatsız etmeyin” açıksa uygulamaya izin verin.', 'A calm notification sound and light vibration. If Do Not Disturb is on, allow this app.'));
    if (d.mode !== 'clock' && window.UykuNative && window.UykuNative.openChannel) {
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'chip'; sb.style.alignSelf = 'start';
      sb.textContent = T('Sesi ve titreşimi değiştir', 'Change sound and vibration');
      sb.onclick = function () { try { window.UykuNative.openChannel(dreamChId()); } catch (e) {} };
      body.appendChild(sb);
    }
    if (d.mode !== 'clock') {
      var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'chip'; tb.style.alignSelf = 'start';
      tb.textContent = T('Dene (10 sn sonra)', 'Try it (in 10 s)');
      tb.onclick = function () {
        ensurePermission().then(function (ok) {
          if (!ok) { toast(T('Bildirim izni verilmedi', 'Notification permission was not granted')); return; }
          return ensureDreamChannel().then(function () {
            return LN.schedule({ notifications: [{ id: 24, title: T('Rüya beslemesi vakti', 'Dream feed time'), body: T('Deneme: böyle çalacak.', 'Test: this is how it will sound.'), channelId: dreamChId(), schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true } }] });
          }).then(function () { toast(T('10 saniye sonra gelecek. Telefonu yatağın yanına koyun.', 'It will arrive in 10 seconds. Put the phone next to your bed.')); });
        }).catch(function () { toast(T('Kurulamadı', 'Could not set it up')); });
      };
      body.appendChild(tb);
    }
    var wrap = document.createElement('div'); wrap.style.cssText = 'display:grid;gap:8px';
    var tl = document.createElement('span'); tl.className = 'lb'; tl.textContent = T('Saatler', 'Times'); wrap.appendChild(tl);
    d.times.forEach(function (t, i) {
      var r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center';
      var inp = document.createElement('input'); inp.type = 'time'; inp.value = t; inp.setAttribute('aria-label', T('Alarm saati', 'Alarm time')); inp.style.flex = '1';
      inp.onchange = function () { if (!/^\d{2}:\d{2}$/.test(inp.value)) return; d.times[i] = inp.value; save(); applyDream(); };
      var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'chip'; rm.textContent = T('Kaldır', 'Remove');
      rm.onclick = function () { d.times.splice(i, 1); if (!d.times.length) d.on = false; save(); applyDream(); render(); };
      r.appendChild(inp); r.appendChild(rm); wrap.appendChild(r);
    });
    if (d.times.length < 3) {
      var add = document.createElement('button'); add.type = 'button'; add.className = 'chip'; add.style.alignSelf = 'start'; add.textContent = T('+ Saat ekle', '+ Add time');
      add.onclick = function () { d.times.push(['03:00', '01:00', '05:00', '04:00'].filter(function (x) { return d.times.indexOf(x) < 0; })[0] || '02:00'); save(); applyDream(); render(); };
      wrap.appendChild(add);
    }
    body.appendChild(wrap);
  }

  function chip(label, pressed, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.onclick = fn; return b;
  }
  function row(title, opts, key) {
    var f = document.createElement('div'); f.className = 'field'; f.style.margin = '0';
    var l = document.createElement('span'); l.className = 'lb'; l.textContent = title; f.appendChild(l);
    var c = document.createElement('div'); c.className = 'chips';
    opts.forEach(function (m) {
      c.appendChild(chip(m + T(' dk', ' min'), cfg[key] === m, function () { cfg[key] = m; save(); lastKey = ''; render(); apply(last); }));
    });
    f.appendChild(c); return f;
  }

  function helpBox() {
    var d = document.createElement('details'); d.id = 'rm-help'; d.style.cssText = 'margin-top:4px;padding-top:14px;border-top:1px solid var(--line);font-size:14px';
    var sm = document.createElement('summary'); sm.style.cssText = 'cursor:pointer;font-weight:600;min-height:32px';
    sm.textContent = T('Bildirimler gelmiyor ya da geç geliyorsa', 'If notifications are missing or late'); d.appendChild(sm);
    var intro = document.createElement('p'); intro.className = 'sub'; intro.style.cssText = 'font-size:13px;margin:6px 0';
    intro.textContent = T('Android pil tasarrufu açıkken ya da uygulama “kısıtlı” sayılınca arka plandaki bildirimleri geciktirebilir. Uygulamayı açınca gelmesi bunun belirtisidir.', 'When battery saver is on or the app is “restricted”, Android can delay background notifications. If they only show up when you open the app, this is why.');
    d.appendChild(intro);
    var ol = document.createElement('ol'); ol.style.cssText = 'margin:6px 0 0;padding-left:20px;display:grid;gap:6px';
    [
      T('Telefon Ayarlar > Uygulamalar > Uyku Merdiveni > Pil bölümüne girin ve “Kısıtlama yok” (Sınırsız) seçin.', 'Open phone Settings > Apps > Sleep Ladder > Battery and choose “Unrestricted”.'),
      T('Pil tasarrufu modunu kapatın ya da bu uygulamayı istisna listesine ekleyin.', 'Turn off battery saver or add this app to its exceptions.'),
      T('Xiaomi, Huawei ve Oppo’da “Otomatik başlat” iznini açın. Samsung’da uygulamayı “uyku modundaki uygulamalar” listesinden çıkarın.', 'On Xiaomi, Huawei and Oppo, turn on “Autostart”. On Samsung, remove the app from the “sleeping apps” list.'),
      T('Aşağıdaki deneme bildirimine basın, ekranı kapatın ve 5 saniye bekleyin.', 'Tap the test notification below, turn the screen off and wait 5 seconds.')
    ].forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    d.appendChild(ol);
    var a = document.createElement('a'); a.href = 'https://dontkillmyapp.com'; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:inline-block;margin-top:8px;font-size:13px';
    a.textContent = T('Telefon markanıza özel adımlar (dontkillmyapp.com)', 'Steps for your phone brand (dontkillmyapp.com)'); d.appendChild(a);
    return d;
  }

  function css() {
    if (document.getElementById('rm-css')) return;
    var st = document.createElement('style'); st.id = 'rm-css';
    st.textContent = '#remind .rs{padding:14px 0;border-top:1px solid var(--line)}#remind .rs:first-of-type{border-top:0;padding-top:4px}'
      + '#remind .rh{display:flex;align-items:center;gap:12px;min-height:48px}'
      + '#remind .rt{flex:1;min-width:0;position:relative;text-align:left;background:none;border:0;padding:4px 26px 4px 0;font:inherit;color:inherit;cursor:pointer}#remind .rt:disabled{cursor:default;opacity:1}#remind .rc{position:absolute;right:4px;top:50%;margin-top:-13px;font:400 24px/26px var(--font-body);color:var(--muted);font-style:normal;transition:transform .2s}#remind .rc.o{transform:rotate(90deg)}#remind .rt b{display:block;font:700 15.5px var(--font-body);color:var(--fg)}'
      + '#remind .rt span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px;line-height:1.35}'
      + '#remind .rb{display:grid;gap:14px;margin-top:12px}'
      + '#remind input.sw{appearance:none;-webkit-appearance:none;flex:none;width:48px;height:28px;margin:0;border-radius:999px;background:var(--line);position:relative;cursor:pointer;transition:background .2s}'
      + '#remind input.sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}'
      + '#remind input.sw:checked{background:var(--accent)}#remind input.sw:checked::after{transform:translateX(20px)}'
      + '#remind input.sw:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
      + '#remind .rk{display:block;background:none;border:0;padding:0 0 2px;margin:-2px 0 0;font:600 13px var(--font-body);color:var(--accent);text-align:left;cursor:pointer;min-height:32px}'
      + '#remind .seg{display:grid;grid-template-columns:1fr 1fr;gap:8px}#remind .seg .chip{width:100%;padding:0 8px}'
      + '#rm-exact:not(:empty){background:var(--warn-bg);border-radius:12px;padding:10px 12px;margin:0 0 6px;color:var(--fg)}'
      + '#rm-exact p{margin:0 0 8px!important}'
      + '@media (prefers-reduced-motion:reduce){#remind input.sw,#remind input.sw::after,#remind .rc{transition:none}}';
    document.head.appendChild(st);
  }
  function render() {
    css();
    var wasOpen = !!(document.getElementById('rm-help') || {}).open;
    box.hidden = false; box.textContent = '';
    var h = document.createElement('h2'); h.style.marginBottom = '8px'; h.textContent = T('Bildirimler', 'Notifications'); box.appendChild(h);
    var ex = document.createElement('div'); ex.id = 'rm-exact'; box.appendChild(ex); drawExact(ex);

    var b1 = section(box, 'sleep', T('Uyku vakti bildirimleri', 'Sleep time notifications'), cfg.on ? T('Pencereden ' + cfg.before + ' dk, yatıştan ' + cfg.bedBefore + ' dk önce', cfg.before + ' min before the window, ' + cfg.bedBefore + ' min before bed') : T('Uyku penceresi ve yatıştan önce haber verir', 'Alerts before the sleep window and bedtime'), cfg.on, function (cb) {
      if (cb.checked) {
        ensurePermission().then(function (ok) {
          if (!ok) { cfg.on = false; save(); render(); toast(T('Bildirim izni verilmedi. Telefon ayarlarından açın.', 'Notification permission was not granted. Turn it on in phone settings.')); return; }
          cfg.on = true; save(); lastKey = ''; apply(last); render(); toast(T('Hatırlatıcılar açıldı', 'Reminders turned on'));
        });
      } else { cfg.on = false; save(); cancelAll(); render(); }
    });
    if (cfg.on && rmOpen.sleep) {
      b1.appendChild(row(T('Uyku penceresinden önce', 'Before the sleep window'), [5, 10, 15], 'before'));
      b1.appendChild(row(T('Hedef yatıştan önce', 'Before target bedtime'), [15, 30, 60], 'bedBefore'));
      note(b1, T('Son uyanıştan hesaplanır. Uyudu diye işaretleyince bekleyenler iptal olur.', 'Calculated from the last wake-up. Pending ones are cancelled when you log sleep.'));
    }

    var b2 = section(box, 'idle', T('Uzun süredir kayıt yoksa', 'No entry for a while'), cfg.idle ? T((cfg.idleH || 6) + ' saat kayıt girilmezse', 'If nothing is logged for ' + (cfg.idleH || 6) + ' h') : T('Kayıt girmeyi unutursanız hatırlatır', 'Reminds you if you forget to log'), cfg.idle, function (cb) {
      cfg.idle = cb.checked; save(); lastIdle = ''; if (!cfg.idle) cancelIdle(); else if (lastInfo) window.sleepIdle(lastInfo); render();
    });
    if (cfg.idle && rmOpen.idle) {
      var f = document.createElement('div'); f.className = 'field'; f.style.margin = '0';
      var l = document.createElement('span'); l.className = 'lb'; l.textContent = T('Kaç saat sonra', 'After how many hours'); f.appendChild(l);
      var cs = document.createElement('div'); cs.className = 'chips';
      [4, 6, 8].forEach(function (m) { cs.appendChild(chip(m + T(' saat', ' h'), cfg.idleH === m, function () { cfg.idleH = m; save(); lastIdle = ''; render(); if (lastInfo) window.sleepIdle(lastInfo); })); });
      f.appendChild(cs); b2.appendChild(f);
      note(b2, T('Uyku sürerken ve gece 22:00-07:00 arası gelmez.', 'Not while a sleep is in progress, and not between 10 pm and 7 am.'));
    }

    drawDream(box);

    var hb = helpBox(); if (wasOpen) hb.open = true; box.appendChild(hb);
    var t = document.createElement('button'); t.type = 'button'; t.className = 'btn sec small'; t.style.marginTop = '12px'; t.textContent = T('Deneme bildirimi (5 sn)', 'Test notification (5 s)');
    t.onclick = function () {
      ensurePermission().then(function (ok) {
        if (!ok) { toast(T('Bildirim izni verilmedi', 'Notification permission was not granted')); return; }
        return ensureChannel().then(function () {
          var at = Date.now() + 5000; setPlan([{ id: 9, at: at }]);
          return LN.schedule({ notifications: [{ id: 9, title: T('Uyku Merdiveni', 'Sleep Ladder'), body: T('Bildirimler çalışıyor.', 'Notifications are working.'), channelId: 'uyku', schedule: { at: new Date(at), allowWhileIdle: true } }] });
        }).then(function () { toast(T('5 saniye sonra bildirim gelecek. Ekranı kapatabilirsiniz.', 'A notification will arrive in 5 seconds. You can turn the screen off.')); });
      }).catch(function () { toast(T('Bildirim kurulamadı', 'Could not set up the notification')); });
    };
    hb.appendChild(t);
  }
  /* Aylık uyku rehberi bildirimi: bebeğin "X aylık oldu" günü sabah 10:00'da yerel olarak kurulur. Ayrı açma/kapama yok. */
  var MONTH_IDS = [31, 32, 33, 34, 35, 36], monthlyBusy = false;
  function pdate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function applyMonthly() {
    if (monthlyBusy) return; monthlyBusy = true;
    function done() { monthlyBusy = false; }
    try {
      LN.checkPermissions().then(function (p) {
        if (!p || p.display !== 'granted') { done(); return; }
        var st = {}; try { st = JSON.parse(localStorage.getItem('uyku-merdiveni-ayar') || '{}') || {}; } catch (e) {}
        var base = pdate(st.birth), du = pdate(st.due);
        var ids = MONTH_IDS.map(function (i) { return { id: i }; });
        if (!base) { LN.cancel({ notifications: ids }).then(done, done); return; }
        if (du && du.getTime() > base.getTime() && du.getTime() - base.getTime() <= 150 * 864e5) base = du;
        var nm = (st.name || '').trim(), now = Date.now(), list = [];
        for (var k = 1; k <= 18 && list.length < MONTH_IDS.length; k++) {
          var mo = base.getMonth() + k, dim = new Date(base.getFullYear(), mo + 1, 0).getDate();
          var d = new Date(base.getFullYear(), mo, Math.min(base.getDate(), dim), 10, 0, 0);
          if (d.getTime() > now + 60000) list.push({ k: k, d: d });
        }
        var ns = list.map(function (o, i) {
          return {
            id: MONTH_IDS[i], channelId: 'ay', extra: { go: 'guide' },
            title: nm ? T(nm + ' ' + o.k + ' aylık oldu 🎉', nm + ' is ' + o.k + (o.k === 1 ? ' month' : ' months') + ' old 🎉') : T('Bebeğiniz ' + o.k + ' aylık oldu 🎉', 'Your baby is ' + o.k + (o.k === 1 ? ' month' : ' months') + ' old 🎉'),
            body: T('Bu ayın uyku rehberine bakalım mı?', 'Shall we look at this month’s sleep guide?'),
            schedule: { at: o.d }
          };
        });
        Promise.resolve(LN.createChannel({ id: 'ay', name: T('Aylık uyku rehberi', 'Monthly sleep guide'), description: T('Bebeğinizin aylık gününde hatırlatma', 'Reminder on your baby’s monthly birthday'), importance: 3, visibility: 1 })).catch(function () {})
          .then(function () { return LN.cancel({ notifications: ids }); }).catch(function () {})
          .then(function () { return ns.length ? LN.schedule({ notifications: ns }) : null; })
          .then(done, done);
      }).catch(done);
    } catch (e) { done(); }
  }
  function openGuide() {
    var t = document.querySelector('.tabbar [data-tab=ladder]'), g = document.querySelector('.seg [data-sub=guide]');
    if (t) t.click(); if (g) g.click();
  }
  try {
    LN.addListener('localNotificationActionPerformed', function (ev) {
      var x = ev && ev.notification && ev.notification.extra;
      if (x && x.go === 'guide') setTimeout(openGuide, 500);
    });
  } catch (e) {}
  setTimeout(applyMonthly, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(applyMonthly, 2500); });

  render();
  rateCard();
  showWarn();
  setTimeout(checkLate, 1500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { setTimeout(checkLate, 1200); var e = document.getElementById('rm-exact'); if (e) drawExact(e); } });
  if (cfg.on) ensurePermission().catch(function () {});
  if (dreamCfg().on) setTimeout(applyDream, 2000);
})();
