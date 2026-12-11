/* Analiz sekmesi / Insights tab. Kayıtlardan hesaplanan betimleyici özetler; tanı koymaz. Her şey telefonda hesaplanır. */
(function () {
  var T = window.T || function (a) { return a; };
  var IL = window.I18N || { lang: 'tr', loc: 'tr-TR', h12: false, dur: function (m) { return Math.round(m) + 'dk'; }, num: function (v, d) { return Number(v).toFixed(d == null ? 1 : d); }, clock: function (h, m) { return h + ':' + (m < 10 ? '0' : '') + m; } };
  var EN = IL.lang === 'en', DAY = 864e5, KEY = 'uyku-analiz-gun', DAYS = 7;
  try { var q = +localStorage.getItem(KEY); if (q === 7 || q === 14 || q === 30) DAYS = q; } catch (e) {}

  /* Renkler doğrulandı (validate_palette): gündüz = turuncu, gece = mavi; ikisi de açık/koyu yüzeyde 3:1 üstü, CVD ayrımı yüksek. */
  var css = ':root{--ins-nap:#eb6834;--ins-night:#2a78d6}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--ins-nap:#d95926;--ins-night:#3987e5}}' +
    ':root[data-theme="dark"]{--ins-nap:#d95926;--ins-night:#3987e5}' +
    '.insw{display:grid;gap:14px}' +
    '.ins-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px}' +
    '.ins-card h2{margin:0 0 4px}' +
    '.ins-sub{color:var(--muted);font-size:13px;margin:0 0 10px}' +
    '.ins-note{color:var(--muted);font-size:12px;margin:10px 0 0}' +
    '.ins-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}' +
    '.ins-t{background:var(--surface2);border-radius:12px;padding:10px;min-width:0}' +
    '.ins-t .k{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}' +
    '.ins-t .v{font:700 20px/1.2 var(--font-display);margin:3px 0 1px;overflow-wrap:anywhere}' +
    '.ins-t .d{font-size:12px;color:var(--muted)}' +
    '.ins-pts{margin:0;padding-left:18px;display:grid;gap:8px}' +
    '.ins-tl-row{display:grid;grid-template-columns:50px 1fr;gap:8px;align-items:center;margin:3px 0}' +
    '.ins-tl-l{font-size:12px;color:var(--muted)}' +
    '.ins-tl-t{position:relative;height:18px;border-radius:5px;background:linear-gradient(to right,var(--line) 1px,transparent 1px) 0 0/25% 100%,var(--surface2)}' +
    '.ins-tb{position:absolute;top:2px;bottom:2px;border-radius:3px;min-width:2px;cursor:pointer}' +
    '.ins-tb.nap{background:var(--ins-nap)}.ins-tb.night{background:var(--ins-night)}' +
    '.ins-tb.open{background:transparent;border:2px dashed currentColor;box-sizing:border-box}.ins-tb.open.nap{color:var(--ins-nap)}.ins-tb.open.night{color:var(--ins-night)}' +
    '.ins-tw{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--fg);box-shadow:0 0 0 2px var(--surface);cursor:pointer}' +
    '.ins-ax{display:grid;grid-template-columns:50px 1fr;gap:8px;margin-top:2px}' +
    '.ins-ax div{display:flex;justify-content:space-between;font-size:11px;color:var(--muted)}' +
    '.ins-lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:12px;color:var(--muted)}' +
    '.ins-lg span{display:inline-flex;align-items:center;gap:5px}' +
    '.ins-sq{width:12px;height:12px;border-radius:3px;display:inline-block}' +
    '.ins-dot{width:9px;height:9px;border-radius:50%;background:var(--fg);display:inline-block}' +
    '.ins-tip{min-height:18px;font-size:13px;margin:8px 0 0}' +
    '.ins-bc{display:flex;align-items:flex-end;gap:3px;height:120px;margin-top:6px}' +
    '.ins-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;height:100%;cursor:pointer}' +
    '.ins-bz{width:100%;max-width:28px;background:var(--ins-night);border-radius:4px 4px 0 0;min-height:2px}' +
    '.ins-bz.nil{background:transparent;border-bottom:2px solid var(--line);border-radius:0}' +
    '.ins-bv{font-size:10px;color:var(--fg);height:14px;line-height:14px}' +
    '.ins-bl{display:flex;gap:3px;margin-top:3px}.ins-bl span{flex:1;text-align:center;font-size:10px;color:var(--muted);min-width:0;white-space:nowrap;overflow:hidden}' +
    '.ins-tab{width:100%;border-collapse:collapse;font-size:13px}' +
    '.ins-tab th{font-weight:600;color:var(--muted);text-align:right;padding:6px 4px;border-bottom:1px solid var(--line);font-size:12px}' +
    '.ins-tab td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums}' +
    '.ins-tab th:first-child,.ins-tab td:first-child{text-align:left}' +
    '.ins-tab tr.best td{font-weight:700;background:var(--surface2)}' +
    '.ins-mb{display:inline-block;vertical-align:middle;width:52px;height:6px;border-radius:3px;background:var(--surface2);margin-right:6px;overflow:hidden}' +
    '.ins-mb i{display:block;height:100%;background:var(--ins-night);border-radius:3px}' +
    '.ins-card details{margin-top:12px;font-size:14px}.ins-card summary{cursor:pointer;font-weight:600;min-height:32px}' +
    '.ins-empty{color:var(--muted);font-size:14px;margin:0}';
  (function () { try { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); } catch (e) {} })();

  var last = null, box = null;

  function isSl(r) { return r.kind === 'nap' || r.kind === 'night'; }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function med(a) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  function sd(a) { if (a.length < 2) return 0; var m = avg(a); return Math.sqrt(avg(a.map(function (x) { return (x - m) * (x - m); }))); }
  function shift(ms, n) { var d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
  function mid(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D(m) { return IL.dur(m); }
  function f1(v) { return IL.num(v, 1); }
  function sdur(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + D(Math.abs(v)); }
  function pct(n, d) { return d ? Math.round(n / d * 100) : 0; }
  function hr(h) { return EN && IL.h12 ? (h === 0 || h === 24 ? '12 AM' : h === 12 ? '12 PM' : (h % 12) + (h < 12 ? ' AM' : ' PM')) : (h === 24 ? '24' : (h < 10 ? '0' : '') + h); }
  function hrs(h) { h = h % 24; return EN && IL.h12 ? ((h % 12) || 12) + (h < 12 ? 'a' : 'p') : (h < 10 ? '0' : '') + h; }
  function mclock(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return IL.clock(Math.floor(min / 60), min % 60); }
  function dlabel(ms, o) { return new Date(ms).toLocaleDateString(IL.loc, o || { weekday: 'short', day: 'numeric' }); }
  function tmin(v) { var p = (v || '').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function clk(ms) { var d = new Date(ms); return IL.clock(d.getHours(), d.getMinutes()); }
  function tip(s) { return ' data-tip="' + esc(s) + '" title="' + esc(s) + '"'; }

  /* 24 saatlik toplam için genel referans aralıklar (bebeğe göre değişir). */
  function refRange(f) {
    if (!isFinite(f)) return null;
    if (f < 4) return { lo: 14, hi: 17, src: 'NSF 2015' };
    if (f < 12) return { lo: 12, hi: 16, src: 'AASM 2016' };
    if (f < 24) return { lo: 11, hi: 14, src: 'AASM 2016' };
    return null;
  }

  /* [a, bDay) aralığındaki tamamlanmış günlerin toplamları; [a, bSl) içindeki uykuların kendi ölçümleri */
  function metrics(ctx, a, bDay, bSl) {
    var recs = ctx.records, days = {}, nights = [], sl = [], nws = recs.filter(function (r) { return r.kind === 'nw'; });
    function dd(k) { return days[k] || (days[k] = { k: k, napMin: 0, napN: 0, nightMin: 0, hasNight: false, nw: 0 }); }
    recs.forEach(function (r) {
      if (!isSl(r)) return;
      if (r.start >= a && r.start < bSl) sl.push(r);
      if (!r.end) return;
      if (r.kind === 'nap') { if (r.start >= a && r.start < bDay) { var d = dd(ctx.dsOf(r.start)); d.napMin += (r.end - r.start) / 6e4; d.napN++; } }
      else { var k = ctx.dsOf(r.end); if (k >= a && k < bDay) { var d2 = dd(k); d2.nightMin += (r.end - r.start) / 6e4; d2.hasNight = true; nights.push(r); } }
    });
    var stretch = [], nwN = [];
    nights.forEach(function (n) {
      var pts = [n.start, n.end], cnt = 0;
      nws.forEach(function (w) { if (w.start >= n.start && w.start <= n.end) { pts.push(w.start); cnt++; } });
      pts.sort(function (x, y) { return x - y; });
      var best = 0; for (var i = 1; i < pts.length; i++) best = Math.max(best, pts[i] - pts[i - 1]);
      stretch.push(best / 6e4); nwN.push(cnt); dd(ctx.dsOf(n.end)).nw = cnt;
    });
    var list = Object.keys(days).map(function (k) { return days[k]; }).filter(function (d) { return d.hasNight; }).sort(function (x, y) { return x.k - y.k; });
    var st = sl.filter(function (r) { return num(r.settle); }), su = sl.filter(function (r) { return num(r.support); });
    return {
      days: list, sl: sl, nights: nights,
      total: avg(list.map(function (d) { return d.napMin + d.nightMin; })),
      napN: avg(list.map(function (d) { return d.napN; })),
      napMin: avg(list.map(function (d) { return d.napMin; })),
      night: avg(list.map(function (d) { return d.nightMin; })),
      nwPer: avg(nwN), stretch: avg(stretch),
      settle: avg(st.map(function (r) { return r.settle; })), settleN: st.length,
      support: avg(su.map(function (r) { return r.support; })),
      calm: su.length ? pct(su.filter(function (r) { return r.cry <= 1; }).length, su.length) : null
    };
  }

  /* Her gündüz uykusundan önceki uyanıklık süresi (dk) */
  function gapsBefore(ctx, from) {
    var ev = [], out = [];
    ctx.records.forEach(function (r) { if (isSl(r) && r.end) ev.push(r.end); if (r.kind === 'wake') ev.push(r.start); });
    ev.sort(function (x, y) { return x - y; });
    ctx.records.filter(function (r) { return r.kind === 'nap' && r.start >= from; }).forEach(function (n) {
      var prev = 0; for (var i = 0; i < ev.length; i++) { if (ev[i] <= n.start) prev = ev[i]; else break; }
      var g = prev ? (n.start - prev) / 6e4 : 0;
      if (g >= 30 && g <= 360) out.push({ g: g, r: n });
    });
    return out;
  }

  /* ---- küçük bileşenler ---- */
  function tile(k, v, d) { return '<div class="ins-t"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="d">' + (d || '') + '</div></div>'; }
  function barChart(items, o) {
    o = o || {};
    var max = o.max || Math.max.apply(null, items.map(function (i) { return num(i.v) ? i.v : 0; }).concat([1])), n = items.length, step = Math.ceil(n / 7), h = '<div class="ins-bc" role="img" aria-label="' + esc(o.label || '') + '">';
    items.forEach(function (i) {
      var has = num(i.v), hh = has ? Math.max(2, Math.round(i.v / max * 100)) : 0;
      h += '<div class="ins-col"' + (i.t ? tip(i.t) : '') + '><div class="ins-bv">' + (has && n <= 14 ? i.vl : '') + '</div><div class="ins-bz' + (has ? '' : ' nil') + '" style="height:' + (has ? hh + '%' : '0') + '"></div></div>';
    });
    h += '</div><div class="ins-bl">';
    items.forEach(function (i, ix) { h += '<span>' + ((n - 1 - ix) % step === 0 ? esc(i.l) : '') + '</span>'; });
    return h + '</div><p class="ins-tip" aria-live="polite"></p>';
  }
  function meter(v, max) { return '<span class="ins-mb"><i style="width:' + Math.max(4, Math.min(100, Math.round(v / max * 100))) + '%"></i></span>'; }

  /* ---- ana çizim ---- */
  function render(el, ctx) {
    last = ctx; box = el;
    if (!el._b) { el._b = true; el.addEventListener('click', onClick); }
    var now = ctx.now.getTime(), today = ctx.dayStart(ctx.now), a = shift(today, -DAYS), pa = shift(a, -DAYS);
    var cur = metrics(ctx, a, today, now + 1), prev = metrics(ctx, pa, a, a);
    var a14 = shift(today, -Math.max(DAYS, 14));
    var sleeps = ctx.records.filter(isSl);
    var h = '';

    /* başlık + dönem seçici */
    h += '<div class="ins-card"><h2>' + T('Analiz', 'Insights') + '</h2><p class="ins-sub">' + T('Kayıtlarınızdan hesaplanır, hepsi bu telefonda. Tanı koymaz, örüntüleri gösterir.', 'Calculated from your entries, all on this phone. It does not diagnose, it shows patterns.') + '</p><div class="chips">';
    [7, 14, 30].forEach(function (d) { h += '<button type="button" class="chip" data-ins="days" data-val="' + d + '" aria-pressed="' + (d === DAYS) + '">' + T('Son {n} gün', 'Last {n} days', { n: d }) + '</button>'; });
    h += '</div></div>';

    if (sleeps.length < 3) {
      h += '<div class="ins-card"><p class="ins-empty">' + T('Analiz için en az 3 uyku kaydı gerekir. Birkaç gün kayıt tutunca burada trendler, en rahat uyanıklık süresi, gece uyanma saatleri ve daha fazlası görünür.', 'Insights need at least 3 logged sleeps. After a few days of logging you will see trends, your baby’s best awake time, waking times at night and more here.') + '</p></div>';
      el.innerHTML = h; return;
    }

    /* öne çıkanlar */
    var pts = [], wk = sweet(ctx, a14), sh = shortNaps(ctx, a), nwp = nightWakePattern(ctx, a), cons = consistency(ctx, a, now);
    if (cur.total != null && prev.total != null && Math.abs(cur.total - prev.total) >= 20) pts.push(T('Günlük toplam uyku ortalaması önceki {n} güne göre {d} {y}.', 'Average total sleep per day is {d} {y} compared with the previous {n} days.', { n: DAYS, d: D(Math.abs(cur.total - prev.total)), y: cur.total > prev.total ? T('arttı', 'higher') : T('azaldı', 'lower') }));
    if (cur.stretch != null && cur.night != null) pts.push(T('Gecenin en uzun kesintisiz parçası ortalama {d}.', 'The longest unbroken stretch of the night averages {d}.', { d: D(cur.stretch) }) + (prev.stretch != null && Math.abs(cur.stretch - prev.stretch) >= 15 ? ' ' + T('Önceki döneme göre {d}.', '{d} compared with the previous period.', { d: sdur(cur.stretch - prev.stretch) }) : ''));
    if (sh && sh.n >= 3 && sh.sharePct >= 40) pts.push(T('Gündüz uykularının %{p}’i 45 dakikadan kısa bitti. Bebek uyku döngüsünü bağlayamıyor olabilir, uyku bağlama hatırlatıcısı bu yüzden işe yarayabilir.', '{p}% of naps ended before 45 minutes. Your baby may not be linking sleep cycles, so the sleep-linking reminder may help.', { p: sh.sharePct }));
    if (wk) pts.push(T('Kayıtlarda en kolay daldığı uyanıklık süresi {a}–{b} (ort. {s} dk, {n} uyku).', 'Your baby fell asleep most easily after {a}–{b} awake (avg {s} min, {n} naps).', { a: D(wk.best.a), b: D(wk.best.a + 30), s: Math.round(wk.best.avg), n: wk.best.n }));
    if (nwp && nwp.topShare >= 40 && nwp.total >= 4) pts.push(T('Ara uyanmaların %{p}’i {a}–{b} arasında.', '{p}% of waking happens between {a} and {b}.', { p: nwp.topShare, a: hr(nwp.topH), b: hr((nwp.topH + 2) % 24) }));
    if (cons && cons.bed && Math.abs(cons.bedDiff) >= 20) pts.push(T('Ortalama yatış saatiniz {t}, hedefinizden {d} {y}.', 'Your average bedtime is {t}, {d} {y} than your target.', { t: mclock(cons.bed.mean), d: D(Math.abs(cons.bedDiff)), y: cons.bedDiff > 0 ? T('geç', 'later') : T('erken', 'earlier') }));
    if (cur.settle != null && prev.settle != null && cur.settleN >= 3 && prev.settleN >= 3 && Math.abs(cur.settle - prev.settle) >= 3) pts.push(T('Uykuya dalma süresi ortalama {a} dk, önceki dönemde {b} dk idi.', 'Time to fall asleep averages {a} min, it was {b} min in the previous period.', { a: Math.round(cur.settle), b: Math.round(prev.settle) }));
    if (cur.support != null && prev.support != null && Math.abs(cur.support - prev.support) >= 0.3) pts.push(T('Ortalama destek basamağı {a}, önceki dönemde {b}.', 'Average support step is {a}, it was {b} in the previous period.', { a: f1(cur.support), b: f1(prev.support) }));
    if (pts.length) { h += '<div class="ins-card"><h2>' + T('Öne çıkanlar', 'Highlights') + '</h2><ul class="ins-pts">'; pts.slice(0, 6).forEach(function (p) { h += '<li>' + esc(p) + '</li>'; }); h += '</ul></div>'; }

    /* özet kutuları */
    var rf = refRange(ctx.age.f), tot = cur.total;
    h += '<div class="ins-card"><h2>' + T('Günlük ortalamalar', 'Daily averages') + '</h2><p class="ins-sub">' + T('Son {n} günün tamamlanmış günleri (bugün hariç).', 'Completed days of the last {n} days (today not included).', { n: DAYS }) + '</p><div class="ins-tiles">';
    h += tile(T('Toplam uyku', 'Total sleep'), tot != null ? D(tot) : '—', (tot != null && prev.total != null && Math.abs(tot - prev.total) >= 5 ? sdur(tot - prev.total) + ' ' + T('önceki dönem', 'vs previous') : '') + (rf ? '<br>' + T('Genel referans {a}–{b} sa ({s})', 'General reference {a}–{b} h ({s})', { a: rf.lo, b: rf.hi, s: rf.src }) : ''));
    h += tile(T('Gündüz uykusu', 'Naps'), cur.napN != null ? T('{n} uyku', '{n} naps', { n: f1(cur.napN) }) : '—', cur.napMin != null ? D(cur.napMin) + T(' toplam', ' total') : '');
    h += tile(T('Gece uykusu', 'Night sleep'), cur.night != null ? D(cur.night) : '—', cur.nwPer != null ? T('{n} ara uyanma / gece', '{n} wakings / night', { n: f1(cur.nwPer) }) : '');
    h += tile(T('Uykuya dalma', 'Falling asleep'), cur.settle != null ? D(cur.settle) : '—', cur.calm != null ? T('Uykuların %{p}’i sakin', '{p}% of sleeps were calm', { p: cur.calm }) : '');
    h += '</div>' + (cur.days.length < 2 ? '<p class="ins-note">' + T('Ortalamalar için en az 2 tamamlanmış gün (gece kaydıyla) gerekir.', 'Averages need at least 2 completed days (with a night entry).') + '</p>' : '') + '</div>';

    /* zaman çizelgesi */
    var rows = Math.min(DAYS, 14), tl = '', staleN = sleeps.filter(function (r) { return !r.end && now - r.start > 12 * 36e5; }).length;
    for (var i = 0; i < rows; i++) {
      var m0 = mid(shift(now, -i)), m1 = shift(m0, 1), seg = '';
      sleeps.forEach(function (r) {
        var stale = !r.end && now - r.start > 12 * 36e5, e = r.end || (stale ? r.start + 25 * 6e4 : now); if (r.start >= m1 || e <= m0) return;
        var x = Math.max(r.start, m0), y = Math.min(e, m1), lab = (r.kind === 'night' ? T('Gece', 'Night') : T('Gündüz', 'Nap')) + ' ' + clk(r.start) + ' – ' + (r.end ? clk(r.end) + ' (' + D((r.end - r.start) / 6e4) + ')' : (stale ? T('bitiş saati kaydedilmemiş', 'no end time logged') : T('devam ediyor', 'ongoing')));
        seg += '<i class="ins-tb ' + r.kind + (stale ? ' open' : '') + '" style="left:' + ((x - m0) / (m1 - m0) * 100).toFixed(2) + '%;width:' + ((y - x) / (m1 - m0) * 100).toFixed(2) + '%"' + tip(lab) + '></i>';
      });
      ctx.records.forEach(function (w) {
        if (w.kind !== 'nw' || w.start < m0 || w.start >= m1) return;
        seg += '<b class="ins-tw" style="left:' + ((w.start - m0) / (m1 - m0) * 100).toFixed(2) + '%"' + tip(T('Ara uyanma {t}', 'Brief waking {t}', { t: clk(w.start) })) + '></b>';
      });
      tl += '<div class="ins-tl-row"><span class="ins-tl-l">' + esc(dlabel(m0)) + '</span><div class="ins-tl-t">' + seg + '</div></div>';
    }
    h += '<div class="ins-card"><h2>' + T('Uyku çizelgesi', 'Sleep timeline') + '</h2><p class="ins-sub">' + T('Her satır bir gün, soldan sağa 24 saat. Çubuğa dokunursanız saatleri görürsünüz.', 'Each row is one day, 24 hours left to right. Tap a bar to see the times.') + '</p>' + tl +
      '<div class="ins-ax"><span></span><div><span>' + hr(0) + '</span><span>' + hr(6) + '</span><span>' + hr(12) + '</span><span>' + hr(18) + '</span><span>' + hr(24) + '</span></div></div>' +
      '<div class="ins-lg"><span><i class="ins-sq" style="background:var(--ins-nap)"></i>' + T('Gündüz uykusu', 'Nap') + '</span><span><i class="ins-sq" style="background:var(--ins-night)"></i>' + T('Gece uykusu', 'Night sleep') + '</span><span><i class="ins-dot"></i>' + T('Ara uyanma', 'Brief waking') + '</span></div><p class="ins-tip" aria-live="polite"></p>' + (staleN ? '<p class="ins-note">' + T('{n} kayıtta uyanış saati yok (kesikli çubuk). Kayıtlar sekmesinde “Düzenle” ile uyanış saatini ekleyin.', '{n} entries have no wake-up time (dashed bar). Add it with “Edit” in the Log tab.', { n: staleN }) + '</p>' : '') + '</div>';

    /* günlük dalma süresi + destek basamağı */
    var keys = []; for (var j = DAYS - 1; j >= 0; j--) keys.push(shift(today, -j));
    var perDay = {}; cur.sl.forEach(function (r) { var k = ctx.dsOf(r.start); (perDay[k] = perDay[k] || []).push(r); });
    var setItems = keys.map(function (k) { var l = (perDay[k] || []).filter(function (r) { return num(r.settle); }), v = l.length ? avg(l.map(function (r) { return r.settle; })) : null; return { v: v, vl: v != null ? Math.round(v) : '', l: dlabel(k, { day: 'numeric' }), t: dlabel(k) + ': ' + (v != null ? T('ortalama {n} dk', 'average {n} min', { n: Math.round(v) }) : T('kayıt yok', 'no entries')) }; });
    var supItems = keys.map(function (k) { var l = (perDay[k] || []).filter(function (r) { return num(r.support); }), v = l.length ? avg(l.map(function (r) { return r.support; })) : null; return { v: v, vl: v != null ? f1(v) : '', l: dlabel(k, { day: 'numeric' }), t: dlabel(k) + ': ' + (v != null ? T('ortalama basamak {n}', 'average step {n}', { n: f1(v) }) : T('kayıt yok', 'no entries')) }; });
    h += '<div class="ins-card"><h2>' + T('Uykuya dalma süresi', 'Time to fall asleep') + '</h2><p class="ins-sub">' + T('Günlük ortalama, dakika. Daha kısa çubuk daha çabuk daldı demektir.', 'Daily average in minutes. A shorter bar means your baby fell asleep faster.') + '</p>' + barChart(setItems, { label: T('Günlük ortalama dalma süresi', 'Daily average time to fall asleep') }) + '</div>';
    h += '<div class="ins-card"><h2>' + T('Destek basamağı', 'Support step') + '</h2><p class="ins-sub">' + T('Günlük ortalama. 0 desteksiz, 5 emzirerek. Aşağı inmesi, bebeğin daha az destekle daldığını gösterir.', 'Daily average. 0 is no support, 5 is feeding. A downward trend means your baby falls asleep with less support.') + '</p>' + barChart(supItems, { max: 5, label: T('Günlük ortalama destek basamağı', 'Daily average support step') }) + '</div>';

    /* en rahat uyanıklık süresi */
    h += '<div class="ins-card"><h2>' + T('En rahat uyanıklık süresi', 'Best awake time') + '</h2>';
    if (!wk) h += '<p class="ins-empty">' + T('Her gündüz uykusundan önceki uyanıklığı ve dalma süresini kaydedince, bebeğin hangi aralıkta en kolay daldığı burada çıkar. En az 8 gündüz uykusu (dalma süresiyle) gerekir.', 'Once enough naps are logged with time to fall asleep, this shows after how much awake time your baby falls asleep most easily. At least 8 naps are needed.') + '</p>';
    else {
      var w0 = ctx.windowFor(ctx.age.f);
      h += '<p class="ins-sub">' + T('Gündüz uykusundan önceki uyanıklık süresine göre dalma süresi ({n} uyku).', 'Time to fall asleep by awake time before the nap ({n} naps).', { n: wk.total }) + '</p><table class="ins-tab"><tr><th>' + T('Uyanıklık', 'Awake') + '</th><th>' + T('Uyku', 'Naps') + '</th><th>' + T('Dalma', 'Settle') + '</th><th>' + T('Sakin', 'Calm') + '</th></tr>';
      wk.rows.forEach(function (r) { h += '<tr' + (r === wk.best ? ' class="best"' : '') + '><td>' + D(r.a) + '–' + D(r.a + 30) + (r === wk.best ? ' ★' : '') + '</td><td>' + r.n + '</td><td>' + meter(r.avg, wk.maxAvg) + Math.round(r.avg) + T(' dk', ' min') + '</td><td>%' + r.calm + '</td></tr>'; });
      h += '</table><p class="ins-note">' + T('Küçük bir örneklem, kesin bir sonuç değil. Bu aya göre genel aralık {a}–{b}. “Şimdi” sekmesinde “Bebeğime göre” seçeneği pencereyi kendi kayıtlarınıza göre ayarlar.', 'This is a small sample, not a definite result. The general range for this month is {a}–{b}. In the Now tab, “By my baby” sets the window from your own entries.', { a: D(w0[0]), b: D(w0[1]) }) + '</p>';
    }
    h += '</div>';

    /* kısa uykular */
    h += '<div class="ins-card"><h2>' + T('Gündüz uykusu süreleri', 'Nap lengths') + '</h2>';
    if (!sh || sh.n < 3) h += '<p class="ins-empty">' + T('Bitmiş en az 3 gündüz uykusu kaydı gerekir.', 'At least 3 finished naps are needed.') + '</p>';
    else {
      h += '<p class="ins-sub">' + T('{n} uyku, ortanca süre {m}. %{p}’i 45 dakikadan kısa.', '{n} naps, median length {m}. {p}% were shorter than 45 minutes.', { n: sh.n, m: D(sh.median), p: sh.sharePct }) + '</p>' + barChart(sh.items, { label: T('Gündüz uykusu süre dağılımı', 'Nap length distribution') });
      if (sh.wakeMin && sh.shortN >= 3) {
        var rec = Math.max(10, Math.min(90, Math.round(sh.wakeMin / 5) * 5));
        h += '<p class="ins-sub" style="margin-top:10px">' + T('Kısa uykuların ortanca süresi {m} dk. Bu, bebeğin genelde uyku döngüsünü bağlayamayıp uyandığı dakikaya işaret edebilir.', 'The median short nap is {m} min. This may point to the minute your baby usually wakes without linking sleep cycles.', { m: Math.round(sh.wakeMin) }) + '</p>';
        if (rec !== ctx.settings.chkMin) h += '<div class="actions"><button type="button" class="btn sec small" data-ins="chk" data-val="' + rec + '">' + T('Hatırlatıcıyı {m}. dakikaya ayarla', 'Set the reminder to minute {m}', { m: rec }) + '</button></div>';
        else h += '<p class="ins-note">' + T('Hatırlatıcınız zaten {m}. dakikaya ayarlı.', 'Your reminder is already set to minute {m}.', { m: rec }) + '</p>';
      }
    }
    h += '</div>';

    /* gece uyanma örüntüsü */
    h += '<div class="ins-card"><h2>' + T('Gece uyanma saatleri', 'Night waking times') + '</h2>';
    if (!nwp || nwp.total < 2) h += '<p class="ins-empty">' + T('“Ara uyanma” kayıtları biriktikçe uyanmaların hangi saatlerde yoğunlaştığı burada görünür.', 'As “Brief waking” entries add up, the hours when waking is most common show here.') + '</p>';
    else {
      h += '<p class="ins-sub">' + T('Gece uykusu içindeki {n} ara uyanma, 2 saatlik dilimlere göre.', '{n} brief wakings during night sleep, in 2-hour slots.', { n: nwp.total }) + '</p>' + barChart(nwp.items, { label: T('Saatlere göre gece uyanmaları', 'Night wakings by hour') });
      if (nwp.dayN) h += '<p class="ins-note">' + T('Ayrıca {n} ara uyanma gündüz uykularında oldu.', '{n} more brief wakings happened during naps.', { n: nwp.dayN }) + '</p>';
    }
    h += '</div>';

    /* düzen */
    h += '<div class="ins-card"><h2>' + T('Düzen', 'Consistency') + '</h2>';
    if (!cons || (!cons.bed && !cons.wake)) h += '<p class="ins-empty">' + T('En az 3 gece kaydıyla yatış ve uyanış saatlerindeki düzen burada çıkar.', 'With at least 3 night entries, how steady bedtime and wake-up time are shows here.') + '</p>';
    else {
      h += '<div class="ins-tiles">';
      if (cons.bed) h += tile(T('Yatış', 'Bedtime'), mclock(cons.bed.mean), T('± {m} dk · {n} gece', '± {m} min · {n} nights', { m: Math.round(cons.bed.sd), n: cons.bed.n }) + '<br>' + T('Hedef {t}', 'Target {t}', { t: IL.clock(Math.floor(tmin(ctx.settings.bed) / 60), tmin(ctx.settings.bed) % 60) }));
      if (cons.wake) h += tile(T('Sabah uyanış', 'Morning wake-up'), mclock(cons.wake.mean), T('± {m} dk · {n} gün', '± {m} min · {n} days', { m: Math.round(cons.wake.sd), n: cons.wake.n }));
      h += '</div><p class="ins-note">' + T('“±” saatlerin ortalamadan tipik sapmasıdır. Küçük olması düzenli olduğunu gösterir.', '“±” is the typical spread around the average. A small number means a steady routine.') + '</p>';
    }
    h += '</div>';

    /* destek ve yer */
    var gs = group(ctx, a14, 'support'), gp = group(ctx, a14, 'place');
    if (gs.length >= 2 || gp.length >= 2) {
      h += '<div class="ins-card"><h2>' + T('Neyle daha kolay daldı', 'What worked more easily') + '</h2><p class="ins-sub">' + T('Son {n} günün kayıtları. En az 2 kaydı olan seçenekler.', 'Entries of the last {n} days. Options with at least 2 entries.', { n: Math.max(DAYS, 14) }) + '</p>';
      [[gs, T('Destek', 'Support'), function (k) { return ctx.LAD[k].n; }], [gp, T('Yer', 'Place'), function (k) { return ctx.placeName(k); }]].forEach(function (g) {
        if (g[0].length < 2) return;
        var mx = Math.max.apply(null, g[0].map(function (r) { return r.avg; }).concat([1]));
        h += '<table class="ins-tab" style="margin-top:8px"><tr><th>' + g[1] + '</th><th>' + T('Uyku', 'Sleeps') + '</th><th>' + T('Dalma', 'Settle') + '</th><th>' + T('Sakin', 'Calm') + '</th></tr>';
        g[0].forEach(function (r) { h += '<tr><td>' + esc(g[2](r.k)) + '</td><td>' + r.n + '</td><td>' + meter(r.avg, mx) + Math.round(r.avg) + T(' dk', ' min') + '</td><td>%' + r.calm + '</td></tr>'; });
        h += '</table>';
      });
      h += '<p class="ins-note">' + T('Daha çok destekle dalmak her zaman kötü değildir; hedef basamağa göre okuyun.', 'Falling asleep with more support is not always bad; read it against your target step.') + '</p></div>';
    }

    /* kademeli geçiş */
    var fd = fadeStats(ctx, a14);
    if (fd.length) {
      h += '<div class="ins-card"><h2>' + T('Kademeli geçiş ilerlemesi', 'Gradual change progress') + '</h2><p class="ins-sub">' + T('İşaretlediğiniz aşamalara göre dalma süresi ve sakin geçen uykular.', 'Time to fall asleep and calm sleeps for the stages you marked.') + '</p>';
      fd.forEach(function (g) {
        h += '<table class="ins-tab" style="margin-top:8px"><tr><th>' + (g.type === 'carry' ? T('Sallamayı azalt', 'Reduce rocking') : T('Dokunuşu azalt', 'Reduce touch')) + '</th><th>' + T('Uyku', 'Sleeps') + '</th><th>' + T('Dalma', 'Settle') + '</th><th>' + T('Sakin', 'Calm') + '</th></tr>';
        g.rows.forEach(function (r) { h += '<tr><td>' + T('Aşama {n}', 'Stage {n}', { n: r.k + 1 }) + '</td><td>' + r.n + '</td><td>' + (r.avg != null ? Math.round(r.avg) + T(' dk', ' min') : '—') + '</td><td>%' + r.calm + '</td></tr>'; });
        h += '</table>';
      });
      h += '</div>';
    }

    /* tablo görünümü + özet kopyala */
    h += '<div class="ins-card"><h2>' + T('Günlük tablo', 'Daily table') + '</h2><details><summary>' + T('Tablo olarak göster', 'Show as a table') + '</summary><table class="ins-tab" style="margin-top:8px"><tr><th>' + T('Gün', 'Day') + '</th><th>' + T('Gündüz', 'Naps') + '</th><th>' + T('Gece', 'Night') + '</th><th>' + T('Toplam', 'Total') + '</th><th>' + T('Uyanma', 'Wakings') + '</th></tr>';
    cur.days.slice().reverse().forEach(function (d) { h += '<tr><td>' + esc(dlabel(d.k)) + '</td><td>' + d.napN + ' · ' + D(d.napMin) + '</td><td>' + D(d.nightMin) + '</td><td>' + D(d.napMin + d.nightMin) + '</td><td>' + d.nw + '</td></tr>'; });
    if (!cur.days.length) h += '<tr><td colspan="5">' + T('Tamamlanmış gün yok', 'No completed days') + '</td></tr>';
    h += '</table></details><div class="actions" style="margin-top:12px"><button type="button" class="btn sec" data-ins="copy">' + T('Özeti kopyala', 'Copy summary') + '</button></div><p class="ins-note">' + T('Özet metni doktorunuzla paylaşmak için kullanabilirsiniz. Bu sayfadaki bilgiler genel rehberdir, tıbbi tavsiye yerine geçmez. Genel toplam uyku aralıkları AASM (2016) ve Ulusal Uyku Vakfı (2015) önerilerinden alınmıştır, bebekten bebeğe değişir.', 'You can share the summary text with your doctor. The information on this page is a general guide and does not replace medical advice. General total sleep ranges come from the AASM (2016) and National Sleep Foundation (2015) recommendations and vary from baby to baby.') + '</p></div>';

    el.innerHTML = h;
  }

  /* ---- hesaplamalar ---- */
  function sweet(ctx, from) {
    var gs = gapsBefore(ctx, from).filter(function (x) { return num(x.r.settle); });
    if (gs.length < 8) return null;
    var map = {};
    gs.forEach(function (x) { var a = Math.floor(x.g / 30) * 30; (map[a] = map[a] || []).push(x.r); });
    var rows = Object.keys(map).map(function (k) {
      var l = map[k];
      return { a: +k, n: l.length, avg: avg(l.map(function (r) { return r.settle; })), calm: pct(l.filter(function (r) { return r.cry <= 1; }).length, l.length) };
    }).sort(function (x, y) { return x.a - y.a; });
    var cand = rows.filter(function (r) { return r.n >= 3; });
    if (!cand.length) return null;
    var best = cand.reduce(function (b, r) { return (r.avg < b.avg - 0.01 || (Math.abs(r.avg - b.avg) <= 0.01 && r.calm > b.calm)) ? r : b; }, cand[0]);
    return { rows: rows, best: best, total: gs.length, maxAvg: Math.max.apply(null, rows.map(function (r) { return r.avg; }).concat([1])) };
  }
  function shortNaps(ctx, from) {
    var naps = ctx.records.filter(function (r) { return r.kind === 'nap' && r.end && r.start >= from; }).map(function (r) { return (r.end - r.start) / 6e4; });
    if (!naps.length) return null;
    var B = [[0, 20, '<20'], [20, 30, '20–30'], [30, 45, '30–45'], [45, 60, '45–60'], [60, 90, '60–90'], [90, 1e9, '90+']];
    var items = B.map(function (b) { var n = naps.filter(function (m) { return m >= b[0] && m < b[1]; }).length; return { v: n, vl: n, l: b[2], t: b[2] + T(' dk: ', ' min: ') + nplural(n) }; });
    var shortL = naps.filter(function (m) { return m < 45; }), early = naps.filter(function (m) { return m >= 15 && m <= 60; });
    return { n: naps.length, median: med(naps), shortN: shortL.length, sharePct: pct(shortL.length, naps.length), items: items, wakeMin: early.length >= 3 ? med(early) : null };
  }
  function nplural(n) { return T('{n} uyku', n === 1 ? '{n} nap' : '{n} naps', { n: n }); }
  function nightWakePattern(ctx, from) {
    var nights = ctx.records.filter(function (r) { return r.kind === 'night' && r.start >= shift(from, -1); }), now = ctx.now.getTime(), buckets = [0, 0, 0, 0, 0, 0, 0], total = 0, dayN = 0;
    ctx.records.forEach(function (w) {
      if (w.kind !== 'nw' || w.start < from) return;
      var inNight = nights.some(function (n) { return w.start >= n.start && w.start <= (n.end || now); });
      if (!inNight) { dayN++; return; }
      var d = new Date(w.start), m = d.getHours() * 60 + d.getMinutes(), idx = Math.floor((((m - 19 * 60) % 1440 + 1440) % 1440) / 120);
      if (idx > 6) idx = 6; buckets[idx]++; total++;
    });
    var items = buckets.map(function (n, i) { var h0 = (19 + i * 2) % 24; return { v: n, vl: n, l: hrs(h0), t: hr(h0) + '–' + hr((h0 + 2) % 24) + ': ' + T('{n} uyanma', '{n} wakings', { n: n }) }; });
    var mx = Math.max.apply(null, buckets), ti = buckets.indexOf(mx);
    return { items: items, total: total, dayN: dayN, topH: (19 + ti * 2) % 24, topShare: pct(mx, total) };
  }
  function consistency(ctx, from, now) {
    var nights = ctx.records.filter(function (r) { return r.kind === 'night' && r.start >= from && r.start <= now; });
    if (nights.length < 3) return null;
    var bed = nights.map(function (r) { var d = new Date(r.start); return (((d.getHours() * 60 + d.getMinutes()) - 720) % 1440 + 1440) % 1440; });
    var wakes = nights.filter(function (r) { return r.end; }).map(function (r) { var d = new Date(r.end); return d.getHours() * 60 + d.getMinutes(); });
    var o = {};
    o.bed = { mean: (avg(bed) + 720) % 1440, sd: sd(bed), n: bed.length };
    var target = ((tmin(ctx.settings.bed) - 720) % 1440 + 1440) % 1440;
    o.bedDiff = avg(bed) - target;
    if (wakes.length >= 3) o.wake = { mean: avg(wakes), sd: sd(wakes), n: wakes.length };
    return o;
  }
  function group(ctx, from, field) {
    var m = {};
    ctx.records.forEach(function (r) {
      if (!isSl(r) || r.start < from || !num(r.settle)) return;
      var k = field === 'support' ? (num(r.support) ? r.support : null) : (r.place || null);
      if (k == null) return; (m[k] = m[k] || []).push(r);
    });
    return Object.keys(m).filter(function (k) { return m[k].length >= 2; }).map(function (k) {
      var l = m[k];
      return { k: field === 'support' ? +k : k, n: l.length, avg: avg(l.map(function (r) { return r.settle; })), calm: pct(l.filter(function (r) { return r.cry <= 1; }).length, l.length) };
    }).sort(function (x, y) { return field === 'support' ? x.k - y.k : y.n - x.n; });
  }
  function fadeStats(ctx, from) {
    var out = [];
    ['touch', 'carry'].forEach(function (ty) {
      var m = {};
      ctx.records.forEach(function (r) { if (r.start >= from && num(r.fade) && (r.fadeT || 'touch') === ty) (m[r.fade] = m[r.fade] || []).push(r); });
      var rows = Object.keys(m).map(function (k) {
        var l = m[k], st = l.filter(function (r) { return num(r.settle); });
        return { k: +k, n: l.length, avg: st.length ? avg(st.map(function (r) { return r.settle; })) : null, calm: pct(l.filter(function (r) { return r.cry <= 1; }).length, l.length) };
      }).sort(function (x, y) { return x.k - y.k; });
      if (rows.length) out.push({ type: ty, rows: rows });
    });
    return out;
  }

  /* ---- özet metni ---- */
  function summaryText(ctx) {
    var now = ctx.now.getTime(), today = ctx.dayStart(ctx.now), a = shift(today, -DAYS), m = metrics(ctx, a, today, now + 1), cons = consistency(ctx, a, now), sh = shortNaps(ctx, a), nwp = nightWakePattern(ctx, a);
    var nm = (ctx.settings.name || '').trim(), L = [];
    L.push(T('Uyku özeti', 'Sleep summary') + (nm ? ' · ' + nm : '') + ' · ' + T('son {n} gün', 'last {n} days', { n: DAYS }));
    if (!ctx.age.none) L.push(T('Yaş: {m} ay {d} gün', 'Age: {m} months {d} days', { m: ctx.age.m, d: ctx.age.d }));
    if (m.total != null) L.push(T('Günlük toplam uyku (ortalama): ', 'Average total sleep per day: ') + D(m.total));
    if (m.napN != null) L.push(T('Gündüz uykusu: ', 'Naps: ') + f1(m.napN) + T(' uyku/gün, ', ' per day, ') + D(m.napMin) + T(' toplam', ' in total'));
    if (m.night != null) L.push(T('Gece uykusu (ortalama): ', 'Night sleep (average): ') + D(m.night));
    if (m.nwPer != null) L.push(T('Gece ara uyanma: ', 'Night wakings: ') + f1(m.nwPer) + T('/gece', ' per night'));
    if (m.stretch != null) L.push(T('En uzun kesintisiz gece parçası (ortalama): ', 'Longest unbroken night stretch (average): ') + D(m.stretch));
    if (m.settle != null) L.push(T('Uykuya dalma süresi (ortalama): ', 'Time to fall asleep (average): ') + D(m.settle));
    if (m.support != null) L.push(T('Ortalama destek basamağı (0-5): ', 'Average support step (0-5): ') + f1(m.support));
    if (sh) L.push(T('Gündüz uykularının %{p}’i 45 dk’dan kısa', '{p}% of naps shorter than 45 min', { p: sh.sharePct }));
    if (cons && cons.bed) L.push(T('Ortalama yatış: ', 'Average bedtime: ') + mclock(cons.bed.mean) + ' (± ' + Math.round(cons.bed.sd) + T(' dk)', ' min)'));
    if (cons && cons.wake) L.push(T('Ortalama sabah uyanış: ', 'Average morning wake-up: ') + mclock(cons.wake.mean) + ' (± ' + Math.round(cons.wake.sd) + T(' dk)', ' min)'));
    if (nwp && nwp.total >= 4) L.push(T('En sık gece uyanma saati: ', 'Most common night waking time: ') + hr(nwp.topH) + '–' + hr((nwp.topH + 2) % 24));
    L.push(T('Uyku Merdiveni uygulamasından alınmıştır. Genel bilgidir, tıbbi tavsiye değildir.', 'From the Sleep Ladder app. General information, not medical advice.'));
    return L.join('\n');
  }
  function copyText(s, ctx) {
    function ok() { ctx.toast(T('Özet kopyalandı', 'Summary copied')); }
    function fb() {
      try { var ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var r = document.execCommand('copy'); document.body.removeChild(ta); if (r) ok(); else ctx.toast(T('Kopyalanamadı', 'Could not copy')); } catch (e) { ctx.toast(T('Kopyalanamadı', 'Could not copy')); }
    }
    try { navigator.clipboard.writeText(s).then(ok, fb); } catch (e) { fb(); }
  }

  function onClick(ev) {
    var t = ev.target.closest('[data-tip]');
    if (t) { var c = t.closest('.ins-card'), p = c && c.querySelector('.ins-tip'); if (p) p.textContent = t.getAttribute('data-tip'); }
    var b = ev.target.closest('button[data-ins]');
    if (!b || !last) return;
    var a = b.getAttribute('data-ins');
    if (a === 'days') { DAYS = +b.getAttribute('data-val'); try { localStorage.setItem(KEY, String(DAYS)); } catch (e) {} render(box, last); return; }
    if (a === 'chk') { last.applyChk(+b.getAttribute('data-val')); last.toast(T('Hatırlatıcı {m}. dakikaya ayarlandı', 'Reminder set to minute {m}', { m: b.getAttribute('data-val') })); return; }
    if (a === 'copy') { copyText(summaryText(last), last); return; }
  }

  window.UykuInsights = { render: render };
})();
