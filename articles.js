/* Makaleler / Articles: genel rehberler, ay ay uyku rehberi, uyku tulumu ve beslenme. Metinler genel bilgidir. */
(function () {
  var T = window.T || function (a) { return a; };
  var EN = window.I18N && window.I18N.lang === 'en';
  var LSS = 'uyku-merdiveni-ayar';
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function P(tr, en) { return '<p>' + T(tr, en) + '</p>'; }
  function H(tr, en) { return '<h4>' + T(tr, en) + '</h4>'; }
  function L() { return '<ul>' + Array.prototype.map.call(arguments, function (x) { return '<li>' + T(x[0], x[1]) + '</li>'; }).join('') + '</ul>'; }

  /* ---------- Genel makaleler ---------- */
  var GEN = [
    { id: 'guvenli', g: 'a', t: ['Güvenli uyku: 1 yaşa kadar olmazsa olmazlar', 'Safe sleep: the essentials until age 1'],
      s: ['Her uyku sırtüstü, sert ve boş bir yatakta.', 'Every sleep on the back, on a firm, empty surface.'],
      b: function () {
        return L(
          ['Bebek <b>her uykuda (gece ve gündüz) sırtüstü</b> yatırılır, 1 yaşa kadar.', 'Put your baby to sleep <b>on the back for every sleep (night and day)</b> until age 1.'],
          ['Sert, düz, eğimsiz bir yüzey: beşik ya da park yatağı, sıkı oturan çarşaf.', 'A firm, flat, level surface: a crib or play yard with a snug fitted sheet.'],
          ['Beşikte <b>yastık, battaniye, yorgan, tampon ve yumuşak oyuncak olmasın.</b> Bunların 12 aydan önce güvenli olduğu gösterilmedi.', 'Keep <b>pillows, blankets, quilts, bumpers and soft toys out of the crib.</b> None has been shown to be safe before 12 months.'],
          ['Battaniye yerine <b>uyku tulumu</b> (boyu doğru, başı kapatmayan) ya da kat kat giysi. Ağırlıklı battaniye ya da tulum kullanılmaz.', 'Use a <b>sleep sack</b> (right size, no hood over the head) or layers instead of a blanket. No weighted blankets or sacks.'],
          ['Oda paylaşımı: aynı odada ama ayrı yatakta, en az 6 ay, mümkünse 1 yaşa kadar.', 'Room sharing: same room but a separate bed, for at least 6 months and ideally up to 1 year.'],
          ['Koltukta, kanepede ya da minderde uyutulmaz. Arabada, salıncakta ya da taşıyıcıda uyuyakalırsa en kısa sürede düz yüzeye alınır.', 'Never on a sofa, armchair or cushion. If your baby falls asleep in a car seat, swing or carrier, move them to a flat surface as soon as possible.'],
          ['Emzik uyku vaktinde verilebilir. Düşerse tekrar takmak şart değil. Giysiye ya da oyuncağa bağlanan emzik kullanılmaz.', 'A pacifier is fine at sleep time. You do not have to put it back if it falls out. Do not attach it to clothing or toys.'],
          ['Kundak, bebek <b>dönmeye çalışmaya başlayınca bırakılır.</b> Ağırlıklı kundak kullanılmaz.', 'Stop swaddling <b>as soon as your baby starts trying to roll.</b> No weighted swaddles.'],
          ['Odada sigara içilmez. Aşırı ısınmadan kaçının, içeride başa şapka takmayın.', 'No smoking around the baby. Avoid overheating and do not put a hat on indoors.']
        );
      } },
    { id: 'arkadas', g: 'a', t: ['Uyku arkadaşı (peluş, örtü): ne zaman, nasıl?', 'Comfort object (soft toy, lovey): when and how?'],
      s: ['12 aya kadar beşikte olmaz. Önce uyanıkken tanıştırın.', 'Not in the crib before 12 months. Introduce it while awake first.'],
      b: function () {
        return L(
          ['<b>12 aya kadar beşikte kullanılmaz.</b> Bu, AAP’nin güvenli uyku önerisidir.', '<b>Not in the crib until 12 months.</b> This is the AAP safe sleep recommendation.'],
          ['Yaklaşık 6. aydan itibaren <b>uyanıkken</b> (kucakta, emzirirken, oyunda) yanında olabilir, böylece tanır ve alışır. Uyuyunca yatağa konmaz, uyuyunca alın.', 'From about 6 months it can be around <b>while awake</b> (in your arms, during feeding, at play) so your baby gets to know it. It does not go in the bed. Take it away once your baby falls asleep.'],
          ['Küçük bir bezi bir gün üzerinizde taşıyıp oyun sırasında kullanmak alışmayı kolaylaştırabilir. Uyku yerinde 12 aydan önce kullanmayın.', 'Carrying a small cloth on you for a day and using it during play can help your baby get attached. Do not use it in the sleep space before 12 months.'],
          ['12. aydan sonra: küçük, yüzü kapatmayacak boyutta, tek bir arkadaş. Aynısından yedek alın.', 'After 12 months: one small friend that cannot cover the face. Buy a spare of the same one.'],
          ['Kendi kendini sakinleştirmeye yardımcı olabilir ama <b>kesin kanıt yok.</b> Bazı bebekler hiç ilgilenmez, zorlamayın.', 'It may help with self-soothing but <b>there is no firm evidence.</b> Some babies never care for one, so do not force it.']
        );
      } },
    { id: 'pencere', g: 'a', t: ['Uyanıklık penceresi nedir?', 'What is a wake window?'],
      s: ['Bebeğin yorulmadan uyanık kalabildiği süre.', 'How long your baby can stay awake comfortably.'],
      b: function () {
        return P('Bebeğin uyandıktan sonra tekrar yorulana kadar rahat uyanık kalabildiği süredir. Yaşla uzar.', 'It is the time your baby can stay awake comfortably before getting tired again. It gets longer with age.') +
          L(['Yorgunluk işaretleri: esneme, göz ovuşturma, sık göz kırpma, boş bakma, hareketlerin azalması. Huysuzluk ve ağlama <b>geç</b> işarettir, uykuya dalmayı zorlaştırır.', 'Tired signs: yawning, eye rubbing, frequent blinking, staring, slowing down. Fussing and crying are <b>late</b> signs and make falling asleep harder.'],
            ['Pratik öneri: beklenen sürenin dolmasına yaklaşık 5-10 dakika kala uyku rutinine başlayın.', 'Practical tip: start the routine about 5-10 minutes before the expected time is up.'],
            ['Her gün, hatta her uykuda biraz değişir. Saate değil bebeğe bakın. Uygulamadaki pencere kayıtlarınıza göre kişiselleşebilir.', 'It changes a little every day and even every nap. Watch your baby, not the clock. The window in the app can adapt to your entries.']);
      } },
    { id: 'gerileme', g: 'a', t: ['Uyku gerilemesi (regresyon) nedir?', 'What is a sleep regression?'],
      s: ['İyi uyuyan bebeğin geçici olarak kötü uyuması.', 'A temporary dip in a baby who was sleeping well.'],
      b: function () {
        return P('İyi uyuyan bir bebeğin geçici olarak daha kötü uyumasıdır: daha sık uyanma, kısa uykular, uykuya direnme, daha çok ağlama.', 'A baby who was sleeping well sleeps worse for a while: more waking, short naps, resisting sleep, more crying.') +
          L(['Sık anılan dönemler: <b>4, 6, 8, 12 ve 18. aylar.</b>', 'Commonly mentioned ages: <b>4, 6, 8, 12 and 18 months.</b>'],
            ['Nedenler: gelişim sıçramaları (dönme, emekleme, ayağa kalkma, konuşma), diş çıkarma, hastalık, büyüme atakları, düzenin değişmesi.', 'Causes: developmental leaps (rolling, crawling, standing, talking), teething, illness, growth spurts, changes in routine.'],
            ['Genelde birkaç gün ile birkaç hafta sürer.', 'Usually lasts a few days to a few weeks.'],
            ['Ne yapılır: rutine sadık kalın, her seferinde kucakta uyutma gibi yeni alışkanlıklar başlatmamaya çalışın, yeni becerisini gündüz bolca pratik ettirin.', 'What helps: stick to the routine, try not to start new habits (like always rocking to sleep), and let your baby practice the new skill plenty during the day.'],
            ['Ateş, kulak ağrısı ya da olağandışı ağlama varsa doktora danışın.', 'If there is fever, ear pain or unusual crying, talk to a doctor.']);
      } },
    { id: 'uykulu', g: 'a', t: ['Uykulu ama uyanık yatırmak', 'Putting down drowsy but awake'],
      s: ['Amaç: bebeğin yatakta uykuya geçişi öğrenmesi.', 'The goal: your baby learns to fall asleep in the bed.'],
      b: function () {
        return L(['Hedef, bebeğin uykuya zamanla <b>kendi başına</b> dalabilmesi. Bunu destek azaltarak, adım adım yaparsınız (uygulamadaki merdiven).', 'The goal is for your baby to fall asleep <b>on their own</b> over time, by reducing support step by step (the ladder in the app).'],
          ['Uykulu ama uyanık yatırmak, bebeğin yatakta uykuya geçişi öğrenmesine yardım eder.', 'Putting your baby down drowsy but awake helps them learn to drift off in the bed.'],
          ['Her bebek hazır olmayabilir. İlk 3-4 ay daha çok yardıma ihtiyaç vardır, bu normaldir.', 'Not every baby is ready. In the first 3-4 months they need more help, and that is normal.']);
      } },
    { id: 'doktor', g: 'a', t: ['Ne zaman doktora danışmalı?', 'When to talk to a doctor'],
      s: ['Uyku sorunu mu, sağlık sorunu mu?', 'Sleep issue or health issue?'],
      b: function () {
        return L(['Sürekli horlama, nefes durması ya da zorlanması, uyurken aşırı terleme.', 'Constant snoring, pauses or difficulty in breathing, heavy sweating during sleep.'],
          ['Beslenmeyi reddetme, kilo almama, ateş.', 'Refusing feeds, poor weight gain, fever.'],
          ['Uykunun aşırı az ya da aşırı çok olması. Bebeği uyandıramıyorsanız acil durumdur.', 'Far too little or far too much sleep. If you cannot wake your baby, it is an emergency.'],
          ['İçinize siniyor mu? Endişeniz varsa bu her şeyden önemlidir, doktorunuza danışın.', 'Does something feel wrong to you? If you are worried, that matters most. Ask your doctor.']);
      } },
    { id: 'tulum', g: 'b', t: ['Uyku tulumu rehberi: sıcaklık ve TOG', 'Sleep sack guide: temperature and TOG'],
      s: ['Oda 16-20°C, bebeğin göğsüne dokunarak kontrol edin.', 'Room 16-20°C, check by touching your baby’s chest.'],
      b: function () {
        return P('<b>Neden uyku tulumu?</b> 1 yaşa kadar beşikte battaniye önerilmez. Tulum bebeği sıcak tutar ve yüzünü örtme riski taşımaz. AAP: boyu doğru, başı örtmeyen bir tulum kullanılabilir.', '<b>Why a sleep sack?</b> Blankets are not recommended in the crib before age 1. A sack keeps your baby warm with no risk of covering the face. AAP: a well-fitting sack that does not cover the head can be used.') +
          P('<b>Oda sıcaklığı:</b> önerilen 16-20°C (Lullaby Trust).', '<b>Room temperature:</b> 16-20°C is recommended (Lullaby Trust).') +
          H('Ne giydirilir?', 'What to dress them in') +
          L(['<b>16°C altı:</b> tulum + tam boy pijama. Battaniye eklemeyin, soğuksa bir kat ekleyin ya da daha yüksek TOG’lu tulum alın.', '<b>Under 16°C:</b> sack + full-length pyjamas. Do not add a blanket. If cold, add a layer or choose a higher-TOG sack.'],
            ['<b>16-20°C:</b> tulum + pijama ya da zıbın.', '<b>16-20°C:</b> sack + pyjamas or a babygrow.'],
            ['<b>20°C üstü:</b> kısa kollu body ya da sadece bez.', '<b>Over 20°C:</b> short-sleeved bodysuit or just a nappy.'],
            ['<b>Çok sıcak havada:</b> kısa kollu atlet ya da sadece bez.', '<b>Very hot weather:</b> a vest or just a nappy.']) +
          H('TOG nedir?', 'What is TOG?') +
          P('Isı yalıtım birimidir. <b>TOG ne kadar yüksekse o kadar sıcak tutar.</b> Sıcak odada düşük, serin odada yüksek TOG seçilir. Üreticilerin yaygın tablosu yaklaşık şöyledir (resmi bir standart değildir):', 'A unit of thermal insulation. <b>The higher the TOG, the warmer.</b> Pick low TOG for warm rooms and high TOG for cool ones. A common manufacturer chart is roughly (not an official standard):') +
          L(['0,5 TOG: yaklaşık 24-27°C', '0.5 TOG: about 24-27°C'], ['1,0 TOG: yaklaşık 20-24°C', '1.0 TOG: about 20-24°C'], ['2,5 TOG: yaklaşık 16-20°C', '2.5 TOG: about 16-20°C']) +
          P('İki tane 1,0 TOG tulumu üst üste giydirmek 2,0 TOG etmez. Tek tulum tercih edin.', 'Layering two 1.0 TOG sacks does not make 2.0 TOG. Choose a single sack.') +
          H('Çok mu sıcak, çok mu soğuk?', 'Too hot or too cold?') +
          L(['Bebeğin <b>göğsüne ya da ensesine</b> dokunun. El ve ayaklar normalde daha serindir, ölçüt değildir.', 'Feel your baby’s <b>chest or the back of the neck.</b> Hands and feet are normally cooler and are not a guide.'],
            ['Sıcak ya da terli ise bir kat çıkarın. Göğsü soğuksa bir kat ekleyin.', 'If hot or sweaty, remove a layer. If the chest feels cool, add one.'],
            ['Genel kural (AAP): bebeğe, aynı ortamda sizin giyeceğinizden <b>en fazla bir kat fazla</b> giydirin. Aşırı ısınma ani bebek ölümü riskini artırır, üşüyor diye fazla giydirmeyin.', 'General rule (AAP): dress your baby in <b>no more than one layer more</b> than you would wear in the same room. Overheating raises the risk of SIDS, so do not over-dress out of fear of the cold.'],
            ['Sıcaklık değerleri yalnızca rehberdir. Bebeği düzenli kontrol edin.', 'Temperature ranges are only a guide. Check your baby regularly.']) +
          H('Seçerken', 'Choosing one') +
          L(['Boyun ve omuzlarda iyi otursun, baş içeri kaymasın. Tulumlar genelde yaşa değil <b>kiloya</b> göre alınır.', 'It should fit well at neck and shoulders so the head cannot slip inside. Sacks are usually sized by <b>weight</b>, not age.'],
            ['Dönmeye başlayan bebeklerde kolları serbest ya da kolsuz olanlar uygundur.', 'Once your baby starts rolling, choose arms-free or sleeveless styles.'],
            ['Ağırlıklı tulum, battaniye ve kundak 1 yaşından küçüklerde önerilmez.', 'Weighted sacks, blankets and swaddles are not recommended under 1 year.'],
            ['Yürümeye başlayınca ayak kısmı açılan ya da ayaklı tulumlar daha güvenlidir.', 'Once walking starts, choose sacks with feet or openable feet.']);
      } },
    { id: 'beslenme', g: 'b', t: ['Uyku ve beslenme: gerçekçi bakış', 'Sleep and feeding: a realistic look'],
      s: ['Bebeği “uyutan” kanıtlanmış bir yiyecek yok.', 'There is no proven food that makes babies sleep.'],
      b: function () {
        return P('Bebeği “uyutan” kanıtlanmış bir yiyecek yoktur. İnternette bu konuda çok iddia var, bilimsel kanıt zayıf.', 'No food has been proven to make babies sleep. The internet is full of claims, but the evidence is weak.') +
          H('Çalışmalardan bildiklerimiz', 'What studies tell us') +
          L(['EAT çalışması (1303 bebek, İngiltere): 3 aylıktan itibaren katı gıda verilen bebekler biraz daha uzun uyudu (en çok yaklaşık 16 dakika) ve biraz az uyandı. Etki küçüktü, uyku ebeveyn bildirimine dayanıyordu. Resmî tavsiye değişmedi.', 'EAT study (1,303 babies, UK): babies given solids from 3 months slept a little longer (up to about 16 minutes) and woke slightly less. The effect was small and sleep was parent-reported. Official advice did not change.'],
            ['Gece uyanmaları çoğunlukla açlıktan değil; rahatsızlık, sıcak/soğuk ve teselli ihtiyacından olur. “Erken ek gıda verirsem uyur” beklentisi doğru değil.', 'Night wakings are mostly not about hunger but about discomfort, temperature and the need for comfort. Starting solids early to get more sleep is not a good plan.'],
            ['Ek gıdaya yaklaşık <b>6. ayda</b>, bebek hazır olunca (desteksiz oturma, baş kontrolü, yiyeceğe ilgi) başlanır.', 'Start solids at about <b>6 months</b>, when your baby is ready (sits with support, good head control, interest in food).']) +
          H('Dolaylı olarak yardımcı olabilecekler', 'What may help indirectly') +
          L(['Gün içinde yeterli beslenme: gündüz az yiyen bebek geceyi beslenerek telafi edebilir.', 'Enough feeding during the day: a baby who eats little by day may make up for it at night.'],
            ['Akşam doyurucu ve rahat bir öğün, uykudan en az 1 saat önce biter. Yatmadan hemen önce ağır yemek yedirmeyin.', 'A filling, relaxed evening meal that ends at least an hour before sleep. Avoid heavy food right before bed.'],
            ['Demir açısından zengin besinler (et, tavuk, balık, yumurta, mercimek, nohut, yeşil yapraklılar) genel gelişim için önemlidir. Doktorunuzun önerdiği demir damlasını aksatmayın. Uykuyu doğrudan artırdığı kanıtlanmış değildir.', 'Iron-rich foods (meat, chicken, fish, eggs, lentils, chickpeas, leafy greens) matter for overall development. Keep up any iron drops your doctor recommends. They are not proven to improve sleep directly.'],
            ['Gece beslenme: bebek 5 saat ya da daha uzun uyuduktan sonra ağlayarak uyanırsa büyük olasılıkla açtır. Daha erken uyanırsa önce emzik, kucak ya da kısa teselli ile “aç mı, teselli mi?” anlamaya çalışın.', 'Night feeds: if your baby wakes crying after 5 hours or more of sleep, they are probably hungry. If earlier, first try a pacifier, a cuddle or brief comfort to work out whether it is hunger or comfort.']) +
          P('<b>Dürüst özet:</b> uykuyu en çok düzenli rutin, doğru uyanıklık süresi ve gün içinde yeterli beslenme etkiler.', '<b>Honest summary:</b> sleep is shaped most by a steady routine, the right wake windows and enough feeding during the day.');
      } },
    { id: 'ruya', g: 'b', t: ['Rüya beslemesi nedir?', 'What is a dream feed?'],
      s: ['Bebek uykudayken geceden önce yapılan son besleme.', 'A last feed given late in the evening while the baby is asleep.'],
      b: function () {
        return P('<b>Rüya beslemesi</b>, bebek uyurken ya da yarı uykulu haldeyken, genellikle akşam 22:00-23:00 gibi yapılan ek bir beslenmedir (emzirme ya da biberon). Amaç, gece uykusunun ilk uzun kısmını biraz daha uzatmaktır.', 'A <b>dream feed</b> is an extra feed (breast or bottle) given while the baby is asleep or half asleep, usually around 10-11 pm. The aim is to stretch the first long part of the night a little longer.') +
          H('Nasıl yapılır?', 'How is it done?') +
          L(['Bebeği ışığı yakmadan, sessizce kucağınıza alın. Konuşmadan ve oyalamadan besleyin.', 'Pick your baby up quietly without turning the lights on. Feed without talking or playing.'],
            ['Bebek tam uyanmaz ama <b>yutabilecek kadar</b> uyanık olur. Yutmuyorsa, öksürüyorsa ya da tam uyandıysa durun.', 'Your baby does not fully wake but is <b>awake enough to swallow</b>. If they are not swallowing, cough, or wake up fully, stop.'],
            ['Biberonu ağzında bırakmayın, yatakta ya da yatar pozisyonda beslemeyin. Bebeği dik tutun, ardından yine sırtüstü kendi yatağına koyun.', 'Never prop the bottle or feed lying down in bed. Hold your baby upright, then put them back on their back in their own bed.'],
            ['Beslerken uyuyakalmamak için koltukta ya da yatakta oturmayın. Kendinizi çok yorgun hissediyorsanız beslemeyi başka bir zamana alın.', 'Do not feed on a sofa or in your bed if you might fall asleep. If you are very tired, move the feed to another time.']) +
          H('İşe yarıyor mu?', 'Does it work?') +
          L(['Bazı bebeklerde gece uykusunun ilk kısmını uzatabilir, bazılarında hiçbir fark yapmaz, bazılarında ise bebeği uyandırıp uykuyu böler.', 'For some babies it can lengthen the first stretch of night sleep, for others it makes no difference, and for some it wakes the baby and breaks the sleep.'],
            ['Güçlü bilimsel kanıt yok. Uyku danışmanlarının sık önerdiği bir yöntemdir, resmî bir tavsiye değildir.', 'There is no strong scientific evidence. Sleep consultants often suggest it, but it is not an official recommendation.'],
            ['Denemek istiyorsanız 1-2 hafta deneyin. Gece uyku sürenizde fark görmezseniz ya da bebek her seferinde tam uyanıyorsa bırakın.', 'If you want to try it, give it 1-2 weeks. If you see no difference in night sleep, or your baby fully wakes every time, drop it.']) +
          H('Kimler için uygun?', 'Who is it for?') +
          L(['Genelde 2-6 aylık bebeklerde kullanılır. Yeni doğanlarda sık beslenme zaten gerekir, ayrı bir rüya beslemesine gerek yoktur.', 'Mostly used for babies of about 2-6 months. Newborns already need frequent feeds, so a separate dream feed is not needed.'],
            ['Kilo alımı, beslenme ya da reflü konusunda sorun varsa, gece beslemelerini azaltmadan önce doktora danışın.', 'If there are concerns about weight gain, feeding or reflux, check with your doctor before cutting night feeds.'],
            ['Emziren anneler için süt üretimini korumaya da yardım edebilir. Bırakma kararı bebeğin ve sizin durumunuza bağlıdır.', 'For breastfeeding mothers it can also help protect milk supply. When to stop depends on you and your baby.']) +
          H('Ne zaman bırakılır?', 'When to stop') +
          L(['Bebek rüya beslemesi olmadan da gece boyunca uzun uyuyorsa.', 'When your baby sleeps long stretches without it.'],
            ['Beslenirken sürekli uyanıyor ya da beslenmeyi reddediyorsa.', 'When your baby keeps waking or refuses the feed.'],
            ['Diş çıktıktan sonra gece süt verildiyse dişleri temizlemeyi ihmal etmeyin. Doktorunuz ya da diş hekiminizle konuşun.', 'Once teeth come in, do not skip cleaning them after a night milk feed. Talk to your doctor or dentist.']) +
          P('Uygulamada <b>Menü &gt; Bildirimler</b> bölümünden rüya beslemesi için alarm kurabilirsiniz. Alarm tipini bebeği uyandırmayacak şekilde seçin.', 'In the app you can set an alarm for the dream feed under <b>Menu &gt; Notifications</b>. Choose an alarm type that will not wake the baby.') +
          P('<i>Bu bilgi geneldir, doktor önerisinin yerini tutmaz.</i>', '<i>This is general information and does not replace medical advice.</i>');
      } },
    { id: 'hatalar', g: 'b', t: ['Uykudan uyandırabilecek yiyecek ve beslenme hataları', 'Foods and feeding mistakes that can wake babies'],
      s: ['Reflü, alerji, geç ve ağır öğün, şekerli gıdalar.', 'Reflux, allergies, late heavy meals, sugary foods.'],
      b: function () {
        return L(['<b>Gündüz yetersiz beslenme:</b> gündüz az yiyen bebek geceyi beslenerek telafi edebilir.', '<b>Too little during the day:</b> a baby who eats little by day may make up for it at night.'],
          ['<b>Çok geç ve ağır akşam öğünü</b> ya da alışık olmadığı yeni bir besini tam yatmadan vermek (karın ağrısı, gaz).', '<b>A very late, heavy evening meal</b> or a new food right before bed (tummy ache, gas).'],
          ['<b>Reflü:</b> beslenmeden sonra hemen yatırmak rahatsızlık verebilir. 15-20 dakika dik tutun, gazını çıkarın, küçük ve sık öğünleri deneyin. Çok kusma, kilo kaybı ya da aşırı huzursuzluk varsa doktora danışın.', '<b>Reflux:</b> lying down right after a feed can be uncomfortable. Keep upright 15-20 minutes, burp, and try smaller, more frequent feeds. Talk to a doctor about heavy vomiting, weight loss or severe fussiness.'],
          ['<b>Gıda alerjisi ya da intolerans belirtileri:</b> yeni besinden sonra döküntü, kusma, ishal, şiddetli huzursuzluk, kanlı dışkı. Yeni besinleri tek tek ve gündüz verin. Şüphede doktora danışın.', '<b>Signs of food allergy or intolerance:</b> rash, vomiting, diarrhoea, severe fussiness or blood in stool after a new food. Introduce new foods one at a time and by day. Ask a doctor if unsure.'],
          ['<b>Şeker, meyve suyu, bal:</b> 1 yaşa kadar önerilmez. <b>Bal 12 aydan önce kesinlikle verilmez</b> (botulizm riski).', '<b>Sugar, juice, honey:</b> not recommended before age 1. <b>Never give honey before 12 months</b> (botulism risk).'],
          ['Bebek yemeğine tuz ve şeker eklenmez.', 'Do not add salt or sugar to baby food.'],
          ['Kakao, çikolata, çay, kola gibi kafeinli ürünler çocuklara uygun değildir, uykuyu bozar.', 'Cocoa, chocolate, tea and cola contain caffeine, are not suitable for children and disturb sleep.'],
          ['İnek sütü, 12 aya kadar anne sütü ya da formül yerine içecek olarak verilmez (yemeklerde az miktarda kullanılabilir).', 'Cow’s milk is not given as a drink in place of breast milk or formula before 12 months (small amounts in cooking are fine).'],
          ['<b>Boğulma riski:</b> üzüm, fındık, sert çiğ sebze, patlamış mısır küçük parçalanmadan verilmez. Uykuya yakın saatte yedirmeyin.', '<b>Choking risk:</b> grapes, nuts, hard raw vegetables and popcorn must not be given whole. Avoid them near sleep time.'],
          ['<b>Uyku ilişkisi:</b> bebek uykuya dalmak için her seferinde emmeye ya da biberona ihtiyaç duyuyorsa her uyanışta yeniden beslenme ister. Bu bir “uyku desteği” konusudur, merdivenle aşamalı azaltılır.', '<b>Sleep association:</b> if your baby needs to suck or feed to fall asleep each time, they will want it again at every waking. That is a sleep-support habit and can be reduced gradually with the ladder.']);
      } }
  ];

  /* ---------- Ay ay rehber: [toplam uyku, uyanıklık, gündüz uykusu, ne olur (tr,en), ne yapılır (tr,en)] ---------- */
  var MON = [
    ['14-17', '0,5-1', '4-5', 'Gece ile gündüz farkı yok. Beslenme ritmi uykuyu belirler. Gece 2-3 saatte bir beslenme için uyanır.', 'No day-night difference yet. Feeding sets the rhythm. Wakes every 2-3 hours to feed.', 'Bebeğin ritmini takip edin. Gündüz ışık ve ses, gece loş ve sessiz. Uyku eğitimi yok: kucak, pışpışlama, kundak (dönmeden önce) normaldir.', 'Follow your baby’s rhythm. Light and sound by day, dim and quiet at night. No sleep training: holding, patting and swaddling (before rolling) are normal.'],
    ['14-17', '1-2', '4-5', 'Gündüz uykuları kısa ve düzensiz. Bazı bebekler 4-5 saatlik bir gece bloğu yapmaya başlar.', 'Naps are short and irregular. Some babies start a 4-5 hour stretch at night.', 'Basit bir akşam rutini deneyin (banyo, masaj, ninni, hep aynı sıra). Uyanıklık penceresini aşmamaya çalışın.', 'Try a simple evening routine (bath, massage, lullaby, same order). Try not to overshoot the wake window.'],
    ['14-16', '1,25-2,5', '3-4', 'Uyku giderek geceye toplanır, gece blokları uzayabilir.', 'Sleep consolidates toward the night and night stretches may lengthen.', 'Rutini sabitleyin, mümkünse hep aynı yerde uyutun. Kendi kendini sakinleştirmeyi öğrenmeye başlayabilir ama zorlamayın.', 'Make the routine consistent and use the same place if you can. Self-soothing may begin, but do not force it.'],
    ['12-16', '1,5-2,5', '3-4', '<b>4. ay gerilemesi:</b> uyku düzeni yetişkine benzer evrelere olgunlaşır, uykular kısalır, gece uyanmaları artabilir. Geçicidir.', '<b>4-month regression:</b> sleep matures into more adult-like stages, naps shorten and night waking may rise. It is temporary.', 'Uykulu ama uyanık yatırmayı deneyin, rutine sadık kalın. Dönmeye başlarsa kundağı bırakın, kolları serbest tulumu seçin.', 'Try drowsy-but-awake, keep the routine. If rolling starts, stop swaddling and move to an arms-free sack.'],
    ['12-16', '2-3', '3', 'Gece 9-11 saatlik blok, gündüz toplam 3-4 saat uyku. Bazı bebeklerde son uyku çok kısa.', 'A 9-11 hour night block plus 3-4 hours of daytime sleep. The last nap can be very short.', 'Gece beslenmelerini azaltmak için doktorunuzla konuşun. Kısa uykular normaldir, zorluyorsa uyanıklık süresine bakın.', 'Talk to your doctor about cutting night feeds. Short naps are normal; if they are hard, check the wake window.'],
    ['12-16', '2-3 (2-4)', '2-3', 'Ek gıda dönemi: yeni besinler ve diş çıkarma uykuyu etkileyebilir. <b>Ayrılık kaygısı</b> başlar. Bazı bebekler 6 saate kadar kesintisiz uyur.', 'Solids start; new foods and teething can affect sleep. <b>Separation anxiety</b> begins. Some babies sleep up to 6 hours straight.', 'Gündüz yakınlık, uyku vaktinde güven veren ama sakin bir yaklaşım. Dönüyorsa kollar serbest olmalı. Uyku arkadaşı uyanıkken tanıtılabilir (beşikte hâlâ yok).', 'Closeness by day, calm reassurance at sleep time. If rolling, arms must be free. A comfort object can be introduced while awake (still not in the crib).'],
    ['12-15', '2,5-3,5', '2-3', 'Çoğu bebekte 2 uykuya oturmaya başlar. Oturma ve sürünme gibi yeni beceriler uykuyu bozabilir.', 'Many babies settle into 2 naps. New skills like sitting and crawling can disturb sleep.', 'Gündüz bolca pratik yaptırın, yatakta sadece uyku olsun.', 'Plenty of practice by day; keep the bed for sleep only.'],
    ['12-15', '3-4', '2', '<b>8. ay gerilemesi:</b> emekleme, ayağa kalkma, ayrılık kaygısı, gece uyanıp ayakta durma. Genelde birkaç hafta sürer.', '<b>8-month regression:</b> crawling, standing, separation anxiety, waking to stand up. Usually lasts a few weeks.', 'Ayağa kalkıp ağlayan bebeğe sakin yaklaşın, gündüz ayağa kalkma ve inme alıştırması yaptırın. Yatak seviyesini düşürün.', 'Stay calm when your baby stands and cries, and practise standing and sitting down by day. Lower the mattress.'],
    ['10-14', '3-4,5', '2', 'Gece beslenmesi birçok bebekte azalır ya da biter, uzun bloklar mümkün. İkinci uyku akşama kaymasın.', 'Night feeds drop or stop in many babies and longer stretches are possible. Do not let the second nap drift into the evening.', 'Akşam rutini sabit olsun, gündüz hareket ve açık hava. Uykuya dalma desteğini (kucak, emme, pışpışlama) küçük adımlarla azaltmak için uygun dönem.', 'Keep a steady evening routine, with movement and fresh air by day. A good time to reduce falling-asleep support (holding, sucking, patting) in small steps.'],
    ['12-14', '3-5', '2', 'Bazı bebekler ikinci uykuyu reddeder, ama bu tek uykuya geçiş için genelde erkendir. Ayakta durma ve yürüme hazırlığı uykuyu bozabilir.', 'Some babies refuse the second nap, but that is usually too early for one nap. Pulling to stand and walking prep can disturb sleep.', 'Uyku direncinde uyanıklık süresine ve gündüz uyku toplamına bakın.', 'If your baby resists sleep, check the wake window and total daytime sleep.'],
    ['12-14', '3-5', '2', 'Kendi kendini sakinleştirme (el emme, emziği kendi takma) gelişir.', 'Self-soothing (thumb sucking, putting the pacifier in) develops.', 'Müdahaleden önce biraz bekleyin. Diş ağrısı varsa doktorunuza danışın.', 'Wait a moment before stepping in. Ask your doctor about teething pain.'],
    ['11-14', '3-6', '2 (bazen 1)', '<b>12. ay gerilemesi:</b> yürüme, ilk kelimeler, ayrılık kaygısı. Birçok çocuk 12-18 ay arasında tek uykuya geçer.', '<b>12-month regression:</b> walking, first words, separation anxiety. Many children move to one nap between 12 and 18 months.', 'Acele etmeyin, bebeğin yorgunluğuna bakın. 12 ay dolunca küçük bir uyku arkadaşı ve ince bir battaniye düşünülebilir (doktorunuzla konuşun). Tulum kullanmaya devam edebilirsiniz.', 'Do not rush; watch for tiredness. After 12 months a small comfort object and a light blanket can be considered (talk to your doctor). You can keep using a sleep sack.']
  ];
  /* MON dizisi: 0 = 0-1 ay, 1 = 2. ay, ... 11 = 12. ay */
  function monthLabel(i) { return i === 0 ? T('0-1 ay', '0-1 month') : T((i + 1) + '. ay', 'Month ' + (i + 1)); }
  function monthBody(i) {
    var m = MON[i], nap = m[2].replace('(bazen 1)', EN ? '(sometimes 1)' : '(bazen 1)');
    var w = m[1], tot = m[0];
    if (EN) { w = w.replace(/,/g, '.'); }
    return '<div class="ar-stats"><div><b>' + tot + T(' sa', ' h') + '</b><span>' + T('toplam uyku', 'total sleep') + '</span></div><div><b>' + w + T(' sa', ' h') + '</b><span>' + T('uyanıklık', 'wake window') + '</span></div><div><b>' + nap + '</b><span>' + T('gündüz uykusu', 'naps') + '</span></div></div>' +
      H('Bu ay neler olur', 'What happens this month') + '<p>' + (EN ? m[4] : m[3]) + '</p>' +
      H('Ne yapabilirsiniz', 'What you can do') + '<p>' + (EN ? m[6] : m[5]) + '</p>' +
      '<p class="ar-note">' + T('Aralıklar kaynaklara göre değişir; her bebek farklıdır.', 'Ranges differ between sources; every baby is different.') + '</p>';
  }

  /* ---------- arayüz ---------- */
  function birthMonths() {
    try {
      var s = JSON.parse(localStorage.getItem(LSS) || 'null'), p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s && s.birth || '');
      if (!p) return -1;
      var b = new Date(+p[1], +p[2] - 1, +p[3]), n = new Date();
      var q = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s && s.due || '');
      if (q) { var du = new Date(+q[1], +q[2] - 1, +q[3]); if (du > b && du - b <= 150 * 864e5) b = du; }
      if (b > n) return -1;
      var m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
      if (n.getDate() < b.getDate()) m--;
      return Math.max(0, m);
    } catch (e) { return -1; }
  }
  var CSS = '#arov{position:fixed;inset:0;z-index:99998;background:var(--bg);color:var(--fg);display:flex;flex-direction:column;font-family:var(--font-body,system-ui,sans-serif)}' +
    '#arov .arbar{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 6px;border-bottom:1px solid var(--line);background:var(--surface)}' +
    '#arov .arbar button{background:none;border:0;color:var(--fg);font:700 16px var(--font-body,system-ui);padding:10px 8px;cursor:pointer}' +
    '#arov .arbar span{font:700 17px var(--font-display,system-ui);margin-left:auto;margin-right:8px}' +
    '#arov .arbody{flex:1;overflow:auto;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 28px);max-width:720px;width:100%;margin:0 auto;box-sizing:border-box;-webkit-overflow-scrolling:touch}' +
    '#arov h3{font:700 20px/1.25 var(--font-display,system-ui);margin:4px 0 12px}' +
    '#arov h4{font:700 15px var(--font-display,system-ui);margin:18px 0 6px;color:var(--accent)}' +
    '#arov p,#arov li{font-size:15.5px;line-height:1.55}#arov ul{padding-left:20px;display:grid;gap:8px;margin:8px 0}' +
    '#arov .arsec{font:700 12px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:20px 2px 8px}' +
    '#arov .aritem{display:block;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:13px 14px;margin:0 0 8px;color:var(--fg);cursor:pointer;font:inherit}' +
    '#arov .aritem b{display:block;font-size:15.5px}#arov .aritem small{display:block;color:var(--muted);font-size:13.5px;margin-top:3px;line-height:1.4}' +
    '#arov .aritem.now{border-color:var(--accent)}#arov .aritem .tag{display:inline-block;font-size:11.5px;font-weight:700;color:var(--accent-fg);background:var(--accent);border-radius:99px;padding:1px 8px;margin-left:6px;vertical-align:1px}' +
    '#arov .armon{display:flex;flex-wrap:wrap;gap:8px}#arov .armon button{min-width:64px;min-height:42px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:700 14px var(--font-body);cursor:pointer;padding:0 10px}' +
    '#arov .armon button.now{border-color:var(--accent);color:var(--accent)}' +
    '#arov .ar-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 6px}#arov .ar-stats div{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 8px;text-align:center}' +
    '#arov .ar-stats b{display:block;font-size:16px}#arov .ar-stats span{font-size:12px;color:var(--muted)}' +
    '#arov .ar-note,#arov .ar-disc{font-size:13px;color:var(--muted);margin-top:18px}' +
    '#arov .arnav{display:flex;gap:8px;margin-top:18px}#arov .arnav button{flex:1;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:700 14px var(--font-body);cursor:pointer}' +
    '#arov .arnav button[disabled]{opacity:.4}';
  var stCss = null;
  function ensureCss() { if (stCss) return; stCss = document.createElement('style'); stCss.textContent = CSS; document.head.appendChild(stCss); }

  var ov = null, body = null, titleEl = null, view = null;
  function disc() { return '<p class="ar-disc">' + T('Bu bilgiler genel rehberliktir, tıbbi tavsiye değildir. Endişeniz varsa çocuk doktorunuza danışın.', 'This information is general guidance, not medical advice. If you are worried, talk to your pediatrician.') + '</p>'; }
  function close() { if (ov) { ov.remove(); ov = null; } window.removeEventListener('popstate', onPop); }
  function onPop() { if (view && view !== 'list') { showList(); try { history.pushState({ ar: 1 }, ''); } catch (e) {} } else close(); }
  function setBody(title, html) { titleEl.textContent = title; body.innerHTML = html; body.scrollTop = 0; try { I18N.dom(body); } catch (e) {} }

  function showList(keep) {
    view = 'list';
    var bm = birthMonths(), cur = bm < 0 ? -1 : (bm <= 1 ? 0 : Math.min(11, bm - 1)), h = '';
    if (cur >= 0) h += '<div class="arsec">' + T('Bu ay', 'This month') + '</div><button class="aritem now" data-m="' + cur + '"><b>' + monthLabel(cur) + ' ' + T('rehberi', 'guide') + '</b><small>' + T('Toplam uyku, uyanıklık, gündüz uykusu ve yapabilecekleriniz.', 'Total sleep, wake windows, naps and what you can do.') + '</small></button>';
    h += '<div class="arsec">' + T('Ay ay rehber', 'Month by month') + '</div><div class="armon">';
    for (var i = 0; i < 12; i++) h += '<button data-m="' + i + '"' + (i === cur ? ' class="now"' : '') + '>' + monthLabel(i) + '</button>';
    h += '</div>';
    [['a', 'Genel makaleler', 'General articles'], ['b', 'Uyku tulumu ve beslenme', 'Sleep sacks and feeding']].forEach(function (g) {
      h += '<div class="arsec">' + T(g[1], g[2]) + '</div>';
      GEN.forEach(function (a) { if (a.g === g[0]) h += '<button class="aritem" data-a="' + a.id + '"><b>' + T(a.t[0], a.t[1]) + '</b><small>' + T(a.s[0], a.s[1]) + '</small></button>'; });
    });
    setBody(T('Makaleler', 'Articles'), h + disc());
  }
  function showArt(id) {
    var a = GEN.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    view = 'a:' + id; push();
    setBody(T('Makaleler', 'Articles'), '<h3>' + T(a.t[0], a.t[1]) + '</h3>' + a.b() + disc());
  }
  function showMonth(i) {
    i = Math.max(0, Math.min(11, i)); view = 'm:' + i; push();
    var h = '<h3>' + monthLabel(i) + '</h3>' + monthBody(i) +
      '<div class="arnav"><button data-m="' + (i - 1) + '"' + (i === 0 ? ' disabled' : '') + '>← ' + T('Önceki ay', 'Previous') + '</button><button data-m="' + (i + 1) + '"' + (i === 11 ? ' disabled' : '') + '>' + T('Sonraki ay', 'Next') + ' →</button></div>' + disc();
    setBody(T('Ay ay rehber', 'Month by month'), h);
  }
  var pushed = 0;
  function push() { if (!pushed) { try { history.pushState({ ar: 1 }, ''); pushed = 1; } catch (e) {} } }
  function open(id) {
    ensureCss(); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'arov'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = '<div class="arbar"><button type="button" id="arback">← ' + T('Geri', 'Back') + '</button><span id="artitle"></span></div><div class="arbody" id="arbody"></div>';
    document.body.appendChild(ov);
    body = ov.querySelector('#arbody'); titleEl = ov.querySelector('#artitle'); pushed = 0;
    try { history.pushState({ ar: 1 }, ''); pushed = 1; } catch (e) {}
    window.addEventListener('popstate', onPop);
    ov.querySelector('#arback').onclick = function () { if (view !== 'list') { showList(); } else { try { history.back(); } catch (e) { close(); } } };
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-m')) showMonth(+b.getAttribute('data-m'));
      else if (b.hasAttribute('data-a')) showArt(b.getAttribute('data-a'));
    });
    showList();
    if (typeof id === 'string') showArt(id);
  }
  window.sleepArticles = open;

  function card() {
    var host = document.getElementById('tab-now'), mot = document.getElementById('mot');
    if (!host || document.getElementById('arcard')) return;
    var bm = birthMonths(), cur = bm < 0 ? -1 : (bm <= 1 ? 0 : Math.min(11, bm - 1));
    var c = document.createElement('section'); c.className = 'card'; c.id = 'arcard';
    c.innerHTML = '<h2 style="margin-bottom:6px">' + T('Makaleler', 'Articles') + '</h2><p class="sub" style="margin:0 0 12px">' + (cur >= 0 ? T('{m} rehberi ve uykuyla ilgili merak edilenler.', '{m} guide and answers to common sleep questions.', { m: monthLabel(cur) }) : T('Ay ay uyku rehberi, güvenli uyku, uyku tulumu ve beslenme.', 'Month-by-month sleep guide, safe sleep, sleep sacks and feeding.')) + '</p><div class="actions" style="margin-top:0"><button type="button" class="btn sec" id="arbtn">' + T('Makaleleri aç', 'Open articles') + '</button></div>';
    host.appendChild(c);
    c.querySelector('#arbtn').onclick = open;
  }
  /* Şimdi sekmesindeki Makaleler kartı kaldırıldı: Menü > Makaleler satırı var. card() işlevi saklı. */
})();
