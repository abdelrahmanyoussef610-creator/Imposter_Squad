/* ui2 - volume sliders (scrub-wave), ink switches, theme palettes, Rex voice */
(function(){
  'use strict';
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function num(v,d){v=+v;return isFinite(v)?Math.max(0,Math.min(100,v)):d}
  CFG.sndv=num(CFG.sndv,70);
  CFG.musv=num(CFG.musv,80);
  if(CFG.vox===undefined)CFG.vox=true;
  window.MUSV=Math.max(0,CFG.musv)/100;
  var css=[
    '.sw{width:100%;display:flex;align-items:center;gap:10px;padding:6px 2px 2px;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.sw-track{position:relative;flex:1;height:38px;border-radius:19px;background:var(--line);overflow:hidden;cursor:pointer}',
    '.sw-fill{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(90deg,var(--blue),var(--accent2,#F4C542));border-radius:19px;transition:width .06s linear}',
    '.sw-wave{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 8px;pointer-events:none;opacity:.55;mix-blend-mode:overlay}',
    '.sw-wave i{display:block;width:3px;border-radius:2px;background:#fff;height:8px;transition:height .12s ease}',
    '.sw-thumb{position:absolute;top:50%;left:0;width:30px;height:30px;border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 2px 8px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.22);pointer-events:none;transition:transform .12s ease}',
    '.sw.on .sw-thumb{transform:translate(-50%,-50%) scale(1.16)}',
    '.sw-val{min-width:46px;text-align:center;font-weight:800;font-size:15px;font-variant-numeric:tabular-nums}',
    '.ink{position:relative;width:58px;height:32px;border-radius:16px;background:var(--line);border:none;cursor:pointer;padding:0;flex:0 0 auto;overflow:hidden;transition:background .22s ease}',
    '.ink-k{position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3);transition:left .24s cubic-bezier(.3,1.4,.5,1)}',
    '.ink-blob{position:absolute;top:50%;left:16px;width:8px;height:8px;border-radius:50%;background:var(--blue);transform:translate(-50%,-50%) scale(0);opacity:.9;transition:transform .3s ease,opacity .3s ease}',
    '.ink.on{background:var(--blue)}',
    '.ink.on .ink-k{left:29px}',
    '.ink.on .ink-blob{transform:translate(-50%,-50%) scale(9);opacity:0}',
    '@media (prefers-reduced-motion: reduce){.sw-thumb,.sw-fill,.ink-k,.ink-blob{transition:none!important}.ink-blob{display:none}}'
  ].join('');
  var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
  var PAL={
    th_sky:{blue:'#0EA5E9',navy:'#123A5A',bg:'#071B2A',surf:'#0E2C44',line:'#1C4A6B',ink:'#E6F4FF',mute:'#93B8D0',accent2:'#38BDF8'},
    th_sunset:{blue:'#E2572B',navy:'#3B2340',bg:'#1A0E14',surf:'#2A1620',line:'#4A2A33',ink:'#FFEDE6',mute:'#C9A79B',accent2:'#F59E0B'},
    th_forest:{blue:'#2E9E4F',navy:'#1E3A2B',bg:'#08160F',surf:'#0F2418',line:'#1E4030',ink:'#E7F6EC',mute:'#9CC3AA',accent2:'#7ED957'},
    th_grape:{blue:'#8B5CF6',navy:'#2E2450',bg:'#120B22',surf:'#1D1435',line:'#35284F',ink:'#F0E9FF',mute:'#B0A0D0',accent2:'#C084FC'},
    th_gold:{blue:'#C9962B',navy:'#3A2E12',bg:'#17120A',surf:'#241C10',line:'#453718',ink:'#FFF6E0',mute:'#C7B48A',accent2:'#F4C542'},
    th_neon:{blue:'#00E5FF',navy:'#0B0F2B',bg:'#05060F',surf:'#0D1226',line:'#1B2A4A',ink:'#E6FBFF',mute:'#8FB6C9',accent2:'#FF2ED1'},
    th_sea:{blue:'#1FA3A3',navy:'#0D2E3A',bg:'#04181D',surf:'#0A2830',line:'#14414C',ink:'#E4F7F7',mute:'#8FB8BC',accent2:'#34D399'},
    th_newyear:{blue:'#D4AF37',navy:'#1A0E2E',bg:'#100A1C',surf:'#1B1130',line:'#35234F',ink:'#FBF3E0',mute:'#B9A88C',accent2:'#E8C766'}
  };
  try{SHOP_ITEMS.forEach(function(it){if(it.k==='theme'&&PAL[it.id])Object.assign(it.v,PAL[it.id])})}catch(e){}
  var SKINV=['blue','navy','bg','surf','line','ink','mute','accent2'];
  window.shopApply=function(){
    var d=document.documentElement,t=null;
    try{t=shopEqItem('theme')}catch(e){}
    if(t&&t.v){
      SKINV.forEach(function(k){if(t.v[k])d.style.setProperty('--'+k,t.v[k])});
      d.setAttribute('data-skin',t.id);
    }else{
      SKINV.forEach(function(k){d.style.removeProperty('--'+k)});
      d.removeAttribute('data-skin');
    }
    try{var n=shopEqItem('name'),f=shopEqItem('frame');
      if(n&&n.v)d.style.setProperty('--nc',n.v.c);else d.style.removeProperty('--nc');
      if(f&&f.v)d.style.setProperty('--fr',f.v.c);else d.style.removeProperty('--fr');
    }catch(e){}
    try{myNameTag()}catch(e){}
  };
  var origRow=window.shopRow;
  window.shopRow=function(it){
    if(it&&it.k==='theme'&&it.v&&origRow){
      var html=origRow(it);
      var dots=[it.v.blue,it.v.accent2||it.v.blue,it.v.bg].map(function(c){
        return '<i style="display:inline-block;width:13px;height:13px;border-radius:50%;background:'+c+';box-shadow:0 0 0 1.5px rgba(255,255,255,.45)"></i>';
      }).join('');
      return html.replace('<span class="dchn">','<span class="dchn"><span style="display:inline-flex;gap:4px;vertical-align:middle;margin-inline-end:8px">'+dots+'</span>');
    }
    return origRow?origRow(it):'';
  };
  window.obeep=function(f,d){
    d=d||0.12;
    if(f<=200&&d>.2)vib(70);else if(f>=880&&d>.15)vib([40,40,40]);
    var L=Math.max(0,CFG.sndv)/100;
    if(!CFG.sound||L<=0)return;
    try{
      OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();
      if(OAC.state==='suspended')OAC.resume();
      var T=OAC.currentTime;
      function tone(fr,t0,dur,type,vol,to){
        var o=OAC.createOscillator(),g=OAC.createGain();
        o.type=type;o.frequency.setValueAtTime(fr,t0);
        if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);
        vol=vol*L;
        g.gain.setValueAtTime(.0001,t0);
        g.gain.exponentialRampToValueAtTime(vol,t0+.012);
        g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
        o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+dur+.03);
      }
      function noise(t0,dur,vol){
        var n=Math.floor(OAC.sampleRate*dur),bf=OAC.createBuffer(1,n,OAC.sampleRate),da=bf.getChannelData(0);
        for(var i=0;i<n;i++)da[i]=(Math.random()*2-1)*(1-i/n);
        var s=OAC.createBufferSource(),fl=OAC.createBiquadFilter(),g=OAC.createGain();
        s.buffer=bf;fl.type='bandpass';fl.frequency.value=2200;g.gain.value=vol*L;
        s.connect(fl);fl.connect(g);g.connect(OAC.destination);s.start(t0);
      }
      if(f<=200){noise(T,.12,.18);tone(260,T,.35,'sawtooth',.06,70);tone(110,T,.3,'sine',.14,45)}
      else if(f>=880){[523,659,784,1047].forEach(function(x,i){tone(x,T+i*.11,.28,'triangle',.09)})}
      else if(f===520){noise(T,.09,.12);tone(380,T+.02,.08,'sine',.05,620)}
      else if(f===660){tone(660,T,.1,'triangle',.08);tone(880,T+.07,.12,'triangle',.08)}
      else if(f===740){tone(480,T,.12,'sine',.08,900);tone(900,T+.12,.14,'sine',.08,480)}
      else tone(f,T,Math.max(.05,Math.min(d,.14)),'sine',.07);
    }catch(e){}
  };
  function paint(SW){
    if(!SW)return;
    var v=+SW.dataset.v||0;
    var fill=SW.querySelector('.sw-fill'),th=SW.querySelector('.sw-thumb'),val=SW.querySelector('.sw-val');
    fill.style.width=v+'%';
    th.style.left=v+'%';
    if(val)val.textContent=v;
    var bars=SW.querySelectorAll('.sw-wave i'),n=bars.length;
    for(var i=0;i<n;i++){
      var t=i/(n-1||1);
      var h=RM?6:6+Math.abs(Math.sin(t*Math.PI*2+v/14))*12;
      bars[i].style.height=h+'px';
    }
  }
  function setVol(k,v){
    v=Math.max(0,Math.min(100,Math.round(v)));
    if(k==='snd'){CFG.sndv=v;CFG.sound=v>0}
    else{CFG.musv=v;window.MUSV=v/100}
    try{cfgSave()}catch(e){}
    try{applyCfg()}catch(e){}
    if(k==='mus'){
      try{window.musSet(v>0)}catch(e){}
      try{if(typeof musDuck==='function')musDuck(false)}catch(e){}
    }
  }
  function bind(sw){
    var k=sw.dataset.k,drag=false;
    function pos(e){
      var r=sw.querySelector('.sw-track').getBoundingClientRect();
      var x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
      return Math.max(0,Math.min(100,x/r.width*100));
    }
    function go(e){
      var v=pos(e);
      sw.dataset.v=Math.round(v);paint(sw);setVol(k,v);
    }
    sw.addEventListener('pointerdown',function(e){drag=true;sw.classList.add('on');sw.setPointerCapture&&sw.setPointerCapture(e.pointerId);go(e);e.preventDefault()});
    sw.addEventListener('pointermove',function(e){if(drag){go(e);e.preventDefault()}});
    sw.addEventListener('pointerup',function(){drag=false;sw.classList.remove('on');try{obeep(660,.08)}catch(e){}});
    sw.addEventListener('pointercancel',function(){drag=false;sw.classList.remove('on')});
  }
  function slider(k,label,val){
    var bars='';
    for(var i=0;i<22;i++)bars+='<i></i>';
    return '<div class="srow"><b>'+label+'</b><div class="sw" data-k="'+k+'" data-v="'+val+'">'+
      '<div class="sw-track"><div class="sw-fill"></div><div class="sw-wave">'+bars+'</div><div class="sw-thumb"></div></div>'+
      '<span class="sw-val">'+val+'</span></div></div>';
  }
  function ink(k,label,on){
    return '<div class="srow set-toggle-row"><b>'+label+'</b>'+
      '<button type="button" class="ink'+(on?' on':'')+'" data-ink="'+k+'" aria-label="'+label+'" aria-pressed="'+(on?'true':'false')+'"><span class="ink-blob"></span><span class="ink-k"></span></button></div>';
  }
  var origSet=window.appSet;
  window.appSet=function(){
    if(!origSet)return;
    origSet();
    try{
      var h1=document.querySelector('#app h1');
      if(!h1)return;
      var host=h1.parentNode;
      var up=host.querySelector('.up');
      var ar=LANG4==='ar';
      var L={
        title:T4('⚙️ الإعدادات','⚙️ Settings','⚙️ Réglages','⚙️ Einstellungen'),
        audio:T4('الصوت','Audio','Audio','Audio'),
        effects:T4('مستوى مؤثرات الصوت','Sound effects volume','Volume des effets sonores','Lautstärke der Soundeffekte'),
        music:T4('مستوى موسيقى الخلفية','Background music volume','Volume de la musique de fond','Lautstärke der Hintergrundmusik'),
        controls:T4('التحكم','Controls','Commandes','Steuerung'),
        vibration:T4('الاهتزاز','Vibration','Vibrations','Vibration'),
        voice:T4('كاثرين بتتكلم','Catherine voice replies','Réponses vocales de Catherine','Catherine spricht Antworten'),
        performance:T4('الأداء','Performance','Performances','Leistung'),
        quality:T4('جودة الرسومات','Graphics quality','Qualité graphique','Grafikqualität'),
        motion:T4('الحركة','Motion','Mouvement','Bewegung'),
        high:T4('عالية','High','Élevée','Hoch'),
        medium:T4('متوسطة','Medium','Moyenne','Mittel'),
        low:T4('منخفضة','Low','Faible','Niedrig'),
        full:T4('كاملة · 60','Full · 60','Complète · 60','Voll · 60'),
        light:T4('خفيفة · 30','Light · 30','Réduite · 30','Leicht · 30'),
        off:T4('بدون','Off','Désactivée','Aus'),
        note:T4('الاهتزاز حسب دعم جهازك. تقليل الجودة أو الحركة يساعد على الأجهزة الأضعف.','Vibration depends on device support. Lower quality or motion can help on slower devices.','Les vibrations dépendent de votre appareil. Réduire la qualité ou les animations peut aider les appareils plus lents.','Vibration hängt vom Gerät ab. Niedrigere Qualität oder Bewegung kann langsameren Geräten helfen.'),
        follow:T4('تابعنا','Follow us','Suivez-nous','Folge uns'),
        tiktok:T4('تيك توك','TikTok','TikTok','TikTok'),
        facebook:T4('فيسبوك','Facebook','Facebook','Facebook'),
        stats:T4('أرقام اللعبة','Game stats','Statistiques du jeu','Spielstatistik'),
        statsHint:T4('الزيارات والدول','Visits and countries','Visites et pays','Besuche und Länder')
      };
      function choices(label,k,items){
        return '<div class="set-choice"><b>'+label+'</b><div class="wrap">'+items.map(function(it){
          var selected=(k==='q'?CFG.q:CFG.anim)===it[0];
          return '<button class="chip2'+(selected?' on':'')+'" data-k="'+k+'" data-v="'+it[0]+'" onclick="cfgSet(this.dataset.k,this.dataset.v)" aria-label="'+label+' '+it[1]+'" aria-pressed="'+(selected?'true':'false')+'">'+it[1]+'</button>';
        }).join('')+'</div></div>';
      }
      var groupIcons={
        audio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9.5a4 4 0 0 1 0 5M18.5 7a8 8 0 0 1 0 10"/></svg>',
        controls:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="8" cy="12" r="3"/><path d="M15 12h3"/></svg>',
        performance:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 13 4-4"/><circle cx="12" cy="13" r="1"/><path d="M6 18h12"/></svg>'
      };
      function group(label,icon,num,kind,content){
        return '<section class="set-group set-'+kind+'" aria-label="'+label+'"><h2 class="set-label"><span class="set-icon">'+icon+'</span><span class="set-label-text">'+label+'</span><span class="set-number" aria-hidden="true">'+num+'</span></h2>'+content+'</section>';
      }
      var noteIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
      var statsIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><rect x="7" y="12" width="3" height="5" rx="1"/><rect x="12" y="8" width="3" height="9" rx="1"/><rect x="17" y="5" width="3" height="12" rx="1"/></svg>';
      var savedScroll=document.getElementById('scroll');
      var oldTop=savedScroll?savedScroll.scrollTop:0;
      host.innerHTML='';
      if(up)host.appendChild(up);
      host.insertAdjacentHTML('beforeend',
        '<div class="settings-v3" dir="'+(ar?'rtl':'ltr')+'">'+
          '<h1>'+L.title+'</h1>'+
          group(L.audio,groupIcons.audio,'01','audio',slider('snd',L.effects,CFG.sndv)+slider('mus',L.music,CFG.musv))+
          group(L.controls,groupIcons.controls,'02','controls',ink('vib',L.vibration,!!CFG.vib)+ink('vox',L.voice,!!CFG.vox))+
          group(L.performance,groupIcons.performance,'03','performance',choices(L.quality,'q',[['high',L.high],['mid',L.medium],['low',L.low]])+choices(L.motion,'anim',[['full',L.full],['lite',L.light],['off',L.off]]))+
          '<p class="set-note"><span class="set-note-icon">'+noteIcon+'</span><span>'+L.note+'</span></p>'+
          '<div class="set-social"><span>'+L.follow+'</span><div class="soc"><a href="'+SOCIAL.tiktok+'" target="_blank" rel="noopener noreferrer">'+L.tiktok+'</a><a href="'+SOCIAL.facebook+'" target="_blank" rel="noopener noreferrer">'+L.facebook+'</a></div></div>'+
          '<a class="set-stats" href="'+((typeof LANG4!=='undefined'&&LANG4==='tr')?'/tr/players/':'/players')+'"><span class="set-stats-icon">'+statsIcon+'</span><span class="set-stats-copy"><b>'+L.stats+'</b><small>'+L.statsHint+'</small></span><span class="set-arrow" aria-hidden="true">'+(ar?'←':'→')+'</span></a>'+
        '</div>');
      host.querySelectorAll('.sw').forEach(function(sw){bind(sw);paint(sw)});
      host.querySelectorAll('.ink').forEach(function(b){
        b.addEventListener('click',function(){
          var k=b.dataset.ink;
          if(k==='vox'){
            CFG.vox=!CFG.vox;
            try{cfgSave()}catch(e){}
            if(!CFG.vox)try{stopSpeak()}catch(e){}
            appSet();
          }else if(k==='vib'){
            cfgSet('vib',CFG.vib?'off':'on');
          }
          try{obeep(520,.06)}catch(e){}
        });
      });
      if(savedScroll)savedScroll.scrollTop=oldTop;
    }catch(e){console.error('Settings preview render failed',e)}
  };
  var VOICES=[],curU=null;
  function loadVoices(){
    try{VOICES=window.speechSynthesis?speechSynthesis.getVoices():[]}catch(e){VOICES=[]}
  }
  if(window.speechSynthesis){loadVoices();try{speechSynthesis.onvoiceschanged=loadVoices}catch(e){}}
  function isAr(t){
    for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);if(c>=0x600&&c<=0x6FF)return true}
    return false
  }
  function pickVoice(ar){
    if(!VOICES.length)loadVoices();
    var list=VOICES.slice();
    if(!list.length)return null;
    function score(v){
      var l=(v.lang||'').toLowerCase(),s=0;
      if(ar){
        if(l.indexOf('ar-eg')===0)s=104; else if(l.indexOf('ar-xa')===0)s=96; else if(l.indexOf('ar-sa')===0)s=92; else if(l.indexOf('ar')===0)s=84; else return -1;
      } else {
        if(l.indexOf('en-us')===0)s=92; else if(l.indexOf('en-gb')===0)s=90; else if(l.indexOf('en')===0)s=72; else return -1;
      }
      var nm=v.name||'';
      if(/natural|neural|premium|enhanced/i.test(nm))s+=44;
      if(/google/i.test(nm))s+=30;
      if(/siri|samantha|ava|allison|zoe|nicky|aria|jenny|salma|hala|maged|shakir|layla|laila|hoda|tarik|tariq/i.test(nm))s+=14;
      if(/compact|espeak|pico|robot|festival|eSpeak/i.test(nm))s-=34;
      if(v.localService)s-=6;
      if(v.default)s-=2;
      return s;
    }
    var best=null,bs=-1;
    list.forEach(function(v){var s=score(v);if(s>bs){bs=s;best=v}});
    return best;
  }
  function clean(t){
    var s=String(t||''),out='',i,c,ch;
    for(i=0;i<s.length;i++){
      c=s.charCodeAt(i);ch=s.charAt(i);
      if(c===0xFE0F||(c>=0x2190&&c<=0x2BFF)||(c>=0x2300&&c<=0x27BF)||(c>=0xD800&&c<=0xDFFF)){out+=' ';continue}
      if('*_`#>|'.indexOf(ch)>-1){out+=' ';continue}
      if(c===10||c===13||c===9||c===32){if(out.charAt(out.length-1)!==' ')out+=' ';continue}
      out+=ch;
    }
    return out.replace(/  +/g,' ').trim();
  }
  function stopSpeak(){
    try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
    try{if(typeof musDuck==='function')musDuck(false)}catch(e){}
    curU=null;
  }
  window.rexStop=stopSpeak;
  function speak(text){
    if(!CFG.vox||!window.speechSynthesis)return;
    if(INROUND)return;
    var t=clean(text);if(!t)return;
    stopSpeak();
    try{
      var u=new SpeechSynthesisUtterance(t);
      var ar=isAr(t);
      var v=pickVoice(ar);
      if(v){u.voice=v;u.lang=v.lang||(ar?'ar-EG':'en-US')}else{u.lang=ar?'ar-EG':'en-US'}
      if(ar&&u.lang&&u.lang.indexOf('ar')!==0)u.lang='ar-EG';
      u.rate=ar?0.98:1;u.pitch=ar?1:1.02;u.volume=1;
      u.onstart=function(){try{if(typeof musDuck==='function')musDuck(true)}catch(e){}};
      u.onend=function(){try{if(typeof musDuck==='function')musDuck(false)}catch(e){}if(curU===u)curU=null};
      u.onerror=function(){try{if(typeof musDuck==='function')musDuck(false)}catch(e){}if(curU===u)curU=null};
      curU=u;
      speechSynthesis.speak(u);
    }catch(e){}
  }
  var origMsg=window.hbMsg;
  window.hbMsg=function(t,u,typing){
    return origMsg?origMsg.apply(this,arguments):null;
  };
  window.rexSpeakDevice=function(t){try{var s0=CFG.vox;CFG.vox=true;speak(t);CFG.vox=s0}catch(e){}};
  window.rexStopDevice=stopSpeak;
  try{
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')stopSpeak()});
    new MutationObserver(function(){
      if(!document.getElementById('chat')&&curU)stopSpeak();
    }).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  var INROUND=false,muteT=null;
  function applyMute(target){
    clearInterval(muteT);
    var start=(typeof window.MUSMUTE==='number')?window.MUSMUTE:1,t0=Date.now(),dur=320;
    muteT=setInterval(function(){
      var k=Math.min(1,(Date.now()-t0)/dur);
      window.MUSMUTE=start+(target-start)*k;
      try{if(window.musPlay)window.musPlay()}catch(e){}
      if(k>=1)clearInterval(muteT);
    },40);
  }
  function setRound(on){
    on=!!on;
    if(INROUND===on)return;
    INROUND=on;
    applyMute(on?0:1);
    if(on)stopSpeak();
  }
  window.rexInRound=function(){return INROUND};
  ['bombStart','gwStart','oopsStart','milStart','olStartGame','start'].forEach(function(n){
    var f=window[n];
    if(typeof f!=='function')return;
    window[n]=function(){setRound(true);return f.apply(this,arguments)};
  });
  ['gwEnd','milEnd','home','toHome'].forEach(function(n){
    var f=window[n];
    if(typeof f!=='function')return;
    window[n]=function(){setRound(false);return f.apply(this,arguments)};
  });
  try{window.shopApply()}catch(e){}
})();
