(function () {
  var T = window.T || function (a) { return a; };
  var IL = window.I18N || { clock: function (h, m) { return ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2); } };
  var C = window.Capacitor;
  var LN = C && C.Plugins && C.Plugins.LocalNotifications;
  var native = !!(C && C.isNativePlatform && C.isNativePlatform() && LN);
  var box = document.getElementById('remind');
  window.sleepRemind = function () {};
  if (!native || !box) return;

  var KEY = 'uyku-hatirlat';
  var cfg = { on: true, before: 10, closing: true, bedBefore: 30 };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) for (var k in s) cfg[k] = s[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }
  function toast(t) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = t; el.hidden = false;
    clearTimeout(toast.h); toast.h = setTimeout(function () { el.hidden = true; }, 3000);
  }
  function hhmm(ms) { var d = new Date(ms); return IL.clock(d.getHours(), d.getMinutes()); }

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
    cancelAll().then(function () { lastKey = key; });
    if (!items.length) return;
    ensureChannel().then(function () {
      return LN.schedule({ notifications: items.map(function (i) {
        return { id: i.id, title: i.title, body: i.body, channelId: 'uyku', schedule: { at: new Date(i.at), allowWhileIdle: true } };
      }) });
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
    ensureChannel().then(function () {
      return LN.cancel({ notifications: [{ id: 4 }] }).catch(function () {});
    }).then(function () {
      return LN.schedule({ notifications: [{ id: 4, title: c.title, body: c.body, channelId: 'uyku', schedule: { at: new Date(c.at), allowWhileIdle: true } }] });
    }).catch(function () { lastCheck = ''; });
  };

  function chip(label, pressed, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.onclick = fn; return b;
  }
  function row(title, opts, key) {
    var f = document.createElement('div'); f.className = 'field'; f.style.margin = '14px 0 0';
    var l = document.createElement('span'); l.className = 'lb'; l.textContent = title; f.appendChild(l);
    var c = document.createElement('div'); c.className = 'chips';
    opts.forEach(function (m) {
      c.appendChild(chip(m + T(' dk', ' min'), cfg[key] === m, function () { cfg[key] = m; save(); lastKey = ''; render(); apply(last); }));
    });
    f.appendChild(c); return f;
  }

  function render() {
    box.hidden = false; box.textContent = '';
    var h = document.createElement('h2'); h.style.marginBottom = '8px'; h.textContent = T('Hatırlatıcılar', 'Reminders'); box.appendChild(h);
    var lab = document.createElement('label'); lab.className = 'chk';
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = cfg.on;
    cb.onchange = function () {
      if (cb.checked) {
        ensurePermission().then(function (ok) {
          if (!ok) { cb.checked = false; cfg.on = false; save(); toast(T('Bildirim izni verilmedi. Telefon ayarlarından açın.', 'Notification permission was not granted. Turn it on in phone settings.')); return; }
          cfg.on = true; save(); lastKey = ''; apply(last); toast(T('Hatırlatıcılar açıldı', 'Reminders turned on'));
        });
      } else { cfg.on = false; save(); cancelAll(); }
    };
    lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + T('Uyku vakti bildirimleri', 'Sleep time notifications'))); box.appendChild(lab);
    var p = document.createElement('p'); p.className = 'sub'; p.style.cssText = 'font-size:13px;margin:6px 0 0';
    p.textContent = T('Son uyanış saatinden hesaplanır. Uyudu diye işaretleyince bekleyen bildirimler iptal olur.', 'Calculated from the last wake-up time. Pending notifications are cancelled when you mark your baby as asleep.'); box.appendChild(p);
    box.appendChild(row(T('Uyku penceresinden önce', 'Before the sleep window'), [5, 10, 15], 'before'));
    box.appendChild(row(T('Hedef yatıştan önce', 'Before target bedtime'), [15, 30, 60], 'bedBefore'));
    var a = document.createElement('div'); a.className = 'actions'; a.style.marginTop = '14px';
    var t = document.createElement('button'); t.type = 'button'; t.className = 'btn sec small'; t.textContent = T('Deneme bildirimi (5 sn)', 'Test notification (5 s)');
    t.onclick = function () {
      ensurePermission().then(function (ok) {
        if (!ok) { toast(T('Bildirim izni verilmedi', 'Notification permission was not granted')); return; }
        return ensureChannel().then(function () {
          return LN.schedule({ notifications: [{ id: 9, title: T('Uyku Merdiveni', 'Sleep Ladder'), body: T('Bildirimler çalışıyor.', 'Notifications are working.'), channelId: 'uyku', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] });
        }).then(function () { toast(T('5 saniye sonra bildirim gelecek. Ekranı kapatabilirsiniz.', 'A notification will arrive in 5 seconds. You can turn the screen off.')); });
      }).catch(function () { toast(T('Bildirim kurulamadı', 'Could not set up the notification')); });
    };
    a.appendChild(t); box.appendChild(a);
  }
  render();
  if (cfg.on) ensurePermission().catch(function () {});
})();
