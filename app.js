/* Uyku Merdiveni / Sleep Ladder: ana uygulama. Metinler T(tr, en) ile iki dilde. */
(function(){
  var T=window.T,IL=window.I18N,EN=IL.lang==='en';
  var LAD=[
    {n:T('Desteksiz','No support'),d:T('Kendi başına daldı','Fell asleep on their own')},
    {n:T('Emzik ve ses','Pacifier and voice'),d:T('Emzik, "eee eee", ninni','Pacifier, shushing, lullaby')},
    {n:T('Beşikte dokunuş','Touch in the crib'),d:T('El, pat pat, pış pış','Hand, patting, shushing')},
    {n:T('Beşikte kucaklama','Hold in the crib'),d:T('Kaldırmadan sarılma','Cuddling without lifting')},
    {n:T('Kucakta','In arms'),d:T('Sallama, ayakta tutma, taşıyıcı','Rocking, walking, carrier')},
    {n:T('Emzirerek','Feeding'),d:T('Emzirirken daldı','Fell asleep while feeding')}
  ];
  /* Kayıtlarda Türkçe ad saklanır (iki dil aynı kaydı okusun diye), ekranda çevrilir. */
  var PLACES=['Beşik','Kucak','Puset / taşıyıcı','Yetişkin yatağı'];
  var PLACE_EN=['Crib','In arms','Stroller / carrier','Adult bed'];
  function placeName(p){var i=PLACES.indexOf(p);return i<0?p:T(PLACES[i],PLACE_EN[i])}
  var PLACE_LABELS=PLACES.map(function(p){return placeName(p)});
  var CRY=[T('Hiç','None'),T('Az','A little'),T('Orta','Moderate'),T('Çok','A lot')];
  var LS='uyku-merdiveni-v1', LSS='uyku-merdiveni-ayar';
  var records=[], dbCol=null, imported=false, pendingDel=null, sheet=null, toastTimer=null;
  var settings={target:3,bed:'20:00',birth:'',fade:0,shift:0,wake:'07:00',naps:0,winMode:'age',fadeType:'touch',name:'',due:'',chkOn:true,chkMin:30,chkLead:5,mola:0};
  function $(id){return document.getElementById(id)}
  try{var s=JSON.parse(localStorage.getItem(LSS)||'null'); if(s) settings=Object.assign(settings,s);}catch(e){}
  try{records=JSON.parse(localStorage.getItem(LS)||'[]');}catch(e){records=[];}
  function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(records));}catch(e){}}
  function saveSettings(){try{localStorage.setItem(LSS,JSON.stringify(settings));}catch(e){}}

  /* ---------- time helpers ---------- */
  function pad(n){return (n<10?'0':'')+n}
  function hhmm(ms){var d=new Date(ms);return IL.clock(d.getHours(),d.getMinutes())}
  function dur(min){return IL.dur(min)}
  function nplural(n,tr,one,many){return T(tr,n===1?one:many,{n:n})}
  function dayKey(ms){var d=new Date(ms);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
  function parseBirth(v){var p=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');if(!p)return null;var d=new Date(+p[1],+p[2]-1,+p[3]);return isNaN(d.getTime())?null:d}
  /* Erken doğan bebek: beklenen doğum tarihi doğumdan sonraysa yaş ondan itibaren (düzeltilmiş yaş) sayılır */
  function age(now){
    var b=parseBirth(settings.birth),corr=false;
    if(!b||b.getTime()>now.getTime())return {m:0,d:0,f:NaN,none:true};
    var du=parseBirth(settings.due);
    if(du&&du.getTime()>b.getTime()&&du.getTime()-b.getTime()<=150*864e5){corr=true;b=du;if(b.getTime()>now.getTime())return {m:0,d:0,f:0,corr:true,pre:true};}
    var m=(now.getFullYear()-b.getFullYear())*12+now.getMonth()-b.getMonth(), d=now.getDate()-b.getDate();
    if(d<0){m--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate();}
    return {m:m,d:d,f:m+d/30,corr:corr};
  }
  function windowFor(f){return UykuGuide.win(f)}
  function napsPerDay(f){return settings.naps>0?settings.naps:UykuGuide.autoNaps(f)}
  function dayStart(now){var d=new Date(now);d.setHours(4,0,0,0);if(now.getTime()<d.getTime())d.setDate(d.getDate()-1);return d.getTime()}
  function tsFromInput(v){
    var p=(v||'00:00').split(':'),d=new Date();
    d.setHours(+p[0]||0,+p[1]||0,0,0);
    if(d.getTime()-Date.now()>3600e3)d.setDate(d.getDate()-1);
    return d.getTime();
  }
  function isSleep(r){return r.kind==='nap'||r.kind==='night'}
  /* Kayıtlardan bebeğin gerçek uyanık kalma süresini çıkarır: her gündüz uykusundan önceki uyanıklık. */
  function personalWindow(f,now){
    var base=windowFor(f),t=now.getTime(),ev=[],i,r;
    for(i=0;i<records.length;i++){r=records[i];
      if(isSleep(r)&&r.end)ev.push({t:r.end});
      if(r.kind==='wake')ev.push({t:r.start});
    }
    ev.sort(function(a,b){return a.t-b.t});
    var naps=records.filter(function(r){return r.kind==='nap'&&r.start<=t&&r.start>=t-14*86400000}).sort(function(a,b){return b.start-a.start});
    var vals=[];
    for(i=0;i<naps.length&&vals.length<10;i++){
      var prev=0;for(var k=0;k<ev.length;k++){if(ev[k].t<=naps[i].start)prev=ev[k].t;else break;}
      var d=prev?(naps[i].start-prev)/60000:0;
      if(d>=30&&d<=360)vals.push(d);
    }
    if(vals.length<4)return {w:base,personal:false,n:vals.length};
    vals.sort(function(a,b){return a-b});
    var med=vals.length%2?vals[(vals.length-1)/2]:(vals[vals.length/2-1]+vals[vals.length/2])/2;
    var half=(base[1]-base[0])/2;
    var lo=Math.max(base[0]-45,Math.min(base[1]+45-2*half,med-half));
    var wnd=[Math.round(lo/5)*5,Math.round((lo+2*half)/5)*5];
    return {w:wnd,personal:true,n:vals.length,med:Math.round(med)};
  }
  function dsOf(ms){var d=new Date(ms);d.setHours(4,0,0,0);if(ms<d.getTime())d.setDate(d.getDate()-1);return d.getTime()}
  function dayLabel(dk,now){var t=dayStart(now);if(dk===t)return T('Bugün','Today');if(dk===dsOf(t-12*3600e3))return T('Dün','Yesterday');return new Date(dk).toLocaleDateString(IL.loc,{weekday:'long',day:'numeric',month:'long'})}

  /* ---------- storage ---------- */
  function toast(t){
    var el=$('toast');el.textContent=t;el.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.hidden=true},3200);
  }
  function molaOn(){return !!settings.mola&&Date.now()-settings.mola<14*864e5}
  function addRec(r){
    r.created=Date.now();
    if(molaOn()&&isSleep(r))r.mola=1;
    if(dbCol){
      return dbCol.add(r).catch(function(){toast(T('Kaydedilemedi, tekrar deneyin','Could not save, try again'))});
    }
    r.id='l'+Date.now()+Math.random().toString(36).slice(2,6);
    records.push(r);saveLocal();render();
    return Promise.resolve();
  }
  function updRec(id,patch){
    if(dbCol){return dbCol.doc(id).update(patch).catch(function(){toast(T('Güncellenemedi, tekrar deneyin','Could not update, try again'))});}
    records.forEach(function(r){if(r.id===id)Object.assign(r,patch)});
    saveLocal();render();return Promise.resolve();
  }
  function delRec(id){
    if(dbCol){return dbCol.doc(id).delete().catch(function(){toast(T('Silinemedi, tekrar deneyin','Could not delete, try again'))});}
    records=records.filter(function(r){return r.id!==id});
    saveLocal();render();return Promise.resolve();
  }

  /* ---------- derived state ---------- */
  function derive(now){
    var t=now.getTime(),lastWake=0,ongoing=null,naps=0,ds=dayStart(now),i,r;
    for(i=0;i<records.length;i++){
      r=records[i];
      if(isSleep(r)&&r.end)lastWake=Math.max(lastWake,r.end);
      if(r.kind==='wake')lastWake=Math.max(lastWake,r.start);
      if(r.kind==='nap'&&r.start>=ds)naps++;
    }
    for(i=0;i<records.length;i++){
      r=records[i];
      if(isSleep(r)&&!r.end&&r.start>=lastWake&&(!ongoing||r.start>ongoing.start))ongoing=r;
    }
    return {t:t,lastWake:lastWake,ongoing:ongoing,naps:naps,ds:ds};
  }

  function genitive(n){
    n=(n||'').trim();
    if(EN)return n?(/s$/i.test(n)?n+'’':n+'’s'):'your baby’s';
    if(!n)return 'Bebeğinizin';
    var low=n.toLocaleLowerCase('tr'),V='aeıioöuü',lv='',i;
    for(i=low.length-1;i>=0;i--){if(V.indexOf(low[i])>=0){lv=low[i];break;}}
    var ends=V.indexOf(low[low.length-1])>=0,suf={a:'ı','ı':'ı',e:'i',i:'i',o:'u',u:'u','ö':'ü','ü':'ü'}[lv]||'i';
    return n+'’'+(ends?'n':'')+suf+'n';
  }
  function who(){return (settings.name||'').trim()||T('Bebeğiniz','Your baby')}
  function clock(min){min=((Math.round(min)%1440)+1440)%1440;return IL.clock(Math.floor(min/60),min%60)}
  function tmin(v){var p=(v||'').split(':');return (+p[0]||0)*60+(+p[1]||0)}
  function sgn(n){return (n>0?'+':'−')+Math.abs(n)}

  var TI={
    moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.5L5 19"/>',
    crib:'<path d="M3 8h18M3 20h18M5 8v12M9 8v12M15 8v12M19 8v12M7 8V5M17 8V5"/>',
    chart:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
    list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
  };
  function tile(attr,ic,label,main){return '<button type="button" class="tile'+(main?' main':'')+'" '+attr+'><svg viewBox="0 0 24 24" aria-hidden="true">'+TI[ic]+'</svg><span>'+label+'</span></button>'}
  function tiles(main,extra){return '<div class="tiles">'+main+tile('data-act="nw"','crib',T('Ara uyanma','Brief waking'))+tile('data-tab="log"','list',T('Kayıtlar','Log'))+tile('data-tab="ins"','chart',T('Raporlar','Reports'))+'</div>'+(extra||'')}
  /* Halka sayacı: frac 0-1 ilerleme, win=[başlangıç,bitiş] (0-1) uyku penceresi, cls: ''|'open'|'late'|'sleep' */
  var BABY_AWAKE='<img src="img/bebek-uyanik.jpg" alt="" decoding="async">',BABY_SLEEP='<img src="img/bebek-uyuyor.jpg" alt="" decoding="async">';
  function babyPhoto(kind){var u=null,w=null;try{u=localStorage.getItem('uyku-foto-uyanik');w=localStorage.getItem('uyku-foto-uyuyor')}catch(e){}return kind==='sleep'?(w||u):(u||w)}
  function ringHTML(frac,win,cls,kicker,big){
    var R=100,C=2*Math.PI*R,f=Math.max(0,Math.min(1,frac)),ang=f*2*Math.PI,x=120+R*Math.cos(ang),y=120+R*Math.sin(ang);
    var ph=babyPhoto(cls==='sleep'?'sleep':'awake');
    var s='<div class="ringw '+cls+' hasp">'+(ph?'<div class="ringp" style="background-image:url('+ph+')"></div>':'<div class="ringp">'+(cls==='sleep'?BABY_SLEEP:BABY_AWAKE)+'</div>')+'<svg viewBox="0 0 240 240" aria-hidden="true"><circle class="rtrack" cx="120" cy="120" r="'+R+'"/>';
    if(win)s+='<circle class="rwin" cx="120" cy="120" r="'+R+'" stroke-dasharray="'+((win[1]-win[0])*C).toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-win[0]*C).toFixed(1)+'"/>';
    s+='<circle class="rprog" cx="120" cy="120" r="'+R+'" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'"/><circle class="rdot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="9"/></svg>';
    return s+'<div class="ringc"><span class="rk">'+kicker+'</span><b>'+big+'</b></div></div>';
  }

  /* ---------- render ---------- */
  /* Uyku gerilemesi sık anılan aylarda kapatılabilir kısa not */
  var REGP=[[3.5,5,4],[5.5,7,6],[7.5,9.5,8],[11.5,13,12],[17.5,19,18]];
  function regNote(a){
    var p=0;REGP.forEach(function(r){if(a.f>=r[0]&&a.f<r[1])p=r[2]});
    if(!p)return '';
    var k='';try{k=localStorage.getItem('uyku-gerileme-kapat')||''}catch(e){}
    if(k===String(p))return '';
    return '<div class="regnote"><p class="sub" style="margin:0 0 10px;text-align:left">'+T('Yaklaşık {p}. ay civarındasınız. Bu dönem uyku gerilemesinin sık anıldığı aylardan biri. Uykular bozulduysa geçici olabilir. Uyutmak için verdiğiniz destekler süreci sıfırlamaz, kendinize yüklenmeyin.','You are around month {p}, one of the ages when sleep regressions are often mentioned. If sleep has gotten worse, it may be temporary. The help you give to get your baby to sleep does not reset progress, so do not blame yourself.',{p:p})+'</p><div class="chips"><button type="button" class="chip" data-act="regread">'+T('Uyku gerilemesi nedir?','What is a sleep regression?')+'</button><button type="button" class="chip" data-act="regclose" data-p="'+p+'">'+T('Gizle','Hide')+'</button></div></div>';
  }
  /* ---------- Akşam: "Ne giydirelim?" kısayolu (yatıştan 90 dk önce, o gün kapatılabilir) ---------- */
  /* Güncelleyen kullanıcılara bir kez: hızlı kayıt ve Gece modu tanıtımı */
  function newNote(a,now,st){
    if(a.none||st.ongoing)return '';
    var f='';try{f=localStorage.getItem('uyku-tur')||''}catch(e){}
    if(f!=='eski')return '';
    var cc=coachClosed();if(cc['yeni-hizli'])return '';
    var nat=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
    var tx=nat?T('Yeni: Uygulama simgesine uzun basıp “Uykuya geç” ya da “Uyandı”ya dokunarak ekranı açmadan kayıt yapabilirsiniz. Üst sağdaki zZ düğmesi de karanlık, tek düğmeli Gece modunu açar.','New: long-press the app icon and tap “Fell asleep” or “Woke up” to log without opening a screen. The zZ button at the top right opens a dark one-button Night mode.')
      :T('Yeni: Üst sağdaki zZ düğmesi karanlık, tek düğmeli Gece modunu açar. Bebek uyurken tek dokunuşla uyudu/uyandı kaydedebilirsiniz.','New: the zZ button at the top right opens a dark one-button Night mode. Log fell asleep / woke up with one tap.');
    return '<div class="regnote cele"><p class="sub" style="margin:0 0 10px;text-align:left">✨ '+tx+'</p><div class="chips"><button type="button" class="chip" data-act="nightopen">'+T('Gece modunu aç','Open Night mode')+'</button><button type="button" class="chip" data-act="coachclose" data-id="yeni-hizli">'+T('Tamam, gizle','Got it, hide')+'</button></div></div>';
  }
  function dressNote(a,now,st){
    if(a.none||st.ongoing)return '';
    var bed=tmin(settings.bed||'20:00'),cur=now.getHours()*60+now.getMinutes();
    if(cur<bed-90||cur>bed+30)return '';
    var day=now.getFullYear()+'-'+(now.getMonth()+1)+'-'+now.getDate(),k='';try{k=localStorage.getItem('uyku-giy-kapat')||''}catch(e){}
    if(k===day)return '';
    return '<div class="regnote"><p class="sub" style="margin:0 0 10px;text-align:left">'+T('Akşam yaklaşıyor. Oda sıcaklığına göre bu gece ne giydireceğinize bakabilirsiniz.','Evening is coming. Check what to dress your baby in for tonight based on the room temperature.')+'</p><div class="chips"><button type="button" class="chip" data-act="dressopen">'+T('Ne giydirelim?','What to dress baby in')+'</button><button type="button" class="chip" data-act="dressclose" data-d="'+day+'">'+T('Gizle','Hide')+'</button></div></div>';
  }
  /* ---------- Akıllı koç: kayıtlardan tek, kapatılabilir öneri ---------- */
  function coachClosed(){try{return JSON.parse(localStorage.getItem('uyku-koc-kapat')||'{}')||{}}catch(e){return {}}}
  function coachHTML(id,text){
    var ce=/^ilerle-/.test(id);return '<div class="regnote'+(ce?' cele':'')+'"><p class="sub" style="margin:0 0 10px;text-align:left">'+(ce?'✨ ':'')+text+'</p><div class="chips"><button type="button" class="chip" data-act="coachclose" data-id="'+id+'">'+T('Tamam, gizle','Got it, hide')+'</button></div></div>';
  }
  function coachNote(a,now,st){
    if(a.none||a.f<4||st.ongoing)return '';
    var t=now.getTime(),closed=coachClosed(),bed=tmin(settings.bed||'20:00'),i;
    var bd=new Date(now);bd.setHours(Math.floor(bed/60),bed%60,0,0);var toBed=(bd.getTime()-t)/60000;
    /* 1) Kısa gündüz uykusu: yatışa 3 saatten fazla varken, uykudan sonraki 2 saat içinde */
    var ln=null;records.forEach(function(r){if(r.kind==='nap'&&r.end&&r.end<=t&&(!ln||r.end>ln.end))ln=r});
    if(ln&&toBed>180){var dm=(ln.end-ln.start)/60000;
      if(dm>=10&&dm<45&&t-ln.end<=120*60000&&!closed['nap-'+ln.end])
        return coachHTML('nap-'+ln.end,T('Son uyku kısa kaldı ({d}). Bir sonraki uyanıklık süresini pencerenin alt sınırına yakın tutmayı deneyin, uykulu işaretlerine bakın.','The last nap was short ({d}). Try keeping the next wake window near the lower end and watch for sleepy cues.',{d:dur(dm)}));}
    /* 2) Yatış kayması: son 3 gece hedeften en az 45 dk geç */
    var nights=records.filter(function(r){return r.kind==='night'}).sort(function(x,y){return y.start-x.start}),pick=[];
    nights.forEach(function(r){if(pick.length<3&&(!pick.length||pick[pick.length-1].start-r.start>=10*3600e3))pick.push(r)});
    if(pick.length===3){
      var lates=pick.map(function(r){var d=new Date(r.start),m=d.getHours()*60+d.getMinutes();if(d.getHours()<5)m+=1440;return m-bed});
      var ok=lates.every(function(v){return v>=45&&v<=300});
      var id='drift-'+dayKey(pick[0].start);
      if(ok&&!closed[id]){var av=Math.round(lates.reduce(function(x,y){return x+y},0)/3);
        return coachHTML(id,T('Son 3 gecedir yatış hedefinizden ortalama {d} geç. Son gündüz uykusunu biraz erken bitirmeyi ya da yatış rutinini 15 dk erken başlatmayı deneyebilirsiniz.','Bedtime has been about {d} later than your target for the last 3 nights. You could end the last nap a little earlier or start the bedtime routine 15 min sooner.',{d:dur(av)}));}
    }
    /* 6) İlerleme: son 5 günde dalma süresi önceki 5 güne göre belirgin kısaldı */
    var D5=5*864e5,cur=[],prev=[];
    records.forEach(function(r){if(isSleep(r)&&!r.mola&&typeof r.settle==='number'&&isFinite(r.settle)){if(r.start>t-D5)cur.push(r.settle);else if(r.start>t-2*D5)prev.push(r.settle)}});
    if(cur.length>=3&&prev.length>=3){
      var ac=cur.reduce(function(x,y){return x+y},0)/cur.length,ap=prev.reduce(function(x,y){return x+y},0)/prev.length,pid='ilerle-'+Math.floor(t/D5);
      if(ap-ac>=3&&ac<=ap*0.75&&!closed[pid])
        return coachHTML(pid,T('Son 5 günde uykuya dalma süresi ortalama {b} dk’dan {a} dk’ya indi. Emeğiniz işe yarıyor, devam edin.','Over the last 5 days the time to fall asleep dropped from about {b} min to {a} min. Your effort is paying off, keep going.',{a:Math.round(ac),b:Math.round(ap)}));
    }
    /* 8) Ay geçişi: yeni ayın ilk haftasında */
    if(a.m>=4&&a.d<=6){var mid='ay-'+a.m+(a.corr?'c':'');
      if(!closed[mid]){var w=windowFor(a.f),nn=napsPerDay(a.f);
        return coachHTML(mid,T('{m} aylık oldunuz. Bu ay için genel öneri: günde yaklaşık {n} gündüz uykusu, uyanıklık penceresi {w}. Geçiş dönemlerinde kısa süreli sapmalar normaldir.','Your baby is now {m} months old. General guide for this age: about {n} naps a day, wake windows of {w}. Short bumps are normal during transitions.',{m:a.m,n:nn,w:dur(w[0])+'–'+dur(w[1])}));}}
    return '';
  }
  function renderStatus(now){
    var chk=null,st=derive(now),a=age(now),pw=personalWindow(a.f,now),own=settings.winMode==='own'&&pw.personal,sh=settings.shift||0,w=own?[pw.w[0]+sh,pw.w[1]+sh]:[windowFor(a.f)[0]+sh,windowFor(a.f)[1]+sh],h='',t=now.getTime(),nx=null;
    $('age').textContent=a.none?T('Bebeğinizin doğum tarihini girin','Enter your baby’s birth date'):
      T('{m} ay {d} gün','{m} mo {d} d',{m:a.m,d:a.d})+(a.corr?' · '+T('düzeltilmiş','corrected'):'');
    var wnote=(own?T(' (bebeğinize göre)',' (by your baby)'):'')+(sh?T(' ({s} dk ayarlı)',' ({s} min adjusted)',{s:sgn(sh)}):'');
    var NOW=T('Şimdi','Now');
    if(st.ongoing){
      var o=st.ongoing,el=(t-o.start)/60000;
      h+='<div class="card"><h2 style="margin-bottom:4px">'+NOW+'</h2>';
      h+=ringHTML(el/(o.kind==='night'?720:120),null,'sleep',T('Uyuyor','Asleep'),dur(el));
      h+='<p class="sub">'+T('{k}, {t}’te daldı','{k}, fell asleep at {t}',{k:o.kind==='night'?T('Gece uykusu','Night sleep'):T('Gündüz uykusu','Nap'),t:hhmm(o.start)})+'</p>';
      if(o.kind==='nap'&&el>120)h+='<p class="hint">'+T('Gündüz uykusu 2 saati geçti. Akşam yatışı için nazikçe uyandırabilirsiniz.','This nap is over 2 hours. You can gently wake your baby so bedtime is not pushed back.')+'</p>';
      if(o.kind==='nap'&&el<=120){var nc0=napCap(o.start,now,a,st.naps-1);
        if(nc0&&nc0.capped)h+='<p class="hint">'+T('Gece yatışı yaklaşıyor. Gece uykusunu korumak için bu uykuyu kısa (köprü uykusu) tutun: en geç {t}’te ({d}) uyandırmayı deneyin.','Bedtime is getting close. To protect night sleep, keep this nap short (a bridge nap): try waking your baby by {t} (about {d}).',{t:hhmm(nc0.wake),d:dur(nc0.len)})+'</p>';}
      if(o.kind==='night')h+='<p class="sub next">'+UykuGuide.night(a.f)+'</p>';
      if(o.kind==='nap'&&settings.chkOn){
        var at=o.start+(settings.chkMin-settings.chkLead)*60000,tt=o.start+settings.chkMin*60000,g=genitive(settings.name);
        if(t<at)h+='<p class="hint ck">'+T('{g} yanına gitme vaktine {d} var ({t}). Uykuyu bağlamasına yardım etmek için hazırlanın ❤️','Time to go to {g} side in {d} ({t}). Get ready to help them link sleep cycles ❤️',{g:g,d:dur((at-t)/60000),t:hhmm(at)})+'</p>';
        else if(t<tt+10*60000)h+='<p class="hint ck">'+T('Şimdi {g} yanına git, uykuyu bağlamasına yardımcı ol ❤️','Go to {g} side now and help them link their sleep ❤️',{g:g})+'</p>';
        chk={at:at,title:T('{g} yanına git ❤️','Go to {g} side ❤️',{g:g}),body:T('Uykuyu bağlamasına yardımcı ol. Uyanmaya yakın bir an.','Help them link their sleep. It is close to the usual waking time.')};
      }
      h+=tiles(tile('data-act="wake"','sun',T('Uyandı','Woke up'),1));h+='</div>';
    }else if(!st.lastWake){
      h+='<div class="card"><h2 style="margin-bottom:4px">'+NOW+'</h2><p class="big">'+T('Son uyanış saatini girin','Enter the last wake-up time')+'</p>';
      h+='<p class="sub">'+T('Sıradaki uyku penceresi bu saatten hesaplanır.','The next sleep window is calculated from this time.')+'</p>';
      h+='<div class="actions"><button class="btn" data-act="marker">'+T('Uyanıklığı işle','Log wake-up')+'</button><button class="btn sec" data-act="sleep">'+T('Uyudu','Fell asleep')+'</button></div></div>';
    }else{
      var e=(t-st.lastWake)/60000,min=w[0],max=w[1];
      var ws=st.lastWake+min*60000,we=st.lastWake+max*60000;
      var bedParts=settings.bed.split(':'),bd=new Date(now);bd.setHours(+bedParts[0]||20,+bedParts[1]||0,0,0);
      var night=st.naps>=napsPerDay(a.f)||ws>=new Date(now).setHours(17,45,0,0);
      /* Gece yatışından önceki son uyku kısa kaldıysa (köprü uykusu) yatış öncesi pencere biraz kısalır */
      var shortNote='';
      if(night){
        var ln=null;records.forEach(function(r){if(r.kind==='nap'&&r.end&&r.end<=t&&(!ln||r.end>ln.end))ln=r});
        if(ln&&ln.end>=st.lastWake-60000&&(ln.end-ln.start)/60000<45){
          var m0=Math.max(120,min-30),m1=Math.max(m0+30,max-30);
          if(m0<min){min=m0;max=m1;ws=st.lastWake+min*60000;we=st.lastWake+max*60000;shortNote=T('Son uyku kısa kaldığı için yatış öncesi pencere 30 dk kısaltıldı.','The last nap was short, so the pre-bedtime window was shortened by 30 min.');}
        }
      }
      nx={ws:ws,we:we,night:night,bed:bd.getTime(),n:st.naps+1,who:who()};
      var cls,label;
      if(e<min){cls='';label=T('Henüz erken, {d} sonra pencere açılıyor','Too early, the window opens in {d}',{d:dur(min-e)})}
      else if(e<=max){cls='open';label=T('Uyku penceresi açık','Sleep window is open')}
      else{cls='late';label=T('Pencere {d} önce kapandı, yorgunluk birikiyor olabilir','The window closed {d} ago, overtiredness may be building',{d:dur(e-max)})}
      var scale=max+45,pos=Math.min(100,e/scale*100);
      h+='<div class="card"><h2 style="margin-bottom:4px">'+NOW+'</h2>';
      h+=ringHTML(e/scale,[min/scale,max/scale],cls,T('Uyanık','Awake'),dur(e));
      h+='<p class="sub" style="text-align:center">'+T('Son uyanış {t}','Woke up at {t}',{t:hhmm(st.lastWake)})+' · '+T('pencere','window')+' '+dur(min)+'–'+dur(max)+wnote+'</p>';
      h+='<span class="state '+cls+'">'+label+'</span>';
      h+='<p class="next"><b>'+(night?T('Gece yatışı','Bedtime'):T('{n}. gündüz uykusu','Nap {n}',{n:st.naps+1}))+'</b> · '+T('pencere','window')+' '+hhmm(ws)+'–'+hhmm(we)+'</p>';
      if(night&&shortNote)h+='<p class="sub">'+shortNote+'</p>';
      if(night){
        h+='<p class="sub">'+T('Hedef yatışınız {t}.','Your target bedtime is {t}.',{t:IL.hm(settings.bed)})+(we<bd.getTime()?T(' Pencere bu saatten önce kapanıyor, aşırı yorulmaması için biraz erken yatırabilirsiniz.',' The window closes before that, so you can put your baby down a little early to avoid overtiredness.'):'')+'</p>';
      }
      h+='<details class="winset"><summary>'+T('Pencereyi ayarla','Adjust the window')+'</summary><div class="shiftrow"><span class="sub">'+T('Pencere','Window')+'</span><button type="button" class="chip" data-act="winmode" data-val="age" aria-pressed="'+(!own)+'">'+T('Aya göre','By month')+'</button><button type="button" class="chip" data-act="winmode" data-val="own" aria-pressed="'+own+'">'+T('Bebeğime göre','By my baby')+'</button></div><div class="shiftrow"><span class="sub">'+T('Bebeğimin uykusu','My baby gets sleepy')+'</span><button type="button" class="chip" data-act="shiftdown">'+T('Daha erken geliyor','Earlier')+'</button><button type="button" class="chip" data-act="shiftreset" aria-pressed="'+(!sh)+'">'+T('Aynı','Same')+'</button><button type="button" class="chip" data-act="shiftup">'+T('Daha geç geliyor','Later')+'</button></div></details>';
      h+=tiles(tile('data-act="sleep"','moon',T('Uykuya geç','Fell asleep'),1),'<button type="button" class="btn sec small" data-act="marker">'+T('Uyanıklığı işle','Log wake-up')+'</button>');h+='</div>';
    }
    if(!a.none)h+=(dressNote(a,now,st)||regNote(a)||newNote(a,now,st)||coachNote(a,now,st));
    if(a.none)h='<div class="card"><h2 style="margin-bottom:8px">'+T('Önce doğum tarihi','Birth date first')+'</h2><p class="sub" style="margin:0 0 10px">'+T('Uyku penceresi ve gündüz uyku sayısı bebeğin yaşına göre hesaplanır.','The sleep window and number of naps depend on your baby’s age.')+'</p><div class="actions" style="margin-top:0"><input id="birth-top" type="date" aria-label="'+T('Doğum tarihi','Birth date')+'" max="'+new Date().toISOString().slice(0,10)+'"><button class="btn" data-act="savebirth">'+T('Kaydet','Save')+'</button></div><details id="due-wrap" style="margin-top:12px;text-align:left"><summary style="cursor:pointer;font-weight:600;min-height:32px">'+T('Erken mi doğdu? (37. haftadan önce)','Born early? (before 37 weeks)')+'</summary><p class="sub" style="font-size:13px;margin:6px 0 8px">'+T('Beklenen doğum tarihini girin. Yaş ve uyku penceresi bu tarihten itibaren hesaplanır. Boş bırakabilirsiniz.','Enter the due date. Age and sleep windows are counted from it. You can leave it empty.')+'</p><input id="due-top" type="date" aria-label="'+T('Beklenen doğum tarihi','Due date')+'"></details></div>'+h;
    var bt=document.getElementById('birth-top');var keep=bt?bt.value:'';var dtw=document.getElementById('due-top'),dkeep=dtw?dtw.value:'',dopen=!!(document.getElementById('due-wrap')||{}).open;
    $('status').innerHTML=h;
    bt=document.getElementById('birth-top');if(bt&&keep)bt.value=keep;
    dtw=document.getElementById('due-top');if(dtw&&dkeep)dtw.value=dkeep;var dw=document.getElementById('due-wrap');if(dw&&dopen)dw.open=true;
    try{if(window.sleepRemind)window.sleepRemind(nx);if(window.sleepCheck)window.sleepCheck(chk);}catch(e){}
    try{
      var lastRec=0;records.forEach(function(r){lastRec=Math.max(lastRec,r.end||0,r.start||0)});
      if(window.sleepIdle)window.sleepIdle({last:lastRec,ongoing:!!st.ongoing,n:records.length,who:who()});
    }catch(e){}
  }

  function renderSteps(){
    var tg=settings.target;
    $('steps').innerHTML=UykuGuide.steps(age(new Date()).f,LAD[tg].n.toLowerCase());
    var h='';
    for(var i=0;i<LAD.length;i++){
      h+='<li><button class="rung" data-rung="'+i+'" aria-pressed="'+(i===tg)+'"><span class="sw l'+i+'"></span><span><span class="nm">'+LAD[i].n+'</span><span class="ds">'+LAD[i].d+'</span></span><span class="tg">'+(i===tg?T('Hedef','Target'):'')+'</span></button></li>';
    }
    $('ladder').innerHTML=h;
  }

  function progSleeps(){return sleepsSorted().filter(function(r){return !r.mola})}
  function sleepsSorted(){
    return records.filter(function(r){return isSleep(r)&&typeof r.support==='number'}).sort(function(a,b){return b.start-a.start});
  }

  function renderReady(){
    var tg=settings.target,last=progSleeps().slice(0,6),h='',fa=age(new Date()).f;
    if(molaOn()){h='<p>'+T('Mola modundasınız. Bu günlerde destek basamağını azaltma önerisi gösterilmez. Mola sırasındaki uykular ilerleme hesabına katılmaz.','Break mode is on. No suggestions to lower the support step are shown now. Sleeps logged during the break are left out of the progress calculation.')+'</p>';}
    else if(UykuGuide.ready(fa)){h='<p>'+UykuGuide.ready(fa)+'</p>';}
    else if(tg===0){h='<p>'+T('Hedefiniz desteksiz uyku. Kayıt tutmaya devam edin.','Your target is sleeping without support. Keep logging.')+'</p>';}
    else if(last.length<4){h='<p>'+T('Birkaç uyku kaydedince hedefi azaltma zamanının gelip gelmediği burada görünür.','After a few logged sleeps, this shows whether it is time to lower your target.')+'</p>';}
    else{
      var ok=last.filter(function(r){return r.support<=tg}).length;
      var heavy=last.filter(function(r){return r.cry===3}).length;
      if(heavy>=3){
        h='<p>'+T('Son {n} uykunun {h}’ünde ağlama yoğundu. ','Crying was heavy in {h} of the last {n} sleeps. ',{n:last.length,h:heavy})+UykuGuide.heavy(fa)+'</p>';
      }else if(ok>=Math.ceil(last.length*2/3)){
        h='<p>'+T('Son {n} uykunun {ok}’i hedef basamakta ya da altında bitti. Hedefi bir basamak azaltmaya hazırsınız: <b>{a}</b> yerine <b>{b}</b>.','In {ok} of the last {n} sleeps your baby fell asleep at the target step or below. You are ready to lower your target: <b>{b}</b> instead of <b>{a}</b>.',{n:last.length,ok:ok,a:LAD[tg].n,b:LAD[tg-1].n})+'</p><button class="btn small" data-act="lower">'+T('Hedefi azalt','Lower target')+'</button>';
      }else{
        h='<p>'+T('Son {n} uykunun {ok}’i hedef basamakta ya da altında bitti. Aynı basamakta devam edin, henüz erken.','In {ok} of the last {n} sleeps your baby fell asleep at the target step or below. Stay on the same step, it is still early.',{n:last.length,ok:ok})+'</p>';
      }
    }
    var sl=last.filter(function(r){return typeof r.settle==='number'&&r.settle>0}).slice(0,6);
    if(sl.length>=3){var avg=Math.round(sl.reduce(function(a,r){return a+r.settle},0)/sl.length);var half=Math.floor(sl.length/2),newer=sl.slice(0,half),older=sl.slice(half);var an=newer.reduce(function(a,r){return a+r.settle},0)/newer.length,ao=older.reduce(function(a,r){return a+r.settle},0)/older.length;
      h+='<p class="sub" style="margin:8px 0 0">'+T('Son {n} uykuda ortalama {a} dk’da daldı','Over the last {n} sleeps your baby fell asleep in {a} min on average',{n:sl.length,a:avg})+(an<ao-3?T(', süre kısalıyor.',', and it is getting shorter.'):an>ao+3?T(', süre uzuyor.',', and it is getting longer.'):'.')+'</p>';}
    $('ready').innerHTML=h+molaHTML(fa);
  }
  function molaHTML(fa){
    if(!(fa>=4))return '';
    if(molaOn()){var dd=Math.max(1,Math.ceil((Date.now()-settings.mola)/864e5));
      return '<div class="molabox on"><p class="sub" style="margin:0 0 8px;text-align:left">'+T('Mola modu: {d}. gün. Hastalık, diş ya da zor bir dönemde bir adım geri gitmek normaldir, başarısız olmazsınız.','Break mode: day {d}. Stepping back during illness, teething or a rough patch is normal, it is not failing.',{d:dd})+'</p><div class="chips"><button type="button" class="chip" data-act="molaoff">'+T('Molayı bitir','End break')+'</button></div></div>';}
    return '<div class="molabox"><p class="sub" style="margin:0 0 8px;text-align:left">'+T('Hasta, dişi çıkıyor ya da zor bir dönemde mi? Molaya alın; öneriler durur, bu günlerin kayıtları ilerlemeyi bozmaz.','Ill, teething or in a rough patch? Take a break: suggestions pause and these days do not affect progress.')+'</p><div class="chips"><button type="button" class="chip" data-act="molaon">'+T('Mola ver','Take a break')+'</button></div></div>';
  }

  function cryTxt(r){return (r.cry!=null&&CRY[r.cry])?' · '+T('ağlama','crying')+(EN?': ':' ')+CRY[r.cry].toLowerCase():''}
  function recLine(r){
    var lvl=typeof r.support==='number'&&LAD[r.support]?LAD[r.support]:null,mn=T(' dk',' min');
    if(r.kind==='wake')return {t:hhmm(r.start)+' · '+T('Uyanıklık başladı','Awake time started'),m:T('Elle işlendi','Logged manually')};
    if(r.kind==='nw'){
      return {t:hhmm(r.start)+' · '+T('Ara uyanma','Brief waking'),m:(lvl?lvl.n:'')+cryTxt(r)+(r.settle?' · '+r.settle+mn:'')};
    }
    var end=r.end?hhmm(r.end)+' ('+dur((r.end-r.start)/60000)+')':((Date.now()-r.start>12*3600e3)?T('bitiş saati kaydedilmemiş','no end time logged'):T('devam ediyor','ongoing'));
    return {t:hhmm(r.start)+' – '+end,m:(r.kind==='night'?T('Gece','Night'):T('Gündüz','Day'))+(lvl?' · '+lvl.n:'')+(r.place?' · '+esc(placeName(r.place)):'')+cryTxt(r)+(r.settle?' · '+r.settle+mn:'')};
  }

  function renderToday(now){
    var ds=dayStart(now),list=records.filter(function(r){return r.start>=ds-2*86400e3||(isSleep(r)&&!r.end)}).sort(function(a,b){return b.start-a.start});
    if(!list.length){
      $('today').innerHTML='<div class="empty">'+T('Henüz kayıt yok. “Uyudu” ile ilk uykuyu, “Ara uyanma” ile uyanıp tekrar daldığı anları ekleyin. Kayıtlar burada saat sırasıyla görünür.','No entries yet. Add the first sleep with “Fell asleep”, and the moments your baby wakes and settles again with “Brief waking”. Entries appear here in time order.')+'</div>';
      return;
    }
    var h='',curDay=null;
    list.forEach(function(r){
      var l=recLine(r),sw=typeof r.support==='number'?'<span class="sw l'+r.support+'"></span>':'<span class="sw" style="background:transparent"></span>';
      var dk=dsOf(r.start);if(dk!==curDay){if(curDay!==null)h+='</div>';curDay=dk;h+='<div class="day">'+dayLabel(dk,now)+'</div><div class="rows">';}
      h+='<div class="row">'+sw+'<div class="t">'+l.t+'<span class="m">'+l.m+'</span></div><div class="ra"><button class="del" data-edit="'+esc(r.id)+'">'+T('Düzenle','Edit')+'</button><button class="del'+(pendingDel===r.id?' sure':'')+'" data-del="'+esc(r.id)+'">'+(pendingDel===r.id?T('Emin misiniz?','Sure?'):T('Sil','Delete'))+'</button></div></div>';
    });
    $('today').innerHTML=h+'</div>';
  }

  function renderWeek(now){
    var days=[],i,d;
    for(i=6;i>=0;i--){d=new Date(now);d.setDate(d.getDate()-i);d.setHours(12,0,0,0);days.push(d);}
    var h='';
    days.forEach(function(day){
      var key=dayKey(day.getTime());
      var dots='',nw=0,items=records.filter(function(r){
        var ref=r.kind==='nw'?r.start-12*3600e3:r.start;
        return dayKey(ref)===key&&r.kind!=='wake';
      }).sort(function(a,b){return a.start-b.start});
      items.forEach(function(r){
        if(r.kind==='nw'){nw++;return;}
        if(typeof r.support!=='number'||!LAD[r.support])return;
        dots+='<span class="dot l'+r.support+(r.kind==='night'?' night':'')+'" title="'+hhmm(r.start)+' '+LAD[r.support].n+'"></span>';
      });
      var lb=day.toLocaleDateString(IL.loc,{weekday:'short',day:'numeric'});
      h+='<div class="wd"><span class="dl">'+lb+'</span><div class="dots">'+(dots||'<span class="dl">'+T('kayıt yok','no entries')+'</span>')+'</div><span class="nw">'+(nw?nplural(nw,'{n} ara uyanma','{n} waking','{n} wakings'):'')+'</span></div>';
    });
    $('week').innerHTML=h;
    var lg='';
    for(i=0;i<LAD.length;i++)lg+='<span><span class="sw l'+i+'" style="width:12px;height:12px"></span>'+LAD[i].n+'</span>';
    lg+='<span><span class="dot" style="width:12px;height:12px"></span>'+T('gündüz','day')+'</span><span><span class="dot night" style="width:12px;height:12px"></span>'+T('gece','night')+'</span>';
    $('legend').innerHTML=lg;
    var t=now.getTime(),wk=7*86400e3;
    var thisW=sleepsSorted().filter(function(r){return r.start>t-wk}),prevW=sleepsSorted().filter(function(r){return r.start<=t-wk&&r.start>t-2*wk});
    function avg(a){return a.reduce(function(s,r){return s+r.support},0)/a.length}
    var tr='';
    if(thisW.length>=3&&prevW.length>=3){
      var a1=avg(thisW),a0=avg(prevW),df=a1-a0;
      tr=T('Ortalama destek basamağı {a}, önceki hafta {b}. ','Average support step {a}, previous week {b}. ',{a:IL.num(a1),b:IL.num(a0)})+(df<-0.2?T('Aşağı iniyor, yön doğru.','It is going down, which is the right direction.'):df>0.2?T('Bu hafta biraz yükseldi. ','It went up a bit this week. ')+UykuGuide.trend(age(now).f):T('Yerinde duruyor.','Holding steady.'));
    }else if(thisW.length>=1){
      tr=T('Bu hafta {n} uyku kaydı var. Haftalık eğilim, iki hafta kayıt olunca görünür.','{n} sleeps logged this week. The weekly trend shows once there are two weeks of entries.',{n:thisW.length});
    }
    $('trend').textContent=tr;
  }

  function render(){
    var now=new Date();
    renderStatus(now);renderChk();renderSummary(now);renderStage(now);renderSample(now);renderMot(now);renderFade(now);renderSteps();renderReady();renderToday(now);renderWeek(now);renderIns(now);
  }
  /* ---------- dokunuşu kademeli azaltma ---------- */
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function FLT(t){return t==='carry'?UykuGuide.fadeCarry:UykuGuide.fade}
  function FL(){return settings.fadeType==='carry'?UykuGuide.fadeCarry:UykuGuide.fade}
  function fadeSuggestion(){
    if(molaOn())return {txt:T('Mola modundasınız. Aşama önerileri durdu. Hazır olunca Molayı bitirin, kaldığınız aşamadan devam edersiniz.','Break mode is on. Stage suggestions are paused. End the break when you are ready and continue from the same stage.'),act:'molaoff',btn:T('Molayı bitir','End break')};
    var st=settings.fade,ty=settings.fadeType||'touch',last=progSleeps().filter(function(r){return r.fade===st&&(r.fadeT||'touch')===ty}).slice(0,3);
    if(last.length<3)return {txt:T('Bu aşamada henüz 3 uyku kaydı yok. Kaydederken “Dokunuş aşaması”nı işaretleyin, ilerleme önerisi burada çıkar.','There are not yet 3 sleeps logged at this stage. Mark the “Touch stage” when logging and a suggestion to move on will appear here.')};
    var calm=last.filter(function(r){return r.cry<=1&&(!r.settle||r.settle<=25)}).length,heavy=last.filter(function(r){return r.cry===3}).length;
    if(heavy>=2&&st>0)return {txt:T('Son 3 uykunun {h}’ünde ağlama yoğundu. Bir önceki aşamaya dönmek makul.','Crying was heavy in {h} of the last 3 sleeps. Going back one stage is reasonable.',{h:heavy}),act:'fadedown',btn:T('Bir önceki aşamaya dön','Go back one stage')};
    if(calm>=3&&st<FL().length-1)return {txt:T('Son 3 uyku sakin geçti. Bir sonraki aşamayı deneyebilirsiniz.','The last 3 sleeps were calm. You can try the next stage.'),act:'fadeup',btn:T('Sonraki aşamaya geç','Move to the next stage')};
    if(calm>=3)return {txt:T('Son 3 uyku sakin geçti, en hafif aşamadasınız. ','The last 3 sleeps were calm and you are at the lightest stage. ')+(ty==='carry'?T('Bundan sonra “Dokunuşu azalt” yöntemine geçebilirsiniz.','Next you can move to the “Reduce touch” method.'):T('Bundan sonra dokunmadan yanında durmayı deneyin.','Next, try staying beside your baby without touching.'))};
    return {txt:T('Bu aşamada biraz daha kalın. Atak ve diş günlerinde aşamayı sabit tutmak normaldir.','Stay at this stage a bit longer. Holding the stage during growth spurts and teething days is normal.')};
  }
  function renderFade(now){
    var el=$('fade'),a=age(now),TTL=T('Kademeli geçiş','Gradual change');
    if(a.none){el.innerHTML='<h2 style="margin-bottom:6px">'+TTL+'</h2><p class="sub" style="margin:0">'+T('Önce Menü > Bebek profili bölümünden doğum tarihini girin.','First enter your baby’s birth date under Menu > Baby profile.')+'</p>';el.hidden=false;return;}
    if(a.f>=4&&a.f<5){
      el.innerHTML='<h2 style="margin-bottom:6px">'+TTL+'</h2><p class="sub" style="margin:0 0 10px">'+T('Bu bölüm 5. aydan itibaren açılır. 4. ayda acele etmeden temeli atabilirsiniz:','This section opens from 5 months. At 4 months you can lay the groundwork without rushing:')+'</p><ul class="prep"><li>'+T('Uyanıklık penceresini takip edin, uykulu işaretlerine bakın.','Follow the wake window and watch for sleepy cues.')+'</li><li>'+T('Her akşam aynı sırayla kısa bir rutin yapın.','Do a short routine in the same order every evening.')+'</li><li>'+T('Kayıt girerken bebeğin hangi destekle daldığını işaretleyin, 5. ayda ilerlemeyi görürsünüz.','When logging, mark the support your baby uses to fall asleep, so you can see progress at 5 months.')+'</li><li>'+T('Güvenli uyku kurallarını gözden geçirin. Dönmeye başladıysa kundağı bırakın.','Review safe sleep. Stop swaddling if your baby has started to roll.')+'</li></ul><p class="sub" style="margin:10px 0 0">'+T('4. ay uyku gerilemesinin sık anıldığı bir dönem. Uykular bozulduysa geçici olabilir. Erken doğan bebeklerde düzeltilmiş yaş kullanılır.','The 4-month sleep regression is common. If sleep got worse it may be temporary. Corrected age is used for premature babies.')+'</p><div class="chips" style="margin-top:12px"><button type="button" class="chip" data-act="rutinac">'+T('Uyku rutini önerisi','Sleep routine ideas')+'</button><button type="button" class="chip" data-act="artac" data-val="guvenli">'+T('Güvenli uyku','Safe sleep')+'</button><button type="button" class="chip" data-act="artac" data-val="pencere">'+T('Uyanıklık penceresi','Wake windows')+'</button></div>';el.hidden=false;return;}
    if(a.f<5){el.innerHTML='<h2 style="margin-bottom:6px">'+TTL+'</h2><p class="sub" style="margin:0">'+T('Bu bölüm 5 ay ve sonrası için hazırlandı. O zamana kadar kayıt girerken bebeğin hangi destekle daldığını işaretlemeniz ilerlemeyi görmenizi sağlar. Erken doğan bebeklerde düzeltilmiş yaş kullanılır.','This section opens at 5 months. Until then, marking the support your baby uses at each sleep lets you see progress later. Corrected age is used for premature babies.')+'</p>';el.hidden=false;return;}
    var F=FL(),carry=settings.fadeType==='carry',h='<h2 style="margin-bottom:6px">'+TTL+'</h2>';
    if(a.f<6)h+='<p class="sub" style="margin:0 0 12px">'+T('5-6. aylarda bazı bebekler hazırdır, bazıları değil. Kaynaklara göre bu tür yöntemler yaklaşık 4-6. aydan itibaren başlatılabilir. Emin değilseniz önce doktorunuza danışın. Acele etmeyin, bebek zorlanıyorsa bir önceki aşamada kalın.','At 5-6 months some babies are ready and some are not. Sources say methods like these can start from around 4-6 months. If unsure, ask your doctor first. No rush, stay at the previous stage if your baby finds it hard.')+'</p>';
    h+='<div class="seg two"><button type="button" role="tab" data-act="fadetype" data-val="touch" aria-selected="'+(!carry)+'">'+T('Dokunuşu azalt','Reduce touch')+'</button><button type="button" role="tab" data-act="fadetype" data-val="carry" aria-selected="'+carry+'">'+T('Sallamayı azalt','Reduce rocking')+'</button></div>';
    h+='<p class="sub" style="margin:0">'+(carry?T('Bacaklarınızın üzerinde sallayarak uyutuyorsanız sallamayı bir anda bırakmak yerine her aşamada biraz azaltırsınız.','If you rock your baby to sleep on your legs, you reduce the rocking a little at each stage instead of stopping all at once.'):T('Pat patı bir anda bırakmak yerine her aşamada biraz azaltırsınız.','Instead of stopping patting all at once, you reduce it a little at each stage.'))+T(' Aşamayı dokunarak seçin.',' Tap to choose a stage.')+'</p><div class="stg">';
    F.forEach(function(f,i){h+='<button type="button" data-act="fadeset" data-val="'+i+'" aria-pressed="'+(i===settings.fade)+'"><span class="n">'+(i+1)+'</span><span><b>'+esc(f.t)+'</b>'+esc(f.d)+'</span></button>'});
    h+='</div>';
    var sg=fadeSuggestion();
    h+='<div class="sug"><p style="margin:0">'+esc(sg.txt)+'</p>'+(sg.act?'<div class="actions" style="margin-top:8px"><button class="btn small" type="button" data-act="'+sg.act+'">'+sg.btn+'</button></div>':'')+'</div>';
    h+='<div class="actions"><button class="btn" type="button" data-act="seans-ac">'+T('Uyutma seansını başlat','Start a settling session')+'</button></div>';
    h+='<details><summary>'+T('Yöntemler ve kaynaklar','Methods and sources')+'</summary>';
    UykuGuide.methods.forEach(function(m){
      h+='<h3>'+esc(m.t)+'</h3><ol>';m.s.forEach(function(x){h+='<li>'+esc(x)+'</li>'});h+='</ol><p class="ev">'+esc(m.e)+'</p>';
    });
    h+='<h3>'+T('Kaynaklar','Sources')+'</h3><ul style="margin:0;padding-left:18px">';
    UykuGuide.sources.forEach(function(x){h+='<li><a href="'+x.u+'" target="_blank" rel="noopener">'+esc(x.t)+'</a></li>'});
    h+='</ul><p class="ev">'+T('Ebeveynin yatışmayı hiç azaltmadan sürekli yanında kalması iki derlemede daha geç yatış ve daha çok gece uyanmasıyla ilişkili bulunmuş. Bu yüzden aşamaları zamanla ilerletmek önemli. Bu bölüm genel bilgidir, doktor önerisinin yerine geçmez.','In two reviews, a parent staying beside the baby all the time without ever reducing support was linked to later sleep onset and more night waking. That is why moving through the stages over time matters. This section is general information and does not replace medical advice.')+'</p></details>';
    el.innerHTML=h;el.hidden=false;
  }
  /* Seans yardımcısı: pat ve mola sürelerini sessizce gösterir */
  var SE={on:false,stage:0,phase:'pat',until:0,t0:0,timer:null,lock:null};
  function seansDraw(){
    var f=FL()[SE.stage];
    $('s-stage').textContent=T('Aşama {a}/{b}','Stage {a}/{b}',{a:SE.stage+1,b:FL().length})+' · '+f.t;
    $('s-desc').textContent=f.d;
    if(!f.cyc){$('s-word').textContent=f.w||(SE.stage===5?T('YAKINDA','NEARBY'):SE.stage===4?T('EL','HAND'):T('PAT','PAT'));$('s-count').textContent='';}
    $('s-el').textContent=T('Geçen süre {m} dk','Elapsed {m} min',{m:Math.floor((Date.now()-SE.t0)/60000)});
  }
  function seansTick(){
    if(!SE.on)return;
    var f=FL()[SE.stage],now=Date.now();
    $('s-el').textContent=T('Geçen süre {m} dk','Elapsed {m} min',{m:Math.floor((now-SE.t0)/60000)});
    if(!f.cyc)return;
    if(now>=SE.until){
      SE.phase=SE.phase==='pat'?'dur':'pat';SE.until=now+f.cyc[SE.phase==='pat'?0:1]*1000;
      try{if(navigator.vibrate)navigator.vibrate(30);}catch(e){}
    }
    $('s-word').textContent=SE.phase==='pat'?T('PAT','PAT'):T('DUR','PAUSE');
    $('s-count').textContent=Math.max(0,Math.ceil((SE.until-now)/1000))+T(' sn',' s');
  }
  function seansSet(i){
    SE.stage=Math.max(0,Math.min(FL().length-1,i));SE.phase='pat';
    var f=FL()[SE.stage];SE.until=Date.now()+(f.cyc?f.cyc[0]*1000:0);seansDraw();seansTick();
  }
  function seansOpen(){
    SE.on=true;SE.t0=Date.now();$('seans').hidden=false;seansSet(Math.min(settings.fade,FL().length-1));
    clearInterval(SE.timer);SE.timer=setInterval(seansTick,250);
    $('s-ka').textContent='';
    try{UykuKeepAwake.on().then(function(r){$('s-ka').textContent=r==='none'?T('Ekran açık kalamayabilir. Telefonun ekran zaman aşımını uzatın.','The screen may turn off. Increase your phone’s screen timeout.'):T('Ekran açık kalıyor.','The screen is staying on.');});}catch(e){}
  }
  function seansClose(){
    SE.on=false;clearInterval(SE.timer);$('seans').hidden=true;
    try{UykuKeepAwake.off();}catch(e){}
  }
  function renderChk(){
    var el=$('chk'),on=settings.chkOn,g=genitive(settings.name);
    var h='<h2 style="margin-bottom:8px">'+T('Uyku bağlama hatırlatıcısı','Sleep-linking reminder')+'</h2>';
    h+='<label class="chk2"><input type="checkbox" id="chk-on"'+(on?' checked':'')+'> '+T('Gündüz uykusunda bebeğin yanına gitmeyi hatırlat','Remind me to go to my baby during naps')+'</label>';
    h+='<p class="sub" style="font-size:13px;margin:6px 0 0">'+T('Bebekler uyku döngüsünü bağlayamayınca genelde 20-40. dakikada uyanır. {g} uyandığı dakikadan biraz önce bildirim gelir.','Babies who cannot link sleep cycles often wake around minute 20-40. You get a notification a little before the minute {nm} usually wakes up.',{g:esc(g),nm:esc((settings.name||'').trim()||T('bebeğiniz','your baby'))})+'</p>';
    h+='<div class="field" style="margin:14px 0 0"><span class="lb">'+T('Genelde kaçıncı dakikada uyanıyor','Usually wakes at minute')+'</span><div class="stepper"><button type="button" class="btn sec small" data-act="chkmin" data-val="-5" aria-label="'+T('5 dakika azalt','Decrease by 5 minutes')+'">−5</button><output>'+settings.chkMin+T(' dk',' min')+'</output><button type="button" class="btn sec small" data-act="chkmin" data-val="5" aria-label="'+T('5 dakika artır','Increase by 5 minutes')+'">+5</button></div></div>';
    h+='<div class="field" style="margin:14px 0 0"><span class="lb">'+T('Kaç dakika önce haber verilsin','How many minutes before to notify')+'</span><div class="chips">';
    [3,5,10].forEach(function(m){h+='<button type="button" class="chip" data-act="chklead" data-val="'+m+'" aria-pressed="'+(settings.chkLead===m)+'">'+m+T(' dk',' min')+'</button>'});
    h+='</div></div><p class="sub" style="font-size:13px;margin:10px 0 0">'+T('Bildirim “{g} yanına git ❤️” şeklinde gelir. Bildirimler yalnızca Android uygulamasında çalışır. Web sürümünde Şimdi sekmesinde bir uyarı çıkar.','The notification reads “Go to {g} side ❤️”. Notifications only work in the Android app. In the web version, a notice appears in the Now tab.',{g:esc(g)})+'</p>';
    el.innerHTML=h;
  }
  function renderLang(){
    var el=$('langcard');if(!el)return;
    var p=IL.pref(),h='<h2 style="margin-bottom:8px">'+T('Dil','Language')+'</h2><div class="chips">';
    [['auto',T('Otomatik','Automatic')],['tr','Türkçe'],['en','English']].forEach(function(x){h+='<button type="button" class="chip" data-act="lang" data-val="'+x[0]+'" aria-pressed="'+(p===x[0])+'">'+x[1]+'</button>'});
    el.innerHTML=h+'</div>';
    var pv=$('priv');if(pv){pv.setAttribute('href',EN?'privacy.html':'gizlilik.html');
      if(!pv._ov){pv._ov=1;pv.addEventListener('click',function(e){e.preventDefault();openPolicy(pv.getAttribute('href'))})}}
  }
  // Gizlilik politikasını uygulama içinde, kapatma düğmeli bir katmanda aç
  function openPolicy(url){
    var old=document.getElementById('polov');if(old)old.remove();
    var o=document.createElement('div');o.id='polov';
    o.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;display:flex;flex-direction:column';
    var bar=document.createElement('div');
    bar.style.cssText='display:flex;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:#1c2540;color:#fff';
    var b=document.createElement('button');b.type='button';b.textContent='← '+T('Geri','Back');
    b.style.cssText='background:none;border:0;color:#fff;font:600 16px system-ui,sans-serif;padding:10px 8px;cursor:pointer';
    var close=function(){o.remove();window.removeEventListener('popstate',close)};
    b.onclick=function(){try{history.back()}catch(_){close()}};
    bar.appendChild(b);
    var f=document.createElement('iframe');f.src=url;f.style.cssText='flex:1;border:0;width:100%;background:#fff';
    o.appendChild(bar);o.appendChild(f);document.body.appendChild(o);
    try{history.pushState({pol:1},'')}catch(_){}
    window.addEventListener('popstate',close);
  }
  /* Gece yatışına yaklaşırken gündüz uykusunu kısaltır: uyku, hedef yatıştan en az bir uyanıklık penceresi (alt sınır) önce bitmeli.
     Çıktı: {len: önerilen dk, wake: en geç uyanış, capped: normal süreden kısa mı}. 4 ay altında ve yatışa çok yakın uykularda null. */
  function napCap(start,now,a,idx){
    if(a.none||a.f<4)return null;
    var wk=tmin(settings.wake||'07:00'),bd=tmin(settings.bed||'20:00'),cn=napsPerDay(a.f);
    var pw=personalWindow(a.f,now),own=settings.winMode==='own'&&pw.personal,sh=settings.shift||0,base=own?pw.w:windowFor(a.f),w0=base[0]+sh;
    var sm=UykuGuide.sample(a.f,wk,bd,cn),lens=[];
    if(sm)sm.rows.forEach(function(r){if(r.b!=null)lens.push(r.b-r.a)});
    if(!lens.length)lens=[90];
    var typ=lens[Math.max(0,Math.min(idx,lens.length-1))]||60;
    var d=new Date(start);d.setHours(Math.floor(bd/60),bd%60,0,0);var bed=d.getTime();
    if(bed<=start-3600e3||start>bed-20*60000)return null;
    var cap=(bed-w0*60000-start)/60000,len=Math.max((bed-start)/60000>=120?30:20,Math.min(typ,cap));
    return {len:len,wake:start+len*60000,capped:len<typ-5,typ:typ};
  }
  /* Bugünkü gerçek kayıtlara göre günün geri kalanı için öneri: kalan uykular ve gece yatışı */
  function restPlan(now){
    var a=age(now);if(a.none||a.f<4)return null;
    var st=derive(now),t=now.getTime(),cn=napsPerDay(a.f),wk=tmin(settings.wake||'07:00'),bd=tmin(settings.bed||'20:00');
    var pw=personalWindow(a.f,now),own=settings.winMode==='own'&&pw.personal,sh=settings.shift||0,base=own?pw.w:windowFor(a.f),w=[base[0]+sh,base[1]+sh];
    var sm=UykuGuide.sample(a.f,wk,bd,cn),lens=[];
    if(sm)sm.rows.forEach(function(r){if(r.b!=null)lens.push(r.b-r.a)});
    if(!lens.length)lens=[90];
    var bdt=new Date(now);bdt.setHours(Math.floor(bd/60),bd%60,0,0);var bed=bdt.getTime();
    var cursor,rows=[],done=st.naps;
    if(st.ongoing){var o=st.ongoing;if(o.kind==='night')return null;var oc=napCap(o.start,now,a,done-1);cursor=Math.max(t,o.start+((oc?oc.len:(lens[Math.min(done-1,lens.length-1)]||60)))*60000);rows.push({k:T('Tahmini uyanış','Expected wake-up'),a:cursor});}
    else if(st.lastWake&&st.lastWake>=st.ds-4*3600e3)cursor=st.lastWake;else return null;
    for(var i=0;i<cn-done;i++){
      var idx=done+i,len=lens[Math.min(idx,lens.length-1)]||60,ws=cursor+w[0]*60000,we=cursor+w[1]*60000,mid=Math.max(t,(ws+we)/2);
      rows.push({k:T('{n}. gündüz uykusu','Nap {n}',{n:idx+1}),a:Math.max(ws,t>ws&&t<we?t:ws),b:we,len:len});
      var nc=napCap(mid,now,a,idx);if(nc)len=nc.len;rows[rows.length-1].len=len;
      cursor=mid+len*60000;
    }
    var bs=cursor+w[0]*60000,be=cursor+w[1]*60000,msg;
    rows.push({k:T('Gece yatışı','Bedtime'),a:bs,b:be});
    if(bs>bed+45*60000)msg=T('Son uyku geç bitiyor, gece yatışı hedefinizden ({t}) geç kalabilir. Son uykuyu kısaltmayı ya da biraz erken uyandırmayı düşünebilirsiniz.','The last nap ends late, so bedtime may slip past your target ({t}). Consider shortening the last nap or waking your baby a little earlier.',{t:IL.hm(settings.bed||'20:00')});
    else if(be<bed-45*60000)msg=T('Pencere hedef yatışınızdan ({t}) çok önce kapanıyor. Yorgunluk birikmemesi için yatışı biraz erkene alabilirsiniz.','The window closes well before your target bedtime ({t}). You can move bedtime a bit earlier to avoid overtiredness.',{t:IL.hm(settings.bed||'20:00')});
    else msg=T('Hedef yatışınız ({t}) bu plana uyuyor.','Your target bedtime ({t}) fits this plan.',{t:IL.hm(settings.bed||'20:00')});
    return {rows:rows,msg:msg};
  }
  function renderSample(now){
    var el=$('sample'),a=age(now);
    if(a.none){el.hidden=true;return;}
    var f=a.f,mo=Math.floor(f),wk=tmin(settings.wake||'07:00'),bd=tmin(settings.bed||'20:00');
    var h='<details id="sample-d"'+(sampleOpen?' open':'')+'><summary class="sm-t">'+T('Örnek gün','Sample day')+'</summary>';
    var an=UykuGuide.autoNaps(f),cn=napsPerDay(f),sm=UykuGuide.sample(f,wk,bd,cn);
    var rp=restPlan(now);
    if(rp){
      h+='<div class="plan"><p class="lb" style="font-weight:700;margin:6px 0 8px">'+T('Bugünün devamı (kayıtlarınıza göre)','Rest of today (based on your entries)')+'</p><div class="smp">';
      rp.rows.forEach(function(r){h+='<div class="sr"><span class="sk">'+r.k+'</span><span class="sv">'+hhmm(r.a)+(r.b!=null?' – '+hhmm(r.b):'')+'</span></div>';});
      h+='</div><p class="ev" style="margin:8px 0 14px">'+rp.msg+' '+T('Son uyanışınıza göre hesaplanır, kayıt girdikçe güncellenir.','Calculated from the last wake-up and updated as you log.')+'</p></div>';
      h+='<p class="lb" style="font-weight:700;margin:6px 0 8px">'+T('Örnek gün (sabah uyanışına göre)','Sample day (from the morning wake-up)')+'</p>';
    }
    if(!sm){h+='<p class="sub" style="margin:0">'+T('4 aydan küçük bebeklerde uyku saatleri çok değişir, saatlik bir düzen önermiyorum. Uyku işaretlerine ve uyanıklık süresine bakın.','Under 4 months sleep times vary a lot, so I do not suggest a clock-based schedule. Watch sleepy cues and awake time instead.')+'</p>';}
    else{
      h+='<div class="field" style="margin:8px 0 10px"><label for="wake-in">'+T('Sabah uyanış saati','Morning wake-up time')+'</label><input id="wake-in" type="time" value="'+(settings.wake||'07:00')+'"></div>';
      h+='<div class="field" style="margin:0 0 10px"><span class="lb">'+T('Gündüz uyku sayısı','Naps per day')+'</span><div class="chips">';
      h+='<button type="button" class="chip" data-act="napsset" data-val="0" aria-pressed="'+(!settings.naps)+'">'+T('Otomatik ({n})','Auto ({n})',{n:an})+'</button>';
      [1,2,3,4].forEach(function(k){h+='<button type="button" class="chip" data-act="napsset" data-val="'+k+'" aria-pressed="'+(settings.naps===k)+'">'+k+'</button>'});
      h+='</div></div>';
      h+='<div class="smp">';
      sm.rows.forEach(function(r){h+='<div class="sr"><span class="sk">'+r.k+'</span><span class="sv">'+clock(r.a)+(r.b!=null?' – '+clock(r.b):'')+'</span></div>';});
      h+='</div><p class="ev" style="margin:10px 0 0">'+T('Uyanıklık aralıkları yaklaşık {g}. Bu ay için aralık {a}–{b}. Yatış saati olarak ayarlardaki hedef yatışınız ({t}) kullanıldı.','Awake gaps are about {g}. The range for this month is {a}–{b}. Your target bedtime from Settings ({t}) was used as bedtime.',{g:dur(sm.gap),a:dur(sm.win[0]),b:dur(sm.win[1]),t:IL.hm(settings.bed||'20:00')})+(sm.ok?'':T(' Aralıklar bu ayın aralığının dışında kalıyor, yatışı ya da uyku sayısını bebeğinize göre ayarlayın.',' The gaps fall outside this month’s range, so adjust bedtime or the number of naps for your baby.'))+'</p>';
    }
    h+='<details class="inner"><summary>'+T('Ay ay uyanıklık süreleri','Awake times by month')+'</summary><div class="wtab">';
    UykuGuide.winTable().forEach(function(r){h+='<div class="wr'+(r.m===Math.min(18,mo)?' now':'')+'"><span>'+T(r.m+(r.m===18?'+':'')+'. ay','Month '+r.m+(r.m===18?'+':''))+'</span><span>'+dur(r.w[0])+'–'+dur(r.w[1])+'</span><span>'+T('{n} uyku','{n} naps',{n:r.n})+'</span></div>';});
    h+='</div><p class="ev">'+T('Aralıklar bir saat genişliğinde, sitelerin ortak aralığına göre ayarlandı. Kaynaklar birbirinden farklı; bunlar ticari uyku danışmanlığı sitelerinin rehberleri, klinik bir standart değil. Bebeğiniz erken ya da geç uykulanıyorsa Şimdi sekmesindeki “Daha erken geliyor / Daha geç geliyor” düğmeleriyle pencereyi kaydırın.','Ranges are one hour wide, set from the common range of the sources. Sources differ from each other; these are guides from commercial sleep consulting sites, not a clinical standard. If your baby gets sleepy earlier or later, shift the window with the “Earlier / Later” buttons in the Now tab.')+'</p><ul class="srcs">';
    UykuGuide.winSources.forEach(function(x){h+='<li><a href="'+x.u+'" target="_blank" rel="noopener">'+esc(x.t)+'</a></li>';});
    h+='</ul></details></details>';
    el.innerHTML=h;el.hidden=false;
    var dd=$('sample-d');if(dd)dd.addEventListener('toggle',function(){sampleOpen=dd.open});
  }
  var sampleOpen=true;
  function renderSummary(now){
    var el=$('sum'),t=now.getTime(),ds=dayStart(now),i,r;
    var recent=records.filter(function(x){return x.start>=t-24*3600e3&&x.start<=t});
    if(!recent.length){el.hidden=true;return;}
    var napN=0,napMin=0,night=null;
    for(i=0;i<records.length;i++){r=records[i];
      if(r.kind==='nap'&&r.start>=ds&&r.start<=t){napN++;napMin+=((r.end||t)-r.start)/60000;}
      if(r.kind==='night'&&r.start<=t&&r.start>=ds-16*3600e3&&(!night||r.start>night.start))night=r;
    }
    var nw=0,nightMin=0;
    if(night){nightMin=((night.end||t)-night.start)/60000;
      records.forEach(function(x){if(x.kind==='nw'&&x.start>=night.start&&x.start<=(night.end||t))nw++;});}
    var sl=recent.filter(function(x){return isSleep(x)&&typeof x.support==='number'}),sup='—',sd=T('Kayıt yok','No entries');
    if(sl.length){var av=sl.reduce(function(a,x){return a+x.support},0)/sl.length;sup=LAD[Math.round(av)].n;}
    var hv=recent.filter(function(x){return x.cry===3}).length;if(sl.length)sd=hv?T('{n} kayıtta yoğun ağlama','Heavy crying in {n} entries',{n:hv}):T('Ağlama yoğun değil','Crying not heavy');
    /* Son 24 saat toplam uyku ve yaşa göre genel aralık (makaledeki ay ay tabloyla aynı) */
    var tot=0,iv=[],og=derive(now).ongoing;
    /* Bitişi olmayan eski kayıtlar sayılmaz (yalnızca şu an süren uyku sayılır); üst üste binen süreler birleştirilir. */
    records.forEach(function(x){if(!isSleep(x))return;var en=x.end||(og&&x.id===og.id?t:0);if(!en)return;var s=Math.max(x.start,t-24*3600e3),e=Math.min(en,t);if(e>s)iv.push([s,e])});
    iv.sort(function(p,q){return p[0]-q[0]});
    (function(){var cs=0,ce=0;iv.forEach(function(p){if(!ce){cs=p[0];ce=p[1];}else if(p[0]<=ce){ce=Math.max(ce,p[1]);}else{tot+=(ce-cs)/60000;cs=p[0];ce=p[1];}});if(ce)tot+=(ce-cs)/60000;})();
    tot=Math.min(tot,24*60);
    var am=age(now),TR=[[14,17],[14,17],[14,17],[14,16],[12,16],[12,16],[12,16],[12,15],[12,15],[11,14],[11,14],[11,14]],rg=am.none?null:TR[Math.min(11,am.m)];
    var h='<div class="tl total"><div class="k">'+T('Son 24 saat toplam uyku','Total sleep, last 24 h')+'</div><div class="v">'+dur(tot)+'</div>';
    if(rg){
      var th=tot/60,st,cl;
      if(th>rg[1]){st=T('Aralığın üstünde','Above the range');cl='hi'}
      else if(th>=rg[0]){st=T('Yeterli','Enough');cl='ok'}
      else if(th>=rg[0]-1.5){st=T('Biraz az','A little low');cl='mid'}
      else{st=T('Az','Low');cl='low'}
      h+='<span class="tst '+cl+'">'+st+'</span><div class="tbar"><i style="width:'+Math.min(100,th/rg[1]*100).toFixed(0)+'%"></i><b style="left:'+(rg[0]/rg[1]*100).toFixed(0)+'%"></b></div>';
      h+='<div class="d">'+T('Bu yaş için genel aralık {a}–{b} sa. Her bebek farklıdır, kayıtlar eksikse toplam düşük görünür.','General range for this age: {a}–{b} h. Every baby is different, and missing entries make the total look low.',{a:rg[0],b:rg[1]})+'</div>';
    }else h+='<div class="d">'+T('Aralık için doğum tarihini girin.','Enter the birth date to see the age range.')+'</div>';
    h+='</div>';
    h+='<div class="tl"><div class="k">'+T('Gündüz uykusu','Naps')+'</div><div class="v">'+(napN?nplural(napN,'{n} uyku','{n} nap','{n} naps'):'—')+'</div><div class="d">'+(napN?dur(napMin):T('Bugün kayıt yok','No entries today'))+'</div></div>';
    h+='<div class="tl"><div class="k">'+T('Gece','Night')+'</div><div class="v">'+(night?dur(nightMin):'—')+'</div><div class="d">'+(night?(nw?nplural(nw,'{n} uyanma','{n} waking','{n} wakings'):T('Uyanma kaydı yok','No wakings logged')):T('Kayıt yok','No entries'))+'</div></div>';
    h+='<div class="tl"><div class="k">'+T('Destek (24 sa)','Support (24 h)')+'</div><div class="v" style="font-size:15px">'+sup+'</div><div class="d">'+sd+'</div></div>';
    el.innerHTML=h;el.hidden=false;
  }
  function renderStage(now){
    var a=age(now),el=$('stage');
    if(a.none){el.innerHTML='<h2>'+T('Bu ay','This month')+'</h2><p class="sub" style="margin:0">'+T('Önce Menü > Bebek profili bölümünden doğum tarihini girin.','First enter your baby’s birth date under Menu > Baby profile.')+'</p>';el.hidden=false;return;}
    var g=UykuGuide.stage(a.f),h='<h2>'+g.title+'</h2><p class="nap">'+g.nap+'</p><ul>';
    g.points.forEach(function(t){h+='<li>'+t+'</li>'});
    el.innerHTML=h+'</ul>';el.hidden=false;
  }
  function renderMot(now){
    var el=$('mot'),a=age(now);
    if(a.none){el.hidden=true;return;}
    var t=now.getTime(),ctx='genel',last=sleepsSorted().slice(0,6);
    var recent=records.filter(function(r){return r.start>=t-24*3600e3&&r.start<=t});
    var cry3=recent.filter(function(r){return r.cry===3}).length;
    var nightNw=recent.some(function(r){return r.kind==='nw'&&r.start>=t-10*3600e3});
    var better=false;
    if(last.length>=4){
      var h2=Math.floor(last.length/2),nw=last.slice(0,h2),od=last.slice(h2);
      var av=function(l,k){return l.reduce(function(x,r){return x+(typeof r[k]==='number'?r[k]:0)},0)/l.length};
      better=av(nw,'support')<av(od,'support')-0.2||(av(nw,'settle')>0&&av(nw,'settle')<av(od,'settle')-3);
    }
    if(cry3>=1)ctx='zor';else if(better)ctx='iyi';else if(nightNw)ctx='gece';
    var day=Math.floor((t-new Date(2026,0,1).getTime())/86400000);
    el.innerHTML='<p>'+UykuGuide.motivation(ctx,day)+'</p>';el.hidden=false;
  }

  /* ---------- analiz sekmesi ---------- */
  function applyChk(min){
    settings.chkMin=Math.max(10,Math.min(90,Math.round(min)));
    if(settings.chkMin-settings.chkLead<5)settings.chkLead=Math.max(3,Math.min(settings.chkLead,settings.chkMin-5));
    saveSettings();renderChk();renderStatus(new Date());
  }
  function renderIns(now){
    var el=$('ins');if(!el||!window.UykuInsights)return;
    try{window.UykuInsights.render(el,{records:records,settings:settings,LAD:LAD,age:age(now),now:now,dsOf:dsOf,dayStart:dayStart,windowFor:windowFor,personalWindow:personalWindow,applyChk:applyChk,who:who,genitive:genitive,toast:toast,placeName:placeName,hhmm:hhmm});}catch(e){try{console.error(e)}catch(_){}}
  }

  /* ---------- sheet ---------- */
  function chipsHtml(field,labels,sel){
    var h='<div class="chips" data-field="'+field+'">';
    labels.forEach(function(l,i){h+='<button type="button" class="chip" data-val="'+i+'" aria-pressed="'+(i===sel)+'">'+l+'</button>'});
    return h+'</div>';
  }
  function openSheet(mode,preset){
    var hr=new Date().getHours();
    sheet={mode:mode,kind:(hr>=18||hr<5)?1:0,support:settings.target,place:0,cry:1,settle:15,fade:0,fadeT:settings.fadeType||'touch',time:(function(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())})()};
    if(preset)Object.assign(sheet,preset);
    drawSheet();
  }
  function drawSheet(){
    var ed=sheet.mode==='edit',m=ed?({nap:'sleep',night:'sleep',nw:'nw',wake:'marker'}[sheet.rkind]):sheet.mode,h='<div class="panel" role="dialog" aria-modal="true">';
    var title=ed?T('Kaydı düzenle','Edit entry'):{sleep:T('Uykuya daldı','Fell asleep'),wake:T('Uyandı','Woke up'),nw:T('Ara uyanma','Brief waking'),marker:T('Uyanıklık başladı','Awake time started')}[m];
    h+='<h3>'+title+'</h3>';
    if(ed)h+='<div class="field"><label for="f-date">'+T('Gün','Day')+'</label><input id="f-date" type="date" value="'+sheet.date+'"></div>';
    h+='<div class="field"><label for="f-time">'+(ed&&m==='sleep'?T('Uykuya dalış saati','Fell asleep at'):T('Saat','Time'))+'</label><input id="f-time" type="time" value="'+sheet.time+'"></div>';
    if(ed&&m==='sleep'&&sheet.hasEnd)h+='<div class="field"><label for="f-end">'+(sheet.wasOpen?T('Uyanış saati (boş bırakırsanız hâlâ uyuyor sayılır)','Woke up at (leave empty if still asleep)'):T('Uyanış saati','Woke up at'))+'</label><input id="f-end" type="time" value="'+sheet.endTime+'"></div>';
    if(m==='sleep')h+='<div class="field"><span class="lb">'+T('Uyku türü','Sleep type')+'</span>'+chipsHtml('kind',[T('Gündüz','Day'),T('Gece','Night')],sheet.kind)+'</div>';
    if(m==='sleep'||m==='nw'){
      h+='<div class="field"><span class="lb">'+T('Hangi destekle daldı','Support used to fall asleep')+'</span>'+chipsHtml('support',LAD.map(function(x){return x.n}),sheet.support)+'</div>';
      h+='<div class="field"><span class="lb">'+((sheet.fadeT==='carry')?T('Sallama aşaması (varsa)','Rocking stage (if any)'):T('Dokunuş aşaması (varsa)','Touch stage (if any)'))+'</span>'+chipsHtml('fade',[T('Yok','None')].concat(FLT(sheet.fadeT).map(function(x,i){return String(i+1)})),sheet.fade||0)+'</div>';
    }
    if(m==='sleep')h+='<div class="field"><span class="lb">'+T('Nerede daldı','Where did they fall asleep')+'</span>'+chipsHtml('place',PLACE_LABELS,sheet.place)+'</div>';
    if(m==='sleep'||m==='nw'){
      h+='<div class="field"><span class="lb">'+T('Ağlama','Crying')+'</span>'+chipsHtml('cry',CRY,sheet.cry)+'</div>';
      h+='<div class="field"><span class="lb">'+T('Uykuya dalmaları kaç dakika sürdü','How many minutes it took to fall asleep')+'</span><div class="stepper"><button type="button" class="btn sec small" data-step="-5" aria-label="'+T('5 dakika azalt','Decrease by 5 minutes')+'">−5</button><output id="f-settle">'+sheet.settle+T(' dk',' min')+'</output><button type="button" class="btn sec small" data-step="5" aria-label="'+T('5 dakika artır','Increase by 5 minutes')+'">+5</button></div></div>';
    }
    h+='<div class="actions"><button class="btn" data-act="save">'+T('Kaydet','Save')+'</button><button class="btn sec" data-act="cancel">'+T('Vazgeç','Cancel')+'</button></div></div>';
    $('sheet').innerHTML=h;$('sheet').hidden=false;
  }
  function atTime(dateStr,timeStr){var d=(dateStr||'').split('-'),t=(timeStr||'00:00').split(':');return new Date(+d[0],+d[1]-1,+d[2],+t[0]||0,+t[1]||0,0,0).getTime()}
  function openEdit(id){
    var r=null;records.forEach(function(x){if(x.id===id)r=x});if(!r)return;
    var d=new Date(r.start),ds=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),pi=PLACES.indexOf(r.place);
    function t24(ms){var q=new Date(ms);return pad(q.getHours())+':'+pad(q.getMinutes())}
    sheet={mode:'edit',id:id,rkind:r.kind,kind:r.kind==='night'?1:0,support:typeof r.support==='number'?r.support:settings.target,place:pi<0?0:pi,cry:r.cry!=null?r.cry:1,settle:r.settle||0,fade:typeof r.fade==='number'?r.fade+1:0,fadeT:r.fadeT||'touch',date:ds,time:t24(r.start),endTime:r.end?t24(r.end):'',hasEnd:(r.kind==='nap'||r.kind==='night'),wasOpen:!r.end};
    drawSheet();
  }
  function saveEdit(){
    var s=sheet,patch={},start=atTime(s.date,s.time);
    if(isNaN(start)){toast(T('Gün ve saati kontrol edin','Check the day and time'));return;}
    patch.start=start;
    if(s.rkind==='nap'||s.rkind==='night'){
      patch.kind=s.kind?'night':'nap';patch.support=s.support;patch.place=PLACES[s.place];patch.cry=s.cry;patch.settle=s.settle;patch.fade=s.fade>0?s.fade-1:null;patch.fadeT=s.fade>0?s.fadeT:null;
      if(s.hasEnd&&!(s.wasOpen&&!s.endTime)){var end=atTime(s.date,s.endTime);if(isNaN(end)){toast(T('Uyanış saatini kontrol edin','Check the wake-up time'));return;}if(end<=start)end+=86400e3;patch.end=end;}
    }else if(s.rkind==='nw'){patch.support=s.support;patch.cry=s.cry;patch.settle=s.settle;patch.fade=s.fade>0?s.fade-1:null;patch.fadeT=s.fade>0?s.fadeT:null;}
    var id=s.id;closeSheet();updRec(id,patch);toast(T('Kayıt güncellendi','Entry updated'));
  }
  function closeSheet(){sheet=null;$('sheet').hidden=true;$('sheet').innerHTML='';}
  function saveSheet(){
    var m=sheet.mode,st=derive(new Date()),ts;
    if(m==='edit'){saveEdit();return;}
    ts=tsFromInput(sheet.time);
    if(m==='sleep'){
      /* Açık kalmış önceki uykuyu kapat: yoksa sonsuza dek "devam ediyor" kalır */
      var stale=records.filter(function(r){return isSleep(r)&&!r.end&&r.start<ts&&ts-r.start<=24*3600e3});
      stale.forEach(function(r){
        var wk=records.filter(function(x){return x.kind==='wake'&&x.start>r.start&&x.start<=ts}).sort(function(a,b){return a.start-b.start})[0];
        updRec(r.id,{end:wk?wk.start:ts});
      });
      if(stale.length)toast(T('Önceki açık uyku kaydı kapatıldı','The earlier open sleep entry was closed'));
      addRec({kind:sheet.kind?'night':'nap',start:ts,end:null,support:sheet.support,place:PLACES[sheet.place],cry:sheet.cry,settle:sheet.settle,fade:sheet.fade>0?sheet.fade-1:null,fadeT:sheet.fade>0?sheet.fadeT:null});
    }else if(m==='wake'){
      if(!st.ongoing){closeSheet();return;}
      if(ts<=st.ongoing.start){toast(T('Uyanış saati uykunun başlangıcından önce olamaz','Wake-up time cannot be before the start of sleep'));return;}
      updRec(st.ongoing.id,{end:ts});
    }else if(m==='nw'){
      addRec({kind:'nw',start:ts,support:sheet.support,cry:sheet.cry,settle:sheet.settle,fade:sheet.fade>0?sheet.fade-1:null,fadeT:sheet.fade>0?sheet.fadeT:null});
    }else if(m==='marker'){
      addRec({kind:'wake',start:ts});
    }
    closeSheet();
  }

  /* ---------- events ---------- */
  document.addEventListener('click',function(ev){
    var b=ev.target.closest('button');if(!b)return;
    var act=b.getAttribute('data-act');
    if(act==='lang'){IL.setPref(b.getAttribute('data-val'));return;}
    if(act==='sleep'||act==='wake'||act==='nw'||act==='marker'){pendingDel=null;openSheet(act);return;}
    if(act==='coachclose'){var cc=coachClosed();cc[b.getAttribute('data-id')]=Date.now();try{localStorage.setItem('uyku-koc-kapat',JSON.stringify(cc))}catch(e){}renderStatus(new Date());return;}
    if(act==='nightopen'){if(window.sleepNight)window.sleepNight.open();return;}
    if(act==='molaon'){settings.mola=Date.now();saveSettings();render();toast(T('Mola modu açıldı','Break mode on'));return;}
    if(act==='molaoff'){settings.mola=0;saveSettings();render();toast(T('Mola bitti','Break ended'));return;}
    if(act==='rutinac'){if(window.sleepRoutines&&window.sleepRoutines.open)window.sleepRoutines.open();return;}
    if(act==='artac'){if(window.sleepArticles)window.sleepArticles(b.getAttribute('data-val'));return;}
    if(act==='dressopen'){if(window.sleepDress)window.sleepDress.open();return;}
    if(act==='dressclose'){try{localStorage.setItem('uyku-giy-kapat',b.getAttribute('data-d')||'')}catch(e){}renderStatus(new Date());return;}
    if(act==='regread'){if(window.sleepArticles)window.sleepArticles('gerileme');return;}
    if(act==='regclose'){try{localStorage.setItem('uyku-gerileme-kapat',b.getAttribute('data-p')||'')}catch(e){}renderStatus(new Date());return;}
    if(act==='dueclear'){settings.due='';saveSettings();$('due').value='';render();return;}
    if(act==='savebirth'){var bv=($('birth-top')||{}).value;if(!parseBirth(bv)||parseBirth(bv).getTime()>Date.now()){toast(T('Geçerli bir doğum tarihi seçin','Choose a valid birth date'));return;}var dv=($('due-top')||{}).value||'',pdv=parseBirth(dv);
      if(dv&&(!pdv||pdv.getTime()<=parseBirth(bv).getTime()||pdv.getTime()-parseBirth(bv).getTime()>150*864e5)){toast(T('Beklenen doğum tarihi, doğum tarihinden sonra (en fazla 5 ay) olmalı','The due date must be after the birth date (within 5 months)'));return;}
      settings.birth=bv;settings.due=dv;saveSettings();$('birth').value=bv;$('due').value=dv;render();return;}
    if(act==='shiftdown'||act==='shiftup'||act==='shiftreset'){settings.shift=act==='shiftreset'?0:Math.max(-60,Math.min(60,(settings.shift||0)+(act==='shiftdown'?-15:15)));saveSettings();renderStatus(new Date());toast(settings.shift?T('Pencere {s} dk kaydırıldı','Window shifted {s} min',{s:sgn(settings.shift)}):T('Pencere normale döndü','Window back to normal'));return;}
    if(act==='winmode'){settings.winMode=b.getAttribute('data-val');saveSettings();var pw2=personalWindow(age(new Date()).f,new Date());renderStatus(new Date());toast(settings.winMode==='own'&&!pw2.personal?T('Yeterli kayıt yok (en az 4 gündüz uykusu), şimdilik aya göre','Not enough entries (at least 4 naps), using the month-based window for now'):(settings.winMode==='own'?T('Bebeğinizin uykularına göre','Based on your baby’s naps'):T('Aya göre','By month')));return;}
    if(act==='chkmin'){settings.chkMin=Math.max(10,Math.min(90,settings.chkMin+(+b.getAttribute('data-val'))));if(settings.chkMin-settings.chkLead<5)settings.chkLead=Math.max(3,Math.min(settings.chkLead,settings.chkMin-5));saveSettings();renderChk();renderStatus(new Date());return;}
    if(act==='chklead'){settings.chkLead=+b.getAttribute('data-val');saveSettings();renderChk();renderStatus(new Date());return;}
    if(act==='napsset'){settings.naps=+b.getAttribute('data-val');saveSettings();render();return;}
    if(act==='fadetype'){settings.fadeType=b.getAttribute('data-val');settings.fade=Math.min(settings.fade,FL().length-1);saveSettings();renderFade(new Date());return;}
    if(act==='fadeset'){settings.fade=+b.getAttribute('data-val');saveSettings();renderFade(new Date());return;}
    if(act==='fadeup'){settings.fade=Math.min(FL().length-1,settings.fade+1);saveSettings();renderFade(new Date());toast(T('Aşama {n}','Stage {n}',{n:settings.fade+1}));return;}
    if(act==='fadedown'){settings.fade=Math.max(0,settings.fade-1);saveSettings();renderFade(new Date());toast(T('Aşama {n}','Stage {n}',{n:settings.fade+1}));return;}
    if(act==='seans-ac'){seansOpen();return;}
    if(act==='seans-kapat'){seansClose();return;}
    if(act==='seans-geri'){seansSet(SE.stage-1);return;}
    if(act==='seans-ileri'){seansSet(SE.stage+1);return;}
    if(act==='seans-uyudu'){var fs=SE.stage;seansClose();openSheet('sleep',{support:settings.fadeType==='carry'?4:2,fade:fs+1,fadeT:settings.fadeType||'touch'});return;}
    if(act==='cancel'){closeSheet();return;}
    if(act==='save'){saveSheet();return;}
    if(act==='lower'){settings.target=Math.max(0,settings.target-1);saveSettings();render();return;}
    var rung=b.getAttribute('data-rung');
    if(rung!==null){settings.target=+rung;saveSettings();render();return;}
    var edId=b.getAttribute('data-edit');
    if(edId){pendingDel=null;openEdit(edId);return;}
    var del=b.getAttribute('data-del');
    if(del){
      if(pendingDel===del){pendingDel=null;delRec(del);}else{pendingDel=del;renderToday(new Date());}
      return;
    }
    if(sheet){
      var step=b.getAttribute('data-step');
      if(step){sheet.settle=Math.max(0,Math.min(180,sheet.settle+(+step)));$('f-settle').textContent=sheet.settle+T(' dk',' min');return;}
      var wrap=b.closest('.chips');
      if(wrap){
        var f=wrap.getAttribute('data-field');sheet[f]=+b.getAttribute('data-val');
        Array.prototype.forEach.call(wrap.children,function(c){c.setAttribute('aria-pressed',String(c===b))});
      }
    }
  });
  $('sheet').addEventListener('click',function(ev){if(ev.target===$('sheet'))closeSheet();});
  document.addEventListener('input',function(ev){
    if(ev.target.id==='f-time'&&sheet)sheet.time=ev.target.value;
    if(ev.target.id==='f-end'&&sheet)sheet.endTime=ev.target.value;
    if(ev.target.id==='f-date'&&sheet)sheet.date=ev.target.value;
    if(ev.target.id==='birth'){var nb=ev.target.value;if(parseBirth(nb)&&parseBirth(nb).getTime()<=Date.now()){settings.birth=nb;saveSettings();render();}else if(nb){toast(T('Geçerli bir doğum tarihi seçin','Choose a valid birth date'));}return;}
    if(ev.target.id==='due'){var nd=ev.target.value,bb=parseBirth(settings.birth),dd=parseBirth(nd);
      if(!nd){settings.due='';saveSettings();render();return;}
      if(!bb){toast(T('Önce doğum tarihini girin','Enter the birth date first'));ev.target.value='';return;}
      if(!dd||dd.getTime()<=bb.getTime()||dd.getTime()-bb.getTime()>150*864e5){toast(T('Beklenen doğum tarihi, doğum tarihinden sonra (en fazla 5 ay) olmalı','The due date must be after the birth date (within 5 months)'));ev.target.value=settings.due||'';return;}
      settings.due=nd;saveSettings();render();return;}
    if(ev.target.id==='bname'){settings.name=(ev.target.value||'').trim();saveSettings();renderChk();renderStatus(new Date());return;}
    if(ev.target.id==='chk-on'){settings.chkOn=ev.target.checked;saveSettings();renderStatus(new Date());return;}
    if(ev.target.id==='wake-in'){settings.wake=ev.target.value||'07:00';saveSettings();renderSample(new Date());return;}
    if(ev.target.id==='bed'){settings.bed=ev.target.value||'20:00';saveSettings();renderStatus(new Date());renderSample(new Date());}
  });
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&sheet)closeSheet();});

  // Eski sayfadan içe aktarma kartı artık yok
  (function(){var c=document.getElementById('import');if(c)c.remove()})();
  // ---- Yedekle / Geri yükle ----
  var BK_KINDS=['nap','night','nw','wake'];
  var BK_KEYS=['kind','start','end','support','place','cry','settle','fade','fadeT','created'];
  var BK_SET=['target','bed','birth','fade','shift','wake','naps','winMode','fadeType','name','due','chkOn','chkMin','chkLead'];
  function bkNum(v,min,max){return typeof v==='number'&&isFinite(v)&&v>=min&&v<=max}
  function bkClean(r){
    if(!r||typeof r!=='object'||BK_KINDS.indexOf(r.kind)<0||!bkNum(r.start,1.6e12,4.1e12))return null;
    var o={kind:r.kind,start:r.start};
    if(bkNum(r.end,1.6e12,4.1e12)&&r.end>r.start)o.end=r.end;else if(r.end===null)o.end=null;
    if(bkNum(r.support,0,20))o.support=Math.round(r.support);
    if(bkNum(r.cry,0,3))o.cry=Math.round(r.cry);
    if(bkNum(r.settle,0,1440))o.settle=Math.round(r.settle);
    if(bkNum(r.fade,0,60))o.fade=Math.round(r.fade);else if(r.fade===null)o.fade=null;
    if(typeof r.place==='string'&&r.place.length<=40)o.place=r.place;
    if(typeof r.fadeT==='string'&&r.fadeT.length<=12)o.fadeT=r.fadeT;else if(r.fadeT===null)o.fadeT=null;
    return o;
  }
  function bkBuild(){
    var recs=records.map(function(r){var c={};BK_KEYS.forEach(function(k){if(r[k]!==undefined)c[k]=r[k]});return c});
    var st={};BK_SET.forEach(function(k){if(settings[k]!==undefined)st[k]=settings[k]});
    return JSON.stringify({app:'uyku-merdiveni',v:1,exported:Date.now(),settings:st,records:recs});
  }
  function bkRestore(text){
    var o;try{o=JSON.parse(text)}catch(e){toast(T('Metin okunamadı, eksiksiz kopyalayın','Could not read the text, copy it completely'));return}
    var list=Array.isArray(o)?o:(o&&Array.isArray(o.records)?o.records:null);
    if(!list){toast(T('Bu bir yedek dosyası gibi görünmüyor','This does not look like a backup file'));return}
    if(list.length>3000){toast(T('Yedek çok büyük (en fazla 3000 kayıt)','Backup is too large (3000 entries max)'));return}
    var have={};records.forEach(function(r){have[r.kind+'|'+r.start]=1});
    var add=[];
    list.forEach(function(r){var c=bkClean(r);if(c&&!have[c.kind+'|'+c.start]){have[c.kind+'|'+c.start]=1;add.push(c)}});
    var now=Date.now();
    if(dbCol){add.forEach(function(c){c.created=now;dbCol.add(c).catch(function(){})})}
    else{add.forEach(function(c,i){c.created=now;c.id='l'+now+i+Math.random().toString(36).slice(2,5);records.push(c)});saveLocal();render()}
    var setApplied=false;
    if(o&&!Array.isArray(o)&&o.settings&&typeof o.settings==='object'&&!settings.birth){
      BK_SET.forEach(function(k){
        var v=o.settings[k];
        if(v===undefined||typeof v!==typeof settings[k])return;
        if(typeof v==='string'){v=v.replace(/[<>&"]/g,'').slice(0,40)}
        if(typeof v==='number'&&!isFinite(v))return;
        settings[k]=v;setApplied=true;
      });
      if(setApplied)saveSettings();
    }
    toast(T('{n} kayıt eklendi','{n} entries added',{n:add.length})+(list.length-add.length?T(', {m} tanesi zaten vardı ya da geçersizdi',', {m} already existed or were invalid',{m:list.length-add.length}):''));
    if(setApplied)setTimeout(function(){location.reload()},1200);
  }
  function bkIsNative(){try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}}
  function bkCanShare(){try{var f=new File(['x'],'x.json',{type:'application/json'});return !!(navigator.canShare&&navigator.canShare({files:[f]})&&navigator.share)}catch(e){return false}}
  // Android uygulamasında indirme güvenilir değil: yalnızca paylaşım menüsü varsa göster. Tarayıcıda indirme çalışır.
  function bkNativeShare(){try{return bkIsNative()&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Share||null}catch(e){return null}}
  function bkCanFile(){return !!bkNativeShare()||bkCanShare()||!bkIsNative()}
  function initBackup(){
    var anchor=$('langcard');if(!anchor||$('bkcard'))return;
    var sec=document.createElement('section');sec.className='card';sec.id='bkcard';
    sec.innerHTML='<h2 style="margin-bottom:8px">'+T('Yedekle / Geri yükle','Backup / Restore')+'</h2>'+
      '<p class="sub" style="margin:0 0 10px">'+T('Kayıtlarınızı ve ayarlarınızı bir yedek olarak saklayın. Telefon değiştirirseniz ya da uygulamayı silerseniz buradan geri yükleyebilirsiniz.','Keep your entries and settings as a backup. If you change phones or delete the app, you can restore them here.')+'</p>'+
      '<div class="actions"><button class="btn sec" id="bk-copy" type="button">'+T('Yedeği kopyala','Copy backup')+'</button>'+(bkCanFile()?'<button class="btn sec" id="bk-save" type="button">'+(bkNativeShare()?T('Mail ile gönder / paylaş','Send by mail / share'):T('Dosya olarak kaydet','Save as file'))+'</button>':'')+'</div>'+
      '<p class="sub" style="margin:14px 0 6px">'+T('Geri yüklemek için yedek dosyasını seçin ya da kopyaladığınız metni yapıştırın. Aynı kayıt ikinci kez eklenmez.','To restore, choose the backup file or paste the copied text. The same entry is never added twice.')+'</p>'+
      '<div class="actions"><button class="btn sec" id="bk-pick" type="button">'+T('Dosya seç','Choose file')+'</button><input id="bk-file" type="file" accept=".json,application/json,text/plain" hidden></div>'+
      '<textarea class="expbox" id="bk-box" placeholder="'+T('Kopyaladığınız yedek metnini yapıştırın','Paste the copied backup text')+'" aria-label="'+T('Yedek metni','Backup text')+'" style="width:100%;min-height:72px;margin-top:10px"></textarea>'+
      '<div class="actions"><button class="btn sec" id="bk-go" type="button">'+T('Geri yükle','Restore')+'</button></div>';
    anchor.insertAdjacentElement('afterend',sec);
    $('bk-copy').onclick=function(){
      var t=bkBuild(),box=$('bk-box');
      function sel(){box.value=t;box.focus();box.select();toast(T('Metni seçtim, kopyalayın','Text selected, copy it'))}
      try{navigator.clipboard.writeText(t).then(function(){toast(T('Yedek kopyalandı','Backup copied'))},sel)}catch(e){sel()}
    };
    if($('bk-save'))$('bk-save').onclick=function(){
      var t=bkBuild(),d=new Date(),nm='uyku-merdiveni-yedek-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';
      var NS=bkNativeShare();
      if(NS){NS.share({title:'Uyku Merdiveni '+T('yedek','backup'),text:t,dialogTitle:T('Yedeği gönder','Send backup')}).catch(function(){});return}
      try{
        var f=new File([t],nm,{type:'application/json'});
        if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return}
        var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nm;document.body.appendChild(a);a.click();
        setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);
      }catch(e){toast(T('Dosya kaydedilemedi, "Yedeği kopyala"yı deneyin','Could not save the file, try "Copy backup"'))}
    };
    $('bk-pick').onclick=function(){$('bk-file').click()};
    $('bk-file').onchange=function(){
      var f=this.files&&this.files[0];this.value='';if(!f)return;
      if(f.size>5e6){toast(T('Dosya çok büyük','File is too large'));return}
      var rd=new FileReader();rd.onload=function(){bkRestore(String(rd.result||''))};rd.readAsText(f);
    };
    $('bk-go').onclick=function(){
      var t=$('bk-box').value.trim();
      if(!t){toast(T('Önce yedek metnini yapıştırın','Paste the backup text first'));return}
      bkRestore(t);$('bk-box').value='';
    };
  }
  initBackup();

  $('bed').value=settings.bed;$('birth').value=settings.birth||'';$('due').value=settings.due||'';$('bname').value=settings.name||'';
  renderLang();
  render();
  /* Hızlı kayıt: tek dokunuşla "uyudu" / "uyandı". Uygulama simgesi kısayolları ve Gece modu bunu kullanır. */
  var lastUndo=null;
  function findQuick(ts){var f=null;records.forEach(function(r){if(r.quick&&r.start===ts)f=r});return f}
  function quickState(){var st=derive(new Date());return {ongoing:st.ongoing?{start:st.ongoing.start,kind:st.ongoing.kind}:null,lastWake:st.lastWake||0,birth:!!settings.birth}}
  function quickSleep(){
    if(!settings.birth)return {ok:false,msg:T('Önce Menü > Bebek profili bölümünden doğum tarihini girin','First enter the birth date under Menu > Baby profile')};
    var ts=Date.now(),st=derive(new Date()),hr=new Date().getHours();
    if(st.ongoing){
      if(ts-st.ongoing.start<16*3600e3)return {ok:false,msg:T('Zaten uyuyor görünüyor. Uyandıysa “Uyandı”ya basın.','Already marked as asleep. If awake, tap “Woke up”.')};
      updRec(st.ongoing.id,{end:ts});
    }
    addRec({kind:(hr>=18||hr<5)?'night':'nap',start:ts,end:null,quick:1});
    lastUndo={t:'sleep',ts:ts};
    return {ok:true,ts:ts,msg:T('Uykuya daldı olarak kaydedildi','Logged as fell asleep')};
  }
  function quickWake(){
    if(!settings.birth)return {ok:false,msg:T('Önce Menü > Bebek profili bölümünden doğum tarihini girin','First enter the birth date under Menu > Baby profile')};
    var ts=Date.now(),st=derive(new Date());
    if(!st.ongoing)return {ok:false,msg:T('Açık bir uyku kaydı yok','There is no sleep in progress')};
    if(ts<=st.ongoing.start)return {ok:false,msg:T('Uyanış saati uykunun başlangıcından önce olamaz','Wake-up time cannot be before the start of sleep')};
    updRec(st.ongoing.id,{end:ts});
    lastUndo={t:'wake',id:st.ongoing.id};
    return {ok:true,msg:T('Uyandı olarak kaydedildi','Logged as woke up')};
  }
  function quickUndo(){
    var u=lastUndo;lastUndo=null;if(!u)return false;
    if(u.t==='sleep'){var r=findQuick(u.ts);if(r)delRec(r.id);}
    else if(u.t==='wake')updRec(u.id,{end:null});
    return true;
  }
  window.sleepMola={on:function(){settings.mola=Date.now();saveSettings();render();toast(T('Mola modu açıldı','Break mode on'))},isOn:molaOn};
  window.sleepQuick={sleep:quickSleep,wake:quickWake,undo:quickUndo,state:quickState};
  function toastUndo(msg,withUndo){
    var el=$('toast');el.textContent='';
    var sp=document.createElement('span');sp.textContent=msg;el.appendChild(sp);
    if(withUndo){var b=document.createElement('button');b.type='button';b.textContent=T('Geri al','Undo');b.style.cssText='margin-left:12px;background:none;border:0;color:inherit;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:6px 4px';
      b.onclick=function(){if(quickUndo())toast(T('Geri alındı','Undone'));else el.hidden=true;};el.appendChild(b);}
    el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.hidden=true},7000);
  }
  var lastQ={a:'',t:0};
  window.uykuQuick=function(act){
    if(act!=='sleep'&&act!=='wake')return true;
    var n=Date.now();if(lastQ.a===act&&n-lastQ.t<8000)return true;
    lastQ={a:act,t:n};
    try{if(sheet)closeSheet();pendingDel=null;var r=act==='sleep'?quickSleep():quickWake();toastUndo(r.msg,r.ok);}catch(e){return false}
    return true;
  };
  try{var qm=/[?&]quick=(sleep|wake)\b/.exec(location.search);if(qm)setTimeout(function(){window.uykuQuick(qm[1])},600)}catch(e){}
  window.sleepPlan=function(){try{renderSample(new Date())}catch(e){}};
  window.sleepRefresh=function(){try{renderStatus(new Date())}catch(e){}};
  setInterval(function(){if(!sheet){var n=new Date();renderStatus(n);renderSummary(n);}},30000);

  /* ---------- shared storage (Firebase, started by firebase-sync.js) ---------- */
  function startShared(col){
    col.orderBy('start','desc').limit(400).onSnapshot(function(snap){
      dbCol=col;
      records=snap.docs.map(function(d){return Object.assign({id:d.id},d.data())});
      if(snap.empty&&!imported){
        imported=true;
        var loc=[];try{loc=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){}
        if(loc.length){
          loc.forEach(function(r){var c2=Object.assign({},r);delete c2.id;col.add(c2).catch(function(){})});
          try{localStorage.removeItem(LS)}catch(e){}
        }
      }
      render();
    },function(){dbCol=null;try{records=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){records=[]}render();});
  }
  var syncTries=0;
  (function waitSync(){
    if(window.sleepSync){window.sleepSync.ready.then(function(col){if(col)startShared(col)});}
    else if(syncTries++<100)setTimeout(waitSync,100);
  })();
})();
