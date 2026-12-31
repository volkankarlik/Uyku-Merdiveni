/* Uyku rutini önerileri: Şimdi ekranındaki "Uyku rutini önerisi" düğmesi ve alttan açılan pencere.
   Yaş grubuna ve gece/gündüze göre rastgele öneri verir, "Başka öner" ile değişir, "Bunu seç" ile hatırlanır. */
(function () {
  var T = window.T || function (a) { return a; };
  var st = document.getElementById('status');
  if (!st) return;

  /* Yaş grupları: 0 = 0-3 ay, 1 = 4-6 ay, 2 = 7-11 ay, 3 = 12 ay ve üstü
     Rutin: [id, yaşlar, tür, başlık TR, başlık EN, adımlar [[TR, EN, dk]], not TR, not EN] */
  var R = [
    /* ---------- GECE ---------- */
    ['g-klasik', [1, 2, 3], 'night', 'Klasik sakin akşam', 'The classic calm evening', [
      ['Ilık banyo', 'Warm bath', 10], ['Yağ ile yavaş masaj', 'Slow massage with oil', 5], ['Tulum ve pijama', 'Sleep sack and pyjamas', 3],
      ['Loş ışıkta kısa kitap', 'A short book in dim light', 5], ['Ninni ve beyaz gürültü', 'Lullaby and white noise', 3], ['Uykulu ama uyanıkken yatağa bırak', 'Lay down drowsy but awake', 2]],
      'Her akşam aynı sırayla yapılması, sıranın kendisini uyku işareti haline getirir.', 'Doing it in the same order every night turns the order itself into a sleep cue.'],
    ['g-banyosuz', [0, 1, 2, 3], 'night', 'Banyosuz kolay akşam', 'Easy evening without a bath', [
      ['Ilık nemli bezle yüz, el ve ayak silme', 'Wipe face, hands and feet with a warm damp cloth', 3], ['Bez değişimi, tulum', 'Fresh nappy, sleep sack', 3],
      ['Işıkları kıs', 'Dim the lights', 1], ['Sakin kucakta şşş ve fısıltı', 'Quiet cuddle with shushing and whispers', 5], ['Yatağa bırak', 'Lay down in the cot', 2]],
      'Banyo her akşam şart değil. Yorgun günlerde kısa rutin de iş görür.', 'A bath is not required every night. A short routine works on tired days too.'],
    ['g-isik', [1, 2, 3], 'night', 'Işık kısma turu', 'The dimming tour', [
      ['Evdeki ışıkları tek tek kıs, her birine “iyi geceler” de', 'Dim the lights one by one and say “good night” to each', 3], ['Perdeyi kapat, ay ve yıldızlara iyi geceler', 'Close the curtain, say good night to the moon and stars', 2],
      ['Pijama', 'Pyjamas', 3], ['Kısa kitap', 'A short book', 5], ['Ninni', 'Lullaby', 3], ['Yatağa bırak', 'Lay down', 2]],
      'Bebek, evin yavaş yavaş sakinleştiğini görür.', 'Your baby sees the whole house slowing down.'],
    ['g-veda', [2, 3], 'night', 'Eşyalara iyi geceler turu', 'Saying good night to things', [
      ['Odadaki eşyalara sırayla iyi geceler de: lamba, kitap, pencere, perde', 'Say good night to things in the room: lamp, book, window, curtain', 4], ['Tulum ve pijama', 'Sleep sack and pyjamas', 3],
      ['Aynı kitap, hep aynı sayfadan bitir', 'The same book, always ending on the same page', 5], ['Ninni', 'Lullaby', 3], ['Yatağa bırak', 'Lay down', 2]],
      'Biraz uzun ama oyunlu. Tur her akşam aynı sırada olmalı.', 'A little longer but playful. Keep the same order every night.'],
    ['g-yagmur', [1, 2, 3], 'night', 'Parmak ucu yağmuru', 'Fingertip rain', [
      ['Bebeği karnının üstüne yatır, sırtında parmak uçlarıyla “yağmur yağıyor” de', 'With baby on their tummy, tap “rain” on the back with your fingertips', 5], ['Sırtı avuçla “yağmur dindi” diye sil', 'Smooth the back with your palm: “the rain stopped”', 2],
      ['Tulum', 'Sleep sack', 3], ['Ninni', 'Lullaby', 3], ['Yatağa bırak', 'Lay down', 2]],
      'Bebeğin gözü açıkken, yetişkin gözetiminde yapılır. Uyuyakalırsa sırtüstü yatağa alın.', 'Do it while baby is awake and supervised. If they fall asleep, move them to the cot on their back.'],
    ['g-fener', [2, 3], 'night', 'Loş fener masalı', 'Dim torch story', [
      ['Odayı iyice karart', 'Make the room very dark', 2], ['Çok loş bir ışıkla tavanda yavaşça yıldız yürüt, sadece 2-3 dakika', 'Slowly move a very dim light across the ceiling, only 2-3 minutes', 3],
      ['Fısıltı ile kısa bir masal', 'A short whispered story', 4], ['Ninni', 'Lullaby', 2], ['Yatağa bırak', 'Lay down', 2]],
      'Işık çok loş ve kısa olmalı. Bebek heyecanlanıyorsa bu rutini atlayın.', 'Keep the light very dim and brief. Skip this routine if it excites your baby.'],
    ['g-yoga', [1, 2, 3], 'night', 'Bebek yogası', 'Baby yoga wind-down', [
      ['Sırtüstü, bacakları yavaşça bisiklet gibi çevir', 'On the back, slowly cycle the legs', 2], ['Dizleri nazikçe karnına yaklaştır, bırak', 'Gently bring the knees toward the tummy and release', 2],
      ['Kollar açık, kapalı, yavaşça 5 kez', 'Arms open and close slowly, 5 times', 2], ['Tulum', 'Sleep sack', 3], ['Ninni', 'Lullaby', 3], ['Yatağa bırak', 'Lay down', 2]],
      'Hareketler yavaş ve nazik olmalı, bebek rahatsız olursa bırakın.', 'Keep movements slow and gentle and stop if your baby is uncomfortable.'],
    ['g-fisilti', [1, 2, 3], 'night', 'Günün fısıltılı özeti', 'Whispered recap of the day', [
      ['Tulum ve pijama', 'Sleep sack and pyjamas', 3], ['Yarı karanlıkta bugün yaptıklarınızı 4-5 cümleyle fısılda', 'In the half-dark, whisper 4-5 sentences about the day', 3],
      ['“Gün bitti, gece başladı” cümlesini hep aynı şekilde söyle', 'Always say the same closing line, such as “the day is over, night begins”', 1], ['Beyaz gürültü', 'White noise', 1], ['Yatağa bırak', 'Lay down', 2]],
      'Cümle her akşam aynı olunca bebeğe “şimdi uyku zamanı” sinyali verir.', 'The same closing line each night tells your baby it is sleep time.'],
    ['g-ayak', [2, 3], 'night', 'Ayak banyosu ve ayak masajı', 'Foot bath and foot massage', [
      ['Leğende ılık suda ayak banyosu', 'Foot bath in a basin of warm water', 5], ['Ayakları kurula, parmakları tek tek masajla', 'Dry the feet, massage each toe', 4],
      ['Çorapsız tulum ve pijama', 'Sleep sack and pyjamas', 3], ['Kısa kitap', 'A short book', 4], ['Yatağa bırak', 'Lay down', 2]],
      'Tam banyo istemeyen bebekler için banyo yerine bir alternatif.', 'An alternative for babies who do not enjoy a full bath.'],
    ['g-nefes', [0, 1, 2, 3], 'night', 'Nefes eşleme sarılması', 'Breathing-together cuddle', [
      ['Işıkları kıs, odayı sessizleştir', 'Dim the lights, quiet the room', 2], ['Bebeği göğsüne yasla, kendi nefesini yavaşlat ve 4 dakika öyle kal', 'Hold baby against your chest, slow your own breathing for about 4 minutes', 4],
      ['Tulum', 'Sleep sack', 3], ['Uykulu ama uyanıkken yatağa bırak', 'Lay down drowsy but awake', 2]],
      'Sarılırken uyuyakalmayın. Bebek uyuyunca sırtüstü, kendi yatağına alın.', 'Do not fall asleep while holding. When baby sleeps, place them in their own cot on their back.'],
    ['g-sarki', [0, 1, 2, 3], 'night', 'Tek şarkı rutini', 'One-song routine', [
      ['Tulum ve bez değişimi', 'Sleep sack and nappy change', 4], ['Her akşam aynı tek şarkıyı mırıldan', 'Hum the same single song every night', 3],
      ['Işığı kapat, beyaz gürültüyü aç', 'Lights off, white noise on', 1], ['Yatağa bırak', 'Lay down', 2]],
      'Kısa ve kolay. Yorgun akşamlar için ideal.', 'Short and easy, ideal for tired evenings.'],
    ['g-yenidogan', [0], 'night', 'Yenidoğan akşam sakinliği', 'Newborn evening calm', [
      ['Işıkları ve sesleri azalt', 'Reduce lights and noise', 2], ['Bez değişimi ve tulum', 'Nappy change and sleep sack', 4], ['Kucakta yavaş sallanma ve şşş', 'Slow rocking in arms with shushing', 5], ['Sırtüstü kendi yatağına bırak', 'Lay down in own cot on the back', 2]],
      'İlk aylarda rutin çok kısa tutulur. Bebek yönlendirir, siz ona uyarsınız.', 'In the first months keep it very short. Follow your baby’s lead.'],
    ['g-diskitap', [3], 'night', 'Diş, pijama ve hayvan hikâyesi', 'Teeth, pyjamas and the sleepy animals', [
      ['Diş fırçalama şarkısı (dişi çıkmışsa)', 'Tooth-brushing song, if teeth have come through', 3], ['Pijama giyerken parmak oyunu', 'Finger play while putting on pyjamas', 3],
      ['“Kedi uyudu, kuş uyudu…” hayvanlar uyuyor kitabı ya da hikâyesi', 'A “the cat is asleep, the bird is asleep…” book or story', 5], ['Ninni', 'Lullaby', 2], ['Yatağa bırak', 'Lay down', 2]],
      'Büyüyen bebeklerde oyun ve hikâye rutine rahatlıkla girer.', 'Play and stories fit easily into the routine of an older baby.'],
    ['g-kitap', [2, 3], 'night', 'Hep aynı kitap', 'The same book every night', [
      ['Banyo ya da ıslak bezle silme', 'Bath or a wipe-down', 6], ['Tulum ve pijama', 'Sleep sack and pyjamas', 3], ['Hep aynı kitabı oku, aynı sayfada bitir', 'Read the same book, ending on the same page', 5],
      ['Kitabı kapat, “iyi geceler kitap” de', 'Close the book and say “good night, book”', 1], ['Yatağa bırak', 'Lay down', 2]],
      'Tekrar sıkıcı gelmez, bebek için güven verir.', 'Repetition is not boring for babies, it feels safe.'],

    /* ---------- GÜNDÜZ ---------- */
    ['n-uc', [1, 2, 3], 'nap', 'Üç adımda gündüz uykusu', 'Three-step nap', [
      ['Perdeyi kapat', 'Close the curtains', 1], ['Beyaz gürültüyü aç ve “şşş” de', 'Turn on white noise and shush', 1], ['Kısa bir şarkı', 'A short song', 2], ['Yatağa bırak', 'Lay down', 1]],
      'Kısa ve sade, gündüzün hareketli hâline uyar.', 'Short and simple, suits a busy day.'],
    ['n-kitap', [2, 3], 'nap', 'Mini kitap', 'Mini book', [
      ['Bez değişimi', 'Nappy change', 2], ['Tulum ya da uyku kıyafeti', 'Sleep sack or sleepwear', 1], ['Tek sayfalık kısa kitap ya da hikâye', 'A one-page book or tiny story', 3], ['Yatağa bırak', 'Lay down', 1]],
      'Gündüz için bile aynı sıra, uykuyu kolaylaştırır.', 'The same order helps even at nap time.'],
    ['n-nefes', [0, 1], 'nap', 'Sakin kucak', 'Quiet cuddle', [
      ['Perdeyi kapat', 'Close the curtains', 1], ['Bebeği kucağında yavaş nefesle 3 dakika tut', 'Hold baby calmly with slow breathing for 3 minutes', 3], ['Uykulu hâldeyken yatağa bırak', 'Lay down when drowsy', 1]],
      'Sallamak yerine sakin nefes. Uyuyunca sırtüstü yatağına alın.', 'Calm breathing instead of rocking. Move to the cot on the back when asleep.'],
    ['n-isik', [0, 1, 2, 3], 'nap', 'Işık ve ses ritüeli', 'Light and sound ritual', [
      ['Perdeyi kapat', 'Close the curtains', 1], ['Her seferinde aynı cümleyi söyle: “Uyku vakti”', 'Say the same line each time: “nap time”', 1], ['Beyaz gürültü', 'White noise', 1], ['Yatağa bırak', 'Lay down', 1]],
      'En kısa seçenek. Dışarıdan yeni gelmiş bebeğe iyi gelir.', 'The shortest option, good right after coming home.'],
    ['n-masaj', [1, 2, 3], 'nap', 'Mini el ve ayak masajı', 'Mini hand and foot massage', [
      ['Bir elin ve bir ayağın parmaklarını tek tek yavaşça sık', 'Gently squeeze the fingers of one hand and the toes of one foot, one by one', 2], ['Diğer el ve ayak', 'Then the other hand and foot', 2], ['Şşş ve kısa şarkı', 'Shushing and a short song', 1], ['Yatağa bırak', 'Lay down', 1]],
      'Birkaç dakikada biter, bebeğe temas verir.', 'Takes a few minutes and gives your baby touch.'],
    ['n-yol', [3], 'nap', 'Uyku odasına yürüyüş', 'The walk to the sleep room', [
      ['Oyuncaklara “görüşürüz” de, el salla', 'Wave goodbye to the toys', 1], ['Uyku odasına birlikte yürü, kapıyı yavaşça kapat', 'Walk to the sleep room and close the door slowly', 1], ['Perde, beyaz gürültü', 'Curtain, white noise', 1], ['Kısa kitap ya da şarkı', 'A short book or song', 2], ['Yatağa bırak', 'Lay down', 1]],
      'Yürüyen bebeğe uyku odasına “gitme” oyunu eğlenceli gelir.', 'The “walk to bed” game is fun for toddlers.'],
    ['n-murilti', [0, 1, 2], 'nap', 'Mırıltı rutini', 'Humming routine', [
      ['Perdeyi kapat', 'Close the curtains', 1], ['Alçak sesle aynı mırıltıyı 2 dakika söyle', 'Hum the same tune quietly for 2 minutes', 2], ['Yatağa bırak', 'Lay down', 1]],
      'Ninni bilmiyorsanız mırıltı da yeterli.', 'No need to know a lullaby, humming is enough.'],
    ['n-sakin', [2, 3], 'nap', 'Dışarıdan sonra yavaşlama', 'Slowing down after outdoors', [
      ['Yüzü ve elleri ılık bezle sil', 'Wipe face and hands with a warm cloth', 2], ['Sessiz bir köşede kucakta 2 dakika bekle', 'Sit quietly in a calm corner for 2 minutes', 2], ['Perde, beyaz gürültü, şarkı', 'Curtain, white noise, song', 2], ['Yatağa bırak', 'Lay down', 1]],
      'Hareketli bir gün ya da dışarı çıkışın ardından geçiş zamanı verir.', 'Gives a transition after a busy day or an outing.']
  ];

  var KSEL = 'uyku-rutin-sec';
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function sel() { try { return JSON.parse(lget(KSEL) || '{}') || {}; } catch (e) { return {}; } }

  function ageGroup() {
    var b = null;
    var du = null;
    try { var o = JSON.parse(lget('uyku-merdiveni-ayar') || '{}') || {}; b = o.birth; du = o.due; } catch (e) {}
    if (!b) return -1;
    var d = new Date(b + 'T00:00:00'), n = new Date();
    if (du) { var dd = new Date(du + 'T00:00:00'); if (dd > d && dd - d <= 150 * 864e5) d = dd; }
    if (isNaN(d.getTime()) || d > n) return -1;
    var m = (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0);
    return m < 4 ? 0 : m < 7 ? 1 : m < 12 ? 2 : 3;
  }
  function autoKind() { var h = new Date().getHours(); return (h >= 17 || h < 5) ? 'night' : 'nap'; }

  var GL = [['0-3 ay', '0-3 mo'], ['4-6 ay', '4-6 mo'], ['7-11 ay', '7-11 mo'], ['12 ay +', '12 mo +']];
  var S = { g: 2, kind: 'night', cur: null, seen: [] };

  function pool() { return R.filter(function (r) { return r[2] === S.kind && r[1].indexOf(S.g) >= 0; }); }
  function byId(id) { for (var i = 0; i < R.length; i++) if (R[i][0] === id) return R[i]; return null; }
  function pick(fresh) {
    var p = pool();
    if (!p.length) { S.cur = null; return; }
    var sv = sel()[S.kind + S.g];
    if (!fresh && sv) { var r = byId(sv); if (r && r[1].indexOf(S.g) >= 0) { S.cur = r; return; } }
    var rest = p.filter(function (r) { return S.seen.indexOf(r[0]) < 0 && !(S.cur && S.cur[0] === r[0]); });
    if (!rest.length) { S.seen = []; rest = p.filter(function (r) { return !(S.cur && S.cur[0] === r[0]); }); if (!rest.length) rest = p; }
    S.cur = rest[Math.floor(Math.random() * rest.length)];
    S.seen.push(S.cur[0]);
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function draw() {
    var body = document.getElementById('rtbody'), h = '';
    h += '<div class="rt-chips" role="group">';
    [['night', T('Gece', 'Night')], ['nap', T('Gündüz', 'Nap')]].forEach(function (k) {
      h += '<button type="button" class="chip" data-rk="' + k[0] + '" aria-pressed="' + (S.kind === k[0]) + '">' + k[1] + '</button>';
    });
    h += '</div><div class="rt-chips" role="group">';
    GL.forEach(function (g, i) { h += '<button type="button" class="chip" data-rg="' + i + '" aria-pressed="' + (S.g === i) + '">' + T(g[0], g[1]) + '</button>'; });
    h += '</div>';
    if (ageGroup() < 0) h += '<p class="sub" style="margin:0 0 10px;font-size:13px">' + T('Doğum tarihini Menü > Bebek profili bölümüne girerseniz yaş grubu otomatik seçilir.', 'Enter the birth date under Menu > Baby profile and the age group is picked automatically.') + '</p>';
    var r = S.cur;
    if (!r) { h += '<p class="sub">' + T('Bu seçim için rutin yok.', 'No routine for this choice.') + '</p>'; }
    else {
      var tot = 0; r[5].forEach(function (s) { tot += s[2]; });
      var saved = sel()[S.kind + S.g] === r[0];
      h += '<div class="rt-card"><div class="rt-top"><b>' + esc(T(r[3], r[4])) + '</b>' + (saved ? '<span class="rt-badge">' + T('Seçtiğin', 'Your pick') + '</span>' : '') + '</div>';
      h += '<div class="rt-sub">' + T('Yaklaşık {n} dakika · {k} adım', 'About {n} minutes · {k} steps', { n: tot, k: r[5].length }) + '</div><ol class="rt-steps">';
      r[5].forEach(function (s) { h += '<li><span class="rt-t">' + esc(T(s[0], s[1])) + '</span><span class="rt-m">' + s[2] + ' ' + T('dk', 'min') + '</span></li>'; });
      h += '</ol>';
      if (r[6]) h += '<p class="rt-note">' + esc(T(r[6], r[7])) + '</p>';
      h += '</div><div class="rt-act"><button type="button" class="btn sec" data-ra="next">' + T('Başka öner', 'Suggest another') + '</button>' +
        '<button type="button" class="btn" data-ra="' + (saved ? 'unsave' : 'save') + '">' + (saved ? T('Seçimi kaldır', 'Remove pick') : T('Bunu seç', 'Use this one')) + '</button></div>';
    }
    if (S.kind === 'night') h += '<button type="button" class="btn sec" data-ra="dress" style="width:100%;margin-top:12px">' + T('Ne giydirelim?', 'What to dress baby in') + '</button>';
    h += '<p class="rt-safe">' + T('Güvenli uyku: bebeği sırtüstü, sert ve boş bir yatakta (yastık, battaniye, oyuncak olmadan) yatırın. Rutinde ekran kullanmayın. Her bebek farklıdır, uymayan adımı atlayabilirsiniz.', 'Safe sleep: place baby on their back on a firm, empty cot surface (no pillow, blanket or toys). Avoid screens in the routine. Every baby is different, skip any step that does not suit yours.') + '</p>';
    body.innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent =
    '#smwrap{margin-bottom:8px!important}#rtwrap{margin:0 0 14px}#rtwrap .btn{width:100%}' +
    '#rtov{position:fixed;inset:0;z-index:99997}#rtov[hidden]{display:none}' +
    '#rtov .smback{position:absolute;inset:0;background:rgba(5,10,16,.55)}' +
    '#rtov .smsheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);border-radius:24px 24px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.35);padding-bottom:env(safe-area-inset-bottom,0px);animation:smup .22s ease-out}' +
    '#rtov .smhead{display:flex;align-items:center;justify-content:space-between;padding:14px 12px 6px 18px}#rtov .smhead b{font:700 19px var(--font-display)}' +
    '#rtov .smhead button{width:44px;height:44px;border:0;border-radius:50%;background:var(--surface);color:var(--fg);font-size:17px;cursor:pointer}' +
    '#rtbody{overflow:auto;padding:4px 16px 20px;-webkit-overflow-scrolling:touch}' +
    '.rt-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}' +
    '.rt-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px;margin:6px 0 12px}' +
    '.rt-top{display:flex;align-items:center;gap:8px;justify-content:space-between}.rt-top b{font:700 20px var(--font-display)}' +
    '.rt-badge{font-size:12px;font-weight:700;color:var(--accent-fg);background:var(--accent);border-radius:20px;padding:3px 10px;white-space:nowrap}' +
    '.rt-sub{color:var(--muted);font-size:13px;margin:4px 0 10px}' +
    '.rt-steps{list-style:none;counter-reset:s;margin:0;padding:0}' +
    '.rt-steps li{counter-increment:s;display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-top:1px solid var(--line)}' +
    '.rt-steps li:first-child{border-top:0}' +
    '.rt-steps li:before{content:counter(s);flex:0 0 26px;height:26px;border-radius:50%;background:var(--soft);color:var(--fg);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center}' +
    '.rt-t{flex:1;line-height:1.35}.rt-m{color:var(--muted);font-size:13px;white-space:nowrap;padding-top:3px}' +
    '.rt-note{margin:12px 0 0;color:var(--muted);font-size:13.5px;line-height:1.45}' +
    '.rt-act{display:flex;gap:10px}.rt-act .btn{flex:1}' +
    '.rt-safe{color:var(--muted);font-size:12.5px;line-height:1.45;margin:14px 0 0}' +
    '@media (prefers-reduced-motion:reduce){#rtov .smsheet{animation:none}}';
  document.head.appendChild(css);

  var wrap = document.createElement('div'); wrap.id = 'rtwrap';
  wrap.innerHTML = '<button type="button" class="btn sec" id="rtbtn">' + T('Uyku rutini önerisi', 'Sleep routine ideas') + '</button>';
  var after = document.getElementById('smwrap') || st;
  after.parentNode.insertBefore(wrap, after.nextSibling);

  var ov = document.createElement('div'); ov.id = 'rtov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = '<div class="smback"></div><div class="smsheet"><div class="smhead"><b>' + T('Uyku rutini önerisi', 'Sleep routine ideas') + '</b><button type="button" id="rtx" aria-label="' + T('Kapat', 'Close') + '">✕</button></div><div id="rtbody"></div></div>';
  document.body.appendChild(ov);

  var pushed = false;
  function open() {
    var g = ageGroup(); S.g = g < 0 ? 2 : g; S.kind = autoKind(); S.seen = []; S.cur = null;
    pick(false); draw(); ov.hidden = false; document.body.style.overflow = 'hidden';
    try { history.pushState({ rt: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (ov.hidden) return; ov.hidden = true; document.body.style.overflow = '';
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
  }
  document.getElementById('rtbtn').onclick = open;
  document.getElementById('rtx').onclick = function () { close(false); };
  ov.querySelector('.smback').onclick = function () { close(false); };
  window.addEventListener('popstate', function () { close(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });

  ov.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-rk'), g = b.getAttribute('data-rg'), a = b.getAttribute('data-ra');
    if (k) { S.kind = k; S.seen = []; S.cur = null; pick(false); draw(); return; }
    if (g != null) { S.g = +g; S.seen = []; S.cur = null; pick(false); draw(); return; }
    if (a === 'dress') { close(false); setTimeout(function () { if (window.sleepDress) window.sleepDress.open(); }, 160); return; }
    if (a === 'next') { pick(true); draw(); return; }
    if (a === 'save' && S.cur) { var s = sel(); s[S.kind + S.g] = S.cur[0]; lset(KSEL, JSON.stringify(s)); draw(); return; }
    if (a === 'unsave') { var s2 = sel(); delete s2[S.kind + S.g]; lset(KSEL, JSON.stringify(s2)); draw(); return; }
  });

  window.sleepRoutines = { all: R, open: open };
})();
