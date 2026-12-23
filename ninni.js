/* Ses sekmesi: "Ninni ve uyku önerileri". Şarkı çalmaz, sadece YouTube'da arama bağlantısı verir (bozulmaz, telif sorunu yok). */
(function () {
  var T = window.T || function (a) { return a; };
  var host = document.getElementById('music');
  if (!host || !host.parentNode) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Grup: [başlık TR, EN, [[etiket TR, EN, açıklama TR, EN, arama sorgusu]]] */
  var G = [
    ['Sesler', 'Sounds', [
      ['Piş piş sesi', 'Shushing sound', '1 saat, siyah ekran', '1 hour, black screen', 'Piş Piş Sesi Müziksiz Kolik Bebekler İçin 1 saat Kesintisiz Siyah Ekran'],
      ['Elektrik süpürgesi sesi', 'Vacuum cleaner sound', '3 saat', '3 hours', 'Elektrik Süpürge Sesi 3 Saat Kolikler İçin Vacuum'],
      ['Beyaz gürültü', 'White noise', '2 saat', '2 hours', 'Kolik Bebek Sesleri Beyaz Gürültü Bay Fokus'],
      ['Anne karnındaki ses', 'Sound from the womb', '8 saat, kesintisiz', '8 hours, uninterrupted', 'Kolik Bebekler için Gerçek Anne Karnındaki Ses Kesintisiz Reklamsız']]],
    ['Uyku masalları', 'Bedtime stories (Turkish)', [
      ['Minik Salyangoz Neden Uyuyamıyor?', 'Minik Salyangoz Neden Uyuyamıyor?', 'Uyku öncesi sesli hikâye', 'Spoken bedtime story', 'Minik Salyangoz Neden Uyuyamıyor Bölüm 1 Çocuklara Hikayeler Kittykids'],
      ['Minik Geyik ve Işıltılı Yol', 'Minik Geyik ve Işıltılı Yol', 'Uyku Ormanı serisi', 'Sleep Forest series', 'Minik Geyik ve Işıltılı Yol Uyku Ormanı Serisi'],
      ['İssy ve Beneksiz Uğur Böceği', 'İssy ve Beneksiz Uğur Böceği', 'Uyku Ormanı', 'Sleep Forest', 'İssy ve Beneksiz Uğur Böceği Uyku Ormanı'],
      ['Uyku Masalları', 'Uyku Masalları', 'Uzun, çok bölümlü', 'Long, many episodes', 'Uyku Masalları Hemen Uyutan Masallar Bölüm 37']]],
    ['İngilizce masallar', 'English stories', [
      ['Milo the Sleepy Mouse', 'Milo the Sleepy Mouse', 'Sakin uyku masalı', 'Calm bedtime story', 'Milo the Sleepy Mouse Calming Bedtime Story Snuggle'],
      ['The Zoo Fantastic', 'The Zoo Fantastic', '33 dk masal', '33 min story', 'The Zoo Fantastic Bedtime Story for kids Snuggle']]],
    ['Müzik ve dua', 'Music and prayer', [
      ['Erkan Oğur, Gnossienne No. 1', 'Erkan Oğur, Gnossienne No. 1', 'Sakin, enstrümantal', 'Calm, instrumental', 'Erkan Oğur Gnossienne No. 1 Dönmez Yol Kalan Müzik'],
      ['Ceviz Adam, 0,5 hızda', 'Ceviz Adam, at 0.5 speed', 'Yavaşlatılmış sürüm', 'Slowed-down version', 'Ceviz Adam 0.5 hız'],
      ['Nebe Suresi', 'Surah An-Naba', 'Bebekler için dinlenebilir', 'Recitation for babies', 'Nebe Suresi Dinle Bebekler İçin Rahatlatıcı ve Huzurlu Uyku Duası']]]
  ];

  var h = '<h2>' + T('Ninni ve uyku önerileri', 'Lullaby and sleep ideas') + '</h2>' +
    '<p class="sub" style="margin:0 0 10px">' + T('Bizim beğendiğimiz bazı sesler ve masallar. Dokununca YouTube’da arama açılır.', 'Some sounds and stories we like. Tapping opens a YouTube search.') + '</p>';
  G.forEach(function (g, gi) {
    h += '<details class="nn-g"' + (gi === 0 ? ' open' : '') + '><summary>' + esc(T(g[0], g[1])) + '</summary><ul class="nn-l">';
    g[2].forEach(function (x) {
      var u = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x[4]);
      h += '<li><a href="' + u + '" target="_blank" rel="noopener"><span class="nn-t"><b>' + esc(T(x[0], x[1])) + '</b><small>' + esc(T(x[2], x[3])) + '</small></span><span class="nn-go" aria-hidden="true">›</span></a></li>';
    });
    h += '</ul></details>';
  });
  h += '<p class="nn-n">' + T('Ses ve gürültü kayıtlarını kısık sesle açın, telefonu beşikten uzağa koyun ve gece boyunca yüksek sesle çalmasına izin vermeyin. Herhangi bir şarkıyı YouTube’da oynatma hızını 0,5 yaparak yavaşlatabilirsiniz. Bağlantılar YouTube’a gider, reklam çıkabilir. İçerikler bize ait değildir.',
    'Play sound and noise tracks quietly, keep the phone away from the cot and do not let them play loudly all night. You can slow any song down by setting the YouTube playback speed to 0.5. Links go to YouTube and may show ads. The content is not ours.') + '</p>';

  var css = document.createElement('style');
  css.textContent =
    '#ninni .nn-g{border-top:1px solid var(--line);padding:2px 0}#ninni .nn-g:first-of-type{border-top:0}' +
    '#ninni summary{cursor:pointer;font:700 16px var(--font-display);padding:12px 0;list-style:none;display:flex;justify-content:space-between;align-items:center}' +
    '#ninni summary::-webkit-details-marker{display:none}#ninni summary:after{content:"▾";color:var(--muted);font-size:14px;transition:transform .2s}' +
    '#ninni details[open] summary:after{transform:rotate(180deg)}' +
    '.nn-l{list-style:none;margin:0 0 8px;padding:0}.nn-l li{margin:0 0 6px}' +
    '.nn-l a{display:flex;align-items:center;justify-content:space-between;gap:10px;text-decoration:none;color:var(--fg);background:var(--surface2,var(--soft));border-radius:14px;padding:11px 14px;min-height:48px;transition:transform .12s ease}' +
    '.nn-l a:active{transform:scale(.98)}.nn-t{display:flex;flex-direction:column}.nn-t b{font-size:15px;line-height:1.3}.nn-t small{color:var(--muted);font-size:12.5px;margin-top:2px}' +
    '.nn-go{color:var(--muted);font-size:20px}.nn-n{color:var(--muted);font-size:12.5px;line-height:1.45;margin:8px 0 0}' +
    '@media (prefers-reduced-motion:reduce){#ninni summary:after,.nn-l a{transition:none}}';
  document.head.appendChild(css);

  var sec = document.createElement('section'); sec.className = 'card'; sec.id = 'ninni'; sec.innerHTML = h;
  host.parentNode.insertBefore(sec, host.nextSibling);
})();
