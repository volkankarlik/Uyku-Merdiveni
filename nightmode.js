/* Gece modu: çok sade, çok koyu, tema renginde (nane/teal) ekran. Tek dev düğme: Uyudu / Uyandı. */
(function () {
  var T = window.T || function (a) { return a; };
  var ov = null, tmr = null, pushed = false, undoT = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(min) {
    min = Math.max(0, Math.floor(min));
    var h = Math.floor(min / 60), m = min % 60;
    if (h && m) return h + T(' sa ', ' h ') + m + T(' dk', ' min');
    if (h) return h + T(' sa', ' h');
    return m + T(' dk', ' min');
  }
  function css() {
    if (document.getElementById('nm-css')) return;
    var st = document.createElement('style'); st.id = 'nm-css';
    st.textContent = '#nm{position:fixed;inset:0;z-index:35;background:#04080A;color:#4C8486;display:flex;flex-direction:column;padding:calc(14px + env(safe-area-inset-top,0px)) 20px calc(20px + env(safe-area-inset-bottom,0px));font-family:var(--font-body,system-ui,sans-serif)}'
      + '#nm[hidden]{display:none}'
      + '#nm .nt{display:flex;justify-content:space-between;align-items:center;min-height:44px}'
      + '#nm .nx{background:none;border:1px solid #14282b;color:#3f7072;border-radius:999px;min-height:40px;padding:0 16px;font:600 14px var(--font-body,system-ui)}'
      + '#nm .nc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px}'
      + '#nm .nk{font:300 64px/1 var(--font-body,system-ui);letter-spacing:2px;color:#2f5a5c}'
      + '#nm .ns{font:600 20px var(--font-body,system-ui);color:#4C8486}'
      + '#nm .nu{min-height:40px;background:none;border:0;color:#3f7072;font:600 14px var(--font-body,system-ui);text-decoration:underline}'
      + '#nm .nb{width:100%;height:42vh;min-height:220px;border-radius:32px;border:2px solid #17383b;background:#0a1a1c;color:#5FA9AB;font:700 40px var(--font-body,system-ui);cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '#nm .nb:active{background:#0f2528}'
      + '#nm .nb small{display:block;font:500 15px var(--font-body,system-ui);color:#3f7072;margin-top:8px}';
    document.head.appendChild(st);
  }
  function state() { try { return window.sleepQuick.state(); } catch (e) { return { ongoing: null, lastWake: 0, birth: false }; } }
  function draw() {
    if (!ov || ov.hidden) return;
    var s = state(), d = new Date(), now = d.getTime();
    ov.querySelector('.nk').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    var st = ov.querySelector('.ns'), btn = ov.querySelector('.nb');
    if (!s.birth) { st.textContent = T('Önce doğum tarihini girin', 'Enter the birth date first'); }
    else if (s.ongoing) st.textContent = T('Uyuyor · ', 'Asleep · ') + fmt((now - s.ongoing.start) / 60000);
    else st.textContent = s.lastWake ? T('Uyanık · ', 'Awake · ') + fmt((now - s.lastWake) / 60000) : T('Uyanık', 'Awake');
    btn.innerHTML = (s.ongoing ? T('Uyandı', 'Woke up') : T('Uyudu', 'Fell asleep')) + '<small>' + (s.ongoing ? T('uyanma anını kaydet', 'log the wake-up') : T('uyuma anını kaydet', 'log the fall-asleep')) + '</small>';
    btn.setAttribute('data-wake', s.ongoing ? '1' : '0');
  }
  function tap() {
    var s = state(), r;
    try { r = s.ongoing ? window.sleepQuick.wake() : window.sleepQuick.sleep(); } catch (e) { r = { ok: false, msg: '' }; }
    try { if (navigator.vibrate) navigator.vibrate(r && r.ok ? 40 : [30, 60, 30]); } catch (e) {}
    var u = ov.querySelector('.nu');
    u.style.visibility = 'visible'; u.textContent = (r && r.msg ? r.msg + ' · ' : '') + (r && r.ok ? T('Geri al', 'Undo') : '');
    u.onclick = function () { if (r && r.ok && window.sleepQuick.undo()) { u.textContent = T('Geri alındı', 'Undone'); } draw(); clearTimeout(undoT); undoT = setTimeout(function () { u.style.visibility = 'hidden'; }, 3000); };
    clearTimeout(undoT); undoT = setTimeout(function () { u.style.visibility = 'hidden'; }, 8000);
    setTimeout(draw, 200);
  }
  function build() {
    css();
    ov = document.createElement('div'); ov.id = 'nm'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', T('Gece modu', 'Night mode')); ov.hidden = true;
    ov.innerHTML = '<div class="nt"><button type="button" class="nx" id="nmx">' + T('Çık', 'Exit') + '</button></div>'
      + '<div class="nc"><div class="nk"></div><div class="ns"></div><button type="button" class="nu" style="visibility:hidden"></button></div>'
      + '<button type="button" class="nb"></button>';
    document.body.appendChild(ov);
    ov.querySelector('.nb').onclick = tap;
    ov.querySelector('#nmx').onclick = function () { try { history.back(); } catch (e) { close(); } };
    window.addEventListener('popstate', function () { if (ov && !ov.hidden) close(true); });
  }
  function open() {
    if (!ov) build();
    ov.hidden = false; document.body.style.overflow = 'hidden';
    try { history.pushState({ nm: 1 }, ''); pushed = true; } catch (e) {}
    draw(); clearInterval(tmr); tmr = setInterval(draw, 10000);
  }
  function close(fromPop) {
    if (!ov || ov.hidden) return;
    ov.hidden = true; document.body.style.overflow = ''; clearInterval(tmr);
    if (!fromPop && pushed) { pushed = false; }
  }
  window.sleepNight = { open: open, close: close };
})();
