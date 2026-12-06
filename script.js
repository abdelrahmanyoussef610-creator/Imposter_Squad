
/* ===== اللغة / Language ===== */
let LANG4='en';try{const sl=localStorage.getItem('lang');LANG4=(sl==='ar'||sl==='en'||sl==='fr'||sl==='de')?sl:'en'}catch(e){}
let LANG=(LANG4==='ar')?'ar':'en';
/* ===== الإعدادات ===== */
const CFG={sound:true,vib:true,q:'high',anim:'full'};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('cfg')||'{}'))}catch(e){}
try{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')==='light'?'light':'dark')}catch(e){document.documentElement.setAttribute('data-theme','dark')}
const STK={oops:{c:0,b:0},gw:{c:0,b:0}};
try{const x=JSON.parse(localStorage.getItem('streak')||'{}');['oops','gw'].forEach(k=>{if(x[k])Object.assign(STK[k],{c:+x[k].c||0,b:+x[k].b||0})})}catch(e){}
function stkRec(k,win){const s=STK[k],prev=s.c;if(win){s.c++;if(s.c>s.b)s.b=s.c}else s.c=0;try{localStorage.setItem('streak',JSON.stringify(STK))}catch(e){}return{c:s.c,b:s.b,prev,win}}
const stkBadge=k=>`<div class="stk">🔥 سلسلة الانتصارات ضد الكمبيوتر: <b>${STK[k].c}</b> · الأفضل: <b>${STK[k].b}</b></div>`;
const stkMsg=r=>r.win?`🔥 ${r.c} انتصارات متتالية`:(r.prev>0?`انقطعت السلسلة (كانت ${r.prev})`:'ابدأ سلسلة جديدة');
const cfgSave=()=>{try{localStorage.setItem('cfg',JSON.stringify(CFG))}catch(e){}};
function applyCfg(){const c=document.documentElement.classList;if(!c)return;c.toggle('q-low',CFG.q==='low');c.toggle('q-mid',CFG.q==='mid');c.toggle('a-off',CFG.anim==='off');c.toggle('a-lite',CFG.anim==='lite')}
const SOCIAL={tiktok:'https://www.tiktok.com/@imposter_squad?_r=1&_t=ZS-9BdGWYalzMn',facebook:'https://www.facebook.com/share/1HZ45QFBfY/'};
const vib=p=>{if(CFG.vib&&typeof navigator!=='undefined'&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};

/* ===== الكوينز 🪙 ===== */
const COINK='coinsv2';
const coinEnc=n=>{try{return btoa(encodeURIComponent('IS\u2022'+n+'\u2022'+String(n).split('').reverse().join('')))}catch(e){return ''}};
const coinDec=s=>{try{const p=decodeURIComponent(atob(s)).split('\u2022');if(p.length===3&&p[0]==='IS'&&p[1]===p[2].split('').reverse().join('')){const n=parseInt(p[1],10);if(Number.isFinite(n)&&n>=0&&n<=9999999)return n}}catch(e){}return null};
let COINS=0;try{const d=coinDec(localStorage.getItem(COINK)||'');COINS=d===null?Math.max(0,parseInt(localStorage.getItem('coins')||'0',10)||0):d}catch(e){}
const COIN_WIN=10,COIN_ASK=20,COIN_CARD=20,COIN_AD=40,COIN_SKIP=40;
function coinSave(){try{localStorage.setItem(COINK,coinEnc(COINS));localStorage.removeItem('coins')}catch(e){}}
function coinRefresh(){['coinn','coinn2','coinf'].forEach(i=>{const e=document.getElementById(i);if(e)e.textContent=COINS})}
function coinFloat(){try{
  let f=document.getElementById('coinfl');
  if(!f){f=document.createElement('div');f.id='coinfl';f.setAttribute('aria-label','الكوينز');
    f.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);inset-inline-end:12px;z-index:60;background:#F4C542;color:#3B2F47;font-weight:800;font-size:14px;padding:5px 12px;border-radius:999px;box-shadow:0 2px 0 rgba(0,0,0,.25);pointer-events:none';
    f.innerHTML='🪙 <b id="coinf"></b>';document.body.appendChild(f)}
  const own=document.getElementById('coinb')||document.getElementById('coinn2')||document.getElementById('splash')||document.querySelector('.hm-welcome');
  f.style.display=own?'none':'block';coinRefresh();
}catch(e){}}
function coinToast(t){try{const d=document.createElement('div');d.textContent=trT(t);d.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);background:#3B2F47;color:#FFD54A;font-weight:800;padding:10px 18px;border-radius:999px;z-index:99;box-shadow:0 6px 20px rgba(0,0,0,.35);pointer-events:none;font-size:16px;max-width:90vw;text-align:center;transition:opacity .4s';document.body.appendChild(d);setTimeout(()=>{d.style.opacity='0'},1900);setTimeout(()=>d.remove(),2400)}catch(e){}}
function coinAdd(n){COINS=Math.min(9999999,COINS+n);coinSave();coinRefresh();coinToast('+'+n+' 🪙');fbSave();return n}
function coinSpend(n){if(COINS<n){coinToast('محتاج '+n+' كوين 🪙 — معاك '+COINS);return false}COINS-=n;coinSave();coinRefresh();fbSave();return true}
const PZ_OPEN='pz_open',PZ_BUY='pz_buy';
const TESTMODE=/[?&]t=1(&|$)/.test(location.search||'');
async function prizeClaim(kind){
  try{
    if(TESTMODE)return;
    const key=kind==='buy'?PZ_BUY:PZ_OPEN;
    if(localStorage.getItem(key))return;
    const path=kind==='buy'?'first-buy-claim':'first-claim';
    const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
    const to=ctl?setTimeout(()=>{try{ctl.abort()}catch(e){}},4000):null;
    const r=await fetch('https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:ctl?ctl.signal:undefined});
    if(to)clearTimeout(to);
    if(!r||!r.ok)return;
    let d=null;try{d=await r.json()}catch(e){d=null}
    localStorage.setItem(key,'1');
    if(d&&d.claimed){
      coinAdd(600);
      const ar=LANG!=='en';
      coinToast(kind==='buy'
        ?(ar?'🎉 أنت أول واحد في العالم يشتري من المحل! +600 🪙':'🎉 You are the first person in the world to buy from the shop! +600 🪙')
        :(ar?'🎉 أنت أول واحد في العالم يفتح اللعبة! +600 🪙':'🎉 You are the first person in the world to open the game! +600 🪙'));
    }
  }catch(e){}
}
function coinTop(){
  return `<button class="chip2" id="coinb" onclick="shopOpen()" aria-label="الكوينز" style="font-weight:800;background:#F4C542;color:#3B2F47;border-color:#F4C542">🪙 <b id="coinn">${COINS}</b></button>`;
}

/* ===== تسجيل الدخول بجوجل + حفظ الكوينز على أي جهاز (Firebase Auth + Firestore) ===== */
const FB_CFG={apiKey:"AIzaSyAFGhG7g4_MZ0MXZivDMBLYXi0VFqkh-YE",authDomain:"imposter-squad-7f29a.firebaseapp.com",projectId:"imposter-squad-7f29a",storageBucket:"imposter-squad-7f29a.firebasestorage.app",messagingSenderId:"137104694730",appId:"1:137104694730:web:f4cfbd4978ddee993bc333"};
let FB=null,FBAUTH=null,FBDB=null,FBBUSY=false,FBERR='';
const GICON='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.5-4.2 6.6-10.3 6.6-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.6-5.9c-2 1.4-4.7 2.4-7.6 2.4-6.4 0-11.7-3.7-13.6-8.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
function fbUser(){try{return (FBAUTH&&FBAUTH.currentUser)||null}catch(e){return null}}
function fbLoad(tag){return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://www.gstatic.com/firebasejs/10.12.2/'+tag+'.js';sc.async=true;sc.onload=()=>res();sc.onerror=()=>rej(new Error('load '+tag));document.head.appendChild(sc)})}
async function fbReady(){
  if(FB)return FB;
  await fbLoad('firebase-app-compat');
  await fbLoad('firebase-auth-compat');
  await fbLoad('firebase-firestore-compat');
  FB=firebase.initializeApp(FB_CFG);FBAUTH=firebase.auth();FBDB=firebase.firestore();try{FBAUTH.onAuthStateChanged(u=>{fbSync(u)})}catch(e){};return FB;
}
function fbWire(){
  fbReady().then(()=>{FBAUTH.onAuthStateChanged(u=>{fbSync(u)})}).catch(()=>{});
}
function fbMaybe(){try{if(localStorage.getItem('fbw')==='1')fbWire()}catch(e){}}
function inFrame(){try{return window.top!==window.self}catch(e){return true}}
function openStandalone(){try{window.open(SITE_STANDALONE,'_blank','noopener')}catch(e){try{location.href=SITE_STANDALONE}catch(_){}}}
const SITE_STANDALONE='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';
function signInHelp(){
  const en=LANG==='en';
  V(`<h2>${en?'Sign in with Google':'تسجيل الدخول بجوجل'}</h2>
  <p class="m">${en?'Google sign-in does not work inside the game frame. Open the game in its own tab and sign in there — your coins will still be there when you come back.':'تسجيل الدخول بجوجل مش شغال جوه إطار اللعبة. افتح اللعبة في تاب لوحدها وسجّل الدخول هناك — كوينزك هتفضل زي ما هي لما ترجع.'}</p>
  ${btn(en?'Open the game in its own tab':'افتح اللعبة في تاب لوحدها','openStandalone()','bl')}
  ${back(en?'Back':'رجوع','toHome()')}`);
}
async function fbSignIn(){
  if(FBBUSY)return;FBBUSY=true;FBERR='';
  try{
    if(inFrame()){signInHelp();return}
    await fbReady();
    const p=new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({prompt:'select_account'});
    await FBAUTH.signInWithPopup(p);
    try{localStorage.setItem('fbw','1');localStorage.setItem('authpick','google')}catch(e){}
    if(document.querySelector('.hm'))home();
    coinToast(LANG==='en'?'Signed in':'تم تسجيل الدخول');
  }catch(e){
    FBERR=(e&&e.code)||'';
    const msg=String((e&&e.message)||'');
    if(FBERR==='auth/popup-closed-by-user'||FBERR==='auth/cancelled-popup-request')return;
    if(/initial state|sessionStorage|storage-partition|redirect/i.test(msg+FBERR)){signInHelp();return}
    coinToast(LANG==='en'?'Could not sign in right now — try again':'مش قادر أسجل الدخول دلوقتي — جرّب تاني');
  }
  finally{FBBUSY=false}
}
async function fbSignOut(){try{await fbReady();await FBAUTH.signOut()}catch(e){}try{localStorage.removeItem('fbw')}catch(e){}if(document.querySelector('.hm'))home();coinToast('تم تسجيل الخروج')}
async function fbSync(u){
  try{
    if(!u){return}
    const ref=FBDB.collection('users').doc(u.uid);
    const snap=await ref.get();
    const remote=snap.exists?(parseInt(snap.data().coins,10)||0):null;
    if(remote!==null&&remote>COINS){COINS=remote;coinSave();coinRefresh()}
    else if(remote===null||COINS>remote){await ref.set({coins:COINS,name:u.displayName||'',updated:Date.now()},{merge:true})}
    coinFloat();
    if(document.querySelector('.hm'))home();
  }catch(e){}
}
function fbSave(){
  const u=fbUser();if(!u||!FBDB)return;
  try{FBDB.collection('users').doc(u.uid).set({coins:COINS,name:u.displayName||'',updated:Date.now()},{merge:true}).catch(()=>{})}catch(e){}
}

/* ===== شاشة أول زيارة: جوجل أو ضيف ===== */
const AUTHPICK='authpick';
function authPick(){try{return localStorage.getItem(AUTHPICK)||''}catch(e){return ''}}
function setAuthPick(v){try{localStorage.setItem(AUTHPICK,v)}catch(e){}}
function welcome(){
  V.h=1;
  V(`<div class="hm-welcome"><div class="hmw-lang" dir="ltr"><button class="chip2 ${LANG4==='en'?'on':''}" onclick="setLangW('en')">English</button><button class="chip2 ${LANG4==='fr'?'on':''}" onclick="setLangW('fr')">Français</button><button class="chip2 ${LANG4==='de'?'on':''}" onclick="setLangW('de')">Deutsch</button><button class="chip2 ${LANG4==='ar'?'on':''}" onclick="setLangW('ar')">العربية</button></div>
  <div class="hmw-art">${DET}</div><h1>Imposter Squad</h1><p class="m">العب مع صحابك من أي مكان</p>
  <button class="hmw-g" onclick="pickGoogle()">${GICON}<b>المتابعة بجوجل</b></button>
  <button class="hmw-guest" onclick="pickGuest()">العب كضيف</button>
  <p class="m s">الكوينز بتتحفظ على أي جهاز لما تسجل دخول</p></div>`);
  try{const f=document.getElementById('coinfl');if(f)f.style.display='none'}catch(e){}
}
function setLangW(l){LANG4=(l==='ar'||l==='fr'||l==='de'||l==='en')?l:'en';LANG=(LANG4==='ar')?'ar':'en';try{localStorage.setItem('lang',LANG4)}catch(e){}applyDir();welcome()}
function pickGuest(){setAuthPick('guest');home()}
async function pickGoogle(){await fbSignIn();if(fbUser()){setAuthPick('google');home()}}
function acctChip(){
  const u=fbUser();
  if(u)return `<button class="hm-acct on" onclick="acctOpen()" aria-label="الحساب">${u.photoURL?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:'<b>👤</b>'}</button>`;
  return `<button class="hm-acct" onclick="fbSignIn()" aria-label="دخول بجوجل">${GICON}<b>دخول</b></button>`;
}
function acctOpen(){
  const u=fbUser();
  V(`<h2>الحساب</h2>`+(u?`<p style="font-weight:800">${esc(u.displayName||'')}</p><p class="m s">${esc(u.email||'')}</p><p class="m">الكوينز متزامنة: <b>${COINS}</b> 🪙</p>${btn('تسجيل الخروج','fbSignOut()')}`:`<p class="m">سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز</p>${btn('دخول بجوجل','fbSignIn()','bl')}`)+back('رجوع','toHome()'));
}
function coinInfo(){
  V(`<div class='mtro' style='font-size:64px'>🪙</div><h1 id='coinn2'>${COINS}</h1><h2>الكوينز</h2>
  <p class='m'>اكسب <b>${COIN_WIN}</b> كوين مع كل دور تكسبه في أي لعبة</p>
  <p class='m'>وكمان <b>${COIN_WIN}</b> كوين لما تكسب مرحلة في خمّن الشخصية</p>
  <p class='m'>🃏 كارت زيادة في Oops (أوفلاين) · <b>${COIN_CARD}</b> كوين</p>
  <p class='m'>❓ سؤال زيادة في خمّن الشخصية (أوفلاين) · <b>${COIN_ASK}</b> كوين</p>
  <p class='m'>🪙 تخطي أي مرحلة في خمّن الشخصية أو المليون · <b>${COIN_SKIP}</b> كوين</p>
  <p class='m'>🎁 مكافأة دخول يومية 30 كوين</p>
  <p class='m'>📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية</p>
  ${btn('📺 شاهد إعلان واكسب '+COIN_AD+' 🪙','coinAd()','g')}
  ${back('رجوع','toHome()')}`);
}
function coinAd(){adReward('earn_coins',()=>coinAdd(COIN_AD))}

/* ===== coin shop: tap the coin counter to open ===== */
const SHOPK='shop1';
const SHOP_ITEMS=[
 {id:'th_sky',k:'theme',p:120,ar:'ثيم سماوي',en:'Sky theme',v:{blue:'#0EA5E9',navy:'#123A5A'}},
 {id:'th_sunset',k:'theme',p:120,ar:'ثيم غروب',en:'Sunset theme',v:{blue:'#E2572B',navy:'#3B2340'}},
 {id:'th_forest',k:'theme',p:180,ar:'ثيم غابة',en:'Forest theme',v:{blue:'#2E9E4F',navy:'#1E3A2B'}},
 {id:'th_grape',k:'theme',p:225,ar:'ثيم عنبي',en:'Grape theme',v:{blue:'#8B5CF6',navy:'#2E2450'}},
 {id:'th_gold',k:'theme',p:300,ar:'ثيم ذهبي',en:'Gold theme',v:{blue:'#C9962B',navy:'#3A2E12'}},
 {id:'th_neon',k:'theme',p:225,ar:'ثيم نيون',en:'Neon theme',v:{blue:'#00E5FF',navy:'#0B0F2B'}},
 {id:'th_sea',k:'theme',p:180,ar:'ثيم البحر',en:'Sea theme',v:{blue:'#1FA3A3',navy:'#0D2E3A'}},
 {id:'th_newyear',k:'theme',p:240,ar:'ثيم رأس السنة',en:'New Year theme',v:{blue:'#D4AF37',navy:'#1A0E2E',ny:1}},
 {id:'nc_gold',k:'name',p:225,ar:'اسمك بلون ذهبي',en:'Gold name',v:{c:'#F4C542'}},
 {id:'nc_rose',k:'name',p:120,ar:'اسم وردي',en:'Rose name',v:{c:'#FF6FA5'}},
 {id:'nc_mint',k:'name',p:120,ar:'اسم نعناعي',en:'Mint name',v:{c:'#34D399'}},
 {id:'nc_sky',k:'name',p:120,ar:'اسم سماوي',en:'Sky name',v:{c:'#38BDF8'}},
 {id:'nc_violet',k:'name',p:150,ar:'اسم بنفسجي',en:'Violet name',v:{c:'#A78BFA'}},
 {id:'nc_neon',k:'name',p:180,ar:'اسم نيون',en:'Neon name',v:{c:'#00E5FF'}},
 {id:'nc_gold2',k:'name',p:300,ar:'اسم ذهبي لامع',en:'Shiny gold name',v:{c:'#FFD75E'}},
 {id:'fr_gold',k:'frame',p:180,ar:'إطار ذهبي',en:'Gold frame',v:{c:'#F4C542'}},
 {id:'fr_rose',k:'frame',p:135,ar:'إطار وردي',en:'Rose frame',v:{c:'#FF6FA5'}},
 {id:'fr_mint',k:'frame',p:135,ar:'إطار نعناعي',en:'Mint frame',v:{c:'#34D399'}},
 {id:'fr_neon',k:'frame',p:225,ar:'إطار نيون',en:'Neon frame',v:{c:'#00E5FF'}},
 {id:'fr_newyear',k:'frame',p:270,ar:'إطار رأس السنة',en:'New Year frame',v:{c:'#D4AF37'}},
 {id:'cb_night',k:'card',p:120,ar:'ظهر كارت ليلي',en:'Night card back',v:{bg:'#2D3562',fg:'#8FA0FF'}},
 {id:'cb_sand',k:'card',p:120,ar:'ظهر كارت رملي',en:'Sand card back',v:{bg:'#F3E3C3',fg:'#A9803A'}},
 {id:'cb_rose',k:'card',p:150,ar:'ظهر كارت وردي',en:'Rose card back',v:{bg:'#FFD9E6',fg:'#C2557F'}},
 {id:'fx_confetti',k:'fx',p:180,ar:'كونفيتي وقت الفوز',en:'Confetti on win',v:{f:'confetti'}},
 {id:'fx_thunder',k:'fx',p:225,ar:'برق وقت الفوز',en:'Thunder on win',v:{f:'thunder'}},
 {id:'fx_stars',k:'fx',p:270,ar:'نجوم وقت الفوز',en:'Stars on win',v:{f:'stars'}},
 {id:'fx_fireworks',k:'fx',p:300,ar:'ألعاب نارية وقت الفوز',en:'Fireworks on win',v:{f:'fireworks'}},
 {id:'cb_newyear',k:'card',p:210,ar:'ظهر كارت رأس السنة',en:'New Year card back',v:{bg:'#1A0E2E',fg:'#F4C542'}}
];
function shopGet(){let x;try{x=JSON.parse(localStorage.getItem(SHOPK)||'{}')}catch(e){x={}}
  if(!x||typeof x!=='object')x={};x.o=x.o||{};x.eq=x.eq||{};return x}
function shopSave(x){try{localStorage.setItem(SHOPK,JSON.stringify(x))}catch(e){}}
function shopItem(id){return SHOP_ITEMS.find(i=>i.id===id)||null}
function shopEqItem(k){const x=shopGet();return shopItem(x.eq[k]||'')||null}
function shopOwned(id){return !!shopGet().o[id]}
function shopApply(){
  const d=document.documentElement,t=shopEqItem('theme'),n=shopEqItem('name'),f=shopEqItem('frame');
  if(t){d.style.setProperty('--blue',t.v.blue);d.style.setProperty('--navy',t.v.navy)}
  else{d.style.removeProperty('--blue');d.style.removeProperty('--navy')}
  if(n)d.style.setProperty('--nc',n.v.c);else d.style.removeProperty('--nc');
  if(f)d.style.setProperty('--fr',f.v.c);else d.style.removeProperty('--fr');
  try{
    if(t&&t.v&&t.v.ny){d.setAttribute('data-ny','1');if(!document.querySelector('.ny-sky')){var sk=document.createElement('div');sk.className='ny-sky';document.body.appendChild(sk)}}
    else{d.removeAttribute('data-ny');var old=document.querySelector('.ny-sky');if(old)old.remove()}
  }catch(e){}
  myNameTag();
}
function nyCrackle(){
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    for(let i=0;i<5;i++){
      const t0=T+i*0.13+Math.random()*0.05;
      const o=OAC.createOscillator(),g=OAC.createGain();
      o.type='triangle';o.frequency.setValueAtTime(900+Math.random()*700,t0);o.frequency.exponentialRampToValueAtTime(180,t0+0.16);
      g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.06,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.2);
      o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+0.22);
    }
  }catch(e){}
}
function nyOn(){try{const t=shopEqItem('theme');return !!(t&&t.v&&t.v.ny)}catch(e){return false}}
function nyLeft(){
  const now=new Date(),y=now.getFullYear();
  let t=new Date(y+1,0,1,0,0,0);
  if(now.getMonth()===0&&now.getDate()===1)return null;
  const ms=t-now,d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000);
  return {d,h,m};
}
function nySplash(){
  if(!nyOn())return '';
  const en=LANG==='en',r=nyLeft();
  if(!r)return `<div class="ny-splash"><b>🎉 ${en?'Happy New Year!':'كل سنة وأنت طيب!'}</b><small>${en?'New year, new rounds of Imposter Squad':'سنة جديدة وجولات جديدة'}</small></div>`;
  const t=en?`${r.d}d ${r.h}h ${r.m}m`:`${r.d} يوم ${r.h} ساعة ${r.m} دقيقة`;
  return `<div class="ny-splash"><b>🎆 ${en?'New Year in':'رأس السنة بعد'} ${t}</b><small>${en?'Fireworks, confetti and a gold frame are waiting in the shop':'ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل'}</small></div>`;
}
function shopPrev(id){
  const it=shopItem(id);if(!it)return;
  const d=document.documentElement;
  try{
    if(it.k==='theme'){d.style.setProperty('--blue',it.v.blue);d.style.setProperty('--navy',it.v.navy);
      if(it.v.ny){d.setAttribute('data-ny','1');if(!document.querySelector('.ny-sky')){const sk=document.createElement('div');sk.className='ny-sky';document.body.appendChild(sk)}}
      else{d.removeAttribute('data-ny');const o=document.querySelector('.ny-sky');if(o)o.remove()}}
    else if(it.k==='name'){d.style.setProperty('--nc',it.v.c)}
    else if(it.k==='frame'){d.style.setProperty('--fr',it.v.c)}
    else if(it.k==='fx'){const box=document.createElement('div');box.className='winfx winfx-'+it.v.f;let h='';
      if(it.v.f==='fireworks'){const cols=['#F4C542','#FF6FA5','#00E5FF','#FFD75E','#A78BFA'];
        for(let b=0;b<4;b++){const cx=(12+Math.random()*76).toFixed(1),cy=(14+Math.random()*45).toFixed(1),col=cols[b%cols.length];
          for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2,r=60+Math.random()*70;
            h+=`<i style="--c:${col};--d:1.2s;--tx:${(Math.cos(a)*r).toFixed(0)}px;--ty:${(Math.sin(a)*r).toFixed(0)}px;left:${cx}%;top:${cy}%"></i>`}}}
      else if(it.v.f==='confetti'){for(let i=0;i<40;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:1.2s;--c:hsl(${(Math.random()*360)|0} 90% 60%)"></i>`}}
      else if(it.v.f==='stars'){for(let i=0;i<26;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:1.2s;--s:16px">★</i>`}}
      else{h='<b>⚡</b>'}
      box.innerHTML=h;document.body.appendChild(box);setTimeout(()=>{try{box.remove()}catch(e){}},2400);
      if(it.v.f==='fireworks')try{nyCrackle()}catch(e){}}
    else if(it.k==='card'){coinToast((LANG==='en'?'Preview: ':'معاينة: ')+(LANG==='en'?it.en:it.ar))}
  }catch(e){}
  setTimeout(()=>{try{shopApply()}catch(e){}},4000);
}
function winReward(){try{winFx()}catch(e){}coinAdd(COIN_WIN)}
function winFx(){
  let it=null;try{it=shopEqItem('fx')}catch(e){}
  if(!it||!it.v||!it.v.f)return;
  const f=it.v.f;
  const box=document.createElement('div');box.className='winfx winfx-'+f;
  let h='';
  if(f==='confetti'){for(let i=0;i<40;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:${(0.9+Math.random()*1.1).toFixed(2)}s;--t:${(-20-Math.random()*40)|0}deg;--c:hsl(${(Math.random()*360)|0} 90% 60%)"></i>`}}
  else if(f==='stars'){for(let i=0;i<26;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:${(0.8+Math.random()*1.2).toFixed(2)}s;--s:${(10+Math.random()*18)|0}px">★</i>`}}
  else if(f==='fireworks'){const cols=['#F4C542','#FF6FA5','#00E5FF','#FFD75E','#A78BFA'];
    for(let b=0;b<4;b++){const cx=(12+Math.random()*76).toFixed(1),cy=(14+Math.random()*45).toFixed(1),col=cols[b%cols.length],dl=(b*0.28).toFixed(2);
      for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2,r=60+Math.random()*70;
        h+=`<i style="--c:${col};--d:${(1.1+Math.random()*0.5).toFixed(2)}s;--tx:${(Math.cos(a)*r).toFixed(0)}px;--ty:${(Math.sin(a)*r).toFixed(0)}px;left:${cx}%;top:${cy}%;animation-delay:${dl}s"></i>`}}
    try{nyCrackle()}catch(e){}
  }
  else{h='<b>⚡</b>'}
  box.innerHTML=h;
  document.body.appendChild(box);
  setTimeout(()=>{try{box.remove()}catch(e){}},2600);
}
function myName(){const u=fbUser();if(u&&u.displayName&&String(u.displayName).trim())return u.displayName;try{const o=olSaved();if(o&&String(o).trim())return String(o)}catch(e){}try{const g=localStorage.getItem('pname');if(g&&String(g).trim())return String(g)}catch(e){}return ''}
function nameTagChip(){
  let n='';try{n=myName()||''}catch(e){}
  n=nmOk(n)||nmLabel();
  let f=null;try{f=shopEqItem('frame')}catch(e){}
  const ring=f?'box-shadow:0 0 0 2px '+f.v.c+';':'';
  return `<span class="chip2 nmchip" style="font-weight:800;${ring}">${esc(String(n).slice(0,12))}</span>`;
}
function shopPreviewName(){try{const n=myName();if(n&&n.trim())return n}catch(e){}
 try{if(typeof olSaved==='function'){const o=olSaved();if(o&&String(o).trim())return String(o)}}catch(e){}
 return LANG==='en'?'Your name':'اسمك'}
/* ===== Catherine note: one-time message shown to specific player names =====
   Edit REXNOTE.names or REXNOTE.text to change who sees it and what it says.
   Set REXNOTE.on=false to switch it off. To show it again on a device,
   clear the isq_rexnote_seen key in localStorage. */
const REXNOTE={on:true,names:['فانتازي','محمد محمد'],text:'Delete the application.',key:'isq_rexnote_seen'};
function rexNoteSeen(){try{const a=JSON.parse(localStorage.getItem(REXNOTE.key)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function rexNoteCheck(){
  try{
    if(!REXNOTE.on)return;
    const n=String(myName()||'').trim();if(!n)return;
    if(REXNOTE.names.map(function(x){return String(x).trim()}).indexOf(n)<0)return;
    if(rexNoteSeen().indexOf(n)>=0)return;
    setTimeout(function(){rexNoteShow(n)},450);
  }catch(e){}
}
function rexNoteShow(n){
  try{
    if(document.getElementById('rexnote'))return;
    const ar=LANG!=='en';
    const d=document.createElement('div');
    d.id='rexnote';d.className='rxn';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    d.innerHTML='<div class="rxnb"><div class="rxnt">'+esc(REXNOTE.text)+'</div><button class="b bl" id="rxnok">'+(ar?'تمام':'OK')+'</button></div>';
    document.body.appendChild(d);
    const done=function(){try{const s=rexNoteSeen();if(s.indexOf(n)<0){s.push(n);localStorage.setItem(REXNOTE.key,JSON.stringify(s))}}catch(e){};try{d.remove()}catch(e){}};
    const ok=d.querySelector('#rxnok');if(ok)ok.onclick=done;
    d.addEventListener('click',function(e){if(e.target===d)done()});
  }catch(e){}
}
function myNameTag(){
  const n=myName();if(!n||!n.trim()||n.trim().length<3)return;
  try{
    const root=document.getElementById('app')||document.body;
    if(!root)return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),hits=[];
    while(w.nextNode()){const t=w.currentNode;if(t.nodeValue&&t.nodeValue.indexOf(n)>-1&&!(t.parentElement&&t.parentElement.classList&&t.parentElement.classList.contains('nc')))hits.push(t)}
    hits.forEach(t=>{
      const parts=t.nodeValue.split(n);if(parts.length<2)return;
      const frag=document.createDocumentFragment();
      parts.forEach((p,i)=>{if(p)frag.appendChild(document.createTextNode(p));if(i<parts.length-1){const sp=document.createElement('span');sp.className='nc';sp.textContent=n;try{if(shopEqItem('frame'))sp.setAttribute('data-fr','1')}catch(e){}frag.appendChild(sp)}});
      t.parentNode.replaceChild(frag,t);
    });
  }catch(e){}
}
function shopBuy(id){
  const it=shopItem(id);if(!it)return;
  const x=shopGet();
  if(x.o[id]){shopEquip(id);return}
  if(!coinSpend(it.p))return;
  x.o[id]=1;x.eq[it.k]=id;shopSave(x);shopApply();obeep(880,.25);setTimeout(()=>prizeClaim('buy'),400);coinToast('🛍️ '+(LANG==='en'?'Bought: ':'اشتريت: ')+(LANG==='en'?it.en:it.ar));
  shopOpen();
}
function shopEquip(id){
  const it=shopItem(id);if(!it)return;
  const x=shopGet();if(!x.o[id])return;
  x.eq[it.k]=x.eq[it.k]===id?'':id;shopSave(x);shopApply();obeep(660,.15);shopOpen();
}
function shopRow(it){
  const en=LANG==='en',x=shopGet(),own=!!x.o[it.id],eq=x.eq[it.k]===it.id;
  const label=en?it.en:it.ar;
  const act=eq?`<button class="b" style="padding:6px 14px;font-size:13px;background:#2E9E4F;color:#fff;border-color:#2E9E4F" onclick="shopEquip('${it.id}')">${en?'equipped ✔ (tap to remove)':'مفعّل ✔ (اضغط عشان تشيله)'}</button>`:own?`<button class="b" style="padding:6px 14px;font-size:13px" onclick="shopEquip('${it.id}')">${en?'equip':'تفعيل'}</button>`:`<button class="b g" style="padding:6px 14px;font-size:13px" onclick="shopBuy('${it.id}')">${it.p} 🪙</button>`;
  return `<div class="dchr" style="align-items:center"><span class="dchn">${label}</span><button class="b" style="padding:6px 10px;font-size:13px;margin-inline-end:6px" onclick="shopPrev('${it.id}')" aria-label="${en?'Preview':'معاينة'}">👁</button>${act}</div>`;
}
function shopOpen(){
  const en=LANG==='en',sec=(k,ic,t)=>`<div class="dchc" style="margin-bottom:12px"><div class="dchh" style="margin-bottom:4px"><span>${ic} ${t}</span></div>${SHOP_ITEMS.filter(i=>i.k===k).map(shopRow).join('')}</div>`;
  V(`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 6px">
    <button class="chip2" onclick="toHome()" aria-label="${en?'Back':'رجوع'}" style="font-size:18px;padding:8px 14px">←</button>
    <div style="text-align:center;line-height:1.15"><b id='coinn2' style="font-size:26px">${COINS} 🪙</b><div class="m s" style="margin-top:2px">${en?'your balance':'رصيدك'}</div></div>
    <span style="width:40px"></span>
  </div>
  <h2 style="margin:6px 0 10px">🛍️ ${en?'Coin shop':'محل الكوينز'}</h2>
  ${storeOn()?`<div class="dchc" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px"><div><div style="font-weight:800;font-size:15px">🪙 ${en?'Need more coins?':'محتاج كوينز أكتر؟'}</div><div class="m s">${en?'Buy a pack in the store':'اشتري باكيت من المتجر'}</div></div><button class="b bl" style="padding:8px 16px;font-size:14px" onclick="storeOpen()">${en?'See packs':'شوف الباكيتات'}</button></div>`:''}
  <div class="dchc" id="dchbox" style="margin-bottom:10px">${dchInner()}</div>
  <div class="dchc" style="margin-bottom:10px;display:flex;align-items:center;gap:12px;justify-content:center">
    <span style="width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--surf);box-shadow:0 0 0 3px var(--fr,transparent);font-size:20px">👤</span>
    <span class="nc" style="font-weight:800;font-size:17px">${esc(shopPreviewName())}</span>
  </div>
  <p class='m s' style='margin-bottom:10px'>${en?'Spend your coins on themes and cosmetics. Tap again to unequip.':'اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.'}</p>
  ${sec('theme','🎨',en?'Themes':'الثيمات')}${sec('name','🔤',en?'Name colors':'ألوان الاسم')}${sec('frame','🖼️',en?'Avatar frames':'إطارات الصورة')}${sec('card','🃏',en?'Card backs (Oops)':'ظهور الكروت (Oops)')}${sec('fx','✨',en?'Win effects':'تأثيرات الفوز')}
  ${btn(en?'How to earn coins':'إزاي أكسب كوينز؟','coinInfo()')}`);
}

/* ===== coin store: buy coins with real money =====
   Nothing here takes money while STORE_LIVE is false: the shop card and the
   store page stay hidden, and the buy buttons are disabled "coming soon".
   Turn STORE_LIVE on only after the payment account is connected and a real
   purchase has been tested end to end. Prices live in STORE_PACKS. */
const STORE_LIVE=false;
const STORE_PACKS=[
  {id:'c200',coins:200,price:50},
  {id:'c450',coins:450,price:100},
  {id:'c1000',coins:1000,price:200},
  {id:'c2200',coins:2200,price:400,tag:1},
  {id:'c5000',coins:5000,price:800}
];
function storeOn(){try{return STORE_LIVE||/[?&]store=1(&|$)/.test(location.search||'')}catch(e){return STORE_LIVE}}
function storePackCard(p){
  const en=LANG==='en';
  const price=en?('EGP '+p.price):(p.price+' جنيه مصري');
  const tag=p.tag?`<span style="position:absolute;inset-inline-end:8px;top:-9px;background:#F4C542;color:#3B2F47;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px">${en?'best value':'أفضل قيمة'}</span>`:'';
  const act=STORE_LIVE
    ?`<button class="b bl" style="padding:8px 12px;font-size:14px;width:100%" onclick="storeBuy('${p.id}')">${en?'Buy':'اشتري'}</button>`
    :`<button class="b" style="padding:8px 12px;font-size:14px;width:100%;opacity:.55;cursor:default" disabled aria-disabled="true">${en?'Coming soon':'قريبًا'}</button>`;
  return `<div class="dchc" style="margin:0;padding:12px 10px;text-align:center;position:relative">${tag}
    <div style="font-size:24px;line-height:1.1">🪙</div>
    <div style="font-weight:800;font-size:21px;margin:2px 0 0">${p.coins.toLocaleString('en-US')}</div>
    <div class="m s" style="margin-bottom:8px">${en?'coins':'كوين'}</div>
    <div style="font-weight:800;font-size:15px;margin-bottom:8px">${price}</div>
    ${act}</div>`;
}
function storeBuy(id){
  /* payment is not connected yet: never grant coins or show a success here */
  if(!STORE_LIVE){coinToast(LANG==='en'?'Buying is not open yet':'الشراء لسه مش مفتوح');return}
  return;
}
function storeOpen(){
  const en=LANG==='en';
  const note=STORE_LIVE?'':
    `<div class="dchc" style="background:#F4C542;border-color:#F4C542;color:#3B2F47;font-weight:800;font-size:14px;line-height:1.6;text-align:center">${en?'Buying is not open yet. Coming very soon.':'الشراء لسه مش مفتوح. قريب جدًا.'}</div>`;
  V(`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 6px">
    <button class="chip2" onclick="shopOpen()" aria-label="${en?'Back':'رجوع'}" style="font-size:18px;padding:8px 14px">←</button>
    <div style="text-align:center;line-height:1.15"><b id='coinn2' style="font-size:26px">${COINS} 🪙</b><div class="m s" style="margin-top:2px">${en?'your balance':'رصيدك'}</div></div>
    <span style="width:40px"></span>
  </div>
  <h2 style="margin:6px 0 4px">🪙 ${en?'More coins':'كوينز أكتر'}</h2>
  <p class="m s" style="margin-bottom:10px">${en?'Pick a pack and the coins land on your account right away. Prices are in Egyptian pounds (EGP).':'اختار باكيت والكوينز بتنزل على حسابك على طول. الأسعار بالجنيه المصري (EGP).'}</p>
  ${note}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">${STORE_PACKS.map(storePackCard).join('')}</div>
  <p class="m s">${en?'Coins are saved to the account you are signed in with, and they never expire.':'الكوينز بتتحفظ على الحساب اللي مسجّل بيه، ومش بتنتهي.'}</p>
  ${back(en?'Back to the coin shop':'رجوع لمحل الكوينز','shopOpen()')}`);
}

/* ===== المكافأة اليومية 🎁 ===== */
const DAILYK='dailyb2',COIN_DAILY=30;
const dstr=o=>{const t=new Date();t.setDate(t.getDate()-(o||0));return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
function dailyGet(){try{const x=JSON.parse(localStorage.getItem(DAILYK)||'{}');return{d:String(x.d||''),s:+x.s||0}}catch(e){return{d:'',s:0}}}
function dailyDue(){return dailyGet().d!==dstr(0)}
function dailyNextStreak(){const g=dailyGet();return (g.d===dstr(0)||g.d===dstr(1))?g.s+1:1}
function dailyAmt(){return COIN_DAILY}
function dailyBar(){
  if(!dailyDue())return '';
  const en=LANG==='en',s=dailyNextStreak();
  return `<button class="b g" id="dlyslot" onclick="dailyClaim()" style="background:#F4C542;color:#3B2F47;border-color:#F4C542;font-weight:800;margin-bottom:10px">🎁 ${en?'Daily gift':'مكافأة يومية'}: ${dailyAmt()} 🪙${s>1?` · 🔥 ${s} ${en?'days':'يوم'}`:''}</button>`;
}
function dailyClaim(){
  if(!dailyDue())return;
  const s=dailyNextStreak(),amt=dailyAmt();
  try{localStorage.setItem(DAILYK,JSON.stringify({d:dstr(0),s}))}catch(e){}
  coinAdd(amt);obeep(880,.3);
  try{const el=document.getElementById('dlyslot');if(el)el.remove()}catch(e){}
}

/* ===== daily challenges: 3 challenges, new set every day, reset at local midnight ===== */
const DCHK='dch1';
const DCH_POOL=[
 {id:'imp',type:'imp',goal:3,coin:25,ar:'العب 3 جولات إمبوستر',en:'Play 3 Imposter rounds'},
 {id:'bomb',type:'bomb',goal:3,coin:20,ar:'العب 3 جولات قنبلة',en:'Play 3 Bomb rounds'},
 {id:'gw',type:'gw_win',goal:2,coin:30,ar:'اكسب جولتين خمّن الشخصية',en:'Win 2 Guess the Character rounds'},
 {id:'oops',type:'oops_win',goal:2,coin:30,ar:'اكسب جولتين Oops',en:'Win 2 Oops rounds'},
 {id:'mil',type:'mil_win',goal:1,coin:25,ar:'اكسب جولة المليون',en:'Win a Millionaire round'},
 {id:'online',type:'online',goal:1,coin:40,ar:'اكسب جولة أونلاين',en:'Win an online round'},
 {id:'ask',type:'ask',goal:2,coin:10,ar:'اسأل كاثرين سؤالين',en:'Ask Catherine 2 questions'}
];
function dchSeed(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h||1}
function dchToday(){
  const pool=DCH_POOL.slice(),pick=[];let s=dchSeed(dstr(0));
  while(pick.length<3&&pool.length){s=(s*1103515245+12345)>>>0;pick.push(pool.splice(s%pool.length,1)[0])}
  return pick;
}
function dchGet(){let x;try{x=JSON.parse(localStorage.getItem(DCHK)||'{}')}catch(e){x={}}
  if(!x||x.d!==dstr(0))x={d:dstr(0),p:{},c:{}};
  return x;
}
function dchSave(x){try{localStorage.setItem(DCHK,JSON.stringify(x))}catch(e){}}
function dchAdd(type){
  const x=dchGet();let hit=false;
  dchToday().forEach(c=>{
    if(c.type!==type||x.c[c.id])return;
    const cur=+x.p[c.id]||0;if(cur>=c.goal)return;
    x.p[c.id]=cur+1;hit=true;
    if(x.p[c.id]>=c.goal){x.c[c.id]=1;
      setTimeout(()=>{coinAdd(c.coin);coinToast('🎯 '+(LANG==='en'?'Challenge done: ':'تحدي مكتمل: ')+(LANG==='en'?c.en:c.ar)+' +'+c.coin+' 🪙')},350)}
  });
  if(hit){dchSave(x);dchRender()}
}
function dchInner(){
  const x=dchGet(),en=LANG==='en';
  return `<div class="dchh"><span>🎯 ${en?'Today challenges':'تحديات اليوم'}</span><small>${en?'new set every day':'بتتغير كل يوم'}</small></div>`+
   dchToday().map(c=>{const v=Math.min(c.goal,+x.p[c.id]||0),done=!!x.c[c.id];
     return `<div class="dchr"><span class="dchn">${done?'✅':(v>0?'🔸':'▫️')} ${esc(en?c.en:c.ar)}</span><span class="dchp">${done?(en?'done':'خلص'):v+'/'+c.goal} · +${c.coin} 🪙</span></div>`}).join('');
}
function dchRender(){const e=document.getElementById('dchbox');if(e)e.innerHTML=dchInner()}
function dchCard(){return `<div class="dchc" id="dchbox">${dchInner()}</div>`}

/* ===== إعلانات H5 Games Ads (إعلانات المكافأة) =====
   حط الـ Publisher ID بتاعك في ADS.client. ADS.test=true لوضع التجربة (شيله قبل النشر). */
const ADS={client:'ca-pub-8682422749659743',test:false,busy:false};
let ADGAME=false;
function adSlotSync(){try{const s=document.getElementById('ad-slot-bottom');if(!s)return;const show=!ADGAME&&!ADS.hid;s.style.display=show?'':'none';s.setAttribute('data-hid',show?'0':'1')}catch(e){}}
function adFill(){try{const s=document.getElementById('ad-slot-bottom');if(!s)return;const o=s.querySelector('ins.adsbygoogle');if(o){const n=o.cloneNode(false);n.removeAttribute('data-ad-status');o.parentNode.replaceChild(n,o)};(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}}
window.adsbygoogle=window.adsbygoogle||[];
window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o)};
ADS.ready=!/X{6,}/.test(ADS.client);
(function(){try{
  if(!ADS.ready||document.querySelector('script[data-ad-client],script[src*="adsbygoogle.js"]'))return;
  const s=document.createElement('script');s.async=true;s.setAttribute('data-ad-client',ADS.client);
  if(ADS.test)s.setAttribute('data-adbreak-test','on');
  s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
  document.head.appendChild(s);
}catch(e){}})();
try{adConfig({preloadAdBreaks:'on',sound:CFG.sound?'on':'off'})}catch(e){}
function adReward(name,onReward){
  if(ADS.busy)return;
  if(!ADS.ready){coinToast('الإعلانات مش متفعّلة');return}
  ADS.busy=true;
  let shown=false,viewed=false,dismissed=false,done=false,paid=false,snd=CFG.sound;
  const end=()=>{done=true;ADS.busy=false;clearTimeout(w);CFG.sound=snd};
  /* long safety net only: it releases the button and never pays without adViewed */
  const w=setTimeout(()=>{if(!done){end();coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}},120000);
  try{
    adBreak({
      type:'reward',name:name,
      beforeAd:()=>{shown=true;snd=CFG.sound;CFG.sound=false},
      afterAd:()=>{CFG.sound=snd},
      beforeReward:show=>{show()},
      adDismissed:()=>{dismissed=true},
      adViewed:()=>{viewed=true;if(!paid){paid=true;try{onReward()}catch(e){}}},
      adBreakDone:()=>{
        if(done)return;end();
        if(!paid){if(dismissed)coinToast('لازم تكمّل الإعلان للآخر عشان تاخد المكافأة');else coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}
      }
    });
  }catch(e){end();coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}
}
const EN={
'من سيربح المليون':'Who Wants to Be a Millionaire','المليون':'Millionaire','جاوب صح، اجمع أكتر، واوصل للمليون!':'Answer right, earn more, and reach the million!','المواضيع':'Topics','الصعوبة':'Difficulty','عدد الأسئلة لكل لاعب':'Questions per player','📈 متدرج (من عادي لاكستريم)':'📈 Ladder (normal to extreme)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Hard','🔴 اكستريم':'🔴 Extreme','ثقافة عامة':'General knowledge','كورة':'Football','أعلام الدول':'Country flags','أضف لاعب واحد على الأقل':'Add at least one player','جاهز':'Ready','التالي':'Next','النتيجة النهائية':'Final results','إجابة صحيحة!':'Correct!','إجابة غلط':'Wrong answer','انتهى الوقت!':"Time's up!",'خمّن الدولة من العلم':'Guess the country from the flag','محدش جاوب صح المرة دي':'Nobody got one right this time','فازوا!':'win!','فاز!':'wins!','تغيير الإعدادات':'Change settings','أعطِ الهاتف إلى':'Hand the phone to',
'في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'On your turn draw a card, then tap the glowing pawn you want to move. If only one move is possible it plays by itself.',
'اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!':"Pick a character, ask about your opponent's character, and flip away the faces that don't match. First to guess it wins!",
'اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!':"Draw cards and move your pawns around the board. Send opponents' pawns home. First to get every pawn into the castle wins!",
'الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت':"Slides: land on the first tile of a slide that isn't your color and you slide to its end; any pawn on it goes home",
'بدّل مكان بيدقك مع بيدق لخصم على المسار':"Swap your pawn's place with an opponent's pawn on the track",
'اختار بيدقًا لخصم على المسار وارجّعه للبيت':"Pick an opponent's pawn on the track and send it home",
'لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.':"Landing on an opponent's pawn sends it home. You can't land on your own pawn, and pawns in the lane and castle are safe.",
'البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'A pawn goes one lap around the board, then enters its colored castle lane',
'ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'then the castle. You must reach the castle with the exact count.',
'استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.':"Use the answers to remove characters that don't match.",
'تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Move forward, or bring a pawn out of home to the start tile',
'بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار':"Swap your pawn with an opponent's pawn, both on the track",
'لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'If no move is possible with the card, the turn passes automatically.',
'أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'First to bring all three pawns to the castle wins.',
'اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.':"Ask questions to learn your opponent's character traits.",
'اضغط على الشخصية اللي تظن إنها شخصية خصمك':"Tap the character you think is your opponent's",
'أعطِ الموبايل له، وما حدش يبص على الشاشة':"Hand the phone over and don't peek at the screen",
'اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Pick one or more types, or Random for all types',
'أول واحد يخمّن شخصية خصمه يكسب اللعبة.':"First to guess the opponent's character wins.",
'تقدّم بأي بيدق على المسار أو في الممر':'Move any pawn on the track or in the lane',
'اسأل سؤال عشان تعرف مواصفات شخصية خصمك':"Ask a question to learn your opponent's traits",
'لو مقفول: الامبوستر بيشوف':'If off: the imposter sees',
'اضغط على القنبلة لتمريرها للي بعدك':'Tap the bomb to pass it on',
'اللاعب التاني يبعد عينه عن الشاشة':'The other player looks away',
'اتكشف بالتصويت':'Caught by the vote','نجا من التصويت':'Survived the vote',
'تلعبوا بالتناوب مع عقارب الساعة.':'Take turns clockwise.',
'رجّع بيدق لخصم من المسار للبيت':"Send an opponent's pawn from the track home",
'لا توجد حركة متاحة بهذا الكارت':'No move available with this card',
'اختار شخصيتك في بداية اللعبة.':'Choose your character at the start of the game.',
'اضغط على الكروت في المنتصف':'Tap the cards in the middle',
'أو أخرج بيدقًا من البيت':'or bring a pawn out of home',
'ارجع للخلف ببيدق على المسار':'Move back with a pawn on the track',
'للخلف ببيدق على المسار':'back with a pawn on the track',
'مش من البيت ولا الممر':'not from home or the lane',
'الامبوستر ياخد كلمة مختلفة':'The imposter gets a different word',
'الامبوستر نجا من التصويت':'The imposter survived the vote',
'كام كمبيوتر ضدك؟':'How many computers?','كام لاعب؟':'How many players?',
'اذكر لاعب في الدوري الإيطالي':'Name a Serie A player','اذكر نادي في الدوري الإسباني':'Name a La Liga club','اذكر دولة فازت بكأس العالم':'Name a World Cup winner','اذكر نادي في الدوري المصري':'Name an Egyptian league club','اذكر ماركة مشروبات غازية':'Name a soft drink brand','اذكر أكلة بتتعمل بالأرز':'Name a dish made with rice','اذكر فيلم له أجزاء كتير':'Name a movie with many sequels','اذكر لاعب في ريال مدريد':'Name a Real Madrid player','اذكر فيلم كوميدي مصري':'Name an Egyptian comedy','اذكر مطعم وجبات سريعة':'Name a fast food restaurant','اذكر فيلم لأحمد حلمي':'Name an Ahmed Helmy movie','اذكر لاعب بيلبس رقم':'Name a player who wears number','اذكر فيلم أنيميشن':'Name an animated movie','اذكر فيلم رومانسي':'Name a romantic movie','اذكر لاعب برازيلي':'Name a Brazilian player','اذكر مسلسل رمضاني':'Name a Ramadan series','اذكر نادي إنجليزي':'Name an English club','اذكر أكلة بتتشوى':'Name a grilled dish','اذكر شخصية كرتون':'Name a cartoon character','اذكر ممثل أمريكي':'Name an American actor','اذكر ممثلة مصرية':'Name an Egyptian actress','اذكر أكلة مصرية':'Name an Egyptian dish','اذكر فاكهة صيفي':'Name a summer fruit','اذكر مخرج مشهور':'Name a famous director','اذكر مدرب مشهور':'Name a famous coach','اذكر ملعب مشهور':'Name a famous stadium','اذكر نوع حلويات':'Name a type of dessert','اذكر نوع مكرونة':'Name a type of pasta','اذكر أكلة شارع':'Name a street food','اذكر حارس مرمى':'Name a goalkeeper','اذكر خضار ورقي':'Name a leafy vegetable','اذكر فيلم أكشن':'Name an action movie','اذكر لاعب مصري':'Name an Egyptian player','اذكر فيلم رعب':'Name a horror movie','اذكر نوع جبنة':'Name a type of cheese','اذكر نوع عصير':'Name a type of juice',
'لاعب جديد':'New player','تعديل الاسم':'Edit name','الامبوستر يختار الكلمة':'The imposter picks the word','محتاج لاعبين على الأقل':'Need at least two players','لاعبين على الأقل':'players at least','محتاج':'Need',
'الكمبيوتر':'Computer','كمبيوتر':'Computer','الامبوستر عرف الكلمة':'The imposter got the word','الامبوستر مخمّنش صح':'The imposter guessed wrong','كلمة الامبوستر كانت:':"The imposter's word was:",'اختار أنواع الأسئلة':'Choose question types','أعطِ الموبايل للاعب':'Hand the phone to player','صعبة، غيّر السؤال':'Too hard, change it','وأرجع بيدقًا للبيت':'and sent a pawn home','اكتب الاسم الأول':'Enter a name first','حركة واحدة متاحة':'only one move available','الكمبيوتر بيفكر…':'The computer is thinking…','بيادق في «البيت»':'pawns in "Home"','ودخل ممر القلعة':'and entered the castle lane','أعطِ الهاتف إلى':'Hand the phone to','ابدأ بسحب كارت':'Start by drawing a card','الاسم ده موجود':'Name already exists','إخفاء والتالي':'Hide & next','اختار شخصيتك':'Choose your character','القطرة الملونة':'the colored drop','الصوت: شغال':'Sound: on','الصوت: مقفول':'Sound: off','القنبلة فرقعت!':'The bomb exploded!','الكمبيوتر سأل:':'The computer asked:','رجوع للرئيسية':'Back to home','سحبت':'drew','سحب':'drew','اختار شخصيتك!':'Choose your character!','تأكيد التخمين':'Confirm guess','تبديل':'Swap','ضربة':'Hit','عدد اللاعبين':'Number of players','إعادة اللعب':'Play again','ابدأ اللعبة':'Start game','الامبوستر هو':'The imposter is','تغيير الفئة':'Change category','خانة واحدة':'1 tile','خانتين':'2 tiles','خانات':'tiles','خانة':'tiles','خمّن الشخصية':'Guess Who','دورك':'Your turn','دور':'Turn:','شاكك في مين؟':'Who do you suspect?','وبدّل المكان':'and swapped places','إنهاء الدور':'End turn','اختار الفئة':'Choose a category','اعرض كلمتي':'Show my word','الدور على':'Turn:','اللي اتخمّن':'Guessed','كسبت':'won','كسب':'won','ونزل زحليقة':'and took a slide','ووصل القلعة':'and reached the castle','اسم اللاعب':'Player name','الإعدادات':'Settings','موسيقى الخلفية':'Background music','الموسيقى':'Music','العب تاني':'Play again','تخمّن إنها':'Guess it is','خانات آمنة':'safe tiles','خصمك اختار':'Opponent chose','سوبر ماركت':'Supermarket','فزت':'won','فاز':'won','كرة القدم':'Football','كل الأنواع':'all types','لاعب جديد':'New player','التصويت ·':'Voting ·','بأي بيدق':'with any pawn','تخمين غلط':'wrong guess','حتى بيدقك':'even yours','دور جديد':'New round','أنت برّه':'You are out','السعودية':'Saudi Arabia','القائمة':'Menu','اللاعبين':'Players','تخمين صح':'correct guess','كيف تلعب':'How to play','لكل لاعب':'Each player has','أفلام':'Movies','أكلات':'Food','إسبانيا':'Spain','إيطاليا':'Italy','الأحمر':'Red','الأخضر':'Green','الأزرق':'Blue','الأصفر':'Yellow','التالي':'Next','العب ضد':'Play vs','القنبلة':'Bomb','الكلمة:':'Word:','تقدّم':'Move','حيوانات':'Animals','عشوائي':'Random','لاعبين':'players','للخلف':'Back','أمريكا':'USA','ارجع':'Move back','السؤال':'Question','الفئة:':'Category:','الكروت':'Cards','اللاعب':'Player','النقاط':'Points','تعديل':'Edit','عشوائي':'Random','لاعب':'Player','مستشفى':'Hospital','موسيقي':'Musician','أماكن':'Places','أنت':'You','إغلاق':'Close','إلغاء':'Cancel','الصين':'China','العب':'Play','الهند':'India','بيتزا':'Pizza','تأكيد':'Confirm','تمام!':'Done!','تمام':'OK','جاهز':'Ready','خسران':'loses','خمّنت':'You guessed','دلفين':'Dolphin','زرافة':'Giraffe','سوريا':'Syria','شخصية':'character','فرنسا':'France','كافيه':'Cafe','محامي':'Lawyer','مدرسة':'School','مهندس':'Engineer','ميكس':'Mix','نودلز':'Noodles','وظائف':'Jobs','أيوه':'Yes','اسأل':'Ask','برجر':'Burger','حصان':'Horse','حفظ':'Save','خروج':'Exit','خمّن':'Guess','رجوع':'Back','سوشي':'Sushi','شاطئ':'Beach','شرطي':'Police officer','صديق':'a friend','طباخ':'Chef','طبيب':'Doctor','طيار':'Pilot','فندق':'Hotel','كشري':'Koshary','لوحة':'board','مدرس':'Teacher','مطار':'Airport','أسد':'Lion','أكل':'Food','بن':'Ben','تم':'Done','حذف':'Delete','خطأ':'Wrong','دول':'Countries','فيل':'Elephant','قطة':'Cat','كلب':'Dog','مصر':'Egypt','مول':'Mall','نمر':'Tiger','لا':'No','من':'of','اضغط عشان تبدأ':'Tap to start','في':'in',
'ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar',
'لون البشرة':'Skin tone','الجنس':'Gender','لون العين':'Eye color','إكسسوارات':'Accessories','طول الشعر':'Hair length','لون الشعر':'Hair color','اللحية':'Facial hair','فاتح':'Light','وسط':'Medium','غامق':'Dark','ولد':'Boy','بنت':'Girl','بني':'Brown','أزرق':'Blue','أخضر':'Green','نظارة':'Glasses','قبعة':'Hat','حلق':'Earrings','لا يوجد':'None','أصلع':'Bald','قصير':'Short','طويل':'Long','أسود':'Black','أشقر':'Blonde','أحمر':'Red','رمادي':'Gray','شنب':'Mustache','لحية':'Beard',
'اختار':'Choose','اختار شخصيتك:':'Choose your character:','اسأل أسئلة':'Ask questions','كام':'How many','تحتاج':'Need','على الأقل':'at least','ضدك':'against you','اللي':'that','الشخصية':'character','أنت +':'You +','خصمك':'opponent','الدور':'turn','الدور على:':'Turn:','دور ':'Turn:'
};
Object.assign(EN,{'ورجع للبيت 🏠':'and went back home 🏠','ولو عدّى البداية بيرجع للبيت':'if it passes the start it goes back home','الوضع الداكن':'Dark mode','سأل:':'asked:','المستوى':'Level','اختار المستوى':'Choose level','عادي':'Normal','صعب':'Hard','اكستريم':'Extreme','دور الكمبيوتر':"Computer's turn",'الكمبيوتر بيفكر…':'Computer is thinking…','الكمبيوتر بيخمّن…':'Computer is guessing…','الكمبيوتر بيسأل:':'Computer asks:','الكمبيوتر بيشيل الشخصيات المستبعدة…':'Computer is eliminating characters…','الكمبيوتر خلّص دوره':'Computer finished its turn'});
delete EN['دور '];delete EN['الدور على:'];delete EN['اختار شخصيتك:'];
Object.assign(EN,{'الجودة (الدقة)':'Quality (Resolution)','الحركة (الفريمات)':'Motion (Frames)','الصوت':'Sound','الاهتزاز':'Vibration','شغال':'On','مقفول':'Off','عالية':'High','متوسطة':'Medium','منخفضة':'Low','كاملة · 60':'Full · 60','خفيفة · 30':'Light · 30','بدون':'None','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'Vibration only works on phones that support it. Low quality and light motion save battery and run smoother on weak devices.'});
Object.assign(EN,{'تابعنا':'Follow us','تيك توك':'TikTok','فيسبوك':'Facebook'});
Object.assign(EN,{'سلسلة الانتصارات ضد الكمبيوتر':'Win streak vs Computer','الأفضل':'Best','انتصارات متتالية':'wins in a row','انقطعت السلسلة':'Streak broken','ابدأ سلسلة جديدة':'Start a new streak'});
Object.assign(EN,{'اختار الوضع':'Choose mode','المراحل':'Levels','مرحلة':'levels','كلاسيك':'Classic','المرحلة':'Level','زعيم المرحلة':'Boss level','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Beat a level to unlock the next one','مبتدئ':'Beginner','متوسط':'Intermediate','محترف':'Pro','خبير':'Expert','أسطورة':'Legend','الزعيم بيبدأ بميزة':'The boss starts with an advantage','الكمبيوتر بيبدأ بميزة':'The computer starts with an advantage','شخصيات مستبعدة من البداية':'characters already ruled out','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'The boss never slips up and guesses as soon as it is sure','ابدأ':'Start','المرحلة التالية':'Next level','حاول تاني':'Try again','هزمت الزعيم!':'You beat the boss!','خلصت كل المراحل!':'You beat all the levels!','فتحت المرحلة':'You unlocked level','خلصت':'completed'});
Object.assign(EN,{'🎁 مكافأة يومية:':'🎁 Daily bonus:','🎁 مكافأة دخول يومية 30 كوين':'🎁 Daily login bonus: 30 coins',' يوم':' day','📺 شاهد إعلان واكسب':'📺 Watch an ad and earn','الكوينز':'Coins','كوين':'coins','معاك':'you have','اكسب':'Earn','وكمان':'Plus','مع كل دور تكسبه في أي لعبة':'for every round you win in any game','لما تكسب مرحلة في خمّن الشخصية':'when you win a level in Guess the Character','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Extra card in Oops (offline)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Extra question in Guess the Character (offline)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Watch an ad to skip a level in Guess the Character','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Watch an ad to skip this level','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Ads are not available right now, try again later','الإعلانات مش متفعّلة':'Ads are not enabled','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Watch the whole ad to get the reward','تم تخطي المرحلة':'Skipped level','🪙 كارت زيادة':'🪙 Extra card','🪙 سؤال زيادة':'🪙 Extra question','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Extra card active — you will draw another card after this one','🃏 اسحب كارت الزيادة':'🃏 Draw your extra card','كارت زيادة! اسحب كارت تاني':'Extra card! Draw again'});
Object.assign(EN,{'أونلاين':'Online','العب الامبوستر مع صحابك من أي مكان':'Play Imposter with friends from anywhere','اسمك':'Your name','إنشاء غرفة':'Create room','أو انضم لغرفة':'or join a room','كود الغرفة':'Room code','انضم':'Join','اكتب اسمك الأول':'Enter your name first','اكتب كود الغرفة (5 حروف)':'Enter the 5-character room code','بيتم إنشاء الغرفة…':'Creating room…','بيتم الاتصال…':'Connecting…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Cannot reach the server — check your internet','الغرفة مش موجودة أو مفيش اتصال':'Room not found or no connection','الغرفة مش موجودة':'Room not found','اللعبة بدأت بالفعل':'The game has already started','الغرفة مليانة':'The room is full','انقطع الاتصال':'Disconnected','غرفة':'Room','لاعبين':'players','📋 نسخ الرابط':'📋 Copy link','تم نسخ الرابط ✔':'Link copied ✔','(أنت)':'(you)','مستني الهوست يبدأ التصويت':'Waiting for the host to start voting','مستني الهوست':'Waiting for the host','مستني الباقي…':'Waiting for the others…','جاهز ✔':'Ready ✔','إخفاء':'Hide','يسأل':'asks','ابدأ التصويت':'Start voting','اتصوّت ✔ — مستني الباقي':'Vote cast ✔ — waiting for the others','مستني':'Waiting for','يختار الكلمة':'to pick the word','الامبوستر نجا من التصويت':'The imposter survived the vote','الامبوستر كان:':'The imposter was:','رجوع للوبي':'Back to lobby','إلغاء الجولة':'Cancel round','الامبوستر خرج من الغرفة — الجولة اتلغت':'The imposter left the room — round cancelled','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Fewer than 3 players — round cancelled','شارك الكود مع صحابك':'Share the code with your friends','الهوست بيختار الفئة':'The host picks the category','الامبوستر هو':'The imposter is'});
Object.assign(EN,{'لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'The group spy game for your crew (Imposter Squad): play online or on the same phone, free with no download, and enjoy Bomb, Guess the Character and Millionaire with your friends.'});
Object.assign(EN,{'الإمبوستر':'the Imposter'});
Object.assign(EN,{'العب مع صحابك من أي مكان':'Play with friends from anywhere','اللعبة':'Game','اللعبة:':'Game:','العب مع صديق':'Play with a friend','على نفس الجهاز':'On the same device','عدد الأسئلة':'Number of questions','لاعب خرج — اللعبة اتلغت':'A player left — game cancelled','تأكيد التخمين':'Confirm guess','جاوبوا':'answered','اختار شخصيتك':'Choose your character'});
Object.assign(EN,{'دخول':'Sign in','تسجيل الخروج':'Sign out','الحساب':'Account','الكوينز متزامنة':'Coins synced','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Sign in with Google so your coins follow you to any device','دخول بجوجل':'Sign in with Google','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Could not sign in right now — try again','تم تسجيل الدخول':'Signed in','تم تسجيل الخروج':'Signed out'});
Object.assign(EN,{'المتابعة بجوجل':'Continue with Google','العب كضيف':'Play as guest','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Your coins follow you to any device when you sign in'});
Object.assign(EN,{'تسريحة الشعر':'Hair style','كيرلي':'Curly','كعكة':'Bun','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','كمبيوتر':'Computer','مساعدة':'Help','اسأل عن اللعبة…':'Ask about the game…','أرسل':'Send','الجديد':'News','الإشعارات':'Notifications','مفيش إشعارات جديدة 🎉':'No new notifications 🎉','بقى أونلاين 🟢':'is online 🟢','إيه الجديد':'What is new','🔔 الإشعارات':'🔔 Notifications','مساعد اللعبة':'Game helper','يجاوب عن اللعبة بس':'Answers about the game only','رسائل جديدة':'New messages'});
Object.assign(EN,{'كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Ask me about the game or anything else','رسالة صوتية':'Voice message','ابعت لصحابك':'Send to your friends'});
Object.assign(EN,{'مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Could not reach the host. Your network is probably blocking the direct connection between the devices. Try the same Wi-Fi or another network (still trying…)','لسه بيحاول يتصل بصاحب الغرفة…':'Still trying to reach the host…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Room not found. Check the code and make sure the host is still in the room'});
const FRM={'من سيربح المليون':'Qui veut gagner des millions','المليون':'Le Million','جاوب صح، اجمع أكتر، واوصل للمليون!':'Réponds juste, gagne plus, et atteins le million !','المواضيع':'Thèmes','الصعوبة':'Difficulté','عدد الأسئلة لكل لاعب':'Questions par joueur','📈 متدرج (من عادي لاكستريم)':'📈 Progressif (normal à extrême)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Difficile','🔴 اكستريم':'🔴 Extrême','ثقافة عامة':'Culture générale','كورة':'Football','أعلام الدول':'Drapeaux','أضف لاعب واحد على الأقل':'Ajoute au moins un joueur','جاهز':'Prêt','التالي':'Suivant','النتيجة النهائية':'Résultats finaux','إجابة صحيحة!':'Bonne réponse !','إجابة غلط':'Mauvaise réponse','خمّن الدولة من العلم':'Devine le pays d\'après le drapeau','محدش جاوب صح المرة دي':'Personne n\'a trouvé cette fois','فازوا!':'gagnent !','فاز!':'gagne !','تغيير الإعدادات':'Changer les réglages','أعطِ الهاتف إلى':'Passe le téléphone à','في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'À ton tour, tire une carte, puis touche le pion allumé que tu veux déplacer. S\'il n\'y a qu\'un seul coup possible, il se joue tout seul.','البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'Un pion fait un tour du plateau, puis entre dans l\'allée colorée de son château','ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'puis le château. Il faut atteindre le château avec le compte exact.','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Avance, ou sors un pion de la maison vers la case de départ','لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'Si aucun coup n\'est possible avec la carte, le tour passe automatiquement.','أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'Le premier à amener ses trois pions au château gagne.','اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Choisis un ou plusieurs types, ou Aléatoire pour tous','تقدّم بأي بيدق على المسار أو في الممر':'Avance avec n\'importe quel pion sur la piste ou dans l\'allée','لو مقفول: الامبوستر بيشوف':'Si c\'est coupé : l\'imposteur voit','اضغط على القنبلة لتمريرها للي بعدك':'Touche la bombe pour la passer au suivant','اللاعب التاني يبعد عينه عن الشاشة':'L\'autre joueur détourne les yeux','اتكشف بالتصويت':'Démasqué au vote','نجا من التصويت':'A survécu au vote','تلعبوا بالتناوب مع عقارب الساعة.':'Vous jouez chacun votre tour dans le sens des aiguilles d\'une montre.','لا توجد حركة متاحة بهذا الكارت':'Aucun coup possible avec cette carte','اختار شخصيتك في بداية اللعبة.':'Choisis ton personnage au début de la partie.','اضغط على الكروت في المنتصف':'Touche les cartes au milieu','أو أخرج بيدقًا من البيت':'ou sors un pion de la maison','ارجع للخلف ببيدق على المسار':'Recule avec un pion sur la piste','للخلف ببيدق على المسار':'en arrière avec un pion sur la piste','مش من البيت ولا الممر':'ni de la maison ni de l\'allée','الامبوستر ياخد كلمة مختلفة':'L\'imposteur reçoit un mot différent','الامبوستر نجا من التصويت':'L\'imposteur a survécu au vote','كام كمبيوتر ضدك؟':'Combien d\'ordinateurs ?','كام لاعب؟':'Combien de joueurs ?','اذكر لاعب في الدوري الإيطالي':'Cite un joueur de Serie A','اذكر نادي في الدوري الإسباني':'Cite un club de Liga','اذكر دولة فازت بكأس العالم':'Cite un pays qui a gagné la Coupe du monde','اذكر نادي في الدوري المصري':'Cite un club du championnat égyptien','اذكر ماركة مشروبات غازية':'Cite une marque de soda','اذكر أكلة بتتعمل بالأرز':'Cite un plat à base de riz','اذكر فيلم له أجزاء كتير':'Cite un film avec beaucoup de suites','اذكر لاعب في ريال مدريد':'Cite un joueur du Real Madrid','اذكر فيلم كوميدي مصري':'Cite une comédie égyptienne','اذكر مطعم وجبات سريعة':'Cite un fast-food','اذكر فيلم لأحمد حلمي':'Cite un film d\'Ahmed Helmy','اذكر لاعب بيلبس رقم':'Cite un joueur qui porte le numéro','اذكر فيلم أنيميشن':'Cite un film d\'animation','اذكر فيلم رومانسي':'Cite un film romantique','اذكر لاعب برازيلي':'Cite un joueur brésilien','اذكر مسلسل رمضاني':'Cite une série du Ramadan','اذكر نادي إنجليزي':'Cite un club anglais','اذكر أكلة بتتشوى':'Cite un plat grillé','اذكر شخصية كرتون':'Cite un personnage de dessin animé','اذكر ممثل أمريكي':'Cite un acteur américain','اذكر ممثلة مصرية':'Cite une actrice égyptienne','اذكر أكلة مصرية':'Cite un plat égyptien','اذكر فاكهة صيفي':'Cite un fruit d\'été','اذكر مخرج مشهور':'Cite un réalisateur célèbre','اذكر مدرب مشهور':'Cite un entraîneur célèbre','اذكر ملعب مشهور':'Cite un stade célèbre','اذكر نوع حلويات':'Cite un type de dessert','اذكر نوع مكرونة':'Cite un type de pâtes','اذكر أكلة شارع':'Cite un plat de rue','اذكر حارس مرمى':'Cite un gardien de but','اذكر خضار ورقي':'Cite un légume vert','اذكر فيلم أكشن':'Cite un film d\'action','اذكر لاعب مصري':'Cite un joueur égyptien','اذكر فيلم رعب':'Cite un film d\'horreur','اذكر نوع جبنة':'Cite un type de fromage','اذكر نوع عصير':'Cite un jus','لاعب جديد':'Nouveau joueur','تعديل الاسم':'Modifier le nom','الامبوستر يختار الكلمة':'L\'imposteur choisit le mot','محتاج لاعبين على الأقل':'Il faut au moins deux joueurs','لاعبين على الأقل':'joueurs au minimum','محتاج':'Il faut','الكمبيوتر':'Ordinateur','كمبيوتر':'ordinateur','الامبوستر عرف الكلمة':'L\'imposteur a trouvé le mot','الامبوستر مخمّنش صح':'L\'imposteur n\'a pas trouvé','اختار أنواع الأسئلة':'Choisis les types de questions','أعطِ الموبايل للاعب':'Passe le téléphone au joueur','صعبة، غيّر السؤال':'Trop dur, change de question','وأرجع بيدقًا للبيت':'et a renvoyé un pion à la maison','اكتب الاسم الأول':'Écris d\'abord un nom','حركة واحدة متاحة':'un seul coup possible','الكمبيوتر بيفكر…':'L\'ordinateur réfléchit…','بيادق في «البيت»':'pions dans la « maison »','ودخل ممر القلعة':'et est entré dans l\'allée du château','أعطِ الهاتف إلى':'Passe le téléphone à','ابدأ بسحب كارت':'Commence par tirer une carte','الاسم ده موجود':'Ce nom existe déjà','إخفاء والتالي':'Cacher et suivant','اختار شخصيتك':'Choisis ton personnage','القطرة الملونة':'la goutte colorée','الصوت: شغال':'Son : activé','الصوت: مقفول':'Son : coupé','القنبلة فرقعت!':'La bombe a explosé !','الكمبيوتر سأل:':'L\'ordinateur a demandé :','رجوع للرئيسية':'Retour à l\'accueil','سحبت':'a tiré','سحب':'a tiré','اختار شخصيتك!':'Choisis ton personnage !','تأكيد التخمين':'Confirmer la réponse','تبديل':'Échanger','ضربة':'Touché','عدد اللاعبين':'Nombre de joueurs','إعادة اللعب':'Rejouer','ابدأ اللعبة':'Commencer la partie','الامبوستر هو':'L\'imposteur est','تغيير الفئة':'Changer de catégorie','خانة واحدة':'1 case','خانتين':'2 cases','خانات':'cases','خانة':'cases','خمّن الشخصية':'Qui est-ce ?','دورك':'À toi','دور':'Tour :','شاكك في مين؟':'Qui soupçonnes-tu ?','وبدّل المكان':'et a échangé les places','إنهاء الدور':'Fin du tour','اختار الفئة':'Choisis une catégorie','اعرض كلمتي':'Voir mon mot','الدور على':'Au tour de','اللي اتخمّن':'Trouvé','كسبت':'a gagné','كسب':'gagne','ونزل زحليقة':'et a pris le toboggan','ووصل القلعة':'et a atteint le château','اسم اللاعب':'Nom du joueur','الإعدادات':'Réglages','موسيقى الخلفية':'Musique de fond','الموسيقى':'Musique','العب تاني':'Rejouer','تخمّن إنها':'Devine que c\'est','خانات آمنة':'cases sûres','خصمك اختار':'L\'adversaire a choisi','سوبر ماركت':'Supermarché','فزت':'gagné','فاز':'gagne','كرة القدم':'Football','كل الأنواع':'tous les types','لاعب جديد':'Nouveau joueur','التصويت ·':'Vote ·','بأي بيدق':'avec n\'importe quel pion','تخمين غلط':'mauvaise réponse','حتى بيدقك':'même le tien','دور جديد':'Nouveau tour','أنت برّه':'Tu es éliminé','السعودية':'Arabie saoudite','القائمة':'Menu','اللاعبين':'Joueurs','تخمين صح':'bonne réponse','كيف تلعب':'Comment jouer','لكل لاعب':'Chaque joueur a','أفلام':'Films','أكلات':'Plats','إسبانيا':'Espagne','إيطاليا':'Italie','الأحمر':'Rouge','الأخضر':'Vert','الأزرق':'Bleu','الأصفر':'Jaune','التالي':'Suivant','العب ضد':'Jouer contre','القنبلة':'La bombe','الكلمة:':'Mot :','تقدّم':'Avancer','حيوانات':'Animaux','عشوائي':'Aléatoire','لاعبين':'joueurs','للخلف':'Reculer','أمريكا':'États-Unis','ارجع':'Recule','السؤال':'Question','الفئة:':'Catégorie :','الكروت':'Cartes','اللاعب':'Joueur','النقاط':'Points','تعديل':'Modifier','عشوائي':'Aléatoire','لاعب':'Joueur','مستشفى':'Hôpital','موسيقي':'Musicien','أماكن':'Lieux','أنت':'Toi','إغلاق':'Fermer','إلغاء':'Annuler','الصين':'Chine','العب':'Jouer','الهند':'Inde','بيتزا':'Pizza','تأكيد':'Confirmer','تمام!':'Parfait !','تمام':'D\'accord','جاهز':'Prêt','خسران':'perd','خمّنت':'Tu as deviné','دلفين':'Dauphin','زرافة':'Girafe','سوريا':'Syrie','شخصية':'personnage','فرنسا':'France','كافيه':'Café','محامي':'Avocat','مدرسة':'École','مهندس':'Ingénieur','ميكس':'Mix','نودلز':'Nouilles','وظائف':'Métiers','أيوه':'Oui','اسأل':'Demander','برجر':'Burger','حصان':'Cheval','حفظ':'Enregistrer','خروج':'Quitter','خمّن':'Deviner','رجوع':'Retour','سوشي':'Sushi','شاطئ':'Plage','شرطي':'Policier','صديق':'un ami','طباخ':'Cuisinier','طبيب':'Médecin','طيار':'Pilote','فندق':'Hôtel','كشري':'Koshary','لوحة':'plateau','مدرس':'Professeur','مطار':'Aéroport','أسد':'Lion','أكل':'Nourriture','بن':'Ben','تم':'Terminé','حذف':'Supprimer','خطأ':'Faux','دول':'Pays','فيل':'Éléphant','قطة':'Chat','كلب':'Chien','مصر':'Égypte','مول':'Centre commercial','نمر':'Tigre','لا':'Non','من':'de','اضغط عشان تبدأ':'Touche pour commencer','في':'dans','ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar','لون البشرة':'Carnation','الجنس':'Genre','لون العين':'Couleur des yeux','إكسسوارات':'Accessoires','طول الشعر':'Longueur des cheveux','لون الشعر':'Couleur des cheveux','اللحية':'Barbe','فاتح':'Clair','وسط':'Moyen','غامق':'Foncé','ولد':'Garçon','بنت':'Fille','بني':'Marron','أزرق':'Bleu','أخضر':'Vert','نظارة':'Lunettes','قبعة':'Chapeau','حلق':'Boucles d\'oreilles','لا يوجد':'Aucun','أصلع':'Chauve','قصير':'Court','طويل':'Long','أسود':'Noir','أشقر':'Blond','أحمر':'Roux','رمادي':'Gris','شنب':'Moustache','لحية':'Barbe','اختار':'Choisir','اختار شخصيتك:':'Choisis ton personnage :','اسأل أسئلة':'Pose des questions','كام':'Combien','تحتاج':'Il faut','على الأقل':'au moins','ضدك':'contre toi','اللي':'qui','الشخصية':'personnage','أنت +':'Toi +','خصمك':'adversaire','الدور':'tour','الدور على:':'Au tour de :','دور ':'Tour '};
const DEM={'من سيربح المليون':'Wer wird Millionär','المليون':'Millionär','جاوب صح، اجمع أكتر، واوصل للمليون!':'Antworte richtig, sammle mehr und erreiche die Million!','المواضيع':'Themen','الصعوبة':'Schwierigkeit','عدد الأسئلة لكل لاعب':'Fragen pro Spieler','📈 متدرج (من عادي لاكستريم)':'📈 Steigend (normal bis extrem)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Schwer','🔴 اكستريم':'🔴 Extrem','ثقافة عامة':'Allgemeinwissen','كورة':'Fußball','أعلام الدول':'Flaggen','أضف لاعب واحد على الأقل':'Füge mindestens einen Spieler hinzu','جاهز':'Bereit','التالي':'Weiter','النتيجة النهائية':'Endergebnis','إجابة صحيحة!':'Richtig!','إجابة غلط':'Falsche Antwort','خمّن الدولة من العلم':'Errate das Land an der Flagge','محدش جاوب صح المرة دي':'Diesmal hat es keiner gewusst','فازوا!':'gewinnen!','فاز!':'gewinnt!','تغيير الإعدادات':'Einstellungen ändern','أعطِ الهاتف إلى':'Gib das Handy an','في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'Zieh zuerst eine Karte und tippe dann die leuchtende Figur an, die du bewegen willst. Gibt es nur einen Zug, läuft er von selbst.','البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'Eine Figur läuft einmal ums Brett und geht dann in die farbige Gasse ihrer Burg','ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'dann die Burg. Du musst die Burg mit der genauen Zahl erreichen.','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Zieh vorwärts oder hol eine Figur aus dem Haus auf das Startfeld','لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'Ist mit der Karte kein Zug möglich, geht der Zug automatisch weiter.','أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'Wer zuerst alle drei Figuren zur Burg bringt, gewinnt.','اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Wähle eine oder mehrere Arten, oder Zufall für alle','تقدّم بأي بيدق على المسار أو في الممر':'Zieh mit einer beliebigen Figur auf der Strecke oder in der Gasse','لو مقفول: الامبوستر بيشوف':'Wenn aus: der Imposter sieht','اضغط على القنبلة لتمريرها للي بعدك':'Tippe die Bombe an, um sie weiterzugeben','اللاعب التاني يبعد عينه عن الشاشة':'Der andere Spieler schaut weg','اتكشف بالتصويت':'Bei der Abstimmung erwischt','نجا من التصويت':'Abstimmung überlebt','تلعبوا بالتناوب مع عقارب الساعة.':'Ihr spielt abwechselnd im Uhrzeigersinn.','لا توجد حركة متاحة بهذا الكارت':'Mit dieser Karte ist kein Zug möglich','اختار شخصيتك في بداية اللعبة.':'Wähle deine Figur am Anfang der Partie.','اضغط على الكروت في المنتصف':'Tippe auf die Karten in der Mitte','أو أخرج بيدقًا من البيت':'oder hol eine Figur aus dem Haus','ارجع للخلف ببيدق على المسار':'Geh mit einer Figur auf der Strecke zurück','للخلف ببيدق على المسار':'zurück mit einer Figur auf der Strecke','مش من البيت ولا الممر':'nicht aus dem Haus oder der Gasse','الامبوستر ياخد كلمة مختلفة':'Der Imposter bekommt ein anderes Wort','الامبوستر نجا من التصويت':'Der Imposter hat die Abstimmung überlebt','كام كمبيوتر ضدك؟':'Wie viele Computer?','كام لاعب؟':'Wie viele Spieler?','اذكر لاعب في الدوري الإيطالي':'Nenne einen Spieler der Serie A','اذكر نادي في الدوري الإسباني':'Nenne einen Verein der La Liga','اذكر دولة فازت بكأس العالم':'Nenne ein Land, das die WM gewonnen hat','اذكر نادي في الدوري المصري':'Nenne einen Verein der ägyptischen Liga','اذكر ماركة مشروبات غازية':'Nenne eine Limonadenmarke','اذكر أكلة بتتعمل بالأرز':'Nenne ein Gericht mit Reis','اذكر فيلم له أجزاء كتير':'Nenne einen Film mit vielen Fortsetzungen','اذكر لاعب في ريال مدريد':'Nenne einen Spieler von Real Madrid','اذكر فيلم كوميدي مصري':'Nenne eine ägyptische Komödie','اذكر مطعم وجبات سريعة':'Nenne einen Fast-Food-Laden','اذكر فيلم لأحمد حلمي':'Nenne einen Film mit Ahmed Helmy','اذكر لاعب بيلبس رقم':'Nenne einen Spieler mit der Nummer','اذكر فيلم أنيميشن':'Nenne einen Animationsfilm','اذكر فيلم رومانسي':'Nenne einen Liebesfilm','اذكر لاعب برازيلي':'Nenne einen brasilianischen Spieler','اذكر مسلسل رمضاني':'Nenne eine Ramadan-Serie','اذكر نادي إنجليزي':'Nenne einen englischen Verein','اذكر أكلة بتتشوى':'Nenne ein Grillgericht','اذكر شخصية كرتون':'Nenne eine Zeichentrickfigur','اذكر ممثل أمريكي':'Nenne einen amerikanischen Schauspieler','اذكر ممثلة مصرية':'Nenne eine ägyptische Schauspielerin','اذكر أكلة مصرية':'Nenne ein ägyptisches Gericht','اذكر فاكهة صيفي':'Nenne eine Sommerfrucht','اذكر مخرج مشهور':'Nenne einen berühmten Regisseur','اذكر مدرب مشهور':'Nenne einen berühmten Trainer','اذكر ملعب مشهور':'Nenne ein berühmtes Stadion','اذكر نوع حلويات':'Nenne eine Nachspeise','اذكر نوع مكرونة':'Nenne eine Nudelsorte','اذكر أكلة شارع':'Nenne Streetfood','اذكر حارس مرمى':'Nenne einen Torwart','اذكر خضار ورقي':'Nenne ein Blattgemüse','اذكر فيلم أكشن':'Nenne einen Actionfilm','اذكر لاعب مصري':'Nenne einen ägyptischen Spieler','اذكر فيلم رعب':'Nenne einen Horrorfilm','اذكر نوع جبنة':'Nenne eine Käsesorte','اذكر نوع عصير':'Nenne eine Saftsorte','لاعب جديد':'Neuer Spieler','تعديل الاسم':'Namen ändern','الامبوستر يختار الكلمة':'Der Imposter wählt das Wort','محتاج لاعبين على الأقل':'Mindestens zwei Spieler nötig','لاعبين على الأقل':'Spieler mindestens','محتاج':'Es fehlen','الكمبيوتر':'Computer','كمبيوتر':'Computer','الامبوستر عرف الكلمة':'Der Imposter hat das Wort erraten','الامبوستر مخمّنش صح':'Der Imposter hat falsch geraten','اختار أنواع الأسئلة':'Wähle die Fragetypen','أعطِ الموبايل للاعب':'Gib das Handy an Spieler','صعبة، غيّر السؤال':'Zu schwer, ändere die Frage','وأرجع بيدقًا للبيت':'und hat eine Figur nach Hause geschickt','اكتب الاسم الأول':'Gib zuerst einen Namen ein','حركة واحدة متاحة':'nur ein Zug möglich','الكمبيوتر بيفكر…':'Der Computer überlegt…','بيادق في «البيت»':'Figuren im „Haus“','ودخل ممر القلعة':'und ist in die Burgengasse gezogen','أعطِ الهاتف إلى':'Gib das Handy an','ابدأ بسحب كارت':'Zieh zuerst eine Karte','الاسم ده موجود':'Dieser Name existiert schon','إخفاء والتالي':'Verbergen & weiter','اختار شخصيتك':'Wähle deine Figur','القطرة الملونة':'der farbige Tropfen','الصوت: شغال':'Ton: an','الصوت: مقفول':'Ton: aus','القنبلة فرقعت!':'Die Bombe ist explodiert!','الكمبيوتر سأل:':'Der Computer fragte:','رجوع للرئيسية':'Zurück zur Startseite','سحبت':'zog','سحب':'zog','اختار شخصيتك!':'Wähle deine Figur!','تأكيد التخمين':'Tipp bestätigen','تبديل':'Tauschen','ضربة':'Treffer','عدد اللاعبين':'Anzahl Spieler','إعادة اللعب':'Nochmal spielen','ابدأ اللعبة':'Spiel starten','الامبوستر هو':'Der Imposter ist','تغيير الفئة':'Kategorie wechseln','خانة واحدة':'1 Feld','خانتين':'2 Felder','خانات':'Felder','خانة':'Felder','خمّن الشخصية':'Wer ist es?','دورك':'Du bist dran','دور':'Zug:','شاكك في مين؟':'Wen verdächtigst du?','وبدّل المكان':'und hat die Plätze getauscht','إنهاء الدور':'Zug beenden','اختار الفئة':'Wähle eine Kategorie','اعرض كلمتي':'Mein Wort zeigen','الدور على':'Dran ist','اللي اتخمّن':'Erraten','كسبت':'hat gewonnen','كسب':'gewinnt','ونزل زحليقة':'und ist die Rutsche gerutscht','ووصل القلعة':'und hat die Burg erreicht','اسم اللاعب':'Spielername','الإعدادات':'Einstellungen','موسيقى الخلفية':'Hintergrundmusik','الموسيقى':'Musik','العب تاني':'Nochmal spielen','تخمّن إنها':'Rate, es ist','خانات آمنة':'sichere Felder','خصمك اختار':'Der Gegner hat gewählt','سوبر ماركت':'Supermarkt','فزت':'gewonnen','فاز':'gewinnt','كرة القدم':'Fußball','كل الأنواع':'alle Arten','لاعب جديد':'Neuer Spieler','التصويت ·':'Abstimmung ·','بأي بيدق':'mit beliebiger Figur','تخمين غلط':'falscher Tipp','حتى بيدقك':'sogar deine','دور جديد':'Neue Runde','أنت برّه':'Du bist raus','السعودية':'Saudi-Arabien','القائمة':'Menü','اللاعبين':'Spieler','تخمين صح':'richtiger Tipp','كيف تلعب':'So wird gespielt','لكل لاعب':'Jeder Spieler hat','أفلام':'Filme','أكلات':'Gerichte','إسبانيا':'Spanien','إيطاليا':'Italien','الأحمر':'Rot','الأخضر':'Grün','الأزرق':'Blau','الأصفر':'Gelb','التالي':'Weiter','العب ضد':'Spielen gegen','القنبلة':'Die Bombe','الكلمة:':'Wort:','تقدّم':'Vorwärts','حيوانات':'Tiere','عشوائي':'Zufall','لاعبين':'Spieler','للخلف':'Zurück','أمريكا':'USA','ارجع':'Geh zurück','السؤال':'Frage','الفئة:':'Kategorie:','الكروت':'Karten','اللاعب':'Spieler','النقاط':'Punkte','تعديل':'Ändern','عشوائي':'Zufall','لاعب':'Spieler','مستشفى':'Krankenhaus','موسيقي':'Musiker','أماكن':'Orte','أنت':'Du','إغلاق':'Schließen','إلغاء':'Abbrechen','الصين':'China','العب':'Spielen','الهند':'Indien','بيتزا':'Pizza','تأكيد':'Bestätigen','تمام!':'Fertig!','تمام':'OK','جاهز':'Bereit','خسران':'verliert','خمّنت':'Du hast geraten','دلفين':'Delfin','زرافة':'Giraffe','سوريا':'Syrien','شخصية':'Figur','فرنسا':'Frankreich','كافيه':'Café','محامي':'Anwalt','مدرسة':'Schule','مهندس':'Ingenieur','ميكس':'Mix','نودلز':'Nudeln','وظائف':'Berufe','أيوه':'Ja','اسأل':'Fragen','برجر':'Burger','حصان':'Pferd','حفظ':'Speichern','خروج':'Beenden','خمّن':'Raten','رجوع':'Zurück','سوشي':'Sushi','شاطئ':'Strand','شرطي':'Polizist','صديق':'ein Freund','طباخ':'Koch','طبيب':'Arzt','طيار':'Pilot','فندق':'Hotel','كشري':'Koshary','لوحة':'Brett','مدرس':'Lehrer','مطار':'Flughafen','أسد':'Löwe','أكل':'Essen','بن':'Ben','تم':'Fertig','حذف':'Löschen','خطأ':'Falsch','دول':'Länder','فيل':'Elefant','قطة':'Katze','كلب':'Hund','مصر':'Ägypten','مول':'Einkaufszentrum','نمر':'Tiger','لا':'Nein','من':'von','اضغط عشان تبدأ':'Tippe zum Starten','في':'in','ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar','لون البشرة':'Hautfarbe','الجنس':'Geschlecht','لون العين':'Augenfarbe','إكسسوارات':'Accessoires','طول الشعر':'Haarlänge','لون الشعر':'Haarfarbe','اللحية':'Bart','فاتح':'Hell','وسط':'Mittel','غامق':'Dunkel','ولد':'Junge','بنت':'Mädchen','بني':'Braun','أزرق':'Blau','أخضر':'Grün','نظارة':'Brille','قبعة':'Hut','حلق':'Ohrringe','لا يوجد':'Keine','أصلع':'Glatze','قصير':'Kurz','طويل':'Lang','أسود':'Schwarz','أشقر':'Blond','أحمر':'Rot','رمادي':'Grau','شنب':'Schnurrbart','لحية':'Vollbart','اختار':'Wählen','اختار شخصيتك:':'Wähle deine Figur:','اسأل أسئلة':'Stell Fragen','كام':'Wie viele','تحتاج':'Du brauchst','على الأقل':'mindestens','ضدك':'gegen dich','اللي':'der','الشخصية':'Figur','أنت +':'Du +','خصمك':'Gegner','الدور':'Zug','الدور على:':'Dran ist:','دور ':'Zug '};
Object.assign(FRM,{'ورجع للبيت 🏠':'et est rentré à la maison 🏠','ولو عدّى البداية بيرجع للبيت':'et s\'il dépasse le départ, il rentre à la maison','الوضع الداكن':'Mode sombre','سأل:':'a demandé :','المستوى':'Niveau','اختار المستوى':'Choisis le niveau','عادي':'Normal','صعب':'Difficile','اكستريم':'Extrême','الكمبيوتر بيخمّن…':'L\'ordinateur devine…','الكمبيوتر بيسأل:':'L\'ordinateur demande :','الكمبيوتر بيشيل الشخصيات المستبعدة…':'L\'ordinateur élimine des personnages…','الكمبيوتر خلّص دوره':'L\'ordinateur a fini son tour','الجودة (الدقة)':'Qualité (résolution)','الحركة (الفريمات)':'Animation (images)','الصوت':'Son','الاهتزاز':'Vibration','شغال':'Activé','مقفول':'Désactivé','عالية':'Élevée','متوسطة':'Moyenne','منخفضة':'Faible','كاملة · 60':'Complète · 60','خفيفة · 30':'Légère · 30','بدون':'Aucune','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'La vibration ne marche que sur les téléphones qui la gèrent. Une qualité faible et une animation légère économisent la batterie et rendent le jeu plus fluide sur les appareils modestes.','تابعنا':'Suis-nous','تيك توك':'TikTok','فيسبوك':'Facebook','سلسلة الانتصارات ضد الكمبيوتر':'Série de victoires contre l\'ordinateur','الأفضل':'Record','انتصارات متتالية':'victoires d\'affilée','انقطعت السلسلة':'Série interrompue','ابدأ سلسلة جديدة':'Commence une nouvelle série','اختار الوضع':'Choisis le mode','المراحل':'Niveaux','مرحلة':'niveaux','كلاسيك':'Classique','المرحلة':'Niveau','زعيم المرحلة':'Niveau boss','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Termine un niveau pour débloquer le suivant','مبتدئ':'Débutant','متوسط':'Intermédiaire','محترف':'Pro','خبير':'Expert','أسطورة':'Légende','الزعيم بيبدأ بميزة':'Le boss commence avec un avantage','الكمبيوتر بيبدأ بميزة':'L\'ordinateur commence avec un avantage','شخصيات مستبعدة من البداية':'personnages déjà éliminés','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'Le boss ne se trompe jamais et devine dès qu\'il est sûr','ابدأ':'Commencer','المرحلة التالية':'Niveau suivant','حاول تاني':'Réessayer','هزمت الزعيم!':'Tu as battu le boss !','خلصت كل المراحل!':'Tu as fini tous les niveaux !','فتحت المرحلة':'Tu as débloqué le niveau','خلصت':'terminé','🎁 مكافأة يومية:':'🎁 Bonus quotidien :','🎁 مكافأة دخول يومية 30 كوين':'🎁 Bonus de connexion : 30 pièces',' يوم':' jour','📺 شاهد إعلان واكسب':'📺 Regarde une pub et gagne','الكوينز':'Pièces','كوين':'pièces','معاك':'tu as','اكسب':'Gagne','وكمان':'Et aussi','مع كل دور تكسبه في أي لعبة':'pour chaque manche gagnée dans n\'importe quel jeu','لما تكسب مرحلة في خمّن الشخصية':'quand tu gagnes un niveau dans Devine le personnage','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Une carte en plus dans Oops (hors ligne)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Une question en plus dans Devine le personnage (hors ligne)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Regarde une pub pour passer un niveau de Devine le personnage','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Regarde une pub pour passer ce niveau','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Les pubs ne sont pas disponibles pour l\'instant, réessaie plus tard','الإعلانات مش متفعّلة':'Les pubs ne sont pas activées','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Regarde la pub jusqu\'au bout pour avoir la récompense','تم تخطي المرحلة':'Niveau passé','🪙 كارت زيادة':'🪙 Une carte en plus','🪙 سؤال زيادة':'🪙 Une question en plus','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Carte en plus active — tu piocheras une autre carte après celle-ci','🃏 اسحب كارت الزيادة':'🃏 Pioche ta carte en plus','كارت زيادة! اسحب كارت تاني':'Carte en plus ! Pioche encore','أونلاين':'En ligne','العب الامبوستر مع صحابك من أي مكان':'Joue à l\'imposteur avec tes amis, où que tu sois','اسمك':'Ton nom','إنشاء غرفة':'Créer une partie','أو انضم لغرفة':'ou rejoins une partie','كود الغرفة':'Code de la partie','انضم':'Rejoindre','اكتب اسمك الأول':'Écris d\'abord ton nom','اكتب كود الغرفة (5 حروف)':'Écris le code à 5 caractères','بيتم إنشاء الغرفة…':'Création de la partie…','بيتم الاتصال…':'Connexion…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Impossible de joindre le serveur — vérifie ta connexion','الغرفة مش موجودة أو مفيش اتصال':'Partie introuvable ou pas de connexion','الغرفة مش موجودة':'Partie introuvable','اللعبة بدأت بالفعل':'La partie a déjà commencé','الغرفة مليانة':'La partie est complète','انقطع الاتصال':'Connexion perdue','غرفة':'Partie','📋 نسخ الرابط':'📋 Copier le lien','تم نسخ الرابط ✔':'Lien copié ✔','(أنت)':'(toi)','مستني الهوست يبدأ التصويت':'En attente du lancement du vote par l\'hôte','مستني الهوست':'En attente de l\'hôte','مستني الباقي…':'En attente des autres…','جاهز ✔':'Prêt ✔','إخفاء':'Cacher','يسأل':'demande','ابدأ التصويت':'Lancer le vote','اتصوّت ✔ — مستني الباقي':'Vote envoyé ✔ — en attente des autres','مستني':'En attente de','يختار الكلمة':'pour choisir le mot','الامبوستر كان:':'L\'imposteur était :','رجوع للوبي':'Retour au salon','إلغاء الجولة':'Annuler la manche','الامبوستر خرج من الغرفة — الجولة اتلغت':'L\'imposteur a quitté la partie — manche annulée','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Moins de 3 joueurs — manche annulée','شارك الكود مع صحابك':'Partage le code avec tes amis','الهوست بيختار الفئة':'L\'hôte choisit la catégorie','لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'Le jeu d\'espionnage pour ta bande (Imposter Squad) : joue en ligne ou sur le même téléphone, gratuit et sans téléchargement, avec Bomb, Devine le personnage et Le Million à partager entre amis.','الإمبوستر':'l\'imposteur','العب مع صحابك من أي مكان':'Joue avec tes amis, où que tu sois','اللعبة':'Jeu','اللعبة:':'Jeu :','العب مع صديق':'Joue avec un ami','على نفس الجهاز':'Sur le même appareil','عدد الأسئلة':'Nombre de questions','لاعب خرج — اللعبة اتلغت':'Un joueur est parti — partie annulée','جاوبوا':'ont répondu','دخول':'Connexion','تسجيل الخروج':'Se déconnecter','الحساب':'Compte','الكوينز متزامنة':'Pièces synchronisées','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Connecte-toi avec Google pour garder tes pièces sur tous tes appareils','دخول بجوجل':'Se connecter avec Google','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Impossible de se connecter là, réessaie','تم تسجيل الدخول':'Connecté','تم تسجيل الخروج':'Déconnecté','المتابعة بجوجل':'Continuer avec Google','العب كضيف':'Jouer en invité','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Tes pièces te suivent sur tous tes appareils quand tu te connectes','تسريحة الشعر':'Coiffure','كيرلي':'Bouclé','كعكة':'Chignon','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','مساعدة':'Aide','اسأل عن اللعبة…':'Pose une question sur le jeu…','أرسل':'Envoyer','الجديد':'Nouveautés','الإشعارات':'Notifications','مفيش إشعارات جديدة 🎉':'Aucune nouvelle notification 🎉','بقى أونلاين 🟢':'est en ligne 🟢','إيه الجديد':'Quoi de neuf','🔔 الإشعارات':'🔔 Notifications','مساعد اللعبة':'Aide du jeu','يجاوب عن اللعبة بس':'Répond uniquement sur le jeu','رسائل جديدة':'Nouveaux messages','كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Pose-moi une question sur le jeu ou autre chose','رسالة صوتية':'Message vocal','ابعت لصحابك':'Envoie à tes amis','مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Impossible de joindre l\'hôte. Ton réseau bloque probablement la connexion directe entre les appareils. Essayez le même Wi-Fi ou un autre réseau (on continue d\'essayer…)','لسه بيحاول يتصل بصاحب الغرفة…':'Toujours en train de joindre l\'hôte…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Partie introuvable — vérifie le code et que l\'hôte est toujours là','تعادل! إعادة التصويت بين المتعادلين بس':'Égalité ! Nouveau vote entre les joueurs à égalité seulement'});
Object.assign(DEM,{'ورجع للبيت 🏠':'und ist nach Hause gegangen 🏠','ولو عدّى البداية بيرجع للبيت':'und wenn es über den Start kommt, geht es nach Hause','الوضع الداكن':'Dunkler Modus','سأل:':'fragte:','المستوى':'Stufe','اختار المستوى':'Stufe wählen','عادي':'Normal','صعب':'Schwer','اكستريم':'Extrem','الكمبيوتر بيخمّن…':'Der Computer rät…','الكمبيوتر بيسأل:':'Der Computer fragt:','الكمبيوتر بيشيل الشخصيات المستبعدة…':'Der Computer schließt Figuren aus…','الكمبيوتر خلّص دوره':'Der Computer ist fertig','الجودة (الدقة)':'Qualität (Auflösung)','الحركة (الفريمات)':'Bewegung (Bilder)','الصوت':'Ton','الاهتزاز':'Vibration','شغال':'An','مقفول':'Aus','عالية':'Hoch','متوسطة':'Mittel','منخفضة':'Niedrig','كاملة · 60':'Voll · 60','خفيفة · 30':'Leicht · 30','بدون':'Keine','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'Vibration geht nur auf Handys, die sie unterstützen. Niedrige Qualität und leichte Bewegung sparen Akku und laufen auf schwachen Geräten flüssiger.','تابعنا':'Folge uns','تيك توك':'TikTok','فيسبوك':'Facebook','سلسلة الانتصارات ضد الكمبيوتر':'Siegesserie gegen den Computer','الأفضل':'Bestwert','انتصارات متتالية':'Siege in Folge','انقطعت السلسلة':'Serie unterbrochen','ابدأ سلسلة جديدة':'Starte eine neue Serie','اختار الوضع':'Modus wählen','المراحل':'Stufen','مرحلة':'Stufen','كلاسيك':'Klassisch','المرحلة':'Stufe','زعيم المرحلة':'Boss-Stufe','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Schaffe eine Stufe, um die nächste zu öffnen','مبتدئ':'Anfänger','متوسط':'Mittelstufe','محترف':'Profi','خبير':'Experte','أسطورة':'Legende','الزعيم بيبدأ بميزة':'Der Boss startet mit einem Vorteil','الكمبيوتر بيبدأ بميزة':'Der Computer startet mit einem Vorteil','شخصيات مستبعدة من البداية':'Figuren von Anfang an ausgeschlossen','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'Der Boss irrt sich nie und rät, sobald er sicher ist','ابدأ':'Start','المرحلة التالية':'Nächste Stufe','حاول تاني':'Nochmal versuchen','هزمت الزعيم!':'Du hast den Boss besiegt!','خلصت كل المراحل!':'Du hast alle Stufen geschafft!','فتحت المرحلة':'Du hast Stufe freigeschaltet','خلصت':'geschafft','🎁 مكافأة يومية:':'🎁 Täglicher Bonus:','🎁 مكافأة دخول يومية 30 كوين':'🎁 Anmeldebonus: 30 Münzen',' يوم':' Tag','📺 شاهد إعلان واكسب':'📺 Sieh eine Werbung und verdiene','الكوينز':'Münzen','كوين':'Münzen','معاك':'du hast','اكسب':'Verdiene','وكمان':'Und dazu','مع كل دور تكسبه في أي لعبة':'für jede Runde, die du in einem Spiel gewinnst','لما تكسب مرحلة في خمّن الشخصية':'wenn du eine Stufe in Wer ist es? gewinnst','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Eine Extrakarte in Oops (offline)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Eine Extra-Frage in Wer ist es? (offline)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Sieh eine Werbung und überspringe eine Stufe in Wer ist es?','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Sieh eine Werbung und überspringe diese Stufe','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Werbung ist gerade nicht verfügbar, versuch es später','الإعلانات مش متفعّلة':'Werbung ist nicht aktiviert','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Sieh die Werbung bis zum Ende, um die Belohnung zu bekommen','تم تخطي المرحلة':'Stufe übersprungen','🪙 كارت زيادة':'🪙 Eine Extrakarte','🪙 سؤال زيادة':'🪙 Eine Extra-Frage','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Extrakarte aktiv — du ziehst danach noch eine Karte','🃏 اسحب كارت الزيادة':'🃏 Zieh deine Extrakarte','كارت زيادة! اسحب كارت تاني':'Extrakarte! Zieh noch eine','أونلاين':'Online','العب الامبوستر مع صحابك من أي مكان':'Spiele Imposter mit Freunden, wo du auch bist','اسمك':'Dein Name','إنشاء غرفة':'Raum erstellen','أو انضم لغرفة':'oder tritt einem Raum bei','كود الغرفة':'Raumcode','انضم':'Beitreten','اكتب اسمك الأول':'Gib zuerst deinen Namen ein','اكتب كود الغرفة (5 حروف)':'Gib den 5-stelligen Raumcode ein','بيتم إنشاء الغرفة…':'Raum wird erstellt…','بيتم الاتصال…':'Verbindung läuft…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Server nicht erreichbar — prüfe dein Internet','الغرفة مش موجودة أو مفيش اتصال':'Raum nicht gefunden oder keine Verbindung','الغرفة مش موجودة':'Raum nicht gefunden','اللعبة بدأت بالفعل':'Das Spiel hat schon begonnen','الغرفة مليانة':'Der Raum ist voll','انقطع الاتصال':'Verbindung getrennt','غرفة':'Raum','📋 نسخ الرابط':'📋 Link kopieren','تم نسخ الرابط ✔':'Link kopiert ✔','(أنت)':'(du)','مستني الهوست يبدأ التصويت':'Warte, bis der Host die Abstimmung startet','مستني الهوست':'Warte auf den Host','مستني الباقي…':'Warte auf die anderen…','جاهز ✔':'Bereit ✔','إخفاء':'Verbergen','يسأل':'fragt','ابدأ التصويت':'Abstimmung starten','اتصوّت ✔ — مستني الباقي':'Stimme abgegeben ✔ — warte auf die anderen','مستني':'Warte auf','يختار الكلمة':'um das Wort zu wählen','الامبوستر كان:':'Der Imposter war:','رجوع للوبي':'Zurück zur Lobby','إلغاء الجولة':'Runde abbrechen','الامبوستر خرج من الغرفة — الجولة اتلغت':'Der Imposter hat den Raum verlassen — Runde abgebrochen','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Weniger als 3 Spieler — Runde abgebrochen','شارك الكود مع صحابك':'Teile den Code mit deinen Freunden','الهوست بيختار الفئة':'Der Host wählt die Kategorie','لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'Das Spionagespiel für deine Clique (Imposter Squad): spielt online oder auf einem Handy, gratis und ohne Download, mit Bombe, Wer ist es? und Wer wird Millionär.','الإمبوستر':'der Imposter','العب مع صحابك من أي مكان':'Spiele mit Freunden, wo du auch bist','اللعبة':'Spiel','اللعبة:':'Spiel:','العب مع صديق':'Spiele mit einem Freund','على نفس الجهاز':'Auf demselben Gerät','عدد الأسئلة':'Anzahl Fragen','لاعب خرج — اللعبة اتلغت':'Ein Spieler ist gegangen — Spiel abgebrochen','جاوبوا':'haben geantwortet','دخول':'Anmelden','تسجيل الخروج':'Abmelden','الحساب':'Konto','الكوينز متزامنة':'Münzen synchron','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Melde dich mit Google an, damit deine Münzen auf allen Geräten bleiben','دخول بجوجل':'Mit Google anmelden','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Anmelden geht gerade nicht — versuch es nochmal','تم تسجيل الدخول':'Angemeldet','تم تسجيل الخروج':'Abgemeldet','المتابعة بجوجل':'Weiter mit Google','العب كضيف':'Als Gast spielen','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Deine Münzen folgen dir auf jedes Gerät, wenn du dich anmeldest','تسريحة الشعر':'Frisur','كيرلي':'Lockig','كعكة':'Dutt','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','مساعدة':'Hilfe','اسأل عن اللعبة…':'Frag zum Spiel…','أرسل':'Senden','الجديد':'Neuigkeiten','الإشعارات':'Mitteilungen','مفيش إشعارات جديدة 🎉':'Keine neuen Mitteilungen 🎉','بقى أونلاين 🟢':'ist online 🟢','إيه الجديد':'Was ist neu','🔔 الإشعارات':'🔔 Mitteilungen','مساعد اللعبة':'Spielhilfe','يجاوب عن اللعبة بس':'Antwortet nur zum Spiel','رسائل جديدة':'Neue Nachrichten','كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Frag mich zum Spiel oder zu allem anderen','رسالة صوتية':'Sprachnachricht','ابعت لصحابك':'Schick es deinen Freunden','مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Der Host ist nicht erreichbar. Dein Netz blockiert wahrscheinlich die direkte Verbindung zwischen den Geräten. Probiert dasselbe WLAN oder ein anderes Netz (wir versuchen es weiter…)','لسه بيحاول يتصل بصاحب الغرفة…':'Der Host wird weiter gesucht…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Raum nicht gefunden — prüfe den Code und ob der Host noch da ist','تعادل! إعادة التصويت بين المتعادلين بس':'Gleichstand! Neue Abstimmung nur zwischen den Gleichständigen'});
Object.assign(FRM,{"انتهى الوقت!":"Temps écoulé !","اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!":"Choisis un personnage, pose des questions sur celui de ton adversaire et écarte les visages qui ne correspondent pas. Le premier à deviner gagne !","اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!":"Tire des cartes et déplace tes pions sur le plateau. Renvoie les pions adverses à la maison : le premier à amener tous ses pions au château gagne !","الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت":"Glissières : si tu t'arrêtes sur la première case d'une glissière d'une autre couleur, tu glisses jusqu'au bout et tout pion dessus rentre à la maison","بدّل مكان بيدقك مع بيدق لخصم على المسار":"Échange la place de ton pion avec un pion adverse sur le parcours","اختار بيدقًا لخصم على المسار وارجّعه للبيت":"Choisis un pion adverse sur le parcours et renvoie-le à la maison","لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.":"Tomber sur un pion adverse le renvoie à la maison. Tu ne peux pas tomber sur ton propre pion, et les pions dans l'allée et le château sont en sécurité.","استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.":"Utilise les réponses pour écarter les personnages qui ne correspondent pas.","بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار":"Échange ton pion avec un pion adverse, tous deux sur le parcours","اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.":"Pose des questions pour connaître les traits du personnage de ton adversaire.","اضغط على الشخصية اللي تظن إنها شخصية خصمك":"Touche le personnage que tu crois être celui de ton adversaire","أعطِ الموبايل له، وما حدش يبص على الشاشة":"Passe-lui le téléphone, et personne ne regarde l'écran","أول واحد يخمّن شخصية خصمه يكسب اللعبة.":"Le premier à deviner le personnage de son adversaire gagne la partie.","اسأل سؤال عشان تعرف مواصفات شخصية خصمك":"Pose une question pour connaître les traits de ton adversaire","رجّع بيدق لخصم من المسار للبيت":"Renvoyer un pion adverse du parcours à la maison","كلمة الامبوستر كانت:":"Le mot de l'imposteur était :","دور الكمبيوتر":"Au tour de l'ordinateur"});
Object.assign(DEM,{"انتهى الوقت!":"Zeit abgelaufen!","اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!":"Wähle eine Figur, stelle Fragen zur Figur deines Gegners und entferne die Gesichter, die nicht passen. Wer zuerst richtig rät, gewinnt!","اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!":"Ziehe Karten und bewege deine Figuren über das Brett. Schicke gegnerische Figuren nach Hause: Wer zuerst alle Figuren im Schloss hat, gewinnt!","الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت":"Rutschen: Landest du auf dem ersten Feld einer Rutschbahn in einer anderen Farbe, rutschst du bis zum Ende und jede Figur darauf geht nach Hause","بدّل مكان بيدقك مع بيدق لخصم على المسار":"Tausche die Position deiner Figur mit einer gegnerischen Figur auf der Bahn","اختار بيدقًا لخصم على المسار وارجّعه للبيت":"Wähle eine gegnerische Figur auf der Bahn und schicke sie nach Hause","لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.":"Auf einer gegnerischen Figur zu landen schickt sie nach Hause. Auf deiner eigenen Figur kannst du nicht landen, Figuren in der Gasse und im Schloss sind sicher.","استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.":"Nutze die Antworten, um nicht passende Figuren zu entfernen.","بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار":"Tausche deine Figur mit einer gegnerischen Figur, beide auf der Bahn","اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.":"Stelle Fragen, um die Merkmale der Figur deines Gegners zu erfahren.","اضغط على الشخصية اللي تظن إنها شخصية خصمك":"Tippe die Figur an, die du für die deines Gegners hältst","أعطِ الموبايل له، وما حدش يبص على الشاشة":"Gib ihm das Handy und niemand schaut auf den Bildschirm","أول واحد يخمّن شخصية خصمه يكسب اللعبة.":"Wer zuerst die Figur des Gegners errät, gewinnt das Spiel.","اسأل سؤال عشان تعرف مواصفات شخصية خصمك":"Stelle eine Frage, um die Merkmale deines Gegners zu erfahren","رجّع بيدق لخصم من المسار للبيت":"Eine gegnerische Figur von der Bahn nach Hause schicken","كلمة الامبوستر كانت:":"Das Wort des Impostors war:","دور الكمبيوتر":"Der Computer ist dran"});
Object.assign(EN,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"vs Computer: 50 levels per category, a boss every 10 levels","ميديا":"Media","المراحل":"Levels","المرحلة ":"Level ","مرحلة":"Level","زعيم":"Boss","الكمبيوتر":"Computer","عدّت المرحلة! 🎉":"Level cleared! 🎉","جرّب تاني":"Try again","خلصت الـ50 مرحلة! 🏆":"You cleared all 50 levels! 🏆","اللعب مع الأصدقاء":"Play with friends"});
Object.assign(FRM,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"contre l'ordinateur : 50 niveaux par catégorie, un boss tous les 10 niveaux","ميديا":"Médias","المراحل":"Niveaux","المرحلة ":"Niveau ","مرحلة":"Niveau","زعيم":"Boss","الكمبيوتر":"Ordinateur","عدّت المرحلة! 🎉":"Niveau réussi ! 🎉","جرّب تاني":"Réessaie","خلصت الـ50 مرحلة! 🏆":"Tu as fini les 50 niveaux ! 🏆","اللعب مع الأصدقاء":"Jouer entre amis"});
Object.assign(DEM,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"gegen den Computer: 50 Level pro Kategorie, ein Boss alle 10 Level","ميديا":"Medien","المراحل":"Level","المرحلة ":"Level ","مرحلة":"Level","زعيم":"Boss","الكمبيوتر":"Computer","عدّت المرحلة! 🎉":"Level geschafft! 🎉","جرّب تاني":"Nochmal","خلصت الـ50 مرحلة! 🏆":"Du hast alle 50 Level geschafft! 🏆","اللعب مع الأصدقاء":"Mit Freunden spielen"});
Object.assign(EN,{"تسجيل الدخول بجوجل":"Sign in with Google","افتح اللعبة في تاب لوحدها":"Open the game in its own tab","رجوع":"Back","كل سنة وأنت طيب!":"Happy New Year!","سنة جديدة وجولات جديدة":"New year, new rounds of Imposter Squad","رأس السنة بعد":"New Year in","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Fireworks, confetti and a gold frame are waiting in the shop","مفعّل ✔ (اضغط عشان تشيله)":"equipped ✔ (tap to remove)","تفعيل":"equip","معاينة":"Preview","رصيدك":"your balance","محل الكوينز":"Coin shop","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Spend your coins on themes and cosmetics. Tap again to unequip.","الثيمات":"Themes","ألوان الاسم":"Name colors","إطارات الصورة":"Avatar frames","ظهور الكروت (Oops)":"Card backs (Oops)","تأثيرات الفوز":"Win effects","إزاي أكسب كوينز؟":"How to earn coins","مكافأة يومية":"Daily gift","تحديات اليوم":"Today challenges","بتتغير كل يوم":"new set every day","خلص":"done"});
Object.assign(FRM,{"تسجيل الدخول بجوجل":"Se connecter avec Google","افتح اللعبة في تاب لوحدها":"Ouvre le jeu dans un onglet","رجوع":"Retour","كل سنة وأنت طيب!":"Bonne année !","سنة جديدة وجولات جديدة":"Nouvelle année, nouvelles parties","رأس السنة بعد":"Nouvel An dans","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Feux d'artifice, confettis et un cadre doré t'attendent dans la boutique","مفعّل ✔ (اضغط عشان تشيله)":"équipé ✔ (touche pour retirer)","تفعيل":"équiper","معاينة":"Aperçu","رصيدك":"ton solde","محل الكوينز":"Boutique de pièces","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Dépense tes pièces en thèmes et cosmétiques. Touche à nouveau pour déséquiper.","الثيمات":"Thèmes","ألوان الاسم":"Couleurs de nom","إطارات الصورة":"Cadres d'avatar","ظهور الكروت (Oops)":"Dos de cartes (Oops)","تأثيرات الفوز":"Effets de victoire","إزاي أكسب كوينز؟":"Comment gagner des pièces ?","مكافأة يومية":"Cadeau du jour","تحديات اليوم":"Défis du jour","بتتغير كل يوم":"nouveaux chaque jour","خلص":"terminé"});
Object.assign(DEM,{"تسجيل الدخول بجوجل":"Mit Google anmelden","افتح اللعبة في تاب لوحدها":"Öffne das Spiel in einem eigenen Tab","رجوع":"Zurück","كل سنة وأنت طيب!":"Frohes neues Jahr!","سنة جديدة وجولات جديدة":"Neues Jahr, neue Runden","رأس السنة بعد":"Neujahr in","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Feuerwerk, Konfetti und ein goldener Rahmen warten im Shop","مفعّل ✔ (اضغط عشان تشيله)":"ausgerüstet ✔ (tippen zum Entfernen)","تفعيل":"ausrüsten","معاينة":"Vorschau","رصيدك":"dein Guthaben","محل الكوينز":"Münz-Shop","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Gib deine Münzen für Themes und Kosmetik aus. Tippe erneut, um zu entfernen.","الثيمات":"Themes","ألوان الاسم":"Namensfarben","إطارات الصورة":"Avatarrahmen","ظهور الكروت (Oops)":"Kartenrücken (Oops)","تأثيرات الفوز":"Gewinneffekte","إزاي أكسب كوينز؟":"Wie verdiene ich Münzen?","مكافأة يومية":"Tägliches Geschenk","تحديات اليوم":"Heutige Herausforderungen","بتتغير كل يوم":"jeden Tag neu","خلص":"fertig"});
Object.assign(EN,{'🪙 تخطي المرحلة':'🪙 Skip level','🪙 تخطي أي مرحلة في خمّن الشخصية أو المليون':'🪙 Skip any level in Guess the Character or Millionaire','غلطة واحدة مسموحة':'one mistake allowed','آخر فرصة':'last chance','السؤال التالي':'Next question','صح ✔':'Correct ✔','غلط ❌ — فاضل غلطة واحدة':'Wrong ❌ — one mistake left','انتهى الوقت! ⏰ — فاضل غلطة واحدة':"Time's up! ⏰ — one mistake left",'غلطتين — خسرت المرحلة ❌':'Two mistakes — level lost ❌','عدّت المرحلة بغلطة واحدة! 🎉':'Level cleared with one mistake! 🎉','العب مع صاحب':'Play with a friend','الليفلات':'Levels','لاعبين على نفس الموبايل أو أونلاين':'Players on this phone or online','50 مرحلة · زعيم كل 10':'50 levels · boss every 10'});
const MAPSEL=()=>LANG4==='fr'?FRM:(LANG4==='de'?DEM:EN);
const TRON=()=>LANG4!=='ar';
let RFR=null,RDE=null;
function rmap(){
  if(LANG4==='fr'){if(!RFR){RFR={};for(const k in EN)RFR[EN[k]]=FRM[k]||EN[k]}return RFR}
  if(LANG4==='de'){if(!RDE){RDE={};for(const k in EN)RDE[EN[k]]=DEM[k]||EN[k]}return RDE}
  return null;
}
function rtr(t){const m=rmap();if(!m)return t;const k=t.trim();if(m[k]!==undefined)return m[k];if(LANG4==='fr'||LANG4==='de'){const F=LANG4==='fr';return t.replace(/Daily gift:/g,F?'Cadeau du jour :':'Tägliches Geschenk:').replace(/Watch an ad and earn/g,F?'Regarde une pub et gagne':'Schau eine Werbung und erhalte').replace(/Bought:/g,F?'Acheté :':'Gekauft:').replace(/Challenge done:/g,F?'Défi terminé :':'Herausforderung geschafft:').replace(/(\d+)\s*days\b/g,(x,n)=>F?n+' jours':n+' Tage').replace(/(\d+)\s*day\b/g,(x,n)=>F?n+' jour':n+' Tag')}return t}
const trRe=new RegExp('(?<![\\u0621-\\u063A\\u0641-\\u0652\\u0671-\\u06D3])('+Object.keys(EN).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\u0621-\\u063A\\u0641-\\u0652\\u0671-\\u06D3])','g');
const trT=t=>TRON()?t.replace(trRe,m=>(MAPSEL()[m]||EN[m])).replace(/،/g,',').replace(/؟/g,'?'):t;
const nmLabel=()=>TRON()?(LANG4==='fr'?'Joueur':LANG4==='de'?'Spieler':'Player'):'لاعب';
const nmOk=v=>{const t=(v===undefined||v===null)?'':String(v).trim();return (t&&t!=='undefined'&&t!=='null')?t:''};
const pn=s=>{const v=nmOk(s)||nmLabel();return '\u0001'+esc(v)+'\u0002'};
const trP=t=>t.split(/(\u0001[^\u0002]*\u0002)/).map(x=>x[0]==='\u0001'?x:trT(x)).join('');
Object.assign(EN,{'تعادل! إعادة التصويت بين المتعادلين بس':'Tie! Re-vote between the tied players only'});
const TRH=h=>{h=TRH0(h);return h.replace(/[\u0001\u0002]/g,'')};
const TRH0=h=>TRON()?('>'+h+'<').replace(/>([^<>]+)</g,(m,t)=>'>'+rtr(trP(t))+'<').replace(/(placeholder|aria-label)=(["'])(.*?)\2/g,(m,a,q,v)=>a+'='+q+trT(v)+q).slice(1,-1).replace(/text-align:right/g,'text-align:left'):h;
function applyDir(){const d=LANG4==='ar'?'rtl':'ltr';document.documentElement.setAttribute('dir',d);document.documentElement.setAttribute('lang',LANG4);document.title=LANG4==='ar'?'Imposter Squad - لعبة الجاسوس أونلاين مجاناً':(LANG4==='fr'?"Imposter Squad - Le jeu de l'imposteur en ligne, gratuit":(LANG4==='de'?'Imposter Squad - Das Spionagespiel kostenlos online':'Imposter Squad - Play the spy game online for free'));if(typeof app!=='undefined')app.setAttribute('dir',d)}
function togTheme(){const d=document.documentElement,c=d.getAttribute('data-theme')||(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');const n=c==='dark'?'light':'dark';d.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}}
function langMenu(){try{var old=document.getElementById('langm');if(old){old.remove();return}}catch(e){}
var d=document.createElement('div');d.id='langm';
d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(8,10,25,.72);display:flex;align-items:center;justify-content:center;padding:18px';
var opts=[['en','English'],['fr','Français'],['de','Deutsch'],['ar','العربية']];
d.innerHTML='<div style="background:#141a2e;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:14px;min-width:240px;max-width:92vw;direction:ltr"><div style="font-weight:800;margin-bottom:10px;text-align:center;color:#fff">Choose language / اختار اللغة</div>'+opts.map(function(o){return '<button class="b" style="width:100%;margin:6px 0" onclick="pickLang(\''+o[0]+'\')">'+o[1]+(LANG4===o[0]?' ✓':'')+'</button>'}).join('')+'</div>';
document.body.appendChild(d)}
function pickLang(l){try{var d=document.getElementById('langm');if(d)d.remove()}catch(e){}setLang(l)}
function setLang(l){LANG4=(l==='ar'||l==='fr'||l==='de'||l==='en')?l:'en';LANG=(LANG4==='ar')?'ar':'en';try{localStorage.setItem('lang',LANG4)}catch(e){}applyDir();toHome()}

const WORDS={"وظائف":["طبيب","مهندس","مدرس","طيار","موسيقي","محامي","شرطي","طباخ"],"حيوانات":["أسد","فيل","قطة","كلب","نمر","زرافة","حصان","دلفين"],"أماكن":["كافيه","فندق","مول","سوبر ماركت","مطار","مستشفى","شاطئ","مدرسة"],"دول":["مصر","السعودية","سوريا","إيطاليا","فرنسا","إسبانيا","الصين","الهند","أمريكا"],"أكل":["كشري","بيتزا","سوشي","نودلز","برجر"]};
const MIX='ميكس',MIN=3;
const S={cat:MIX,players:[],scores:{},oddDiff:false};let G={};
const app=document.getElementById('app'),$=s=>document.querySelector(s);
const toTop=()=>{const sc=document.getElementById('scroll');if(sc)sc.scrollTop=0;window.scrollTo(0,0)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const V=h=>{const up=V.h?'':`<button class='up' onclick='toHome()' aria-label='رجوع للرئيسية'>${TRON()?'←':'→'}</button>`;V.h=0;applyDir();app.innerHTML=TRH(up+h);toTop();coinFloat();myNameTag();try{rexNoteCheck()}catch(e){}try{adSlotSync()}catch(e){}};
const btn=(t,fn,c='')=>`<button class="b ${c}" onclick="${fn}">${t}</button>`;
const coinSkipBtn=fn=>`<button class="b" style="background:#F4C542;color:#3B2F47;border-color:#F4C542;font-weight:800" onclick="${fn}">🪙 تخطي المرحلة · ${COIN_SKIP}</button>`;
const back=(t,fn)=>`<button class="t" onclick="${fn}">${t}</button>`;

const DET='<svg xmlns="http://www.w3.org/2000/svg" viewBox="220 270 700 754"><path d="M230 1024 L250 790 Q262 690 380 668 L644 668 Q762 690 774 790 L794 1024 Z" fill="#C99A5B"/><polygon points="380,668 470,668 512,800 430,880" fill="#A97E45"/><polygon points="644,668 554,668 512,800 594,880" fill="#A97E45"/><polygon points="458,668 566,668 512,790" fill="#F4F4F8"/><polygon points="500,730 524,730 534,820 512,848 490,820" fill="#D8432B"/><rect x="470" y="600" width="84" height="80" fill="#E8B88A"/><ellipse cx="512" cy="520" rx="118" ry="132" fill="#F1C9A0"/><ellipse cx="394" cy="525" rx="16" ry="28" fill="#E8B88A"/><ellipse cx="630" cy="525" rx="16" ry="28" fill="#E8B88A"/><ellipse cx="512" cy="440" rx="228" ry="50" fill="#14182E"/><path d="M384 440 Q384 290 512 284 Q640 290 640 440 Z" fill="#14182E"/><rect x="384" y="388" width="256" height="40" fill="#D8432B"/><path d="M440 492 q30 -22 62 -4 M522 488 q32 -18 62 4" stroke="#3B2A1E" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="470" cy="525" rx="13" ry="16" fill="#1F2A5A"/><ellipse cx="554" cy="525" rx="13" ry="16" fill="#1F2A5A"/><path d="M512 535 q-16 36 4 46" stroke="#D9A57B" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M450 598 q62 -42 124 0 q-30 -16 -62 -6 q-32 -10 -62 6z" fill="#3B2A1E"/><path d="M480 628 q32 14 64 0" stroke="#9B5B43" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M730 800 L842 742" stroke="#C99A5B" stroke-width="96" stroke-linecap="round"/><path d="M836 664 L900 740" stroke="#7A4A28" stroke-width="38" stroke-linecap="round"/><circle cx="872" cy="740" r="42" fill="#F1C9A0"/><circle cx="750" cy="560" r="150" fill="#9AD1FF" fill-opacity=".38"/><circle cx="750" cy="560" r="150" fill="none" stroke="#E8B04A" stroke-width="26"/><path d="M660 500 q30 -60 100 -66" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".75"/></svg>';
function appSet(){
  const cur=k=>k==='sound'||k==='vib'?(CFG[k]?'on':'off'):k==='mus'?(musOn()?'on':'off'):CFG[k];
  const row=(l,k,o)=>`<div class="srow"><b>${l}</b><div class="wrap">${o.map(([v,t])=>`<button class="chip2 ${cur(k)===v?'on':''}" data-k="${k}" data-v="${v}" onclick="cfgSet(this.dataset.k,this.dataset.v)" aria-label="${l}" aria-pressed="${cur(k)===v}">${t}</button>`).join('')}</div></div>`;
  V(`<h1>⚙️ الإعدادات</h1>`+row('الصوت','sound',[['on','شغال'],['off','مقفول']])+row('موسيقى الخلفية','mus',[['on','شغال'],['off','مقفول']])+`<p class="m s" id="musSt" style="margin:-8px 0 10px">${(musOn()&&CFG.sound)?(MUS.started?'🎵 ✓':'🎵 …'):'🎵 ⏸'}</p>`+row('الاهتزاز','vib',[['on','شغال'],['off','مقفول']])+row('الجودة (الدقة)','q',[['high','عالية'],['mid','متوسطة'],['low','منخفضة']])+row('الحركة (الفريمات)','anim',[['full','كاملة · 60'],['lite','خفيفة · 30'],['off','بدون']])+`<p class="m s">الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.</p>
  <p class="m">تابعنا</p>
  <div class="soc"><a href="${SOCIAL.tiktok}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#111"/><path transform="translate(3 3) scale(.9)" d="M16.5 3c.3 2.3 1.7 3.8 4 4v3.2c-1.5 0-2.9-.5-4-1.3v6.1c0 3-2.4 5.5-5.5 5.5S5.5 18 5.5 15s2.4-5.5 5.5-5.5c.3 0 .6 0 .9.1v3.3c-.3-.1-.6-.2-.9-.2-1.2 0-2.2 1-2.2 2.3s1 2.3 2.2 2.3 2.3-1 2.3-2.3V3h3.2z" fill="#fff"/></svg>تيك توك</a><a href="${SOCIAL.facebook}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#1877F2"/><path d="M16.6 24v-8h2.7l.4-3.2h-3.1v-2c0-.9.3-1.5 1.600-1.500h1.700V6.400c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.500-4 4.100v2.400H10.800V16h2.700v8z" fill="#fff"/></svg>فيسبوك</a></div>`);
}
function cfgSet(k,v){
  if(k==='mus'){musSet(v==='on');appSet();return}
  if(k==='sound'||k==='vib')CFG[k]=v==='on';else CFG[k]=v;
  cfgSave();applyCfg();
  if(k==='sound'){try{adConfig({sound:CFG.sound?'on':'off'})}catch(e){};try{musSync()}catch(e){}}if(k==='sound'&&CFG.sound)obeep(520);if(k==='vib'&&CFG.vib)vib(60);
  appSet();
}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b){vib(8);obeep(480,.04)}});
const BOTI='<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5V6"/><circle cx="12" cy="2.6" r="1.1" fill="currentColor" stroke="none"/><rect x="4.5" y="7" width="15" height="12" rx="5"/><circle cx="9.3" cy="12.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.2" r="1.15" fill="currentColor" stroke="none"/><path d="M9.5 15.6c.8.7 1.6 1 2.5 1s1.7-.3 2.5-1"/></svg>';
let HB=[],HBT=0;
const HBQ=[['قواعد الامبوستر','Imposter rules'],['النقاط','Scoring'],['الكوينز','Coins'],['الأصحاب','Friends'],['خمّن الشخصية','Guess the Character'],['مين عمل اللعبة؟','Who made the game?']];
function helpBot(){
  V.h=1;HB=[];clearTimeout(HBT);try{HELPBOT&&HELPBOT.reset&&HELPBOT.reset()}catch(e){}
  const en=LANG==='en';
  V(`<div class="hbw"><div class="hbh"><span class="hba">${BOTI}</span><div><b>كاثرين 🤖</b><small>اسألني عن اللعبة أو أي حاجة تانية</small></div></div><div class="hbl" id="chat"></div><button class="hbdn" id="hbdn" onclick="hbDown()" aria-label="رسائل جديدة"><span class="hbdni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span><span class="hbdnl">رسائل جديدة</span></button><div class="hbq" id="hbq">${HBQ.map(q=>`<button class="hbchip" data-q="${esc(q[en?1:0])}">${esc(q[en?1:0])}</button>`).join('')}</div><div class="hbc"><textarea id="hbin" rows="1" maxlength="120" placeholder="اسأل عن اللعبة…"></textarea><button class="hbs hbdict" id="hbv" type="button" onclick="hbVoice()" aria-label="رسالة صوتية" aria-pressed="false"><span class="hbmic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></span><span class="hbbars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button><button class="hbs" onclick="hbSend()" aria-label="أرسل">↑</button></div></div>`+back('رجوع','home()'));
  const l=$('#chat');l.onscroll=hbScr;
  $('#hbq').onclick=e=>{const b=e.target.closest('.hbchip');if(b)hbSend(b.dataset.q)};
  hbMsg(HELPBOT.greet(),0);
  const f=$('#hbin');f.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();hbSend()}};
  f.oninput=()=>{f.style.height='auto';f.style.height=Math.min(96,f.scrollHeight)+'px'};
}
function hbNear(c){return c.scrollHeight-c.scrollTop-c.clientHeight<60}
function hbScr(){const c=$('#chat'),b=$('#hbdn');if(!c||!b)return;if(hbNear(c))b.classList.remove('on','lb');else b.classList.add('on')}
function hbDown(){const c=$('#chat');if(c){c.scrollTo({top:c.scrollHeight,behavior:'smooth'});const b=$('#hbdn');if(b)b.classList.remove('on','lb')}}
function hbTime(){try{return new Date().toLocaleTimeString(LANG==='en'?'en-US':'ar-EG',{hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
const hbLnk=s=>esc(s).replace(/https?:\/\/[^\s]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer" dir="ltr">${u}</a>`);
function hbMsg(t,u,typing){
  const c=$('#chat');if(!c)return;
  const near=hbNear(c);
  const d=document.createElement('div');d.className='hbm'+(u?' u':'');
  d.innerHTML=typing?`<div class="hbb hbsk" role="status" aria-label="${LANG==='en'?'Catherine is thinking...':'كاثرين بتفكر...'}"><span class="skav"></span><span class="skl"></span><span class="skl"></span><span class="skl"></span></div>`:`<div class="hbb">${u?esc(t):hbLnk(t)}</div><small>${hbTime()}</small>`;
  c.appendChild(d);HB.push([t,u]);
  if(near||u)c.scrollTop=c.scrollHeight;else{const b=$('#hbdn');if(b)b.classList.add('on','lb')}
  return d;
}
const REXW='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev';
let HBREC=null;
async function hbVoice(){
  const btn=$('#hbv');
  if(HBREC&&HBREC.state==='recording'){try{HBREC.stop()}catch(e){}return}
  const ar=LANG!=='en';
  if(!navigator.mediaDevices||!window.MediaRecorder){hbMsg(ar?'الرسائل الصوتية مش مدعومة على الجهاز ده.':'Voice notes are not supported on this device.',0);return}
  let st=null;
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){hbMsg(ar?'محتاج إذن المايك عشان أسمعك.':'I need microphone permission to hear you.',0);return}
  try{
    let mt='';
    try{if(MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))mt='audio/webm;codecs=opus';else if(MediaRecorder.isTypeSupported('audio/mp4'))mt='audio/mp4'}catch(e){}
    HBREC=mt?new MediaRecorder(st,{mimeType:mt}):new MediaRecorder(st);
    const parts=[];
    HBREC.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
    HBREC.onstop=async()=>{
      try{st.getTracks().forEach(t=>t.stop())}catch(e){}
      if(btn){btn.classList.remove('rec');btn.setAttribute('aria-pressed','false')}
      const btype=(HBREC&&HBREC.mimeType)||'audio/webm';
      const blob=new Blob(parts,{type:btype});
      const shortMsg=ar?'مقدرتش أسمع حاجة — اتكلم شوية أطول وجرّب تاني.':'I did not catch any audio — talk a bit longer and try again.';
      const offMsg=ar?'الرسائل الصوتية مش شغالة دلوقتي، اكتبلي هنا وأنا أرد.':'Voice is not working right now. Type to me here and I will answer.';
      if(blob.size<1200){hbMsg(shortMsg,0);return}
      const ty=hbMsg('',0,true);
      try{
        const r=await fetch(REXW+'/stt?lang='+(LANG==='en'?'en':'ar'),{method:'POST',headers:{'Content-Type':btype},body:blob});
        let d=null;try{d=await r.json()}catch(e){}
        if(ty)ty.remove();
        if(r.ok&&d&&d.ok&&d.text)hbSend(d.text,1);
        else if((d&&d.unavailable)||!r.ok)hbMsg(offMsg,0);
        else hbMsg(ar?'مقدرتش أفهم الكلام، جرّب تاني؟':'I could not make out the words, try again?',0);
      }catch(e){if(ty)ty.remove();hbMsg(offMsg,0)}
    };
    HBREC.start(1000);
    if(btn){btn.classList.add('rec');btn.setAttribute('aria-pressed','true')}
    setTimeout(()=>{try{if(HBREC&&HBREC.state==='recording')HBREC.stop()}catch(e){}},20000);
  }catch(e){try{st.getTracks().forEach(t=>t.stop())}catch(_){}}
}
let REXAU=null,REXSQ=0;
function rexStop(){try{if(REXAU){REXAU.pause();REXAU.src='';REXAU=null}}catch(e){}try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}}
async function rexSpeak(t){
  const txt=String(t||'').replace(/[*_`#>|]/g,' ').slice(0,320);
  if(!txt)return;
  rexStop();const my=++REXSQ;
  try{
    const r=await fetch(REXW+'/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:txt,lang:LANG==='en'?'en':'ar'})});
    const ct=(r.headers.get('Content-Type')||'');
    if(r.ok&&ct.indexOf('audio')===0){
      const bl=await r.blob();
      if(my!==REXSQ)return;
      const url=URL.createObjectURL(bl);
      const au=new Audio(url);REXAU=au;
      try{if(typeof musDuck==='function')musDuck(true)}catch(e){}
      const vb=document.getElementById('hbv');if(vb)vb.classList.add('spk');
      au.onended=au.onerror=()=>{if(REXAU===au)REXAU=null;try{if(typeof musDuck==='function')musDuck(false)}catch(e){};try{URL.revokeObjectURL(url)}catch(e){};const v2=document.getElementById('hbv');if(v2)v2.classList.remove('spk')};
      try{await au.play();return}catch(e){}
    }
    else if(r.ok&&ct.indexOf('application/json')===0){
      let dj=null;try{dj=await r.json()}catch(e){}
      if(dj&&dj.speak===false){const v0=document.getElementById('hbv');if(v0)v0.classList.remove('spk');return}
    }
  }catch(e){}
  const vb2=document.getElementById('hbv');if(vb2)vb2.classList.remove('spk');
  if(my!==REXSQ)return;
  try{if(window.rexSpeakDevice)window.rexSpeakDevice(txt)}catch(e){}
}
window.rexSpeakDevice=function(t){
  try{
    if(!('speechSynthesis' in window))return;
    var txt=String(t||'').replace(/[*_`#>|]/g,' ').slice(0,300);
    if(!txt)return;
    var ar=/[\u0600-\u06FF]/.test(txt);
    var u=new SpeechSynthesisUtterance(txt);
    u.lang=ar?'ar-EG':'en-US';
    u.rate=1.05;u.pitch=1.15;
    var vs=window.speechSynthesis.getVoices()||[];
    var pick=vs.filter(function(v){return (v.lang||'').toLowerCase().indexOf(ar?'ar':'en')===0});
    if(pick.length)u.voice=pick[0];
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }catch(e){}
};
function hbSend(q,voice){window.HBVOICE=!!voice;dchAdd('ask');
  const f=$('#hbin');q=(q||(f&&f.value)||'').trim();if(!q)return;
  if(f){f.value='';f.style.height='auto'}
  const qb=$('#hbq');if(qb)qb.style.display='none';
  hbMsg(q,1);
  const ty=hbMsg('',0,true);
  clearTimeout(HBT);HBT=setTimeout(()=>{Promise.resolve(HELPBOT.answer(q)).then(a=>{const ms=Math.min(2200,350+String(a).length*14+Math.random()*400);setTimeout(()=>{if(ty)ty.remove();HB.pop();hbMsg(a,0);if(voice)rexSpeak(a);window.HBVOICE=false},ms)})},250+Math.random()*250);
}

/* ===== الإشعارات: جرس + إيه الجديد + أونلاين ===== */
let NW={ev:[],fr:{},cl:null};
try{NW.ev=JSON.parse(localStorage.getItem('nwev')||'[]')}catch(e){NW.ev=[]}
function nwSeen(){try{return +localStorage.getItem('nwseen')||0}catch(e){return 0}}
function nwUnseen(){const v=NW.cl?(+localStorage.getItem('nwv')||0):99;return NW.ev.filter(e=>e.at>nwSeen()).length+(NW.cl&&NW.cl.v>v?NW.cl.items.length:0)}
function nwBadge(){const b=$('#nwbdg');if(!b)return;const n=nwUnseen();b.style.display=n?'flex':'none';b.textContent=n>9?'9+':n}
function nwPush(t,te){NW.ev.push({t,te,at:Date.now()});NW.ev=NW.ev.slice(-20);try{localStorage.setItem('nwev',JSON.stringify(NW.ev))}catch(e){}nwBadge()}
function nwLoad(){fetch('changelog.json?t='+Date.now(),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v){NW.cl=j;nwBadge()}}).catch(()=>{})}
function nwOpen(){
  V.h=1;
  const v=+localStorage.getItem('nwv')||0;
  const clItems=NW.cl&&NW.cl.v>v?NW.cl.items:[];
  const evs=[...NW.ev].reverse();
  const h=clItems.map(i=>`<div class="cm">✨ ${esc(LANG==='en'&&i.en?i.en:i.ar)}</div>`).join('')+evs.map(e=>`<div class="cm">👥 ${esc(LANG==='en'&&e.te?e.te:e.t)}</div>`).join('');
  V(`<h1>🔔 الإشعارات</h1><div class="chat nwlist">${h||'<p class="m">مفيش إشعارات جديدة 🎉</p>'}</div>`+back('رجوع','home()'));
  try{localStorage.setItem('nwseen',String(Date.now()));if(NW.cl)localStorage.setItem('nwv',String(NW.cl.v))}catch(e){}
}
async function nwPoll(){
  const u=fbUser();if(!u||!FBDB||document.hidden)return;
  try{
    const s=await FBDB.collection('friends').doc(u.uid).collection('list').get();
    for(const d of s.docs){
      let on=false;const p=await FBDB.collection('presence').doc(d.id).get();
      if(p.exists)on=(Date.now()-(p.data().last||0))<180000;
      const nm=(p.exists&&p.data().name)||d.data().name||d.id;
      if(NW.fr[d.id]===false&&on)nwPush(nm+' بقى أونلاين 🟢',nm+' is online 🟢');
      NW.fr[d.id]=on;
    }
  }catch(e){}
}
setInterval(()=>{nwPoll()},60000);
nwLoad();
function shareGame(){var u='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';var m=LANG==='en'?'Play Imposter Squad with me \u{1F575}\uFE0F Free, no download: ':'العب معايا Imposter Squad \u{1F575}\uFE0F مجاناً وبدون تحميل: ';window.open('https://wa.me/?text='+encodeURIComponent(m+u),'_blank','noopener')}
function home(){ADGAME=false;try{musDuck(false)}catch(e){}V.h=1;shopApply();V(`<div class="hm">
<div class="hm-top"><button class="chip2 hm-ico" onclick="appSet()" aria-label="الإعدادات">⚙️</button><div class="hm-lang" dir="ltr"><button class="chip2 on" onclick="langMenu()" aria-label="${LANG4==='ar'?'تغيير اللغة':'Change language'}">🌐 ${LANG4==='fr'?'Français':LANG4==='de'?'Deutsch':LANG4==='ar'?'العربية':'English'}</button></div><div class="hm-tools"><button class="chip2 hm-ico" onclick="helpBot()" aria-label="مساعدة">${BOTI}</button><button class="chip2 hm-ico nwbtn" onclick="nwOpen()" aria-label="الجديد">🔔<span class="nwbdg" id="nwbdg" style="display:none"></span></button><button class="chip2 hm-ico" onclick="togTheme()" aria-label="الوضع الداكن">🌓</button>${coinTop()}</div></div>
<div class="hm-herowrap"><button class="hm-hero" onclick="S.mode='imp';cats()"><div class="hm-art">${DET}</div><h1>Imposter Squad</h1><p>العب مع صحابك من أي مكان</p><span class="hm-cta">العب</span></button>${acctChip()}</div>
${nySplash()}${dailyBar()}<button class="b" onclick="coinAd()" style="width:100%;margin-bottom:10px;font-weight:800;background:#2F6FDE;color:#fff;border-color:#2F6FDE">📺 ${LANG==='en'?'Watch an ad and earn '+COIN_AD+' 🪙':'اتفرج على إعلان واكسب '+COIN_AD+' 🪙'}</button><div class="hm-grid"><button class="hm-card c-bomb" onclick="bombOpen()"><div class="em">${BOOMART}</div><h2>القنبلة</h2></button><button class="hm-card c-guess" onclick="guessHome()"><div class="em">${GUESSART}</div><h2>خمّن الشخصية</h2></button><button class="hm-card c-oops" onclick="oopsHome()"><div class="em">${OOPSART}</div><h2 dir="ltr">Oops!</h2></button><button class="hm-card c-mil" onclick="milOpen()"><div class="em">${MILART}</div><h2>المليون</h2></button></div>
<button class="b g" onclick="shareGame()" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px"><span>\u{1F4F2}</span><span>ابعت لصحابك</span></button>
<p class="m hm-intro">لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.</p>
</div>`);nwBadge();setTimeout(()=>prizeClaim('open'),900)}
function cats(){
  const c=[MIX,...Object.keys(WORDS)].map(x=>btn(x,`setCat(this.dataset.c)" data-c="${x}`)).join('');
  V(`<h1>اختار الفئة</h1><div class="wrap">${c}</div>${btn('🌐 أونلاين',"onOpen('imp')")}${back('رجوع','home()')}`);
}
function setCat(c){S.cat=c;players()}

function players(err=''){
  const rows=S.players.map((p,i)=>`<div class="row"><b>${pn(p)}</b><span><button class="t" onclick="nameForm(${i})">تعديل</button><button class="t" onclick="del(${i})">حذف</button></span></div>`).join('');
  V(`<h1>اللاعبين</h1><p class="m">الفئة: ${S.cat}</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${err?`<p class="e">${err}</p>`:''}
  <label class="sw"><input type="checkbox" ${S.oddDiff?'checked':''} onchange="S.oddDiff=this.checked"> الامبوستر ياخد كلمة مختلفة</label>
  <p class="m s">لو مقفول: الامبوستر بيشوف «أنت برّه»</p>
  ${S.players.length>=MIN?btn('العب','start()','bl'):`<p class="m">محتاج ${MIN} لاعبين على الأقل</p>`}${back('تغيير الفئة','cats()')}`);
}
function nameForm(i,err=''){
  V(`<h1>${i<0?'لاعب جديد':'تعديل الاسم'}</h1><input type="text" id="nm" maxlength="20" placeholder="اسم اللاعب" value="${i<0?'':esc(S.players[i])}">${err?`<p class="e">${err}</p>`:''}${btn('حفظ',`saveName(${i})`,'g')}${back('رجوع','goBack()')}`);
  const f=$('#nm');f.focus();f.onkeydown=e=>{if(e.key==='Enter')saveName(i)};
}
function saveName(i){
  const n=$('#nm').value.trim();
  if(!n)return nameForm(i,'اكتب الاسم الأول');
  if(S.players.some((p,j)=>p===n&&j!==i))return nameForm(i,'الاسم ده موجود');
  if(i<0){S.players.push(n);S.scores[n]=S.scores[n]||0}
  else{const o=S.players[i];S.players[i]=n;if(o!==n){S.scores[n]=S.scores[o]||0;delete S.scores[o]}}
  goBack();
}
function del(i){const n=S.players[i];delete S.scores[n];S.players.splice(i,1);goBack()}

function start(){ADGAME=true;
  if(S.players.length<MIN)return players();
  const P=[...S.players],cat=S.cat===MIX?pick(Object.keys(WORDS)):S.cat;
  const pool=shuf(WORDS[cat]),main=pool[0],same=pool.slice(1);
  const other=Object.entries(WORDS).filter(([c])=>c!==cat).flatMap(([,w])=>w);
  const options=shuf([main,...shuf(same).slice(0,4),...shuf(other).slice(0,5)]);
  G={P,odd:rnd(P.length),main,oddWord:S.oddDiff?pick(same):null,cat,options,order:shuf(P),votes:P.map(()=>0)};
  deal(0,false);
}
function deal(c,rev){
  const n=G.P.length,h=`<p class="m">اللاعب ${c+1} من ${n}</p>`;
  if(rev)obeep(700,.06);
  if(!rev)return V(h+`<p>أعطِ الهاتف إلى</p><h1 class="big">${pn(G.P[c])}</h1>`+btn('اعرض كلمتي',`deal(${c},true)`,'bl'));
  const odd=c===G.odd,w=odd?G.oddWord:G.main,imp=odd&&!w;
  V(h+`<h2>${pn(G.P[c])}</h2><div class="card ${imp?'r':''}">${imp?'أنت برّه 🕵️':esc(w)}</div>`+btn('إخفاء والتالي',c+1<n?`deal(${c+1},false)`:'ask(0)','bl'));
}
function ask(s){
  const o=G.order,n=o.length;
  V(`<p class="m">السؤال ${s+1} من ${n}</p><div class="chip" style="background:var(--red)">${pn(o[s])}</div><p class="m">اسأل</p><p style="color:var(--red);font-size:24px">▼</p><div class="chip" style="background:var(--navy)">${pn(o[(s+1)%n])}</div>`+btn('التالي',s+1<n?`ask(${s+1})`:'vote(0)','bl'));
}
function vote(v){
  const cand=G.tie||G.P.map((_,i)=>i);
  const b=cand.map(j=>j===v?'':btn(pn(G.P[j]),`cast(${v},${j})`)).join('');
  V(`${G.tie?'<p class="m">تعادل! إعادة التصويت بين المتعادلين بس</p>':''}<p class="m">التصويت · ${v+1} من ${G.P.length}</p><p>أعطِ الهاتف إلى</p><h1>${pn(G.P[v])}</h1><h2 style="color:var(--red)">شاكك في مين؟</h2><div class="wrap">${b}</div>`);
}
function cast(v,j){obeep(560,.05);G.votes[j]++;v+1<G.P.length?vote(v+1):imp()}
const caught=()=>{const m=Math.max(...G.votes),t=G.votes.map((c,i)=>c===m?i:-1).filter(i=>i>=0);return t.length===1&&t[0]===G.odd};
function imp(){
  const m=Math.max(...G.votes),t=G.votes.map((c,i)=>c===m?i:-1).filter(i=>i>=0);
  if(t.length>1&&!G.revoted){obeep(300,.12);G.revoted=1;G.tie=t;G.votes=G.P.map(()=>0);vote(0);return}
  G.tie=null;
  const c=caught();
  if(c)obeep(880,.3);else obeep(200,.25);
  V(`<p class="m">الامبوستر هو</p><h1 class="big" style="color:var(--red)">${pn(G.P[G.odd])}</h1><b>${c?'اتكشف بالتصويت':'نجا من التصويت'}</b>`+btn('التالي',c?'guess()':'fin(null)','bl'));
}
function guess(){
  V(`<h2>الامبوستر يختار الكلمة</h2><div class="wrap">${G.options.map((w,i)=>btn(esc(w),`fin(G.options[${i}]===G.main)`)).join('')}</div>`);
}
function fin(r){
  dchAdd('imp');
  if(!G.paid){G.paid=1;winReward()}
  const odd=G.P[G.odd],c=caught(),win=!c||r===true;
  if(win)S.scores[odd]=(S.scores[odd]||0)+2;
  else G.P.forEach(p=>{if(p!==odd)S.scores[p]=(S.scores[p]||0)+1});
  const [msg,col]=r===null?['الامبوستر نجا من التصويت','red']:r?['الامبوستر عرف الكلمة ✔','red']:['خطأ ✘ الامبوستر مخمّنش صح','green'];
  if(win)obeep(200,.25);else obeep(880,.3);
  scores(msg,col);
}
function scores(msg,col){
  const rows=[...S.players].sort((a,b)=>(S.scores[b]||0)-(S.scores[a]||0)).map(p=>`<div class="sc"><span>${pn(p)}</span><span>${S.scores[p]||0}</span></div>`).join('');
  V(`<h1 style="color:var(--${col})">${msg}</h1><p>الكلمة: <b>${esc(G.main)}</b> · الفئة: ${G.cat}</p>${G.oddWord?`<p class="m">كلمة الامبوستر كانت: ${esc(G.oddWord)}</p>`:''}<p class="m">النقاط</p>${rows}<div class="wrap">${btn('دور جديد','start()','bl')}${btn('تعديل','players()')}</div>`);
}
/* ===== لعبة القنبلة ===== */
const star=(cx,cy,ro,ri,n,rot=0)=>Array.from({length:n*2},(_,i)=>{const r=i%2?ri:ro,a=Math.PI*i/n+rot;return (cx+r*Math.cos(a)).toFixed(0)+','+(cy+r*Math.sin(a)).toFixed(0)}).join(' ');
const burst=(cx,cy,s)=>`<polygon points='${star(cx,cy,s,s*.62,12)}' fill='#D8432B'/><polygon points='${star(cx,cy,s*.8,s*.5,12,.15)}' fill='#F5A623'/><polygon points='${star(cx,cy,s*.58,s*.36,12,.05)}' fill='#FFE066'/>`;
const PPL=['#2E9E4F','#2F6FDE','#F5A623','#9B59D0','#16B0A5'].map((c,i)=>{const x=50+i*75;return `<g><path d='M${x-22} 290 v-18 q0-24 22-24 q22 0 22 24 v18z' fill='${c}'/><circle cx='${x}' cy='245' r='19' fill='#FFD9B0'/><circle cx='${x-7}' cy='242' r='2.6' fill='#1F2A5A'/><circle cx='${x+7}' cy='242' r='2.6' fill='#1F2A5A'/><ellipse cx='${x}' cy='252' rx='4' ry='5' fill='#1F2A5A'/></g>`}).join('');
const BOOMART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 290'>${burst(200,112,105)}<circle cx='200' cy='124' r='42' fill='#0E1226'/><rect x='186' y='74' width='28' height='20' rx='5' fill='#0E1226'/><path d='M206 76 q20 -28 46 -22' stroke='#E8DCC0' stroke-width='6' fill='none' stroke-linecap='round'/>${PPL}</svg>`;
const BOMBIC=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 220'><circle cx='100' cy='130' r='70' fill='#1F2A5A' stroke='#6B7391' stroke-width='4'/><circle cx='78' cy='108' r='16' fill='#fff' opacity='.2'/><rect x='82' y='50' width='36' height='24' rx='6' fill='#1F2A5A' stroke='#6B7391' stroke-width='4'/><path d='M104 50 q22 -34 52 -28' stroke='#B9A77F' stroke-width='7' fill='none' stroke-linecap='round'/><polygon points='${star(158,22,20,8,6)}' fill='#F5A623'/></svg>`;
const BOOMBIG=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'>${burst(120,120,115)}</svg>`;
const QS={
'أكلات':['اذكر أكلة مصرية','اذكر نوع حلويات','اذكر أكلة بتتعمل بالأرز','اذكر ماركة مشروبات غازية','اذكر نوع جبنة','اذكر أكلة شارع','اذكر خضار ورقي','اذكر فاكهة صيفي','اذكر مطعم وجبات سريعة','اذكر أكلة بتتشوى','اذكر نوع مكرونة','اذكر نوع عصير'],
'أفلام':['اذكر فيلم أكشن','اذكر فيلم كوميدي مصري','اذكر ممثل أمريكي','اذكر فيلم أنيميشن','اذكر فيلم رعب','اذكر فيلم لأحمد حلمي','اذكر فيلم رومانسي','اذكر مسلسل رمضاني','اذكر ممثلة مصرية','اذكر فيلم له أجزاء كتير','اذكر شخصية كرتون','اذكر مخرج مشهور'],
'كرة القدم':['اذكر لاعب في ريال مدريد','اذكر نادي إنجليزي','اذكر لاعب مصري','اذكر دولة فازت بكأس العالم','اذكر ملعب مشهور','اذكر مدرب مشهور','اذكر نادي في الدوري الإسباني','اذكر لاعب برازيلي','اذكر حارس مرمى','اذكر نادي في الدوري المصري','اذكر لاعب في الدوري الإيطالي','اذكر لاعب بيلبس رقم 10']};
const BT=['كرة القدم','أفلام','أكلات','عشوائي'];
const B={types:new Set(['عشوائي'])};let BG={};
const goBack=()=>S.mode==='bomb'?bombSetup():S.mode==='mil'?milSetup():players();
const qpool=()=>B.types.has('عشوائي')?Object.values(QS).flat():[...B.types].flatMap(t=>QS[t]);
function newQ(){const p=qpool().filter(q=>!BG.used.has(q));if(!p.length)BG.used.clear();const q=pick(p.length?p:qpool());BG.used.add(q);return q}
function bombOpen(){S.mode='bomb';bombSetup()}
function bombSetup(){
  const rows=S.players.map((p,i)=>`<div class='row'><b>${pn(p)}</b><span><button class='t' onclick='nameForm(${i})'>تعديل</button><button class='t' onclick='del(${i})'>حذف</button></span></div>`).join('');
  const sel=B.types.has('عشوائي')?'عشوائي (كل الأنواع)':[...B.types].join('، ');
  V(`<button class='b dots' onclick='B.pre=false;bombTypes()'><i>•••</i>اختار أنواع الأسئلة</button><p class='m'>${sel}</p><h1>القنبلة</h1><p class='m'>اللاعبين</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${S.players.length>=2?btn('ابدأ اللعبة','bombPre()','bl'):`<p class='m'>محتاج لاعبين على الأقل</p>`}${back('رجوع','home()')}`);
}
function bombTypes(){
  const c=BT.map(t=>`<button class='chip2 ${B.types.has(t)?'on':''}' data-t='${t}' onclick='togType(this.dataset.t)'>${t}</button>`).join('');
  V(`<h2>اختار أنواع الأسئلة</h2><p class='m'>اختار نوع أو أكتر، أو عشوائي لكل الأنواع</p><div class='wrap'>${c}</div>${btn('تم',B.pre?'bombStart()':'bombSetup()','g')}`);
}
function togType(t){
  if(t==='عشوائي')B.types=new Set(['عشوائي']);
  else{B.types.delete('عشوائي');B.types.has(t)?B.types.delete(t):B.types.add(t);if(!B.types.size)B.types=new Set(['عشوائي'])}
  bombTypes();
}
function bombPre(){B.pre=true;bombTypes()}
function bombStart(){ADGAME=true;
  B.pre=false;clearTimeout(BG.t);
  const P=[...S.players];
  BG={P,cur:rnd(P.length),used:new Set(),over:false,end:Date.now()+(40+rnd(81))*1000};
  BG.q=newQ();BG.t=setTimeout(boom,BG.end-Date.now());
  bombShow();
}
function bombShow(){
  V(`<p class='m'>الدور على</p><h1 class='big'>${pn(BG.P[BG.cur])}</h1><div class='qcard'>${esc(BG.q)}</div><div class='bomb' role='button' tabindex='0' onclick='bombNext()' style='cursor:pointer'>${BOMBIC}</div><p class='m s'>اضغط على القنبلة لتمريرها للي بعدك</p>${btn('صعبة، غيّر السؤال','bombChange()')}`);
}
function bombNext(){if(Date.now()>=BG.end)return boom();BG.cur=(BG.cur+1)%BG.P.length;BG.q=newQ();obeep(600,.05);vib(15);bombShow()}
function bombChange(){if(Date.now()>=BG.end)return boom();BG.q=newQ();bombShow()}
function boom(){
  if(BG.over)return;BG.over=true;dchAdd('bomb');winReward();clearTimeout(BG.t);obeep(120,.5);vib([250,80,250]);
  V(`<div class='boomfig'>${BOOMBIG}</div><h1>القنبلة فرقعت!</h1><h2 style='color:var(--red)'>${pn(BG.P[BG.cur])} خسران</h2><div class='wrap'>${btn('إعادة اللعب','bombStart()','bl')}${btn('خروج','bombExit()')}</div>`);
}
function toHome(){onClose();milStop();clearTimeout(BG.t);clearOT();guessClear();clearTimeout(G.tmr);O=null;S.mode=null;home()}
function bombExit(){clearTimeout(BG.t);S.mode=null;home()}
/* ===== خمّن الشخصية (Guess Who) ===== */
const GWSK=['#F6CBA3','#B97A4B','#6E4026'],GWEY={br:'#6B3E1F',bl:'#2F8DE4',gr:'#3FAE49'},GWHC={blk:'#1E1A1A',brn:'#5A3720',bld:'#F2C94C',red:'#C4552B',gry:'#C9CCD6'};
const GWSH=['#C62F1B','#1560C8','#23902F','#D98A00','#6232D0','#08857B'],GWBG=['#FF7F5C','#19B5F0','#5CC43A','#FFB81F','#A56BFF'],GWHT=['#2F8DE4','#E4503A','#3FAE49','#8B5CF6','#F2A918'];
/* الاسم، النوع، البشرة، لون الشعر، الشكل، نظارة، قبعة، ذقن، شنب، حلق */
const GWR=[
['ليلى','f',1,'brn','long',0,0,0,0,1],['تامر','m',0,'blk','short',1,0,0,1,0],['سارة','f',0,'blk','long',1,0,0,0,0],['منى','f',2,'blk','curly',0,0,0,0,1],
['حسن','m',3,'blk','short',0,0,1,0,0],['روز','f',0,'gry','bun',1,0,0,0,0],['جاك','m',0,'bld','short',0,1,0,0,0],['ليا','f',1,'red','long',0,0,0,0,0],
['رامي','m',1,'brn','short',0,1,0,0,0],['آية','f',2,'blk','bun',0,0,0,0,1],['بيلا','f',0,'red','curly',0,0,0,0,0],['صوفيا','f',0,'bld','long',0,0,0,0,1],
['جون','m',2,'none','bald',1,0,1,1,0],['هدى','f',1,'gry','long',1,0,0,0,0],['ثيو','m',0,'bld','short',1,0,0,0,0],['آني','f',0,'red','long',0,0,0,0,0],
['بول','m',1,'red','short',0,0,1,0,0],['أوليفيا','f',3,'bld','curly',0,0,0,0,1],['كلوي','f',1,'brn','bun',0,0,0,0,0],['نورا','f',2,'brn','short',0,1,0,0,0],
['جيمس','m',0,'blk','short',1,1,0,0,0],['بيل','m',0,'bld','short',0,0,0,1,0],['جوليا','f',2,'gry','curly',0,0,0,0,1],['ناعومي','f',0,'blk','long',0,0,0,0,0],
['ريان','m',0,'none','bald',1,0,0,1,0],['داود','m',3,'blk','curly',0,0,1,0,0],['ميلا','f',1,'bld','short',1,0,0,0,1],['يوسف','m',2,'gry','short',0,1,1,0,0],
['بن','m',2,'none','bald',1,0,0,1,0],['عمر','m',3,'none','bald',0,0,1,0,0],['سيف','m',2,'blk','curly',0,0,0,1,0],['كريم','m',1,'gry','short',0,0,1,0,0],
['جنى','f',2,'red','bun',0,0,0,0,1],['مريم','f',0,'brn','curly',1,0,0,0,0],['فريدة','f',3,'blk','bun',0,1,0,0,0],
['زياد','m',0,'red','short',0,0,0,1,0],['آدم','m',2,'bld','curly',0,0,0,0,0],['سلمى','f',1,'gry','long',0,1,0,0,0],
['ياسين','m',3,'brn','curly',0,0,1,0,0],['حبيبة','f',0,'red','curly',0,0,0,0,1]
].map((r,i)=>({n:r[0],g:r[1],sk:[0,0,1,2][r[2]],ey:['br','bl','gr'][(i*7+(i>>1))%3],hc:r[3],st:r[4],gl:r[5],ht:r[6],bd:r[7],mu:r[8],ea:r[9]})).filter((_,i)=>![3,10,12,15,18,21,22,23,26,28].includes(i));
const gwLen=c=>c.st==='bald'?'bald':(c.st==='long'||c.st==='bun')?'long':'short';
const GWC=[
 {id:'sk',l:'لون البشرة',o:[['0','فاتح'],['1','وسط'],['2','غامق']],f:(c,k)=>String(c.sk)===k},
 {id:'g',l:'الجنس',o:[['m','ولد'],['f','بنت']],f:(c,k)=>c.g===k},
 {id:'ey',l:'لون العين',o:[['br','بني'],['bl','أزرق'],['gr','أخضر']],f:(c,k)=>c.ey===k},
 {id:'ac',l:'إكسسوارات',o:[['gl','نظارة'],['ht','قبعة'],['ea','حلق'],['no','لا يوجد']],f:(c,k)=>k==='no'?!(c.gl||c.ht||c.ea):!!c[k]},
 {id:'hl',l:'طول الشعر',o:[['bald','أصلع'],['short','قصير'],['long','طويل']],f:(c,k)=>gwLen(c)===k},
 {id:'hc',l:'لون الشعر',o:[['blk','أسود'],['brn','بني'],['bld','أشقر'],['red','أحمر'],['gry','رمادي']],f:(c,k)=>c.hc===k},
 {id:'bd',l:'اللحية',o:[['no','لا يوجد'],['mu','شنب'],['bd','لحية']],f:(c,k)=>k==='no'?!(c.bd||c.mu):k==='mu'?(!!c.mu&&!c.bd):!!c.bd},
 {id:'st',l:'تسريحة الشعر',o:[['short','قصير'],['long','طويل'],['curly','كيرلي'],['bun','كعكة']],f:(c,k)=>c.st===k}
];
const GWQ=GWC.flatMap(x=>x.o.map(([k,t])=>[x.id+'.'+k,x.l+': '+t+'؟',c=>x.f(c,k)]));
const GWI=GWQ.map(q=>q[0]);
const GWREDC={};
const gwRed=id=>GWREDC[id]||(GWREDC[id]=new Set(GWQ.filter(b=>b[0]!==id&&(()=>{const a=GWQ[GWI.indexOf(id)][2];return GWR.every(c=>a(c)===b[2](c))||GWR.every(c=>a(c)!==b[2](c))})()).map(b=>b[0])));
const gwUsed=(t,id)=>GW.asked[t].has(id);
const gwAv=i=>{
  const c=GWR[i%GWR.length],sk=GWSK[c.sk],hc=GWHC[c.hc]||'#3B2A22',sh=GWSH[i%6],hat=GWHT[i%5];
  let s=`<rect width='60' height='64' fill='${GWBG[i%5]}'/>`;
  if(c.st==='long')s+=`<path d='M15 30Q13 9 30 9Q47 9 45 30L47 58L13 58Z' fill='${hc}'/>`;
  s+=`<path d='M8 64Q9 48 30 47Q51 48 52 64Z' fill='${sh}'/><rect x='26' y='40' width='8' height='9' fill='${sk}'/><circle cx='17' cy='31' r='3' fill='${sk}'/><circle cx='43' cy='31' r='3' fill='${sk}'/><ellipse cx='30' cy='30' rx='13' ry='15' fill='${sk}'/>`;
  if(c.st==='curly')s+=[[19,17],[25,12],[32,11],[39,14],[43,21],[17,24]].map(p=>`<circle cx='${p[0]}' cy='${p[1]}' r='6.5' fill='${hc}'/>`).join('');
  else if(c.st!=='bald'){
    s+=`<path d='M16.5 29Q15 10 30 10Q45 10 43.5 29Q41 20 30 19Q19 20 16.5 29Z' fill='${hc}'/>`;
    if(c.st==='bun')s+=`<circle cx='30' cy='8' r='5' fill='${hc}'/>`;
  }
  if(c.bd)s+=`<path d='M17 34Q18 51 30 51Q42 51 43 34Q38 43 30 43Q22 43 17 34Z' fill='${hc}'/>`;
  const ec=GWEY[c.ey];s+=`<ellipse cx='24' cy='30' rx='3.2' ry='2.6' fill='#fff'/><ellipse cx='36' cy='30' rx='3.2' ry='2.6' fill='#fff'/><circle cx='24' cy='30' r='2' fill='${ec}'/><circle cx='36' cy='30' r='2' fill='${ec}'/><circle cx='24' cy='30' r='.9' fill='#111'/><circle cx='36' cy='30' r='.9' fill='#111'/><path d='M25 38Q30 42 35 38' stroke='#8A4B3A' stroke-width='1.8' fill='none' stroke-linecap='round'/>`;
  if(c.mu)s+=`<path d='M22 37Q30 33 38 37Q30 40 22 37Z' fill='${hc}'/>`;
  if(c.gl)s+=`<g fill='none' stroke='#1F2A5A' stroke-width='1.4'><circle cx='24' cy='30' r='5'/><circle cx='36' cy='30' r='5'/><path d='M29 30h2'/></g>`;
  if(c.ea)s+=`<circle cx='16' cy='37' r='1.9' fill='#F2C94C'/><circle cx='44' cy='37' r='1.9' fill='#F2C94C'/>`;
  if(c.ht)s+=`<path d='M15 22Q15 7 30 7Q45 7 45 22Z' fill='${hat}'/><rect x='11' y='21' width='38' height='4.5' rx='2.2' fill='${hat}' stroke='#000' stroke-opacity='.18'/>`;
  return `<svg viewBox='0 0 60 64' preserveAspectRatio='xMidYMid slice'>${s}</svg>`;
};
const GUESSART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180'><defs><linearGradient id='gq' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9B6BFF'/><stop offset='1' stop-color='#5B2FD0'/></linearGradient></defs><rect width='300' height='180' rx='22' fill='url(#gq)'/>${[0,1,2,3,4].map(k=>[[9,1,2,3,4],[7,12,16,20,25]][0][k]).map((i,k)=>`<svg x='${22+k*50}' y='24' width='44' height='47' viewBox='0 0 60 64'>${gwAv(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`).join('')}${[5,10,14,18,19].map((i,k)=>`<svg x='${22+k*50}' y='78' width='44' height='47' viewBox='0 0 60 64'>${gwAv(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`).join('')}<text x='150' y='160' font-size='24' font-weight='800' fill='#fff' text-anchor='middle'>?</text></svg>`;

let GW={c:0};
function guessClear(){clearTimeout(GW.c)}
const gwNm=p=>GW.bot?(p===0?'أنت':'الكمبيوتر'):'لاعب '+(p+1);
const gwTile=(i,mini)=>`<button class='gwt' id='gw${mini?'m':''}${i}' ${mini?'':`onclick='gwTap(${i})'`} aria-label='${esc(GWR[i].n)}'><div class='in'><div class='f'>${gwAv(i)}<span>${esc(GWR[i].n)}</span></div><div class='b'>?</div></div></button>`;
const gwGrid=(id,cls)=>`<div class='gwg ${cls||''}' id='${id}'>${GWR.map((_,i)=>gwTile(i,cls==='mini')).join('')}</div>`;

function guessHome(){
  guessClear();GW={c:0};V.h=1;
  const d=i=>`<span class='dc ${['a','b','c'][i[0]]}' style='overflow:hidden;opacity:.55'>${gwAv(i[1])}</span>`;
  V(`<div class='ohd' style='background:radial-gradient(circle at 80% 0,#B99BFF 0,transparent 55%),linear-gradient(160deg,#8B5CF6,#4F2FC4)'>${d([0,3])}${d([1,7])}${d([2,13])}<div style='display:flex;justify-content:flex-end;position:relative'></div><div class='otitle' style='font-size:40px;-webkit-text-stroke:6px #2A1670;direction:rtl'>خمّن الشخصية</div></div>
  <div class='pnl' style='margin-top:-46px;padding:18px 14px;position:relative'>
    <p style='font-size:16px;line-height:1.7;font-weight:800'>اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!</p>
    ${stkBadge('gw')}
    <button class='ob gr' onclick='gwHow(0)'><i>▶</i><span><b>كيف تلعب</b></span></button>
    <button class='ob' onclick="friendChoice('gw','gwStart(false)','guessHome()')"><i>${ICP}</i><span><small>العب ضد</small><b>صديق</b></span></button>
    <button class='ob' onclick='gwMode()'><i>${ICR}</i><span><small>العب ضد</small><b>الكمبيوتر</b></span></button>
  </div>
  <button class='b' style='background:#DF8D72;color:#fff;box-shadow:0 4px 0 #B96B52' onclick='toHome()'>رجوع</button>`);
}

/* --- كيف تلعب: 4 شرائح --- */
function gwHow(k){
  const box=(q,a)=>`<div class='gwqb'>${q}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b></div>`;
  const off=idx=>{setTimeout(()=>idx.forEach(i=>{const e=document.getElementById('gwm'+i);e&&e.classList.add('off')}),30)};
  const S=[
    {a:()=>gwGrid('gwmg','mini')+`<p style='font-weight:800;margin-top:6px'>اختار شخصيتك!</p>`,t:'اختار شخصيتك في بداية اللعبة.'},
    {a:()=>gwGrid('gwmg','mini')+box('طول الشعر: أصلع؟',false),t:'اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.'},
    {a:()=>{off(GWR.map((c,i)=>gwLen(c)==='bald'?i:-1).filter(i=>i>=0));return gwGrid('gwmg','mini')+box('طول الشعر: أصلع؟',false)},t:'استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.'},
    {a:()=>`<div class='gwgs'><div><small>خمّنت</small><div class='gwt big'><div class='f'>${gwAv(11)}<span>${GWR[11].n}</span></div></div></div><div><small>خصمك اختار</small><div class='gwt big'><div class='b' style='display:flex;align-items:center;justify-content:center;position:absolute;inset:0;border-radius:10px;background:#3FA9F5'>?</div></div></div></div>`,t:'أول واحد يخمّن شخصية خصمه يكسب اللعبة.'}
  ][k];
  V.h=1;
  V(`<h2>كيف تلعب</h2><div class='pnl' style='padding:12px'><div class='gwhow'>${S.a()}</div><p style='font-weight:800;font-size:18px;line-height:1.6'>${S.t}</p></div><div class='dotsr'>${[0,1,2,3].map(i=>`<i class='${i===k?'on':''}'></i>`).join('')}</div><div class='wrap'>${k>0?`<button class='b' onclick='gwHow(${k-1})'>${TRON()?'←':'→'}</button>`:''}${btn('تمام','guessHome()','g')}${k<3?`<button class='b' onclick='gwHow(${k+1})'>${LANG==='en'?'→':'←'}</button>`:''}</div>`);
}

/* --- الحالة --- */
function gwLevel(){
  V.h=1;
  const o=[['normal','عادي','😊'],['hard','صعب','😠'],['extreme','اكستريم','💀']].map(([k,n,e])=>`<button class='ob' onclick="gwStart(true,'${k}')"><i>${e}</i><span><small>المستوى</small><b>${n}</b></span></button>`).join('');
  V(`<h2>اختار المستوى</h2><div class='pnl'>${o}</div><button class='t' onclick='gwMode()'>رجوع</button>`);
}

/* --- وضع الكمبيوتر: مراحل / كلاسيك --- */
let GWP=1;try{GWP=Math.max(1,Math.min(51,parseInt(localStorage.getItem('gwprog'),10)||1))}catch(e){}
function gwMode(){
  guessClear();V.h=1;
  V(`<h2>اختار الوضع</h2><div class='pnl'>
    <button class='ob' onclick='gwLevels()'><i>🏆</i><span><small>50 مرحلة</small><b>المراحل</b></span></button>
    <button class='ob' onclick='gwLevel()'><i>🎯</i><span><small>عادي · صعب · اكستريم</small><b>كلاسيك</b></span></button>
  </div><button class='t' onclick='guessHome()'>رجوع</button>`);
}
/* إعدادات صعوبة كل مرحلة: كل ما الرقم يزيد الكمبيوتر بيبقى أذكى، والزعيم (10/20/30/40/50) أقوى من اللي قبله بكتير */
function gwCfg(L){
  const boss=L%10===0,H={10:2,20:3,30:5,40:7,50:9};
  if(boss)return{boss:true,pRand:0,pForget:0,noise:.01,mm:true,fast:true,risky:true,head:H[L]};
  return{boss:false,
    pRand:Math.max(0,.75*(1-L/35)),        // بيسأل أسئلة عشوائية
    pForget:Math.max(0,.5*(1-L/25)),       // بينسى يشيل بعض الشخصيات
    noise:Math.max(.01,3*(1-L/45)),        // عشوائية اختيار السؤال
    mm:L>=26,                              // أذكى سؤال دايمًا
    fast:L>=15,                            // بيخمّن فورًا أول ما يتأكد
    risky:L>=30,                           // بيجازف لما يتبقى اتنين
    head:L>=25?Math.floor((L-15)/10):0};    // شخصيات مستبعدة من البداية
}
let GWS=[];
function gwSecret(){const n=Date.now();GWS=GWS.filter(t=>n-t<3000);GWS.push(n);if(GWS.length>=7){GWS=[];try{if(GWP>=51){GWP=parseInt(localStorage.getItem('gwreal'),10)||1;localStorage.removeItem('gwreal')}else{localStorage.setItem('gwreal',String(GWP));GWP=51}localStorage.setItem('gwprog',String(GWP))}catch(e){GWP=GWP>=51?1:51}vib([40,40,40]);gwLevels()}}
function gwLevels(){
  guessClear();V.h=1;
  const t=[...Array(50)].map((_,i)=>{const L=i+1,b=L%10===0,lk=L>GWP,dn=L<GWP;
    return `<button class='lv ${b?'boss':''} ${lk?'lock':dn?'done':'cur'}' ${lk?'disabled':''} onclick='gwLvIntro(${L})' aria-label='المرحلة ${L}'><span>${b?'👑':''}${L}</span><small>${lk?'🔒':dn?'✔':'&nbsp;'}</small></button>`}).join('');
  V(`<h2 onclick='gwSecret()' style='user-select:none;-webkit-tap-highlight-color:transparent'>المراحل</h2><p class='m s'>خلّص المرحلة عشان تفتح اللي بعدها · 👑 زعيم</p><div class='lvg'>${t}</div><button class='t' onclick='gwMode()'>رجوع</button>`);
}
function gwLvIntro(L){
  guessClear();V.h=1;
  const C=gwCfg(L),b=C.boss,k=Math.ceil(L/10),nm=['مبتدئ','متوسط','محترف','خبير','أسطورة'][k-1];
  const perk=C.head?`<p style='font-weight:800'>${b?'الزعيم بيبدأ بميزة':'الكمبيوتر بيبدأ بميزة'}: ${C.head} شخصيات مستبعدة من البداية</p>`:'';
  const bl=b?`<p class='m'>الزعيم ما بيغلطش وبيخمّن أول ما يتأكد</p>`:'';
  V(`<div class='og' style='--oc:${b?'#D8432B':'#2F6FDE'};color:#fff;padding:22px 12px'><h1 class='big'>${b?'👑':'🎯'}</h1><h2>${b?'زعيم المرحلة':'المرحلة'} ${L}</h2><p style='font-size:22px;letter-spacing:3px'>${'★'.repeat(k)+'☆'.repeat(5-k)}</p><p>${nm}</p></div>${perk}${bl}<div class='wrap'>${btn('ابدأ',`gwStart(true,'level',${L})`,'g')}${L===GWP?btn('📺 شاهد إعلان وتخطَّ المرحلة',`gwSkipAd(${L})`)+coinSkipBtn(`gwSkipCoins(${L})`):''}${btn('رجوع','gwLevels()')}</div>`);
}
function gwLvDone(win){
  const L=GW.L;let h;
  if(win){
    const fresh=L+1>GWP;
    if(fresh){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
    h=(L%10===0?'👑 هزمت الزعيم! ':'')+(L===50?'🏆 خلصت كل المراحل!':fresh?'🔓 فتحت المرحلة '+(L+1):'المرحلة '+L+' خلصت ✔');
    const gwC=L%10===0?20:10;coinAdd(gwC);h+=' · +'+gwC+' 🪙';
  }else h='المرحلة '+L+' — حاول تاني';
  return `<p style='font-weight:800;margin-top:6px'>${h}</p>`;
}
function gwSkipAd(L){
  if(L>GWP)return;
  adReward('skip_guess_level',()=>{
    if(L+1>GWP){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
    coinToast('تم تخطي المرحلة '+L+' ✔');
    if(L<50)gwLvIntro(L+1);else gwLevels();
  });
}
function gwSkipCoins(L){
  if(L>GWP)return;
  if(!coinSpend(COIN_SKIP))return;
  if(L+1>GWP){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
  coinToast('تم تخطي المرحلة '+L+' ✔');
  if(L<50)gwLvIntro(L+1);else gwLevels();
}
function gwLvBtns(win){
  const L=GW.L;
  return (win?(L<50?btn('المرحلة التالية',`gwLvIntro(${L+1})`,'g'):''):btn('حاول تاني',`gwLvIntro(${L})`,'bl')+(L===GWP?btn('📺 شاهد إعلان وتخطَّ المرحلة',`gwSkipAd(${L})`)+coinSkipBtn(`gwSkipCoins(${L})`):''))+btn('المراحل','gwLevels()');
}
function gwStart(bot,lv,L){ADGAME=true;
  guessClear();
  GW={bot,L:L||0,lv:lv||'normal',hist:[],cat:null,p:[null,null],el:[new Set(),new Set()],asked:[new Set(),new Set()],qa:[null,null],t:0,mode:'pick',pick:null,did:false,conf:null,sheet:false,cand:GWR.map((_,i)=>i),botMsg:null,c:0};
  gwPick(0);
}
function gwPick(p){
  GW.t=p;GW.mode='pick';GW.pick=null;V.h=1;
  V(`<div class='gwb'><div class='gwh'><b>${bot0()?'اختار شخصيتك':esc(gwNm(p))+': اختار شخصيتك'}</b><button class='xb' onclick='guessHome()'>خروج</button></div>${GW.bot||p===0?'':''}<p class='m' style='color:inherit;opacity:.85'>${GW.bot?'':'اللاعب التاني يبعد عينه عن الشاشة'}</p>${gwGrid('gwgrid')}<div class='wrap' id='gwbar'><button class='b g' id='gwok' disabled onclick='gwOk()'>تأكيد</button></div></div>`);
}
const bot0=()=>GW.bot;
function gwOk(){
  if(GW.pick===null)return;
  GW.p[GW.t]=GW.pick;
  if(GW.bot){GW.p[1]=(GW.pick+1+Math.floor(Math.random()*(GWR.length-1)))%GWR.length;GW.t=0;
    if(GW.L){const k=gwCfg(GW.L).head,pool=GWR.map((_,i)=>i).filter(i=>i!==GW.pick).sort(()=>Math.random()-.5).slice(0,k);GW.cand=GWR.map((_,i)=>i).filter(i=>!pool.includes(i))}
    return gwTurnStart(0)}
  if(GW.t===0){V.h=1;GW.mode='hand';V(`<h2>تمام!</h2><p>أعطِ الموبايل للاعب 2</p>${btn('جاهز','gwPick(1)','bl')}`)}
  else gwHand(0);
}
function gwHand(t){
  V.h=1;GW.mode='hand';
  V(`<p class='m'>الدور على</p><h1 class='big'>${esc(gwNm(t))}</h1><p>أعطِ الموبايل له، وما حدش يبص على الشاشة</p>${btn('جاهز',`gwTurnStart(${t})`,'bl')}`);
}
function gwTurnStart(t){GW.t=t;GW.did=false;GW.xq=false;GW.mode='elim';GW.conf=null;GW.sheet=false;gwTurn()}

function gwTurn(){
  V.h=1;const t=GW.t,me=GW.p[t],col=t===0?'#C98A6B':'#6B8FC9';
  V(`<div class='gwb' style='background:${col}'><div class='gwh'><b>${GW.bot?'دورك':'دور '+esc(gwNm(t))}</b><span class='gwme'><span class='gwmf'>${gwAv(me)}</span>${esc(GWR[me].n)}</span><button class='xb' onclick='guessHome()'>خروج</button></div><div id='gwq'></div>${gwGrid('gwgrid')}<div id='gwsheet'></div><div class='wrap' id='gwbar'></div></div>`);
  GW.el[t].forEach(i=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')});
  gwUp();
}
function gwUp(){
  const t=GW.t,q=GW.qa[t],bq=document.getElementById('gwq');if(!bq)return;
  let h='';
  if(GW.botMsg&&GW.botMsg.prev)h+=`<div class='gwqb' style='background:#FFF4D6'>${esc(gwNm(GW.botMsg.f))} سأل: ${esc(GW.botMsg.prev.q)}<b class='${GW.botMsg.prev.a?'y':'n'}'>${GW.botMsg.prev.a?'أيوه ✔':'لا ✘'}</b></div>`;
  if(GW.botMsg)h+=`<div class='gwqb' style='background:#FFF4D6'>${GW.bot?'الكمبيوتر':esc(gwNm(GW.botMsg.f))} سأل: ${esc(GW.botMsg.q)}<b class='${GW.botMsg.a?'y':'n'}'>${GW.botMsg.a?'أيوه ✔':'لا ✘'}</b></div>`;
  if(q)h+=(q.prev?`<div class='gwqb'>${esc(q.prev.q)}<b class='${q.prev.a?'y':'n'}'>${q.prev.a?'أيوه ✔':'لا ✘'}</b></div>`:'')+`<div class='gwqb'>${esc(q.q)}<b class='${q.a?'y':'n'}'>${q.a?'أيوه ✔':'لا ✘'}</b></div>`;
  else if(GW.mode==='guess')h+=`<div class='gwqb'>اضغط على الشخصية اللي تظن إنها شخصية خصمك</div>`;
  else h+=`<div class='gwqb'>اسأل سؤال عشان تعرف مواصفات شخصية خصمك</div>`;
  bq.innerHTML=TRH(h);
  const sh=document.getElementById('gwsheet');
  sh.innerHTML=TRH(GW.sheet?`<div class='gwsh'><div class='wrap'>${GWC.map(x=>`<button class='chip2 ${GW.cat===x.id?'on':''}' data-c='${x.id}' onclick='GW.cat=this.dataset.c;gwUp()'>${x.l}</button>`).join('')}</div>${GW.cat?`<div class='wrap'>${GWC.find(x=>x.id===GW.cat).o.map(([k,t])=>{const id=GW.cat+'.'+k,u=gwUsed(GW.t,id);return `<button class='b ${u?'':'bl'}' ${u?'disabled':''} data-i='${id}' onclick='gwAsk(this.dataset.i)'>${t}</button>`}).join('')}</div>`:''}<button class='t' onclick='GW.sheet=false;gwUp()'>إغلاق</button></div>`:'');
  const bar=document.getElementById('gwbar');
  if(GW.conf!==null)bar.innerHTML=TRH(`<p style='width:100%;font-weight:800'>تخمّن إنها ${esc(GWR[GW.conf].n)}؟</p><button class='b g' onclick='gwGuess()'>تأكيد التخمين</button><button class='b' onclick='GW.conf=null;gwUp()'>إلغاء</button>`);
  else if(GW.sheet)bar.innerHTML='';
  else bar.innerHTML=TRH(`<button class='b bl' ${GW.did?'disabled':''} onclick='GW.sheet=true;GW.cat=null;gwUp()'>اسأل ❓</button><button class='b ${GW.mode==='guess'?'g':''}' onclick='GW.mode=GW.mode===\"guess\"?\"elim\":\"guess\";gwUp()'>خمّن 🎯</button><button class='b' ${GW.did?'':'disabled'} onclick='gwEnd()'>إنهاء الدور ✔</button>${GW.did&&!GW.xq&&GW.mode!=='botturn'?`<button class='b' style='background:#F4C542;color:#3B2F47' onclick='gwBuyQ()'>🪙 سؤال زيادة · ${COIN_ASK}</button>`:''}`);
  document.querySelectorAll('#gwgrid .gwt').forEach(e=>e.classList.toggle('gs',GW.mode==='guess'));
}
function gwBuyQ(){
  if(!GW||GW.mode==='botturn'||GW.mode==='over'||!GW.did||GW.xq)return;
  if(!coinSpend(COIN_ASK))return;
  GW.xq=true;GW.did=false;GW.sheet=true;GW.cat=null;gwUp();
}
function gwAsk(id){
  const t=GW.t,x=GWQ[GWI.indexOf(id)];if(!x||GW.did||gwUsed(t,id))return;
  const a=x[2](GWR[GW.p[1-t]]);
  GW.asked[t].add(id);GW.hist.push([x,a,t]);GW.qa[t]={q:x[1],a,prev:GW.xq?GW.qa[t]:null};GW.did=true;GW.sheet=false;GW.botMsg=null;
  if(GW.mode==='guess')GW.mode='elim';
  gwUp();gwPop(x[1],a);
}
function gwPop(q,a){
  toTop();
  const e=document.querySelector('#gwq .gwqb');
  if(e&&e.animate)e.animate([{transform:'scale(1.07)',filter:'brightness(1.15)'},{transform:'scale(1)',filter:'none'}],{duration:650,easing:'ease-out'});
}
function gwPopOld(q,a){
  const d=document.createElement('div');
  d.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:0;right:0;z-index:50;display:flex;justify-content:center;padding:0 12px;pointer-events:none';
  d.innerHTML=TRH(`<div class='gwqb' style='width:100%;max-width:360px;padding:10px 16px;border-radius:16px;font-size:15px;gap:2px;box-shadow:0 6px 20px rgba(0,0,0,.35)'>${esc(q)}<b class='${a?'y':'n'}' style='font-size:24px'>${a?'أيوه ✔':'لا ✘'}</b></div>`);
  const k=()=>d.remove();d.onclick=k;setTimeout(k,2200);document.body.appendChild(d);
}
function gwTap(i){
  if(GW.mode==='pick'){
    GW.pick=i;document.querySelectorAll('#gwgrid .gwt').forEach((e,k)=>e.classList.toggle('sel',k===i));
    const b=document.getElementById('gwok');if(b)b.disabled=false;return;
  }
  if(GW.mode==='guess'){GW.conf=i;GW.sheet=false;return gwUp()}
  if(GW.mode==='elim'){
    const s=GW.el[GW.t],e=document.getElementById('gw'+i);
    if(s.has(i)){s.delete(i);e.classList.remove('off')}else{s.add(i);e.classList.add('off')}
  }
}
function gwGuess(){
  const t=GW.t,g=GW.conf;
  const ok=g===GW.p[1-t];
  gwOver(ok?t:1-t,g,t);
}
function gwEnd(){
  if(!GW.did)return;
  if(GW.bot){GW.t=1;gwBot()}else{const m=GW.qa[GW.t];GW.botMsg=m?{q:m.q,a:m.a,f:GW.t,prev:m.prev}:null;GW.qa[GW.t]=null;gwHand(1-GW.t)}
}
function gwBot(){
  V.h=1;GW.mode='botturn';
  const cand=GW.cand,keepOff=GWR.map((_,i)=>i).filter(i=>!cand.includes(i));
  V(`<div class='gwb' style='background:#6B8FC9'><div class='gwh'><b>${BOTI} دور الكمبيوتر</b><button class='xb' onclick='guessHome()'>خروج</button></div><div class='gwqb' id='gwbs'></div>${gwGrid('gwgrid')}<div class='wrap' id='gwbar'></div></div>`);
  keepOff.forEach(i=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')});
  const st=h=>{const e=document.getElementById('gwbs');if(e)e.innerHTML=TRH(h)};
  const wait=(f,ms)=>{GW.c=setTimeout(f,ms)};
  const guess=g=>{
    st('الكمبيوتر بيخمّن… 🎯');
    const e=document.getElementById('gw'+g);e&&e.classList.add('sel');
    wait(()=>gwOver(g===GW.p[0]?1:0,g,1),1600);
  };
  st('الكمبيوتر بيفكر… 🤔');
  wait(()=>{
    const lv=GW.lv,tg=GWR[GW.p[0]],C=GW.L?gwCfg(GW.L):null;
    if(cand.length===1)return guess(cand[0]);
    if(C&&C.risky&&cand.length===2&&GW.hist.filter(h=>h[2]===0).length>=4)return guess(cand[Math.floor(Math.random()*2)]);
    let best=null,bs=1e9;const valid=[];
    GWQ.forEach(x=>{
      if(gwUsed(1,x[0]))return;
      const n=cand.filter(i=>x[2](GWR[i])).length;
      if(n===0||n===cand.length)return;
      valid.push(x);
      let sc;
      if(C?C.mm:lv==='extreme')sc=Math.max(n,cand.length-n)+Math.random()*.01;
      else sc=Math.abs(2*n-cand.length)+Math.random()*(C?C.noise:(lv==='hard'?1.2:3));
      if(sc<bs){bs=sc;best=x}
    });
    if(valid.length&&Math.random()<(C?C.pRand:(lv==='normal'?.35:0)))best=valid[Math.floor(Math.random()*valid.length)];
    if(!best)return guess(cand[Math.floor(Math.random()*cand.length)]);
    const step=Math.round(Math.min(330,Math.max(150,3300/Math.max(1,cand.length-0)))),a=best[2](tg),keep0=cand.filter(i=>best[2](GWR[i])===a),out0=cand.filter(i=>!keep0.includes(i)),out=C&&C.pForget?out0.filter(()=>Math.random()>=C.pForget):out0,keep=cand.filter(i=>!out.includes(i));
    GW.asked[1].add(best[0]);
    st(`الكمبيوتر بيسأل:<span>${esc(best[1])}</span><b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b>`);
    wait(()=>{
      st(`${esc(best[1])}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b><span style='font-size:12px;font-weight:500'>الكمبيوتر بيشيل الشخصيات المستبعدة…</span>`);
      out.forEach((i,k)=>setTimeout(()=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')},500+k*step));
      wait(()=>{
        GW.cand=keep;GW.botMsg={q:best[1],a};
        if(C&&C.fast&&keep.length===1)return guess(keep[0]);
        st(`${esc(best[1])}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b><span style='font-size:12px;font-weight:500'>الكمبيوتر خلّص دوره</span>`);
        const bar=document.getElementById('gwbar');
        if(bar)bar.innerHTML=TRH(`<button class='b g' onclick='gwBotDone()'>دورك</button>`);
      },900+out.length*step);
    },800);
  },1500);
}
function gwBotDone(){GW.qa[0]=null;gwTurnStart(0)}
function gwOver(w,g,gt){
  if(GW.bot&&w===0)dchAdd('gw_win');
  if(!GW.paid){GW.paid=1;if(!GW.bot||w===0)winReward()}
  obeep(880,.3);guessClear();V.h=1;GW.mode='over';const sr=GW.bot&&!GW.L?stkRec('gw',w===0):null,lvr=GW.L?gwLvDone(w===0):'';
  const real=GW.p[1-gt],ok=g===real;
  V(`<div class='og' style='--oc:#8B5CF6;color:#fff;padding:22px 12px'><h1 class='big bn'>🏆</h1><h2>${esc(gwNm(w))} ${GW.bot&&w===0?'كسبت':'كسب'}!</h2><p style='font-size:14px'>${esc(gwNm(gt))} خمّن ${esc(GWR[g].n)} — ${ok?'تخمين صح ✔':'تخمين غلط ✘'}</p>${sr?`<p style='font-weight:800;margin-top:6px'>${stkMsg(sr)}</p>`:''}${lvr}</div><div class='gwgs'><div><small>اللي اتخمّن</small><div class='gwt big'><div class='f'>${gwAv(g)}<span>${esc(GWR[g].n)}</span></div></div></div><div><small>شخصية ${esc(gwNm(1-gt))}</small><div class='gwt big'><div class='f'>${gwAv(real)}<span>${esc(GWR[real].n)}</span></div></div></div></div><div class='wrap'>${GW.L?gwLvBtns(w===0):btn('العب تاني',`gwStart(${GW.bot},'${GW.lv}')`,'bl')+btn('القائمة','toHome()')}</div>`);
}
/* ===== Oops! ===== */
const MILART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180'><defs><linearGradient id='ml1' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4A38B8'/><stop offset='1' stop-color='#1B1250'/></linearGradient></defs><polygon points='50,90 85,34 215,34 250,90 215,146 85,146' fill='url(#ml1)' stroke='#F4C542' stroke-width='7' stroke-linejoin='round'/><text x='150' y='116' font-size='84' font-weight='800' fill='#F4C542' text-anchor='middle' style='font-family:Arial,sans-serif'>$</text></svg>`;
const OOPSART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180' direction='ltr' style='direction:ltr'><defs><linearGradient id='oa' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFB547'/><stop offset='1' stop-color='#F2711C'/></linearGradient></defs><rect width='300' height='180' rx='22' fill='url(#oa)'/><g transform='rotate(-10 62 92)'><rect x='30' y='30' width='64' height='92' rx='9' fill='#000' fill-opacity='.2'/><rect x='30' y='26' width='64' height='92' rx='9' fill='#fff'/><text x='62' y='82' font-size='32' font-weight='800' fill='#E4503A' text-anchor='middle'>+12</text></g><g transform='rotate(10 238 92)'><rect x='206' y='34' width='64' height='92' rx='9' fill='#000' fill-opacity='.2'/><rect x='206' y='30' width='64' height='92' rx='9' fill='#fff'/><text x='238' y='86' font-size='30' font-weight='800' fill='#2F8DE4' text-anchor='middle'>-4</text></g><text x='150' y='160' font-size='40' font-weight='800' fill='#fff' stroke='#7A3A0A' stroke-width='6' paint-order='stroke' stroke-linejoin='round' text-anchor='middle'>OOPS!</text></svg>`;

/* --- اللوحة ---
   لوحة مربعة، مسار حلقي من 44 خانة (12 خانة في كل ضلع) والحركة مع عقارب الساعة.
   أضلاع اللوحة: 0 فوق (أزرق) | 1 يمين (أخضر) | 2 تحت (أحمر) | 3 شمال (أصفر).
   لكل لاعب 3 بيادق. تقدّم البيدق p:
     -1      = في البيت
     0..42   = على المسار (0 = خانة الخروج، ونهاية المسار 42 = مدخل ممر القلعة)
     43..45  = ممر القلعة (آمن، 3 خانات)
     46      = القلعة (الوصول لها لازم يكون بالعدد المظبوط)
   الزحاليق: في كل ضلع زحليقتين (خانات 1→4 و7→10). لو وقفت على أول زحليقة لونها مش لونك
   بتنزلق لآخرها وبترجّع أي بيدق عليها للبيت (حتى بيادقك). */
const SC=['#00B8EC','#6CC534','#FD5A4E','#FDB92A'],SN=['الأزرق','الأخضر','الأحمر','الأصفر'];
const NPAWN=3,TR=44,LAST=42,LANE0=43,CAST=46,CS=28;
const ORDER={2:[2,0],3:[2,3,0],4:[2,3,0,1]};
let O=null,OAC=null,OTM=[];
const OFAST=()=>CFG.anim==='off'||!!(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
const D=ms=>OFAST()?Math.round(ms*.35):CFG.anim==='lite'?Math.round(ms*.65):ms;
const mix=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const RR=(x,y,w,h,rx,f,ex='')=>`<rect x='${(x-w/2).toFixed(1)}' y='${(y-h/2).toFixed(1)}' width='${w}' height='${h}' rx='${rx}' fill='${f}' ${ex}/>`;

/* هندسة: نقطة (u,v) في إطار الضلع s. u = ترتيب الخانة على الضلع، v = العمق للداخل */
function pt(s,u,v){let x=(u-5.5)*CS,y=(v-5.5)*CS;for(let k=0;k<s;k++){const t=x;x=-y;y=t}return[170+x,170+y]}
const cellPt=g=>pt(Math.floor(g/11)%4,g%11,0);
const gOf=(q,p)=>(11*O.S[q]+4+p)%TR;
const baseOf=q=>11*O.S[q]+4;
const pOf=(q,g)=>(g-baseOf(q)+TR*2)%TR;
const HSLOT=[[3.55,2.15],[4.45,2.15],[4,2.95]],CSLOT=[[1.6,4.35],[2.4,4.35],[2,5.05]];
function posOf(q,p,i){
  const s=O.S[q];
  if(p<0)return pt(s,HSLOT[i][0],HSLOT[i][1]);
  if(p<=LAST)return cellPt(gOf(q,p));
  if(p<CAST)return pt(s,2,1+(p-LANE0));
  return pt(s,CSLOT[i][0],CSLOT[i][1]);
}

/* --- الكروت --- */
const odeck=()=>{const d=[];[1,2,3,5,7,8,10,11,12].forEach(n=>{for(let k=0;k<4;k++)d.push(n)});for(let k=0;k<3;k++)d.push('b4','s','o');return shuf(d)};
const isNum=c=>typeof c==='number';
const kh=n=>n===1?'خانة واحدة':n===2?'خانتين':n<=10?n+' خانات':n+' خانة';
const cname=c=>isNum(c)?'+'+c:c[0]==='b'?'-'+c[1]:c==='s'?'SWAP':'OOPS!';
const cdesc=c=>isNum(c)?'تقدّم '+kh(c)+' بأي بيدق أو أخرج بيدقًا من البيت':c[0]==='b'?'ارجع '+kh(+c[1])+' للخلف ببيدق على المسار':c==='s'?'بدّل مكان بيدقك مع بيدق لخصم على المسار':'اختار بيدقًا لخصم على المسار وارجّعه للبيت';
const ccol=c=>isNum(c)?'#3FAE49':c[0]==='b'?'#E4503A':c==='s'?'#8B5CF6':'#F28B1F';
const CDK='#3B2F47';
const botP=q=>O.bot&&q>0;
const oname=q=>O.online?O.names[q]:O.bot?(q===0?'أنت':(O.n===2?'الكمبيوتر':'كمبيوتر '+q)):'لاعب '+(q+1);
const otitle=q=>O.online?(q===O.me?'دورك':'دور '+oname(q)):O.bot&&q===0?'دورك':'دور '+oname(q);

function clearOT(){OTM.forEach(clearTimeout);OTM=[]}
function oLater(fn,ms){const me=O;OTM.push(setTimeout(()=>{if(O&&O===me)fn()},ms))}
/* ===== موسيقى الخلفية (WebAudio, بدون ملفات) ===== */
const MUS={on:true,started:false,gain:null,ducked:false,timer:null,step:0,mode:null,el:null,elUrl:null,elT:null};
const ISI=/iP(hone|ad|od)/.test(navigator.userAgent||'')||((navigator.platform||'')==='MacIntel'&&(navigator.maxTouchPoints||0)>1);
let SIL=null;
function silPlay(){
  try{
    if(!ISI)return;
    if(!SIL){
      const sr=8000,n=sr,buf=new ArrayBuffer(44+n*2),dv=new DataView(buf);
      const ws=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i))};
      ws(0,'RIFF');dv.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,n*2,true);
      SIL=document.createElement('audio');
      SIL.setAttribute('playsinline','');SIL.setAttribute('webkit-playsinline','');
      SIL.setAttribute('preload','auto');SIL.loop=true;SIL.volume=.02;
      try{SIL.src=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))}catch(e){}
      SIL.style.cssText='position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none';
      (document.body||document.documentElement).appendChild(SIL);
    }
    const pr=SIL.play();
    if(pr&&pr.catch)pr.catch(function(){});
  }catch(e){}
}
function musOn(){try{const v=localStorage.getItem('mus');return v===null?true:v==='1'}catch(e){return true}}
function musSet(v){try{localStorage.setItem('mus',v?'1':'0')}catch(e){}MUS.on=!!v;if(!MUS.on)musStop();else if(CFG.sound)musKick();musStat()}
function musStop(){
  if(MUS.timer){clearTimeout(MUS.timer);MUS.timer=null}
  if(MUS.elT){clearTimeout(MUS.elT);MUS.elT=null}
  if(MUS.gain&&OAC){try{const t=OAC.currentTime;MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(.0001,t,.35)}catch(e){}}
  if(MUS.el){try{MUS.el.pause()}catch(e){}}
  MUS.started=false;MUS.mode=null;musStat();
}
function musStat(){
  try{
    const el=document.getElementById('musSt');if(!el)return;
    el.textContent=(musOn()&&CFG.sound)?(MUS.started?'🎵 ✓':'🎵 …'):'🎵 ⏸';
  }catch(e){}
}
function musBuild(){
  if(MUS.elUrl)return true;
  try{
    const sr=12000,segN=Math.floor(sr*7.5),n=segN*4;
    const buf=new ArrayBuffer(44+n*2),dv=new DataView(buf);
    const ws=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i))};
    ws(0,'RIFF');dv.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,n*2,true);
    const CH=[[220,277.18,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
    const TWO=Math.PI*2;
    for(let c=0;c<4;c++){
      const f=CH[c],base=c*segN;
      for(let i=0;i<segN;i++){
        const t=i/sr,env=Math.min(1,t/1.8)*Math.min(1,(7.5-t)/1.8);
        let x=(Math.sin(TWO*f[0]*t)*.5+Math.sin(TWO*f[1]*t)*.32+Math.sin(TWO*f[2]*t)*.26)*env*.22;
        if(x>1)x=1;else if(x<-1)x=-1;
        dv.setInt16(44+(base+i)*2,x*32767,true);
      }
    }
    MUS.elUrl=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
    const a=document.createElement('audio');
    a.setAttribute('playsinline','');a.setAttribute('webkit-playsinline','');
    a.setAttribute('preload','auto');a.loop=true;a.src=MUS.elUrl;
    a.style.cssText='position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none';
    (document.body||document.documentElement).appendChild(a);
    MUS.el=a;
    return true;
  }catch(e){return false}
}
function musElPlay(silent){
  try{
    if(!MUS.el&&!musBuild())return false;
    MUS.el.volume=silent?0:(MUS.ducked?.35:.85);
    const pr=MUS.el.play();
    if(pr&&pr.catch)pr.catch(function(){});
    return true;
  }catch(e){return false}
}
function waStart(){
  try{
    if(!OAC||OAC.state!=='running')return false;
    silPlay();
    if(!MUS.gain){MUS.gain=OAC.createGain();MUS.gain.gain.value=.0001;MUS.gain.connect(OAC.destination)}
    if(MUS.el&&!MUS.el.paused){try{MUS.el.pause()}catch(e){}}
    MUS.mode='wa';MUS.started=true;MUS.step=0;musRun();musStat();
    return true;
  }catch(e){return false}
}
function musKick(){
  MUS.on=musOn();
  if(!MUS.on||!CFG.sound){musStat();return}
  try{
    if(!OAC){const AC=window.AudioContext||window.webkitAudioContext;if(AC)OAC=new AC()}
    if(OAC&&OAC.state!=='running'){try{const pr=OAC.resume();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
  }catch(e){}
  if(OAC&&OAC.state==='running'){if(waStart())return}
  if(MUS.mode!=='el'){
    if(musElPlay(true)){
      if(MUS.elT)clearTimeout(MUS.elT);
      MUS.elT=setTimeout(function(){
        try{
          if(OAC&&OAC.state==='running'){if(waStart())return}
          if(MUS.mode!=='wa'&&MUS.el){MUS.el.volume=MUS.ducked?.35:.85;MUS.mode='el';MUS.started=true;musStat()}
        }catch(e){}
      },700);
    }
  }
  setTimeout(function(){try{if(MUS.mode!=='wa'&&OAC&&OAC.state==='running')waStart()}catch(e){}},450);
  musStat();
}
const MUS_CH=[[220,277.18,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
function musRun(){
  if(MUS.mode!=='wa'||!MUS.started||!MUS.gain||!OAC)return;
  const t=OAC.currentTime,dur=7.5,lvl=MUS.ducked?.03:.14;
  try{MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(lvl,t,.8)}catch(e){}
  const ch=MUS_CH[MUS.step%MUS_CH.length];
  ch.forEach((f,i)=>{
    try{
      const o=OAC.createOscillator(),g=OAC.createGain();
      o.type=i===0?'sine':'triangle';o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.2,t+1.8);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(MUS.gain);o.start(t);o.stop(t+dur+.1);
    }catch(e){}
  });
  MUS.step++;MUS.timer=setTimeout(musRun,(dur-.8)*1000);
}
function musDuck(on){
  on=!!on;if(MUS.ducked===on)return;MUS.ducked=on;
  if(MUS.mode==='el'&&MUS.el){try{MUS.el.volume=on?.22:.5}catch(e){}return}
  if(!MUS.started||!MUS.gain||!OAC)return;
  try{const t=OAC.currentTime;MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(on?.005:.028,t,.45)}catch(e){}
}
function musSync(){if(!CFG.sound||!musOn())musStop();else musKick()}
function musTap(){try{musKick()}catch(e){}}
try{['pointerdown','pointerup','touchstart','touchend','click','keydown'].forEach(function(t){try{document.addEventListener(t,musTap,{passive:true})}catch(e){try{document.addEventListener(t,musTap)}catch(e2){}}})}catch(e){}
try{document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){try{musKick()}catch(e){}}})}catch(e){}
setTimeout(function(){try{if(musOn()&&CFG.sound)musBuild()}catch(e){}},1500);
function obeep(f,d=.12){
  if(f<=200&&d>.2)vib(70);else if(f>=880&&d>.15)vib([40,40,40]);
  if(!CFG.sound)return;
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    const tone=(fr,t0,dur,type,vol,to)=>{const o=OAC.createOscillator(),g=OAC.createGain();o.type=type;o.frequency.setValueAtTime(fr,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+dur+.03)};
    const noise=(t0,dur,vol)=>{const n=Math.floor(OAC.sampleRate*dur),bf=OAC.createBuffer(1,n,OAC.sampleRate),da=bf.getChannelData(0);for(let i=0;i<n;i++)da[i]=(Math.random()*2-1)*(1-i/n);const s=OAC.createBufferSource(),fl=OAC.createBiquadFilter(),g=OAC.createGain();s.buffer=bf;fl.type='bandpass';fl.frequency.value=2200;g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(OAC.destination);s.start(t0)};
    if(f<=200){noise(T,.12,.18);tone(260,T,.35,'sawtooth',.06,70);tone(110,T,.3,'sine',.14,45)}      /* ضربة Oops */
    else if(f>=880){[523,659,784,1047].forEach((x,i)=>tone(x,T+i*.11,.28,'triangle',.09))}           /* فوز */
    else if(f===520){noise(T,.09,.12);tone(380,T+.02,.08,'sine',.05,620)}                              /* سحب كارت */
    else if(f===660){tone(660,T,.1,'triangle',.08);tone(880,T+.07,.12,'triangle',.08)}                 /* نزول البيدق */
    else if(f===740){tone(480,T,.12,'sine',.08,900);tone(900,T+.12,.14,'sine',.08,480)}                /* تبديل */
    else tone(f,T,Math.max(.05,Math.min(d,.14)),'sine',.07)                                           /* خطوة / ضغطة */
  }catch(e){}
}

/* --- أيقونات --- */
const ICP=`<svg viewBox='0 0 40 40' width='34' height='34'><circle cx='20' cy='12' r='8' fill='#fff'/><path d='M5 38c0-10 6-15 15-15s15 5 15 15z' fill='#fff'/></svg>`;
const ICR=`<svg viewBox='0 0 40 40' width='34' height='34'><rect x='6' y='13' width='28' height='22' rx='7' fill='#fff'/><circle cx='20' cy='6' r='3' fill='#fff'/><rect x='19' y='7' width='2' height='7' fill='#fff'/><circle cx='14' cy='24' r='3.6' fill='#2F8DE4'/><circle cx='26' cy='24' r='3.6' fill='#2F8DE4'/><rect x='15' y='30' width='10' height='2.5' rx='1.2' fill='#2F8DE4'/><rect x='2' y='20' width='4' height='9' rx='2' fill='#fff'/><rect x='34' y='20' width='4' height='9' rx='2' fill='#fff'/></svg>`;

/* --- الشاشات: البداية / عدد اللاعبين / الشرح / الإعدادات --- */
function oopsHome(){
  clearOT();O=null;V.h=1;
  V(`<div class='ohd'><span class='dc a'>+12</span><span class='dc b'>SWAP</span><span class='dc c'>-4</span><div style='display:flex;justify-content:flex-end;position:relative'><button class='ib' onclick='oopsSet()' aria-label='الإعدادات'>⚙️</button></div><div class='otitle'>OOPS!</div></div>
  <div class='pnl' style='margin-top:-46px;padding:18px 14px;position:relative'>
    <p style='font-size:16px;line-height:1.7;font-weight:800'>اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!</p>
    ${stkBadge('oops')}
    <button class='ob gr' onclick='oopsHow()'><i>▶</i><span><b>كيف تلعب</b></span></button>
    <button class='ob' onclick="friendChoice('oops','oopsSetup(false)','oopsHome()')"><i>${ICP}</i><span><small>العب ضد</small><b>صديق</b></span></button>
    <button class='ob' onclick='oopsLevel()'><i>${ICR}</i><span><small>العب ضد</small><b>الكمبيوتر</b></span></button>
  </div>
  <button class='b' style='background:#DF8D72;color:#fff;box-shadow:0 4px 0 #B96B52' onclick='toHome()'>رجوع</button>`);
}
function oopsLevel(){
  V.h=1;
  const o=[['normal','عادي','😊'],['hard','صعب','😠'],['extreme','اكستريم','💀']].map(([k,n,e])=>`<button class='ob' onclick="oopsSetup(true,'${k}')"><i>${e}</i><span><small>المستوى</small><b>${n}</b></span></button>`).join('');
  V(`<h2>اختار المستوى</h2><div class='pnl'>${o}</div><button class='t' onclick='oopsHome()'>رجوع</button>`);
}
function oopsSetup(bot,lv){
  V.h=1;
  const o=[2,3,4].map(n=>`<button class='ob' onclick="oopsStart(${bot},${n},'${lv||''}')"><i>${n}</i><span><small>${bot?'أنت +':'عدد اللاعبين'}</small><b>${bot?(n-1)+' كمبيوتر':n+' لاعبين'}</b></span></button>`).join('');
  V(`<h2>${bot?'كام كمبيوتر ضدك؟':'كام لاعب؟'}</h2><div class='pnl'>${o}</div><button class='t' onclick='oopsHome()'>رجوع</button>`);
}
function oopsHow(){
  const r=(a,b)=>`<div style='background:var(--surf);border-radius:12px;padding:8px 12px;font-size:14px;margin-top:6px'><b>${a}</b> — ${b}</div>`;
  V(`<h2>كيف تلعب</h2><div style='text-align:right;line-height:1.8;font-size:15px;width:100%'>
<p>• لكل لاعب 3 بيادق في «البيت» (القطرة الملونة). تلعبوا بالتناوب مع عقارب الساعة.</p>
<p>• في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.</p>
<p>• البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون (3 خانات آمنة) ثم القلعة. لازم توصل القلعة بالعدد المظبوط.</p>
<p>• لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.</p>
<p>• الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت (حتى بيدقك).</p>
<p>• لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.</p>
<p>• أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.</p>
<h2 style='margin-top:10px'>الكروت</h2>
${r('+1 +2 +3 +4 +5 +12','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج')}
${r('-1 -2','ارجع للخلف ببيدق على المسار (مش من البيت ولا الممر) — ولو عدّى البداية بيرجع للبيت')}
${r('SWAP','بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار')}
${r('OOPS!','رجّع بيدق لخصم من المسار للبيت')}
</div>${back('رجوع','oopsHome()')}`);
}
function oopsSet(){
  V(`<h2>الإعدادات</h2>${btn(CFG.sound?'🔊 الصوت: شغال':'🔇 الصوت: مقفول','oSndSet()')}${back('رجوع','oopsHome()')}`);
}
function oSndSet(){CFG.sound=!CFG.sound;cfgSave();obeep(520);oopsSet()}

/* --- الحالة: DRAW -> SELECT -> ANIM -> NEXT -> OVER --- */
function oopsStart(bot,n,lv,onl){ADGAME=true;
  clearOT();
  const S=ORDER[n];
  O={bot,n,lv:bot?(lv||'normal'):'',S,p:S.map(()=>Array(NPAWN).fill(-1)),t:0,deck:odeck(),card:null,mv:[],sel:null,st:'DRAW',msg:'ابدأ بسحب كارت',last:[],dkey:null,cardNew:false,extra:0,paid:false};if(onl){O.online=true;O.me=0;O.names=onl}
  oFrame();oUpdate();
}

/* خطة الهبوط على خانة مسار: بيادق مرتجعة + زحليقة */
function plan(t,i,np){
  const g=gOf(t,np),s=Math.floor(g/11),u=g%11,bumps=[];
  const hit=gg=>O.p.forEach((P,q)=>P.forEach((p,j)=>{if(p>=0&&p<=LAST&&gOf(q,p)===gg&&!(q===t&&j===i))bumps.push([q,j])}));
  hit(g);
  if((u===1||u===7)&&s!==O.S[t]){for(let d=1;d<=3;d++)hit((g+d)%TR);return{np:np+3,bumps,slide:true}}
  return{np,bumps,slide:false};
}

/* الحركات القانونية فقط للكارت المسحوب */
function omoves(t,c){
  const P=O.p[t],m=[];
  const ownAt=(i,np)=>np>=0&&np<CAST&&P.some((x,k)=>k!==i&&x===np);
  if(isNum(c)||c[0]==='b'){
    const n=isNum(c)?c:-(+c[1]);
    P.forEach((p,i)=>{
      if(p===CAST)return;
      if(p<0){
        if(n>0&&P.indexOf(-1)===i&&!ownAt(i,0))m.push(Object.assign({k:'mv',i},plan(t,i,0)));
        return;
      }
      const np=n<0?Math.max(-1,p+n):p+n;
      if(n>0){if(np>CAST||ownAt(i,np))return}
      else{if(p>LAST||ownAt(i,np))return}
      if(np>LAST||np<0)m.push({k:'mv',i,np,bumps:[],slide:false});
      else m.push(Object.assign({k:'mv',i},plan(t,i,np)));
    });
  }else if(c==='s'){
    P.forEach((p,i)=>{
      if(p<0||p>LAST)return;const g1=gOf(t,p);
      O.p.forEach((E,q)=>{if(q===t)return;E.forEach((e,j)=>{
        if(e<0||e>LAST)return;
        const a=pOf(t,gOf(q,e)),b=pOf(q,g1);
        if(a<=LAST&&b<=LAST)m.push({k:'sw',i,q,j,a,b});
      })});
    });
  }else{
    O.p.forEach((E,q)=>{if(q===t)return;E.forEach((e,j)=>{if(e>=0&&e<=LAST)m.push({k:'oo',q,j})})});
  }
  return m;
}

function oDraw(){
  if(!O||O.st!=='DRAW')return;
  if(!O.deck.length)O.deck=odeck();
  if(O.extra===2)O.extra=0;
  O.card=O.deck.pop();O.sel=null;O.last=[];O.cardNew=true;
  O.mv=omoves(O.t,O.card);
  obeep(520);
  const who=oname(O.t),sh=O.bot&&O.t===0?' سحبت ':' سحب ';
  if(!O.mv.length){
    O.st='ANIM';O.msg=who+sh+cname(O.card)+' — لا توجد حركة متاحة بهذا الكارت';
    oUpdate();oLater(oNext,D(1700));return;
  }
  O.st='SELECT';O.msg=who+sh+cname(O.card);
  if(botP(O.t)){oUpdate();oLater(()=>oApply(obot(O.mv)),D(1200))}
  else if(O.mv.length===1){O.msg+=' — حركة واحدة متاحة';oUpdate();oLater(()=>oApply(O.mv[0]),D(1000))}
  else oUpdate();
}
function oBuyCard(){
  if(!O||O.st!=='DRAW'||botP(O.t)||O.card!==null||O.extra!==0)return;
  if(!coinSpend(COIN_CARD))return;
  O.extra=1;obeep(660);oUpdate();
}
function oTapDeck(){if(O&&O.st==='DRAW'&&!botP(O.t)&&(!O.online||O.me===O.t)){if(O.online&&!OL.host)return olSend({t:'odraw'});oDraw()}}

function oNext(){
  if(O.extra===1){O.extra=2;O.card=null;O.mv=[];O.sel=null;O.last=[];O.st='DRAW';O.msg='كارت زيادة! اسحب كارت تاني';oUpdate();return}
  O.t=(O.t+1)%O.S.length;O.card=null;O.mv=[];O.sel=null;O.last=[];O.st='DRAW';
  O.msg='الدور على '+oname(O.t);
  oUpdate();
  if(botP(O.t))oLater(oDraw,D(900));
}

/* --- الحركة (أنيميشن): ننفّذ المنطق فورًا ثم نعرض الحركة خطوة خطوة --- */
const PW=(q,i)=>document.getElementById('pw-'+q+'-'+i);
function oSnap(){
  O.p.forEach((P,q)=>P.forEach((p,i)=>{
    const e=PW(q,i);if(!e)return;const[x,y]=posOf(q,p,i);
    e.style.transitionDuration='0s';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    e.getBoundingClientRect();e.style.transitionDuration='';
  }));
}
function oFront(q,i){const e=PW(q,i);if(e&&e.parentNode){e.parentNode.appendChild(e);e.getBoundingClientRect()}}
function oGo(q,i,p,ms,hop){
  const e=PW(q,i);if(!e)return;const[x,y]=posOf(q,p,i),m=D(ms);
  e.style.transitionDuration=m+'ms';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  if(hop){e.style.setProperty('--hd',m+'ms');e.classList.remove('hop');e.getBoundingClientRect();e.classList.add('hop')}
}
function oFx(q,i,cls){const e=PW(q,i);if(!e)return;e.classList.remove(cls);e.getBoundingClientRect();e.classList.add(cls)}
function oBurst(x,y,c,big){
  const g=document.getElementById('ofx');if(!g||OFAST())return;
  const ns='http://www.w3.org/2000/svg',n=big===2?14:9,R=big===2?36:24,mk=()=>document.createElementNS(ns,'circle');
  const ring=mk();ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r',8);ring.setAttribute('fill','none');ring.setAttribute('stroke',c);ring.setAttribute('stroke-width',3);
  ring.style.transformBox='fill-box';ring.style.transformOrigin='center';g.appendChild(ring);
  ring.animate([{transform:'scale(.4)',opacity:1},{transform:`scale(${big===2?4:3})`,opacity:0}],{duration:500,easing:'ease-out'}).onfinish=()=>ring.remove();
  for(let k=0;k<n;k++){
    const a=Math.PI*2*k/n+Math.random()*.4,e=mk();
    e.setAttribute('cx',x);e.setAttribute('cy',y);e.setAttribute('r',big===2?3.4:2.8);e.setAttribute('fill',k%2?c:'#fff');g.appendChild(e);
    e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*R}px,${Math.sin(a)*R}px) scale(.2)`,opacity:0}],{duration:650,easing:'ease-out'}).onfinish=()=>e.remove();
  }
}
function oSeq(steps,done){
  let k=0;
  const run=()=>{if(k>=steps.length)return done();const[f,ms]=steps[k++];f();oLater(run,D(ms))};
  run();
}

function oApply(mv){
  if(!O||O.st!=='SELECT')return;
  const t=O.t,P=O.p[t];let s='',last=[];const steps=[];
  if(mv.k==='mv'){
    const old=P[mv.i],pre=mv.slide?mv.np-3:mv.np;
    steps.push([()=>oFront(t,mv.i),30]);
    if(old<0)steps.push([()=>oGo(t,mv.i,pre,420,true),460]);
    else{
      const dir=pre>=old?1:-1,n=Math.abs(pre-old),ms=n>6?120:200;
      for(let pp=old+dir;pp!==pre+dir;pp+=dir){const x=pp;steps.push([()=>{oGo(t,mv.i,x,ms,true);obeep(420+x%7*20,.05)},ms+20])}
    }
    if(mv.slide)steps.push([()=>oGo(t,mv.i,mv.np,480,false),560]);
    P[mv.i]=mv.np;last=[[t,mv.i]];
    const bp=mv.bumps.map(([q,j])=>posOf(q,O.p[q][j],j));mv.bumps.forEach(([q,j])=>{O.p[q][j]=-1});
    if(mv.bumps.length){
      steps.push([()=>{mv.bumps.forEach(([q,j])=>{oFront(q,j);oFx(q,j,'shake')});bp.forEach(([x,y])=>oBurst(x,y,'#FF7A2F',1))},320]);
      steps.push([()=>mv.bumps.forEach(([q,j])=>oGo(q,j,-1,520,false)),580]);
    }
    if(mv.bumps.some(b=>b[0]!==t)){s+=' وأرجع بيدقًا للبيت 💥';obeep(200,.25)}else obeep(660);
    if(mv.slide)s+=' ونزل زحليقة 🛝';
    if(mv.np>=CAST){s=' ووصل القلعة 🏰';obeep(880,.2);steps.push([()=>{oFx(t,mv.i,'pop');const pc=posOf(t,CAST,mv.i);oBurst(pc[0],pc[1],'#FFD54A',2)},480])}
    else if(mv.np>=LANE0)s+=' ودخل ممر القلعة';
    else if(mv.np<0)s+=' ورجع للبيت 🏠';
  }else if(mv.k==='sw'){
    steps.push([()=>{oFront(t,mv.i);oFront(mv.q,mv.j)},30]);
    steps.push([()=>{oGo(t,mv.i,mv.a,650,true);oGo(mv.q,mv.j,mv.b,650,true)},720]);
    P[mv.i]=mv.a;O.p[mv.q][mv.j]=mv.b;
    last=[[t,mv.i],[mv.q,mv.j]];s=' وبدّل المكان 🔄';obeep(740);
  }else{
    const bp2=posOf(mv.q,O.p[mv.q][mv.j],mv.j);steps.push([()=>{oFront(mv.q,mv.j);oFx(mv.q,mv.j,'shake');oBurst(bp2[0],bp2[1],'#FF7A2F',1)},320]);
    steps.push([()=>oGo(mv.q,mv.j,-1,520,false),580]);
    O.p[mv.q][mv.j]=-1;last=[[mv.q,mv.j]];s=' وأرجع بيدقًا للبيت 💥';obeep(200,.25);
  }
  O.last=last;O.mv=[];O.sel=null;O.st='ANIM';
  O.msg=oname(t)+': '+cname(O.card)+s;
  oUpdate();
  oSeq(steps,()=>{
    oSnap();oUpdate();
    if(P.every(x=>x===CAST)){O.st='OVER';oLater(()=>oWin(t),500)}
    else oLater(oNext,D(500));
  });
}

/* اختيار البيدق بالضغط عليه (بيشتغل بس في حالة SELECT ودور لاعب بشري) */
function oClick(q,i){
  if(!O||O.st!=='SELECT'||botP(O.t)||(O.online&&O.me!==O.t))return false;
  const t=O.t,c=O.card,m=O.mv;
  if(c==='o')return q!==t&&m.some(x=>x.q===q&&x.j===i);
  if(c==='s'){if(q===t)return m.some(x=>x.i===i);return O.sel!==null&&m.some(x=>x.i===O.sel&&x.q===q&&x.j===i)}
  return q===t&&m.some(x=>x.i===i);
}
function oTap(q,i){
  if(!oClick(q,i))return;if(O.online&&!OL.host)return olSend({t:'otap',q,i});
  const t=O.t,c=O.card,m=O.mv;
  if(c==='o')return oApply(m.find(x=>x.q===q&&x.j===i));
  if(c==='s'){
    if(q===t){O.sel=O.sel===i?null:i;return oUpdate()}
    return oApply(m.find(x=>x.i===O.sel&&x.q===q&&x.j===i));
  }
  oApply(m.find(x=>x.i===i));
}

/* ذكاء الكمبيوتر: يختار من الحركات القانونية فقط بترتيب أولويات */
function oafter(m,t){
  const p=O.p.map(P=>P.slice());
  if(m.k==='mv'){p[t][m.i]=m.np;m.bumps.forEach(([q,j])=>{p[q][j]=-1})}
  else if(m.k==='sw'){p[t][m.i]=m.a;p[m.q][m.j]=m.b}
  else p[m.q][m.j]=-1;
  return p;
}
const opv=x=>x<0?0:x>=CAST?60:x+6;
function oeval(p,t){
  let me=0,opp=0,dg=0,op=0;
  p.forEach((P,q)=>P.forEach(x=>{if(q===t)me+=opv(x);else opp+=opv(x)}));
  const gl=(q,x)=>(11*O.S[q]+4+x)%TR;
  p[t].forEach(x=>{
    if(x<0||x>LAST)return;const g=gl(t,x);let att=0;
    p.forEach((Q,q)=>{if(q===t)return;Q.forEach(y=>{
      if(y<0){if(x===0)att++}
      else if(y<=LAST){const d=(g-gl(q,y)+TR*2)%TR;if(d>=1&&d<=5)att++}
    })});
    dg+=att*opv(x)*.22;
  });
  p.forEach((Q,q)=>{if(q===t)return;Q.forEach(y=>{
    if(y<0||y>LAST)return;const g=gl(q,y);
    p[t].forEach(x=>{if(x<0||x>LAST)return;const d=(g-gl(t,x)+TR*2)%TR;if(d>=1&&d<=5)op+=opv(y)*.08})
  })});
  return me-opp/(p.length-1)-dg+op;
}
function obot(m){
  const t=O.t;
  if(O.lv==='extreme'){let b=m[0],bv=-1e18;m.forEach(x=>{const v=oeval(oafter(x,t),t)+Math.random()*.01;if(v>bv){bv=v;b=x}});return b}
  if(O.lv==='normal'&&Math.random()<.4)return m[Math.floor(Math.random()*m.length)];
  return m.reduce((a,b)=>oscore(b,t)>oscore(a,t)?b:a);
}
function obest(t,c){const m=omoves(t,c);return m.length?Math.max(...m.map(x=>oscore(x,t))):-1e9}
function oscore(x,t){
  const P=O.p[t];
  {
    if(x.k==='mv'){
      const nb=x.bumps.filter(b=>b[0]!==t).length,ob=x.bumps.length-nb;
      let s=P[x.i]<0?300:100+P[x.i];
      if(x.np<P[x.i])s-=250;
      s+=nb*400-ob*400;if(x.slide)s+=30;
      if(x.np>=LANE0)s=1000+x.np;
      return s;
    }
    if(x.k==='sw')return 500+(x.a-P[x.i])+(O.p[x.q][x.j]-x.b);
    return 700+O.p[x.q][x.j];
  }
}

function oWin(t){if(O.online)return olOopsWin(t);
  if(O.bot&&t===0)dchAdd('oops_win');
  if(!O.paid){O.paid=true;if(!O.bot||t===0)winReward()}
  obeep(880,.3);V.h=1;const s=O.S[t],r=O.bot?stkRec('oops',t===0):null;
  V(`<div class='og' style='--oc:${SC[s]};color:${s===3?'#1F2A5A':'#fff'};padding:24px 12px'><h1 class='big bn'>🏆</h1><h2>${esc(oname(t))} ${O.bot&&t===0?'فزت':'فاز'}!</h2><p style='font-size:14px'>${esc(O.msg)}</p>${r?`<p style='font-weight:800;margin-top:6px'>${stkMsg(r)}</p>`:''}</div><div class='wrap'>${btn('العب تاني',`oopsStart(${O.bot},${O.n},'${O.lv}')`,'bl')}${btn('القائمة','oopsHome()')}</div>`);
}

/* --- رسم اللوحة الثابتة (مرة واحدة في اللعبة) --- */
function oStatic(){
  let d=`<defs><linearGradient id='gT' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFFFFF'/><stop offset='1' stop-color='#F1F0F5'/></linearGradient><linearGradient id='gPl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFFFFF'/><stop offset='1' stop-color='#EDEDF2'/></linearGradient><linearGradient id='gIn' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#52465F'/><stop offset='1' stop-color='#3E3449'/></linearGradient><pattern id='gPt' width='16' height='16' patternUnits='userSpaceOnUse'><circle cx='8' cy='8' r='1.3' fill='#fff' fill-opacity='.09'/></pattern><filter id='gSh' x='-40%' y='-40%' width='180%' height='180%'><feDropShadow dx='0' dy='1.5' stdDeviation='1.2' flood-opacity='.45'/></filter>`;
  for(let s=0;s<4;s++){const c=SC[s];d+=`<radialGradient id='pg${s}' cx='.35' cy='.3' r='.85'><stop offset='0' stop-color='${mix(c,'#ffffff',.6)}'/><stop offset='.5' stop-color='${c}'/><stop offset='1' stop-color='${mix(c,'#000000',.38)}'/></radialGradient><linearGradient id='cg${s}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${mix(c,'#ffffff',.32)}'/><stop offset='1' stop-color='${mix(c,'#000000',.1)}'/></linearGradient>`}
  d+='</defs>';
  d+=`<rect x='2' y='2' width='336' height='336' rx='20' fill='url(#gPl)' stroke='#2F2838' stroke-width='3'/><rect x='30' y='30' width='280' height='280' rx='12' fill='url(#gIn)' stroke='#1B1730' stroke-width='3'/><rect x='30' y='30' width='280' height='280' rx='12' fill='url(#gPt)'/>`;
  [0,90,180,270].forEach(a=>{d+=`<polygon points='170,104 155,126 185,126' fill='#000' fill-opacity='.22' transform='rotate(${a} 170 170)'/>`});
  for(let k=0;k<TR;k++){const[x,y]=cellPt(k);d+=RR(x,y+2,26,26,5,'#C9C7D1')+RR(x,y,26,26,5,'url(#gT)','stroke="#D9D7E0" stroke-width=".8"')}
  for(let s=0;s<4;s++)[[1,4],[7,10]].forEach(([a,b])=>{
    const p1=pt(s,a,0),p2=pt(s,b,0);
    d+=`<line x1='${p1[0].toFixed(1)}' y1='${p1[1].toFixed(1)}' x2='${p2[0].toFixed(1)}' y2='${p2[1].toFixed(1)}' stroke='${SC[s]}' stroke-opacity='.5' stroke-width='22' stroke-linecap='round'/><line x1='${p1[0].toFixed(1)}' y1='${p1[1].toFixed(1)}' x2='${p2[0].toFixed(1)}' y2='${p2[1].toFixed(1)}' stroke='#fff' stroke-opacity='.4' stroke-width='6' stroke-linecap='round'/>`;
    for(let u=a;u<b;u++){const[x,y]=pt(s,u,0);d+=`<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${s*90})' opacity='${u===a?1:.6}'><polyline points='-3,-6 3,0 -3,6' fill='none' stroke='${mix(SC[s],'#000000',.15)}' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/></g>`}
    d+=`<circle cx='${p2[0].toFixed(1)}' cy='${p2[1].toFixed(1)}' r='9.5' fill='url(#cg${s})' stroke='#fff' stroke-width='2.5' filter='url(#gSh)'/>`;
  });
  for(let s=0;s<4;s++){
    const act=O.S.includes(s),c=SC[s];
    d+=`<g opacity='${act?1:.3}'>`;
    for(let k=0;k<3;k++){const[x,y]=pt(s,2,1+k);d+=RR(x,y+2,24,24,6,mix(c,'#000000',.32))+RR(x,y,24,24,6,`url(#cg${s})`)}
    const[cx,cy]=pt(s,2,1);
    d+=`<g transform='translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${s*90})'><polyline points='-5,-3 0,3 5,-3' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></g>`;
    const[kx,ky]=pt(s,2,4.6);
    d+=`<circle cx='${kx.toFixed(1)}' cy='${(ky+2).toFixed(1)}' r='30' fill='#000' fill-opacity='.3'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='30' fill='${mix(c,'#000000',.3)}'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='26' fill='url(#cg${s})'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='20' fill='#000' fill-opacity='.14'/><polygon points='${star(kx,ky,17,7,5,-Math.PI/2)}' fill='#fff' filter='url(#gSh)'/>`;
    if(act){
      const[tx,ty]=pt(s,4,2.3),pp=[pt(s,4,.75),pt(s,3.15,1.85),pt(s,4.85,1.85)].map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
      const dk=mix(c,'#000000',.4);
      d+=`<circle cx='${tx.toFixed(1)}' cy='${ty.toFixed(1)}' r='34' fill='${dk}'/><circle cx='${tx.toFixed(1)}' cy='${ty.toFixed(1)}' r='31' fill='url(#cg${s})'/><circle cx='${tx.toFixed(1)}' cy='${(ty+1).toFixed(1)}' r='24' fill='#000' fill-opacity='.2'/>`;
    }
    d+='</g>';
  }
  return d;
}
function pawnEl(q,i){
  const s=O.S[q],c=SC[s];
  return `<g class='pw' id='pw-${q}-${i}' onclick='oTap(${q},${i})'><g class='pin'><circle class='pl' r='17' fill='none' stroke='#FFD54A' stroke-width='3.5' opacity='0'/><circle class='ph' r='16' fill='#fff' fill-opacity='.3' stroke='#1F2A5A' stroke-width='2.5' stroke-dasharray='5 4' opacity='0'/><ellipse cx='0' cy='8.5' rx='9.5' ry='4' fill='#000' fill-opacity='.4'/><circle class='pb' r='10.5' fill='url(#pg${s})' stroke='${mix(c,'#000000',.5)}' stroke-width='1.6'/><ellipse cx='-3.2' cy='-4.2' rx='4.2' ry='2.6' fill='#fff' fill-opacity='.65'/><text y='4' font-size='10' font-weight='800' fill='${s===3?'#4A3000':'#fff'}' text-anchor='middle' pointer-events='none'>${i+1}</text></g></g>`;
}
function deckSvg(clk){
  const c=O.card,st=clk?'stroke="#FFD54A" stroke-width="3.5"':'stroke="#fff" stroke-width="2.5"';
  let g=RR(172,176,48,66,8,'#000','fill-opacity="0.35"')+RR(173,173,48,66,8,'#8F79D8')+RR(171.5,171.5,48,66,8,'#A895EA');
  if(c===null){
    g+=`<g class='dback'>${RR(170,170,48,66,8,(shopEqItem('card')||{v:{bg:'#E9DEFB'}}).v.bg,st)}<text x='170' y='175' font-size='13' font-weight='800' fill='${(shopEqItem('card')||{v:{fg:'#A68FDB'}}).v.fg}' text-anchor='middle' direction='ltr' style='unicode-bidi:bidi-override' transform='rotate(-28 170 170)'>Oops!!</text></g>`;
  }else{
    const nm=cname(c);let ic;
    if(isNum(c)||c[0]==='b')ic=`<text x='170' y='${nm.length>2?180:181}' font-size='${nm.length>2?27:30}' font-weight='800' fill='${CDK}' text-anchor='middle' direction='ltr' style='unicode-bidi:bidi-override'>${nm}</text>`;
    else if(c==='s')ic=`<g transform='translate(170 170)'><path d='M-13 -3A13 13 0 0 1 7 -13' fill='none' stroke='${CDK}' stroke-width='3' stroke-linecap='round'/><polygon points='11,-18 14,-9 4,-10' fill='${CDK}'/><path d='M13 3A13 13 0 0 1 -7 13' fill='none' stroke='${CDK}' stroke-width='3' stroke-linecap='round'/><polygon points='-11,18 -14,9 -4,10' fill='${CDK}'/><circle cx='-13' cy='15' r='5.5' fill='#E4503A'/><circle cx='13' cy='-15' r='5.5' fill='#2F8DE4' transform='translate(0 28)'/></g>`;
    else ic=`<g transform='translate(170 170)'><path d='M-18 -24L-2 -4' stroke='#555' stroke-width='2.5' stroke-dasharray='3 2'/><circle cx='3' cy='3' r='12' fill='#3B3B45'/><circle cx='-1' cy='-2' r='3.2' fill='#fff' fill-opacity='.5'/><polygon points='${star(14,8,13,5.5,7)}' fill='#FFC93C'/><circle cx='15' cy='13' r='5.5' fill='#2F8DE4'/></g>`;
    g+=`<g class='dface'>${RR(170,170,48,66,8,'#EFE6FD',st)}${ic}</g>`;
  }
  return g;
}

/* --- إطار اللعبة (يتبني مرة واحدة، والبيادق عناصر ثابتة بتتحرك بـ CSS) --- */
function oFrame(){
  V.h=1;
  const pawns=O.p.map((P,q)=>P.map((p,i)=>pawnEl(q,i)).join('')).join('');
  V(`<div class='og' id='og'><div class='ogh'><b id='otl'></b><button class='xb' onclick='${O.online?"olLeave()":"oopsHome()"}'>خروج</button></div><svg id='osv' class='osv' viewBox='0 0 340 340' style='width:100%;height:auto;display:block' role='img' aria-label='لوحة Oops!'>${oStatic()}<g id='odeck' class='dk' onclick='oTapDeck()'></g><g id='oghost' pointer-events='none'></g><g id='opawns'>${pawns}</g><g id='ofx' pointer-events='none'></g></svg><p id='omsg' class='omsg'></p><div id='oxb' class='wrap'></div></div>`);
  oSnap();
}
function obg(c){const b=document.body;b.classList.add('oopsbg');b.style.setProperty('--obg',c)}
function obgOff(){const b=document.body;b.classList.remove('oopsbg');b.style.removeProperty('--obg')}
function oUpdate(){
  if(O&&O.online&&OL&&OL.host)olOopsPush();
  const og=document.getElementById('og');if(!og)return;
  const t=O.t,s=O.S[t],bot=botP(t);
  const mine=O.bot&&t===0,oc=mine?'#F89971':SC[s];og.style.setProperty('--oc',oc);og.style.color='#fff';obg(oc);
  document.getElementById('otl').textContent=trT(otitle(t));
  O.p.forEach((P,q)=>P.forEach((p,i)=>{
    const e=PW(q,i);if(!e)return;
    e.classList.toggle('clk',oClick(q,i));
    e.classList.toggle('last',O.last.some(l=>l[0]===q&&l[1]===i));
    e.classList.toggle('sel',O.card==='s'&&O.sel===i&&q===t&&O.st==='SELECT');
  }));
  const gh=document.getElementById('oghost');
  if(gh){let h='';if(O.st==='SELECT'&&!bot&&O.card!=='s'&&O.card!=='o')O.mv.forEach(m=>{if(m.k!=='mv')return;const q=posOf(t,m.np,m.i);h+=`<circle class='gh' cx='${q[0].toFixed(1)}' cy='${q[1].toFixed(1)}' r='11' fill='#FFD54A' fill-opacity='.28' stroke='#FFD54A' stroke-width='2.5' stroke-dasharray='4 3'/>`});gh.innerHTML=h}
  const clk=O.st==='DRAW'&&!bot&&(!O.online||O.me===O.t),key=(clk?1:0)+'|'+O.card+'|'+O.st;
  const dk=document.getElementById('odeck');
  if(dk&&O.dkey!==key){O.dkey=key;dk.innerHTML=TRH(deckSvg(clk));dk.setAttribute('class',clk?'dk clk':'dk')}
  const m=document.getElementById('omsg');if(m)m.textContent=trT(O.st==='DRAW'&&!bot&&O.card===null&&!O.online?'':O.msg);
  const xb=document.getElementById('oxb');
  if(xb){const ok=O.st==='DRAW'&&!bot&&O.card===null&&!O.online;
    xb.innerHTML=ok?TRH(O.extra===0?`<button class='b' style='background:#F4C542;color:#3B2F47' onclick='oBuyCard()'>🪙 كارت زيادة · ${COIN_CARD}</button>`:`<p class='m' style='color:#FFD54A;font-weight:800'>${O.extra===1?'🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 اسحب كارت الزيادة'}</p>`):''}
}
function splash(){
  const d=document.createElement('div');d.id='splash';
  d.innerHTML=`<div class="sp-em">${DET}</div><div class="sp-t">Imposter Squad</div><div class="sp-d"><i></i><i></i><i></i></div>`;
  document.body.appendChild(d);
  let done=0;const k=()=>{if(done)return;done=1;d.classList.add('out');setTimeout(()=>d.remove(),550)};
  d.onclick=k;setTimeout(k,(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)?300:1900);
}
/* ===== أونلاين: Imposter (P2P بـ PeerJS — الهوست هو السيرفر) ===== */
const OLP='issq-',OLC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',OLI={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun2.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}],iceCandidatePoolSize:2}};
const OLR='wss://isq-relay.abdelrahmanyoussef610-d05.workers.dev';
function olShim(peer,send,close){const h={};const s={peer,open:false,on:(e,f)=>{h[e]=f;return s},emit:(e,a)=>{try{h[e]&&h[e](a)}catch(x){}},send,close};return s}
function olRelayHost(o,hostConn){
  let n=0;
  const go=()=>{
    if(OL!==o)return;
    let ws;try{ws=new WebSocket(OLR+'/room/'+o.code+'?role=host')}catch(e){return}
    o.hws=ws;const ch={};
    ws.onmessage=ev=>{
      let m;try{m=JSON.parse(ev.data)}catch(e){return}
      if(!m||!m.id||OL!==o)return;
      if(m.t==='open'){const id=m.id;const sh=olShim(id,x=>{if(ws.readyState===1)ws.send(JSON.stringify({t:'m',id,d:x}))},()=>{sh.open=false;if(ws.readyState===1)ws.send(JSON.stringify({t:'close',id}))});sh.open=true;ch[id]=sh;hostConn(sh)}
      else if(m.t==='m'&&ch[m.id])ch[m.id].emit('data',m.d);
      else if(m.t==='close'&&ch[m.id]){const sh=ch[m.id];delete ch[m.id];sh.open=false;sh.emit('close')}
    };
    ws.onopen=()=>{n=0;clearInterval(o.hk);o.hk=setInterval(()=>{if(ws.readyState===1)ws.send('{"t":"ping"}')},25000)};
    ws.onclose=()=>{clearInterval(o.hk);Object.keys(ch).forEach(k=>{const sh=ch[k];delete ch[k];sh.open=false;sh.emit('close')});if(OL===o&&n<8){n++;setTimeout(go,Math.min(1000*n,5000))}};
    ws.onerror=()=>{};
  };
  go();
}
let OL=null,OLG='imp';
const OLLIM={imp:[3,10],gw:[2,2],oops:[2,4],mil:[2,10]};
const OLGM=[['imp','🕵️ الإمبوستر'],['gw','🎭 خمّن الشخصية'],['oops','🃏 Oops!'],['mil','💰 المليون']];
function friendChoice(g,off,bk){V.h=1;V(`<h2>العب مع صديق</h2><div class='pnl'><button class='ob' onclick="${off}"><i>${ICP}</i><span><small>صديق</small><b>على نفس الجهاز</b></span></button><button class='ob' onclick="onOpen('${g}')"><i>🌐</i><span><small>صديق</small><b>أونلاين</b></span></button></div><button class='t' onclick="${bk}">رجوع</button>`)}
function olPickG(g){const n=((document.getElementById('olname')||{}).value||'').trim().slice(0,14);if(n)try{localStorage.setItem('olname',n)}catch(e){}OLG=g;onOpen()}
const olSaved=()=>{try{return localStorage.getItem('olname')||''}catch(e){return ''}};
function olErr(m){const e=document.getElementById('olerr');if(e)e.textContent=trT(m)}
function olNm(){const n=(($('#olname')||{}).value||'').trim().slice(0,14);if(!n){olErr('اكتب اسمك الأول');return ''}try{localStorage.setItem('olname',n)}catch(e){}return n}
function onClose(){const o=OL;OL=null;if(!o)return;clearTimeout(o.mt);clearInterval(o.mti);clearInterval(o.hk);try{o.conn&&o.conn.close()}catch(e){}try{o.dc&&o.dc.close()}catch(e){}try{o.rws&&o.rws.close()}catch(e){}try{o.hws&&o.hws.close()}catch(e){}try{o.peer&&o.peer.destroy()}catch(e){}}
function onOpen(g){
  if(g)OLG=g;onClose();V.h=1;
  let rc='';try{rc=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)}catch(e){}
  V(`<h1>🌐 أونلاين</h1><p class="m">العب مع صحابك من أي مكان</p>
  <input type="text" id="olname" maxlength="14" placeholder="اسمك" value="${esc(olSaved())}">
  <p class="m">اللعبة</p><div class="wrap">${OLGM.map(([k,t])=>`<button class="chip2 ${OLG===k?'on':''}" onclick="olPickG('${k}')">${t}</button>`).join('')}</div>
  ${btn('إنشاء غرفة','olCreate()','bl')}
  <p class="m">أو انضم لغرفة</p>
  <input type="text" id="olcode" maxlength="5" placeholder="كود الغرفة" value="${esc(rc)}" style="text-transform:uppercase;letter-spacing:4px" dir="ltr">
  ${btn('انضم','olJoin()','g')}
  <p class="e" id="olerr"></p>${back('رجوع','toHome()')}`);
}
function olCreate(){ADGAME=true;
  const n=olNm();if(!n)return;
  if(typeof Peer==='undefined')return olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  olErr('بيتم إنشاء الغرفة…');
  const code=Array.from({length:5},()=>OLC[rnd(OLC.length)]).join(''),peer=new Peer(OLP+code,OLI);
  const o=OL={host:true,code,peer,conns:{},ps:[{id:'host',name:n,score:0,ready:false,gone:false}],cfg:{cat:MIX,diff:false,game:OLG,mn:8,mp:null,md:'ladder'},ph:'lobby',R:null,rid:0,note:''};
  let opened=false;
  peer.on('open',()=>{opened=true;if(OL===o)olHostSend()});
  peer.on('error',e=>{
    if(opened||OL!==o)return;
    try{peer.destroy()}catch(_){}OL=null;
    if(e&&e.type==='unavailable-id')return olCreate();
    olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  });
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  const hostConn=c=>{
    c.on('data',m=>{
      if(OL!==o||!m||typeof m!=='object')return;
      if(o.conns[c.peer]&&o.conns[c.peer]!==c)return;
      if(m.t==='join'){
        if(o.ph!=='lobby'||o.ps.length>=10){try{c.send({t:'err',m:o.ph!=='lobby'?'اللعبة بدأت بالفعل':'الغرفة مليانة'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},400);return}
        if(o.ps.some(p=>p.id===c.peer))return;
        const b=String(m.name||'').trim().slice(0,14)||'لاعب';let nm=b,k=2;while(o.ps.some(p=>p.name===nm))nm=b+' '+(k++);
        o.ps.push({id:c.peer,name:nm,score:0,ready:false,gone:false});o.conns[c.peer]=c;olHostSend();return;
      }
      const i=o.ps.findIndex(p=>p.id===c.peer);if(i>0)olAct(i,m);
    });
    c.on('close',()=>{if(o.conns[c.peer]===c)olHostLeft(c.peer)});c.on('error',()=>{});
  };
  peer.on('connection',hostConn);
  olRelayHost(o,hostConn);
}
function olJoin(){ADGAME=true;
  const n=olNm();if(!n)return;
  const code=(($('#olcode')||{}).value||'').trim().toUpperCase();
  if(code.length!==5)return olErr('اكتب كود الغرفة (5 حروف)');
  if(typeof Peer==='undefined')return olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  olErr('بيتم الاتصال…');
  const peer=new Peer('isqj-'+Math.random().toString(36).slice(2,10),OLI),o=OL={host:false,code,peer,conn:null,v:null};
  const opent=setTimeout(()=>{if(OL===o&&!peer.open)fail('السيرفر بطيء — جرّب تاني')},15000);
  let joined=false,to=0;
  const fail=m=>{if(OL===o){onClose();olErr(m)}};
  const att=(c,k)=>{
    c.on('open',()=>{try{c.send({t:'join',name:n})}catch(e){}});
    c.on('data',m=>{
      if(OL!==o||!m)return;
      if(o.win&&o.win!==c)return;
      if(m.t==='v'&&m.v){if(!joined){joined=true;o.win=c;o.conn=c;clearTimeout(to);const l=c===o.dc?o.rc:o.dc;try{l&&l.close()}catch(e){}}olRender(m.v)}
      else if(m.t==='err'){clearTimeout(to);fail(m.m)}
    });
    c.on('close',()=>{
      if(OL!==o)return;
      if(joined){if(o.win===c){clearTimeout(to);olLost()}return}
      if(k==='d'&&!(o.rc&&o.rc.open)){clearTimeout(to);fail('الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها')}
    });
    c.on('error',()=>{});
  };
  const startRelay=()=>{
    if(joined||OL!==o||o.rws)return;
    let ws;try{ws=new WebSocket(OLR+'/room/'+code+'?role=join&id='+encodeURIComponent(peer.id))}catch(e){return}
    o.rws=ws;const h={};
    const sh=o.rc={open:false,on:(e,f)=>{h[e]=f;return sh},emit:(e,a)=>{try{h[e]&&h[e](a)}catch(x){}},send:x=>{if(ws.readyState===1)ws.send(JSON.stringify(x))},close:()=>{try{ws.close()}catch(e){}}};
    att(sh,'r');
    ws.onopen=()=>{sh.open=true;sh.emit('open')};
    ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}sh.emit('data',m)};
    ws.onclose=()=>{sh.open=false;sh.emit('close')};
    ws.onerror=()=>{};
  };
  peer.on('open',()=>{
    clearTimeout(opent);
    if(OL!==o)return;
    const c=peer.connect(OLP+code,{reliable:true});o.conn=c;o.dc=c;
    to=setTimeout(()=>{if(joined||OL!==o)return;olErr('مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)')},7000);
    setTimeout(()=>{if(OL===o&&!joined)olErr('لسه بيحاول يتصل بصاحب الغرفة…')},3500);
    setTimeout(startRelay,3000);
    att(c,'d');
  });
  peer.on('error',e=>{if(joined||OL!==o)return;clearTimeout(to);fail(e&&e.type==='peer-unavailable'?'الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'مش قادر يتصل بالسيرفر — اتأكد من النت')});
}
function olLost(){onClose();if(O&&O.online){clearOT();O=null;obgOff()}V.h=1;V(`<h1>انقطع الاتصال</h1>${btn('رجوع','toHome()','bl')}`)}
function olLeave(){toHome()}
function olSend(m){if(!OL)return;if(OL.host)olAct(0,m);else if(OL.conn&&OL.conn.open){try{OL.conn.send(m)}catch(e){}}}
function olShow(x){if(!OL||!OL.v)return;OL.show=!!x;olRender(OL.v)}
function olCopy(){
  const u=location.origin+location.pathname+'?room='+OL.code;
  try{navigator.clipboard.writeText(u).then(()=>coinToast('تم نسخ الرابط ✔'),()=>prompt('الرابط',u))}catch(e){prompt('الرابط',u)}
}

/* --- منطق الهوست --- */
function olHostSend(){
  const o=OL;if(!o||!o.host)return;
  if(o.cfg.game==='oops'&&o.ph==='oplay'){olOopsPush();return}
  o.ps.forEach((p,i)=>{
    if(i===0)olRender(olView(0));
    else{const c=o.conns[p.id];if(c&&c.open){try{c.send({t:'v',v:olView(i)})}catch(e){}}}
  });
}
function olView(i){
  const o=OL,R=o.R,v={ph:o.ph,me:i,cfg:o.cfg,note:o.note,ps:o.ps.map((p,j)=>({n:p.name,s:p.score,r:!!p.ready,g:!!p.gone,v:!!(R&&R.votes[j]!==undefined)}))};
  v.game=o.cfg.game;
  if(o.ph==='lobby')return v;
  if(o.cfg.game!=='imp'&&o.G){
    const G=o.G;v.rid=o.rid;
    if(['gpick','gplay','gover'].includes(o.ph)){
      v.mine=G.pk[i]===null?null:G.pk[i];v.picked=G.pk[i]!==null;v.turn=G.turn;v.hist=G.hist.slice(-2);v.used=[...G.asked[i]];
      if(o.ph==='gover')v.over=G.over;
    }else if(['mq','mrev','mend'].includes(o.ph)){
      v.r=G.r;v.R=G.R;v.sc=G.sc;v.okc=G.ok;
      if(o.ph!=='mend'){const q=G.q;v.q=q.q;v.flag=q.flag||null;v.emoji=q.emoji||null;v.opts=G.opts.map(x=>x.t);v.prize=G.prize;v.left=Math.max(0,G.end-Date.now());v.tot=G.tot;v.my=G.ans[i]?G.ans[i].c:null;v.na=Object.keys(G.ans).length}
      if(o.ph==='mrev'){v.okIdx=G.okIdx;v.res=G.res}
    }
    return v;
  }
  if(!R||o.ph==='lobby')return v;
  v.rid=R.id;v.cat=R.cat;
  if(o.ph==='word'||o.ph==='ask'||o.ph==='vote'){const odd=i===R.odd,w=odd?R.oddWord:R.main;v.word=w;v.imp=odd&&!w}
  if(o.ph==='ask')v.order=R.order;
  if(o.ph==='vote'){v.my=R.votes[i];if(R.tied)v.tied=R.tied}
  if(o.ph==='guess'){v.odd=R.odd;if(i===R.odd)v.opts=R.options}
  if(o.ph==='final'){v.odd=R.odd;v.main=R.main;v.oddWord=R.oddWord;v.msg=R.msg;v.win=R.win;v.col=R.win?'red':'green'}
  return v;
}
function olNew(){
  const o=OL,P=o.ps,cat=o.cfg.cat===MIX?pick(Object.keys(WORDS)):o.cfg.cat;
  const pool=shuf(WORDS[cat]),main=pool[0],same=pool.slice(1);
  const other=Object.entries(WORDS).filter(([c])=>c!==cat).flatMap(([,w])=>w);
  const options=shuf([main,...shuf(same).slice(0,4),...shuf(other).slice(0,5)]);
  o.rid++;o.note='';
  o.R={id:o.rid,cat,main,odd:rnd(P.length),oddWord:o.cfg.diff?pick(same):null,options,order:shuf(P.map((_,i)=>i)),votes:{},caught:false,msg:'',win:false};
  P.forEach(p=>{p.ready=false});o.ph='word';
}
function olToLobby(note){const o=OL;clearTimeout(o.mt);o.G=null;if(O&&O.online){clearOT();O=null;obgOff()}o.ps=o.ps.filter(p=>!p.gone);o.ps.forEach(p=>{p.ready=false});o.R=null;o.ph='lobby';o.note=note||''}
function olFinish(r){
  const o=OL,R=o.R,odd=R.odd,win=!R.caught||r===true;
  if(win)o.ps[odd].score+=2;else o.ps.forEach((p,i)=>{if(i!==odd&&!p.gone)p.score++});
  R.win=win;R.msg=r===null?'الامبوستر نجا من التصويت':r?'الامبوستر عرف الكلمة ✔':'خطأ ✘ الامبوستر مخمّنش صح';
  o.ph='final';
}
function olCheck(){
  const o=OL,R=o.R;if(!R||!['word','ask','vote','guess'].includes(o.ph))return;
  const act=o.ps.map((p,i)=>i).filter(i=>!o.ps[i].gone);
  if(act.length<3)return olToLobby('عدد اللاعبين قلّ عن 3 — الجولة اتلغت');
  if(o.ph==='word'&&act.every(i=>o.ps[i].ready))o.ph='ask';
  if(o.ph==='vote'&&act.every(i=>R.votes[i]!==undefined)){
    const c=o.ps.map(()=>0);Object.values(R.votes).forEach(j=>{if(c[j]!==undefined)c[j]++});
    const m=Math.max(...c),t=c.map((x,i)=>x===m?i:-1).filter(i=>i>=0);
    if(t.length>1&&!R.revoted){R.revoted=1;R.tied=t;R.votes={}}
    else{R.tied=null;R.caught=t.length===1&&t[0]===R.odd;
    if(R.caught)o.ph='guess';else olFinish(null)}
  }
}
function olHostLeft(id){
  const o=OL;if(!o||!o.host)return;
  const i=o.ps.findIndex(p=>p.id===id);if(i<1)return;
  delete o.conns[id];
  if(o.ph==='lobby')o.ps.splice(i,1);
  else if(o.cfg.game==='imp'){
    o.ps[i].gone=true;
    if(o.R&&o.R.odd===i&&o.ph!=='final')olToLobby('الامبوستر خرج من الغرفة — الجولة اتلغت');else olCheck();
  }else if(o.cfg.game==='mil'&&o.ph!=='mend'){
    o.ps[i].gone=true;
    if(o.ps.filter(p=>!p.gone).length<2)olToLobby('عدد اللاعبين قلّ عن 2 — اللعبة اتلغت');else olMilCheck();
  }else{o.ps[i].gone=true;olToLobby('لاعب خرج — اللعبة اتلغت')}
  olHostSend();
}
function olAct(i,m){
  const o=OL;if(!o||!o.host||!m||typeof m!=='object')return;
  const R=o.R,p=o.ps[i];if(!p)return;
  switch(m.t){
    case 'cfg':if(i||o.ph!=='lobby')break;
      if(typeof m.cat==='string'&&(m.cat===MIX||WORDS[m.cat]))o.cfg.cat=m.cat;
      if(typeof m.diff==='boolean')o.cfg.diff=m.diff;
      if(typeof m.game==='string'&&OLLIM[m.game])o.cfg.game=m.game;
      if([5,8,10].includes(m.mn))o.cfg.mn=m.mn;
      if(Array.isArray(m.mp)){const ids=m.mp.filter(x=>typeof x==='string'&&MP.some(p=>p.id===x));if(ids.length)o.cfg.mp=ids}
      if(['ladder','1','2','3'].includes(m.md))o.cfg.md=m.md;break;
    case 'start':if(!i&&o.ph==='lobby')olStartGame();break;
    case 'gpick':if(o.ph==='gpick'&&i<2&&Number.isInteger(m.c)&&m.c>=0&&m.c<GWR.length&&o.G.pk[i]===null){o.G.pk[i]=m.c;if(o.G.pk[0]!==null&&o.G.pk[1]!==null){o.ph='gplay';o.G.turn=rnd(2)}}break;
    case 'gask':if(o.ph==='gplay'&&i===o.G.turn&&typeof m.id==='string'){const G=o.G,k=GWI.indexOf(m.id);if(k<0||G.asked[i].has(m.id))break;const a=!!GWQ[k][2](GWR[G.pk[1-i]]);G.asked[i].add(m.id);G.hist.push({f:i,q:GWQ[k][1],a});G.turn=1-i}break;
    case 'ggs':if(o.ph==='gplay'&&i===o.G.turn&&Number.isInteger(m.g)&&m.g>=0&&m.g<GWR.length){const G=o.G,ok=m.g===G.pk[1-i];G.over={w:ok?i:1-i,g:m.g,gt:i,real:[G.pk[0],G.pk[1]]};o.ph='gover'}break;
    case 'mans':if(o.ph==='mq'&&!p.gone&&!o.G.ans[i]&&Number.isInteger(m.c)&&o.G.opts[m.c]){o.G.ans[i]={c:m.c,at:Date.now()};olMilCheck()}break;
    case 'mnext':if(!i&&o.ph==='mrev'){const G=o.G;if(G.r+1>=G.R)o.ph='mend';else{G.r++;olMilQ()}}break;
    case 'otap':if(o.ph==='oplay'&&O&&O.online&&i===O.t&&Number.isInteger(m.q)&&Number.isInteger(m.i)){const me=O.me;O.me=i;try{oTap(m.q,m.i)}finally{O.me=me}}break;
    case 'odraw':if(o.ph==='oplay'&&O&&O.online&&i===O.t){const me=O.me;O.me=i;try{oTapDeck()}finally{O.me=me}}break;
    case 'ready':if(o.ph==='word')p.ready=true;break;
    case 'tovote':if(!i&&o.ph==='ask')o.ph='vote';break;
    case 'vote':if(o.ph==='vote'&&R.votes[i]===undefined&&Number.isInteger(m.to)&&m.to!==i&&o.ps[m.to]&&!o.ps[m.to].gone&&(!R.tied||R.tied.includes(m.to)))R.votes[i]=m.to;break;
    case 'guess':if(o.ph==='guess'&&i===R.odd&&Number.isInteger(m.w)&&R.options[m.w]!==undefined)olFinish(R.options[m.w]===R.main);break;
    case 'again':if(!i&&(['final','gover','mend'].includes(o.ph)||(o.ph==='oplay'&&O&&O.ov!=null))){olToLobby();olStartGame()}break;
    case 'lobby':if(!i&&o.ph!=='lobby')olToLobby();break;
  }
  olCheck();olHostSend();
}

function olMpTog(id){const o=OL;if(!o||!o.host)return;const cur=o.cfg.mp&&o.cfg.mp.length?o.cfg.mp.slice():MP.map(p=>p.id),i=cur.indexOf(id);if(i>=0){if(cur.length>1)cur.splice(i,1);else return}else cur.push(id);olSend({t:'cfg',mp:cur})}
/* --- بدء الألعاب الأونلاين + محرك المليون --- */
function olStartGame(){
  const o=OL,n=o.ps.length,g=o.cfg.game,L=OLLIM[g];
  if(!L||n<L[0]||n>L[1])return false;
  if(g==='imp')olNew();
  else if(g==='gw'){o.rid++;o.note='';o.G={pk:[null,null],turn:0,hist:[],asked:[new Set(),new Set()],over:null};o.ph='gpick'}
  else if(g==='oops'){o.rid++;o.note='';o.ph='oplay';o.G=null;oopsStart(false,n,'',o.ps.map(p=>p.name))}
  else if(g==='mil')olMilNew();
  return true;
}
function olMilNew(){
  const o=OL,R=o.cfg.mn||8,sel=o.cfg.mp&&o.cfg.mp.length?o.cfg.mp:MP.map(p=>p.id),pool=MP.filter(p=>sel.includes(p.id)).flatMap(p=>p.questions.map(q=>Object.assign({},q,{d:q.d||2}))),used=new Set(),plan=[];
  const take=lv=>{for(let k=0;k<2;k++){for(const L of [lv,lv-1,lv+1,lv-2,lv+2]){const c=pool.filter(q=>q.d===L&&!used.has(q));if(c.length){const q=pick(c);used.add(q);return q}}used.clear()}return pick(pool)};
  const lev=r=>{if(o.cfg.md&&o.cfg.md!=='ladder')return +o.cfg.md;const t=R<2?0:r/(R-1);return t<.34?1:t<.67?2:3};
  for(let r=0;r<R;r++)plan.push(take(lev(r)))
  o.rid++;o.note='';o.G={plan,r:0,R,sc:o.ps.map(()=>0),ok:o.ps.map(()=>0),ans:{}};olMilQ();
}
function olMilQ(){
  const o=OL,G=o.G,q=G.plan[G.r],R=G.R,t=R<2?0:G.r/(R-1);
  G.q=q;G.opts=shuf(q.a.map((x,k)=>({t:x,ok:k===q.c})));G.ans={};G.res=null;
  G.sec=25;G.prize=MPRIZE[R<2?14:Math.round(G.r*14/(R-1))];
  G.tot=G.sec*1000;G.end=Date.now()+G.tot;o.ph='mq';
  clearTimeout(o.mt);const rid=o.rid,r=G.r;
  o.mt=setTimeout(()=>{if(OL===o&&o.rid===rid&&o.G&&o.G.r===r&&o.ph==='mq'){olMilReveal();olHostSend()}},G.tot+400);
}
function olMilReveal(){
  const o=OL,G=o.G;if(!G||o.ph!=='mq')return;clearTimeout(o.mt);
  G.res=o.ps.map((p,i)=>{const a=G.ans[i];if(!a)return{c:-1,ok:false,pts:0};const ok=G.opts[a.c].ok;let pts=0;if(ok){pts=Math.round(G.prize*(.6+.4*Math.max(0,G.end-a.at)/G.tot));G.sc[i]+=pts;G.ok[i]++}return{c:a.c,ok,pts}});
  G.okIdx=G.opts.findIndex(x=>x.ok);o.ph='mrev';
}
function olMilCheck(){
  const o=OL;if(!o||o.ph!=='mq')return;
  if(o.ps.every((p,i)=>p.gone||o.G.ans[i]))olMilReveal();
}
/* --- Oops أونلاين: الهوست بيشغّل المحرك والباقي بيشوفوا لقطات --- */
function olOopsPush(){
  const o=OL;if(!o||!o.host||o.cfg.game!=='oops'||o.ph!=='oplay'||!O||!O.online)return;
  const s={n:O.n,S:O.S,names:O.names,p:O.p,t:O.t,card:O.card===undefined?null:O.card,st:O.st,msg:O.msg||'',last:O.last||[],mv:O.mv||[],sel:O.sel===undefined?null:O.sel,ov:O.ov===undefined?null:O.ov};
  o.ps.forEach((p,i)=>{if(!i)return;const c=o.conns[p.id];if(c&&c.open){try{c.send({t:'v',v:{game:'oops',ph:'oplay',me:i,rid:o.rid,o:s}})}catch(e){}}});
}
function olOopsRender(v){
  const s=v.o;
  if(!O||!O.online||O.rid!==v.rid){
    clearOT();O={online:true,me:v.me,bot:false,n:s.n,S:s.S,p:s.p.map(P=>P.slice()),names:s.names,rid:v.rid,t:s.t,deck:[],card:null,mv:[],sel:null,st:'DRAW',msg:'',last:[],dkey:null,extra:0};
    oFrame();
  }
  const old=O.p.map(P=>P.slice());
  Object.assign(O,{p:s.p,t:s.t,card:s.card,st:s.st,msg:s.msg,last:s.last,mv:s.mv,sel:s.sel,ov:s.ov});
  O.p.forEach((P,q)=>P.forEach((x,i)=>{if(x!==old[q][i])oGo(q,i,x,400,true)}));
  oUpdate();
  if(s.ov!==null&&s.ov!==undefined&&!O.shown){O.shown=1;olOopsShow(s.ov)}
}
function olOopsWin(t){O.ov=t;olOopsPush();olOopsShow(t)}
function olOopsShow(t){
  if(OL.paidO!==O.rid){OL.paidO=O.rid;if(t===O.me){dchAdd('online');winReward()}}
  obeep(880,.3);V.h=1;const s=O.S[t],me=t===O.me;
  V(`<div class='og' style='--oc:${SC[s]};color:${s===3?'#1F2A5A':'#fff'};padding:24px 12px'><h1 class='big bn'>🏆</h1><h2>${pn(oname(t))} ${me?'فزت':'فاز'}!</h2></div><div class='wrap'>${OL.host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}</div>${back('خروج','olLeave()')}`);
}
/* --- خمّن الشخصية أونلاين --- */
const olGwTile=i=>`<button class='gwt ${OL.el.has(i)?'off':''} ${OL.gmode==='guess'?'gs':''}' id='gwo${i}' onclick='olGwTap(${i})' aria-label='${esc(GWR[i].n)}'><div class='in'><div class='f'>${gwAv(i)}<span>${esc(GWR[i].n)}</span></div><div class='b'>?</div></div></button>`;
const olGwRe=()=>{if(OL&&OL.v)olGwRender(OL.v)};
function olGwTap(i){
  const o=OL,v=o&&o.v;if(!v)return;
  if(v.ph==='gpick'){o.gs=i;document.querySelectorAll('#gwgrid .gwt').forEach((e,k)=>e.classList.toggle('sel',k===i));const b=document.getElementById('gwok');if(b)b.disabled=false;return}
  if(v.ph!=='gplay')return;
  if(o.gmode==='guess'&&v.turn===v.me){o.gconf=i;o.gsh=false;return olGwRender(v)}
  const e=document.getElementById('gwo'+i);
  if(o.el.has(i)){o.el.delete(i);e&&e.classList.remove('off')}else{o.el.add(i);e&&e.classList.add('off')}
}
function olGwPick(){if(OL&&OL.gs!==null&&OL.gs!==undefined)olSend({t:'gpick',c:OL.gs})}
function olGwGuess(){if(OL&&OL.gconf!==null){const g=OL.gconf;OL.gconf=null;olSend({t:'ggs',g})}}
function olGwRender(v){
  const o=OL;
  if(o.gkey!==v.rid){o.gkey=v.rid;o.el=new Set();o.gs=null;o.gsh=false;o.gcat=null;o.gmode=null;o.gconf=null}
  V.h=1;const opp=v.ps[1-v.me].n,host=v.me===0;
  if(v.ph==='gpick'){
    if(v.picked)return V(`<h2>تمام!</h2><div class='gwt big'><div class='f'>${gwAv(v.mine)}<span>${esc(GWR[v.mine].n)}</span></div></div><p class='m'>مستني ${pn(opp)} يختار شخصيته…</p>${back('خروج','olLeave()')}`);
    return V(`<div class='gwb' style='background:#8B5CF6'><div class='gwh'><b>اختار شخصيتك</b><button class='xb' onclick='olLeave()'>خروج</button></div><div class='gwg' id='gwgrid'>${GWR.map((_,i)=>olGwTile(i)).join('')}</div><div class='wrap'><button class='b g' id='gwok' ${o.gs===null?'disabled':''} onclick='olGwPick()'>تأكيد</button></div></div>`);
  }
  if(v.ph==='gover'){
    const w=v.over.w,me=w===v.me,ok=v.over.g===v.over.real[1-v.over.gt];
    if(o.paidG!==v.rid){o.paidG=v.rid;if(me){dchAdd('online');winReward()}}
    obeep(880,.3);
    return V(`<div class='og' style='--oc:#8B5CF6;color:#fff;padding:22px 12px'><h1 class='big bn'>🏆</h1><h2>${pn(v.ps[w].n)} ${me?'كسبت':'كسب'}!</h2><p style='font-size:14px'>${pn(v.ps[v.over.gt].n)} خمّن ${esc(GWR[v.over.g].n)} — ${ok?'تخمين صح ✔':'تخمين غلط ✘'}</p></div><div class='gwgs'>${v.over.real.map((c,k)=>`<div><small>شخصية ${pn(v.ps[k].n)}</small><div class='gwt big'><div class='f'>${gwAv(c)}<span>${esc(GWR[c].n)}</span></div></div></div>`).join('')}</div><div class='wrap'>${host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}</div>${back('خروج','olLeave()')}`);
  }
  const my=v.turn===v.me;
  if(!my){o.gsh=false;o.gmode=null;o.gconf=null}
  const h=v.hist.map(x=>`<div class='gwqb' style='background:#FFF4D6'>${pn(v.ps[x.f].n)} سأل: ${esc(x.q)}<b class='${x.a?'y':'n'}'>${x.a?'أيوه ✔':'لا ✘'}</b></div>`).join('')||`<div class='gwqb'>${my?'اسأل سؤال عشان تعرف مواصفات شخصية خصمك':'مستني '+pn(opp)+'…'}</div>`;
  let sheet='';
  if(my&&o.gsh)sheet=`<div class='gwsh'><div class='wrap'>${GWC.map(x=>`<button class='chip2 ${o.gcat===x.id?'on':''}' data-c='${x.id}' onclick='OL.gcat=this.dataset.c;olGwRe()'>${x.l}</button>`).join('')}</div>${o.gcat?`<div class='wrap'>${GWC.find(x=>x.id===o.gcat).o.map(([k,t])=>{const id=o.gcat+'.'+k,u=v.used.includes(id);return `<button class='b ${u?'':'bl'}' ${u?'disabled':''} data-i='${id}' onclick='olSend({t:"gask",id:this.dataset.i})'>${t}</button>`}).join('')}</div>`:''}<button class='t' onclick='OL.gsh=false;olGwRe()'>إغلاق</button></div>`;
  let bar='';
  if(o.gconf!==null)bar=`<p style='width:100%;font-weight:800'>تخمّن إنها ${esc(GWR[o.gconf].n)}؟</p><button class='b g' onclick='olGwGuess()'>تأكيد التخمين</button><button class='b' onclick='OL.gconf=null;olGwRe()'>إلغاء</button>`;
  else if(my&&!o.gsh)bar=`<button class='b bl' onclick='OL.gsh=true;OL.gcat=null;olGwRe()'>اسأل ❓</button><button class='b ${o.gmode==='guess'?'g':''}' onclick='OL.gmode=OL.gmode==="guess"?null:"guess";olGwRe()'>خمّن 🎯</button>`;
  else if(!my)bar=`<p style='width:100%;font-weight:800'>مستني ${pn(opp)}…</p>`;
  V(`<div class='gwb' style='background:${my?'#C98A6B':'#6B8FC9'}'><div class='gwh'><b>${my?'دورك':'دور '+pn(opp)}</b><span class='gwme'><span class='gwmf'>${gwAv(v.mine)}</span>${esc(GWR[v.mine].n)}</span><button class='xb' onclick='olLeave()'>خروج</button></div>${h}<div class='gwg' id='gwgrid'>${GWR.map((_,i)=>olGwTile(i)).join('')}</div>${sheet}<div class='wrap'>${bar}</div></div>`);
}
/* --- المليون أونلاين --- */
function olMilRender(v){
  const o=OL;V.h=1;const host=v.me===0,act=v.ps.filter(p=>!p.g).length;
  if(v.ph==='mend'){
    const top=Math.max(...v.sc),rows=v.ps.map((p,j)=>({p,j})).sort((a,b)=>v.sc[b.j]-v.sc[a.j]),med=['🥇','🥈','🥉'];
    if(top>0&&v.sc[v.me]===top&&o.paidM!==v.rid){o.paidM=v.rid;dchAdd('online');winReward();msnd('win')}
    const lb=rows.map(({p,j},k)=>`<div class='mlb ${v.sc[j]===top&&top>0?'w':''}'><span class='mrk'>${med[k]||k+1}</span><b>${pn(p.n)}</b><small>${v.okc[j]}/${v.R} ✔</small><em>💰 ${mfmt(v.sc[j])}</em></div>`).join('');
    return V(`<div class='mtro'>${top>0?'🏆':'😅'}</div><div class='mlbs'>${lb}</div>${host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}${back('خروج','olLeave()')}`);
  }
  const vis=v.flag&&FLAGS[v.flag]?`<div class='mfl'><svg viewBox='0 0 90 60'>${FLAGS[v.flag]}</svg></div>`:v.emoji?`<div class='mem'>${esc(v.emoji)}</div>`:'';
  const rev=v.ph==='mrev',ans=v.my!==null&&v.my!==undefined;
  const opts=v.opts.map((t,k)=>{
    let c='',st='';
    if(rev)c=k===v.okIdx?'ok':(v.res[v.me].c===k?'no':'dim');
    else if(ans){if(k===v.my)st="box-shadow:inset 0 0 0 3px var(--blue)";else c='dim'}
    return `<button class='mo ${c}' style='${st}' ${rev||ans?'disabled':''} onclick='olSend({t:"mans",c:${k}})'><b>${'أبجد'[k]}</b><span>${esc(t)}</span></button>`;
  }).join('');
  let ex='';
  if(rev){
    const me=v.res[v.me],last=v.r+1>=v.R;
    if(o.msk!==v.rid+'|'+v.r){o.msk=v.rid+'|'+v.r;msnd(me.ok?'ok':'bad')}
    ex=`<p class='mfb ${me.ok?'good':'bad'}'>${me.ok?'إجابة صحيحة! 🎉 +'+mfmt(me.pts):me.c<0?'انتهى الوقت! ⏰':'إجابة غلط ❌'}</p><div class='mlbs'>${v.ps.map((p,j)=>p.g?'':`<div class='mlb'><span class='mrk'>${v.res[j].ok?'✔':v.res[j].c<0?'⏰':'❌'}</span><b>${pn(p.n)}</b><em>+${mfmt(v.res[j].pts)}</em><small>💰 ${mfmt(v.sc[j])}</small></div>`).join('')}</div>${host?btn(last?'النتيجة النهائية':'التالي',"olSend({t:'mnext'})",'bl'):'<p class="m">مستني الهوست</p>'}`;
  }else ex=ans?`<p class='m'>مستني الباقي… ${v.na}/${act}</p>`:'';
  V(`<div class='mhd'><span class='mpill'>${v.r+1}/${v.R}</span><span class='mpill'>💰 ${mfmt(v.prize)}</span><span class='mpill'>${v.na}/${act} جاوبوا</span></div>${rev?'':`<div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${Math.ceil(v.left/1000)}</b></div>`}<div class='mq'>${vis}<p>${esc(v.q)}</p></div><div class='mopts'>${opts}</div><div class='mnx'>${ex}</div>${back('خروج','olLeave()')}`);
  if(!rev){
    o.mend=Date.now()+v.left;o.mtot=v.tot;
    const tick=()=>{const l=o.mend-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn'),tm=document.getElementById('mtm');if(!bi||OL!==o){clearInterval(o.mti);return}bi.style.width=Math.max(0,l/o.mtot*100)+'%';const s=Math.max(0,Math.ceil(l/1000));tn.textContent=s;if(s<=5&&s>0)tm.classList.add('hot')};
    tick();o.mti=setInterval(tick,150);
  }
}

/* --- الواجهة --- */
const olRows=v=>v.ps.map((p,i)=>`<div class="row"><b>${pn(p.n)}</b><span>${i===0?'👑':''}${i===v.me?' (أنت)':''}</span></div>`).join('');
const olWord=v=>OL.show?`<div class="card ${v.imp?'r':''}">${v.imp?'أنت برّه 🕵️':esc(v.word)}</div>${btn('إخفاء','olShow(0)')}`:btn('اعرض كلمتي','olShow(1)','bl');
function olRender(v){
  if(!OL)return;
  clearInterval(OL.mti);
  if(v.game!=='oops'&&O&&O.online){clearOT();O=null;obgOff()}
  OL.v=v;const key=v.ph+'|'+(v.rid||0);if(OL.key!==key){OL.key=key;OL.show=false}
  if(v.ph!=='lobby'){if(v.game==='oops')return olOopsRender(v);if(v.game==='gw')return olGwRender(v);if(v.game==='mil')return olMilRender(v)}
  V.h=1;
  const hd=`<p class="m">🌐 غرفة <b dir="ltr">${esc(OL.code)}</b> · ${v.ps.filter(p=>!p.g).length} لاعبين</p>`;
  const exit=back('خروج','olLeave()'),host=v.me===0,cancel=host?back('إلغاء الجولة',"olSend({t:'lobby'})"):'';
  const act=v.ps.filter(p=>!p.g).length;
  let b='';
  if(v.ph==='lobby'){
    const cats=[MIX,...Object.keys(WORDS)],g=v.cfg.game||'imp',lim=OLLIM[g],okn=v.ps.length>=lim[0]&&v.ps.length<=lim[1];
    b=`<h1>${esc(OL.code)}</h1><p class="m">شارك الكود مع صحابك</p>${btn('📋 نسخ الرابط','olCopy()')}${v.note?`<p class="e">${v.note}</p>`:''}${olRows(v)}`;
    if(host){
      b+=`<p class="m">اللعبة</p><div class="wrap">${OLGM.map(([k,t])=>`<button class="chip2 ${g===k?'on':''}" data-g="${k}" onclick="olSend({t:'cfg',game:this.dataset.g})">${t}</button>`).join('')}</div>`;
      if(g==='imp')b+=`<div class="wrap">${cats.map(x=>`<button class="chip2 ${v.cfg.cat===x?'on':''}" data-c="${x}" onclick="olSend({t:'cfg',cat:this.dataset.c})">${x}</button>`).join('')}</div>
      <label class="sw"><input type="checkbox" ${v.cfg.diff?'checked':''} onchange="olSend({t:'cfg',diff:this.checked})"> الامبوستر ياخد كلمة مختلفة</label>
      <p class="m s">لو مقفول: الامبوستر بيشوف «أنت برّه»</p>`;
      if(g==='mil'){
        const omp=v.cfg.mp&&v.cfg.mp.length?v.cfg.mp:MP.map(p=>p.id),omd=v.cfg.md||'ladder';
        b+=`<p class="m">المواضيع</p><div class="wrap">${MP.map(p=>`<button class="chip2 ${omp.includes(p.id)?'on':''}" data-p="${esc(p.id)}" onclick="olMpTog(this.dataset.p)">${esc(p.icon)} ${esc(p.title)} <small dir="ltr">(${p.questions.length})</small></button>`).join('')}</div>`;
        b+=`<p class="m">الصعوبة</p><div class="wrap">${[['ladder','📈 متدرج (من عادي لاكستريم)'],['1','🟢 عادي'],['2','🟡 صعب'],['3','🔴 اكستريم']].map(([k,t])=>`<button class="chip2 ${omd===k?'on':''}" onclick="olSend({t:'cfg',md:'${k}'})">${t}</button>`).join('')}</div>`;
        b+=`<p class="m">عدد الأسئلة</p><div class="wrap">${[5,8,10].map(n=>`<button class="chip2 ${v.cfg.mn===n?'on':''}" onclick="olSend({t:'cfg',mn:${n}})">${n}</button>`).join('')}</div>`;
      }
      b+=okn?btn('ابدأ',"olSend({t:'start'})",'bl'):`<p class="m">محتاج ${lim[0]===lim[1]?lim[0]:lim[0]+'–'+lim[1]} لاعبين</p>`;
    }else{
      b+=`<p class="m">اللعبة: ${OLGM.find(x=>x[0]===g)[1]}</p>`;
      if(g==='imp')b+=`<p class="m">الفئة: ${v.cfg.cat}</p>${v.cfg.diff?'<p class="m">الامبوستر ياخد كلمة مختلفة</p>':''}`;
      if(g==='mil'){const omp=v.cfg.mp&&v.cfg.mp.length?v.cfg.mp:MP.map(p=>p.id);b+=`<p class="m">المواضيع: ${esc(MP.filter(p=>omp.includes(p.id)).map(p=>p.title).join('، '))}</p><p class="m">الصعوبة: ${{ladder:'📈 متدرج','1':'🟢 عادي','2':'🟡 صعب','3':'🔴 اكستريم'}[v.cfg.md||'ladder']}</p>`}
      b+=`<p class="m">مستني الهوست</p>`;
    }
  }else if(v.ph==='word'){
    const me=v.ps[v.me];
    b=`<p class="m">الفئة: ${v.cat}</p>${olWord(v)}${me.r?'<p class="m">مستني الباقي…</p>':btn('جاهز ✔',"olSend({t:'ready'})",'g')}${v.ps.map(p=>`<div class="row"><b>${pn(p.n)}</b><span>${p.g?'❌':p.r?'✔':'…'}</span></div>`).join('')}${cancel}`;
  }else if(v.ph==='ask'){
    const n=v.order.length;
    b=`<p class="m">الفئة: ${v.cat}</p>${olWord(v)}<h2>اسألوا بعض</h2>${v.order.map((a,k)=>`<div class="row"><b>${pn(v.ps[a].n)}</b><span>يسأل ⬅</span><b>${pn(v.ps[v.order[(k+1)%n]].n)}</b></div>`).join('')}${host?btn('ابدأ التصويت',"olSend({t:'tovote'})",'bl'):'<p class="m">مستني الهوست يبدأ التصويت</p>'}${cancel}`;
  }else if(v.ph==='vote'){
    const nv=v.ps.filter(p=>p.v).length;
    const cand=v.tied||v.ps.map((p,j)=>j);
    b=v.my===undefined?`${v.tied?'<p class="m">تعادل! إعادة التصويت بين المتعادلين بس</p>':''}<h2 style="color:var(--red)">شاكك في مين؟</h2><div class="wrap">${cand.map(j=>j===v.me||v.ps[j].g?'':btn(pn(v.ps[j].n),`olSend({t:'vote',to:${j}})`)).join('')}</div>`:`<h2>اتصوّت ✔ — مستني الباقي</h2><p class="m">${nv}/${act}</p>`;
    b+=cancel;
  }else if(v.ph==='guess'){
    b=`<p class="m">الامبوستر هو</p><h1 class="big" style="color:var(--red)">${pn(v.ps[v.odd].n)}</h1><b>اتكشف بالتصويت</b>`;
    b+=v.opts?`<h2>الامبوستر يختار الكلمة</h2><div class="wrap">${v.opts.map((w,k)=>btn(esc(w),`olSend({t:'guess',w:${k}})`)).join('')}</div>`:`<p class="m">مستني ${pn(v.ps[v.odd].n)} يختار الكلمة</p>`;
    b+=cancel;
  }else if(v.ph==='final'){
    if(OL.paid!==v.rid){OL.paid=v.rid;if((v.me===v.odd)===v.win){dchAdd('online');winReward()}}
    const rows=[...v.ps].sort((a,c)=>c.s-a.s).map(p=>`<div class="sc"><span>${pn(p.n)}</span><span>${p.s}</span></div>`).join('');
    b=`<h1 style="color:var(--${v.col})">${v.msg}</h1><p>الكلمة: <b>${esc(v.main)}</b> · الفئة: ${v.cat}</p>${v.oddWord?`<p class="m">كلمة الامبوستر كانت: ${esc(v.oddWord)}</p>`:''}<p class="m">الامبوستر كان: ${pn(v.ps[v.odd].n)}</p><p class="m">النقاط</p>${rows}${host?`<div class="wrap">${btn('دور جديد',"olSend({t:'again'})",'bl')}${btn('رجوع للوبي',"olSend({t:'lobby'})")}</div>`:'<p class="m">مستني الهوست</p>'}`;
  }
  V(hd+b+exit);
}

/* ===== هدية أول 30 لاعب: 100 كوين (عداد مشترك على Firestore) ===== */
const GIFT_KEY='gift10',GIFT_MAX=30,GIFT_COINS=100;
async function giftCheck(){
  try{
    if(localStorage.getItem(GIFT_KEY))return;
    await fbReady();
    const ref=FBDB.collection('meta').doc('gift10');
    const won=await FBDB.runTransaction(async t=>{
      const d=await t.get(ref);const n=d.exists?(parseInt(d.data().n,10)||0):0;
      if(n>=GIFT_MAX)return false;
      t.set(ref,{n:n+1});return true;
    });
    localStorage.setItem(GIFT_KEY,won?'won':'late');
    if(won){coinAdd(GIFT_COINS);setTimeout(()=>coinToast('🎉 مبروك! خدت 100 كوين هدية لأول 30 لاعب'),2600)}
  }catch(e){}
}
setTimeout(giftCheck,3000);
applyDir();applyCfg();(authPick()?home():welcome());splash();setTimeout(coinFloat,2500);setTimeout(fbMaybe,1200);
try{if(new URLSearchParams(location.search).get('room'))onOpen()}catch(e){}

/* يرجّع خلفية الصفحة العادية لما نخرج من Oops */
['home','oopsHome','guessHome','bombOpen','toHome'].forEach(n=>{try{const f=window[n];if(typeof f==='function')window[n]=function(){obgOff();return f.apply(this,arguments)}}catch(e){}});

/* ===== من سيربح المليون (Party Quiz) ===== */
const MIL_BUILTIN=[{"id":"general","title":"ثقافة عامة","icon":"🧠","questions":[{"q":"ما هو أكبر كوكب في المجموعة الشمسية؟","a":["الأرض","المريخ","المشتري","زحل"],"c":2,"d":1},{"q":"ما هو أسرع حيوان بري؟","a":["الأسد","الفهد","الحصان","النمر"],"c":1,"d":1},{"q":"ما هي عاصمة المملكة العربية السعودية؟","a":["جدة","مكة","الرياض","الدمام"],"c":2,"d":1},{"q":"ما هو الكوكب الأقرب إلى الشمس؟","a":["الزهرة","عطارد","الأرض","المريخ"],"c":1,"d":1},{"q":"ما هي عاصمة أستراليا؟","a":["سيدني","ملبورن","كانبرا","بيرث"],"c":2,"d":2},{"q":"ما هو الرمز الكيميائي للذهب؟","a":["Ag","Fe","Au","Gd"],"c":2,"d":2},{"q":"من رسم لوحة الموناليزا؟","a":["ميكلانجلو","ليوناردو دا فينشي","فان جوخ","بيكاسو"],"c":1,"d":1},{"q":"ما هو أكبر محيط في العالم؟","a":["الأطلسي","الهندي","المتجمد الشمالي","الهادئ"],"c":3,"d":1},{"q":"كم عدد عظام جسم الإنسان البالغ تقريبًا؟","a":["106","206","306","406"],"c":1,"d":2},{"q":"من مؤسس شركة مايكروسوفت؟","a":["ستيف جوبز","بيل غيتس","مارك زوكربيرغ","إيلون ماسك"],"c":1,"d":1},{"q":"ما هي أصغر دولة في العالم مساحةً؟","a":["موناكو","مالطا","الفاتيكان","سان مارينو"],"c":2,"d":2},{"q":"في أي عام سقط جدار برلين؟","a":["1979","1985","1989","1991"],"c":2,"d":2},{"q":"ما اسم أعمق نقطة معروفة في المحيطات؟","a":["خندق ماريانا","خندق بورتوريكو","خندق جاوة","خندق تونغا"],"c":0,"d":2},{"q":"ما هي أطول سلسلة جبال على اليابسة؟","a":["الهيمالايا","جبال الأنديز","جبال روكي","جبال الألب"],"c":1,"d":3},{"q":"كم عدد الكواكب في المجموعة الشمسية؟","a":["7","8","9","10"],"c":1,"d":1},{"q":"ما هي عاصمة إيطاليا؟","a":["باريس","مدريد","روما","برلين"],"c":2,"d":1},{"q":"كم عدد ألوان قوس قزح؟","a":["5","6","7","8"],"c":2,"d":1},{"q":"ما هي أكبر قارة في العالم؟","a":["أفريقيا","آسيا","أوروبا","أمريكا الشمالية"],"c":1,"d":1},{"q":"ما هو أكبر حيوان في العالم؟","a":["الفيل","القرش الأبيض","الحوت الأزرق","الزرافة"],"c":2,"d":1},{"q":"من مخترع المصباح الكهربائي؟","a":["نيوتن","إديسون","أينشتاين","تسلا"],"c":1,"d":2},{"q":"ما الغاز الذي تمتصه النباتات في عملية البناء الضوئي؟","a":["الأكسجين","النيتروجين","ثاني أكسيد الكربون","الهيدروجين"],"c":2,"d":2},{"q":"ما هو أكبر عضو في جسم الإنسان؟","a":["الكبد","الجلد","الرئة","القلب"],"c":1,"d":2},{"q":"في أي عام بدأت الحرب العالمية الثانية؟","a":["1914","1939","1945","1929"],"c":1,"d":2},{"q":"في أي عام افتُتحت قناة السويس للملاحة؟","a":["1799","1869","1914","1956"],"c":1,"d":3},{"q":"من مؤلف كتاب «الأيام»؟","a":["نجيب محفوظ","طه حسين","توفيق الحكيم","العقاد"],"c":1,"d":2},{"q":"ما هو الغاز الأكثر وجودًا في الغلاف الجوي للأرض؟","a":["الأكسجين","النيتروجين","ثاني أكسيد الكربون","الأرجون"],"c":1,"d":2},{"q":"كم عدد أيام السنة الكبيسة؟","a":["365","366","364","367"],"c":1,"d":1},{"q":"ما هي العملة الرسمية في اليابان؟","a":["اليوان","الين","الوون","الروبية"],"c":1,"d":1},{"q":"ما هو أكبر كوكب غازي في المجموعة الشمسية؟","a":["زحل","المشتري","نبتون","أورانوس"],"c":1,"d":1},{"q":"من كتب مسرحية «روميو وجولييت»؟","a":["شكسبير","ديكنز","تولستوي","هوجو"],"c":0,"d":1},{"q":"ما هو العنصر الكيميائي الذي رمزه O؟","a":["الذهب","الأكسجين","الفضة","الحديد"],"c":1,"d":1},{"q":"كم عدد أضلاع الشكل السداسي؟","a":["5","6","7","8"],"c":1,"d":1},{"q":"ما هو أطول نهر في العالم؟","a":["النيل","الأمازون","المسيسيبي","اليانغتسي"],"c":0,"d":2},{"q":"من اخترع الهاتف؟","a":["أديسون","جراهام بيل","ماركوني","تسلا"],"c":1,"d":2},{"q":"ما هي عاصمة إسبانيا؟","a":["برشلونة","مدريد","إشبيلية","بلنسية"],"c":1,"d":1},{"q":"ما هو الحيوان الذي يُلقب بسفينة الصحراء؟","a":["الحصان","الجمل","الحمار","الفيل"],"c":1,"d":1},{"q":"ما هو الكوكب المعروف بالكوكب الأحمر؟","a":["الزهرة","المريخ","عطارد","المشتري"],"c":1,"d":1},{"q":"ما هي أكبر دولة في العالم من حيث عدد السكان؟","a":["الصين","الهند","الولايات المتحدة","إندونيسيا"],"c":1,"d":2},{"q":"من رسم لوحة «ليلة النجوم»؟","a":["فان جوخ","بيكاسو","مونيه","دالي"],"c":0,"d":2},{"q":"ما هو الغاز الذي نتنفسه للبقاء أحياء؟","a":["النيتروجين","الأكسجين","الهيدروجين","الهيليوم"],"c":1,"d":1}]},{"id":"football","title":"كورة","icon":"⚽","questions":[{"q":"أي منتخب فاز بكأس العالم 2022؟","a":["فرنسا","الأرجنتين","البرازيل","كرواتيا"],"c":1,"d":1},{"q":"من اللاعب المصري الملقب بـ «الفرعون المصري»؟","a":["محمد صلاح","محمد أبوتريكة","محمود تريزيغيه","مروان محسن"],"c":0,"d":1},{"q":"أي نادٍ يلعب على ملعب «سانتياغو برنابيو»؟","a":["برشلونة","أتلتيكو مدريد","ريال مدريد","إشبيلية"],"c":2,"d":1},{"q":"أي نادٍ يلعب على ملعب «كامب نو»؟","a":["برشلونة","فالنسيا","ريال مدريد","بيتيس"],"c":0,"d":1},{"q":"أي دولة استضافت كأس العالم 2018؟","a":["قطر","البرازيل","روسيا","ألمانيا"],"c":2,"d":1},{"q":"أي منتخب فاز بكأس العالم أكثر مرة؟","a":["ألمانيا","إيطاليا","الأرجنتين","البرازيل"],"c":3,"d":1},{"q":"من الهداف التاريخي لكأس العالم برصيد 16 هدفًا؟","a":["رونالدو الظاهرة","ميروسلاف كلوزه","جيرد مولر","ليونيل ميسي"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 2014؟","a":["ألمانيا","الأرجنتين","هولندا","إسبانيا"],"c":0,"d":2},{"q":"في أي عام فازت فرنسا بكأس العالم لأول مرة؟","a":["1994","1998","2002","2006"],"c":1,"d":2},{"q":"أي نادٍ فاز بأكبر عدد من ألقاب دوري أبطال أوروبا؟","a":["ميلان","ليفربول","بايرن ميونخ","ريال مدريد"],"c":3,"d":2},{"q":"من أول لاعب أفريقي فاز بالكرة الذهبية؟","a":["ديدييه دروغبا","صامويل إيتو","جورج وياه","روجيه ميلا"],"c":2,"d":3},{"q":"أي دولة استضافت كأس العالم 2010؟","a":["جنوب أفريقيا","المغرب","مصر","نيجيريا"],"c":0,"d":1},{"q":"أي منتخب فاز بكأس أمم أفريقيا أكثر عدد من المرات؟","a":["الكاميرون","غانا","نيجيريا","مصر"],"c":3,"d":1},{"q":"من اللاعب الذي فاز بالكرة الذهبية 5 مرات وهو برتغالي؟","a":["لويس فيغو","كريستيانو رونالدو","روي كوستا","بيبي"],"c":1,"d":2},{"q":"من سجّل هدف «يد الله» عام 1986؟","a":["بيليه","كرويف","مارادونا","زيدان"],"c":2,"d":2},{"q":"كم مرة فاز ميسي بجائزة الكرة الذهبية حتى عام 2023؟","a":["6","7","8","9"],"c":2,"d":3},{"q":"من الهداف التاريخي لدوري أبطال أوروبا؟","a":["ليونيل ميسي","كريستيانو رونالدو","روبرت ليفاندوفسكي","راؤول"],"c":1,"d":2},{"q":"من اللاعب الوحيد الذي فاز بكأس العالم 3 مرات؟","a":["مارادونا","بيليه","كافو","زيدان"],"c":1,"d":2},{"q":"أي نادٍ يُلقّب بـ «الشياطين الحمر»؟","a":["ليفربول","مانشستر يونايتد","أرسنال","روما"],"c":1,"d":2},{"q":"من أكثر لاعب تسجيلًا للأهداف في كأس العالم 2022؟","a":["ميسي","مبابي","جيرو","ألفاريز"],"c":1,"d":2},{"q":"أي نادٍ يلعب على ملعب «أولد ترافورد»؟","a":["مانشستر يونايتد","تشيلسي","مانشستر سيتي","إيفرتون"],"c":0,"d":2},{"q":"في أي دولة يقع نادي «يوفنتوس»؟","a":["إسبانيا","فرنسا","إيطاليا","ألمانيا"],"c":2,"d":1}]},{"id":"flags","title":"أعلام الدول","icon":"🚩","questions":[{"q":"خمّن الدولة من العلم","a":["اليابان","كوريا الجنوبية","سويسرا","بنغلاديش"],"c":0,"d":1,"flag":"jp"},{"q":"خمّن الدولة من العلم","a":["فرنسا","هولندا","إيطاليا","روسيا"],"c":0,"d":1,"flag":"fr"},{"q":"خمّن الدولة من العلم","a":["إيطاليا","المكسيك","أيرلندا","هنغاريا"],"c":0,"d":1,"flag":"it"},{"q":"خمّن الدولة من العلم","a":["ألمانيا","بلجيكا","النمسا","هولندا"],"c":0,"d":1,"flag":"de"},{"q":"خمّن الدولة من العلم","a":["مصر","سوريا","العراق","اليمن"],"c":0,"d":1,"flag":"eg"},{"q":"خمّن الدولة من العلم","a":["البرازيل","الأرجنتين","كولومبيا","البرتغال"],"c":0,"d":1,"flag":"br"},{"q":"خمّن الدولة من العلم","a":["تركيا","تونس","باكستان","ماليزيا"],"c":0,"d":1,"flag":"tr"},{"q":"خمّن الدولة من العلم","a":["المكسيك","إيطاليا","أيرلندا","بولندا"],"c":0,"d":2,"flag":"mx"},{"q":"خمّن الدولة من العلم","a":["فنلندا","السويد","النرويج","الدنمارك"],"c":0,"d":2,"flag":"fi"},{"q":"خمّن الدولة من العلم","a":["سويسرا","الدنمارك","النمسا","كندا"],"c":0,"d":2,"flag":"ch"},{"q":"خمّن الدولة من العلم","a":["السويد","فنلندا","أوكرانيا","النرويج"],"c":0,"d":2,"flag":"se"},{"q":"خمّن الدولة من العلم","a":["هولندا","فرنسا","لوكسمبورغ","روسيا"],"c":0,"d":2,"flag":"nl"},{"q":"خمّن الدولة من العلم","a":["أيرلندا","إيطاليا","ساحل العاج","المكسيك"],"c":0,"d":2,"flag":"ie"},{"q":"خمّن الدولة من العلم","a":["فلسطين","الأردن","السودان","الكويت"],"c":0,"d":1,"flag":"ps"},{"q":"خمّن الدولة من العلم","a":["الأرجنتين","أوروغواي","هندوراس","اليونان"],"c":0,"d":2,"flag":"ar"},{"q":"خمّن الدولة من العلم","a":["الإمارات","الكويت","الأردن","فلسطين"],"c":0,"d":2,"flag":"ae"},{"q":"خمّن الدولة من العلم","a":["الكويت","الإمارات","السودان","الأردن"],"c":0,"d":2,"flag":"kw"},{"q":"خمّن الدولة من العلم","a":["بولندا","إندونيسيا","موناكو","النمسا"],"c":0,"d":2,"flag":"pl"},{"q":"خمّن الدولة من العلم","a":["بنغلاديش","اليابان","بالاو","كوريا الجنوبية"],"c":0,"d":3,"flag":"bd"},{"q":"خمّن الدولة من العلم","a":["كوريا الجنوبية","اليابان","الصين","تايوان"],"c":0,"d":2,"flag":"kr"},{"q":"خمّن الدولة من العلم","a":["أذربيجان","باكستان","ماليزيا","تركيا"],"c":0,"d":3,"flag":"az"},{"q":"خمّن الدولة من العلم","a":["باكستان","أذربيجان","ماليزيا","الجزائر"],"c":0,"d":3,"flag":"pk"},{"q":"خمّن الدولة من العلم","a":["ماليزيا","الولايات المتحدة","ليبيريا","أذربيجان"],"c":0,"d":3,"flag":"my"},{"q":"خمّن الدولة من العلم","a":["المغرب","تونس","فيتنام","الجزائر"],"c":0,"d":1,"flag":"ma"},{"q":"خمّن الدولة من العلم","a":["كوريا الجنوبية","اليابان","سويسرا","بنغلاديش"],"c":1,"d":1,"flag":"jp"},{"q":"خمّن الدولة من العلم","a":["أذربيجان","باكستان","ماليزيا","تركيا"],"c":2,"d":3,"flag":"my"}]},{"id":"movies","title":"أفلام وكرتون","icon":"🎬","questions":[{"q":"في فيلم «فروزن»، ما اسم الأميرة التي تُجمّد كل شيء بسحرها؟","a":["آنا","إلسا","أورورا","ياسمين"],"c":1,"d":1},{"q":"أي فيلم يحكي عن سفينة غرقت عام 1912؟","a":["بوسيدون","تيتانيك","أفاتار","كابتن فيليبس"],"c":1,"d":1},{"q":"من مخرج فيلمي «تيتانيك» و«أفاتار»؟","a":["ستيفن سبيلبرغ","جيمس كاميرون","كريستوفر نولان","ريدلي سكوت"],"c":1,"d":2},{"q":"من الممثل الذي لعب دور «جاك سبارو» في «قراصنة الكاريبي»؟","a":["براد بيت","جوني ديب","ويل سميث","توم هانكس"],"c":1,"d":1},{"q":"كم عدد أفلام «سيد الخواتم» الأصلية؟","a":["2","3","4","5"],"c":1,"d":2},{"q":"أي استوديو أنتج «توي ستوري»؟","a":["ديزني","دريم ووركس","بيكسار","وارنر"],"c":2,"d":2},{"q":"من مخرج فيلم «Inception»؟","a":["كريستوفر نولان","مارتن سكورسيزي","ديفيد فينشر","كوينتن تارانتينو"],"c":0,"d":2},{"q":"من المخرج الفائز بأوسكار أفضل مخرج عن فيلم «Parasite»؟","a":["بونغ جون هو","هاياو ميازاكي","جون وو","كريستوفر نولان"],"c":0,"d":3},{"q":"كم جائزة أوسكار فاز بها فيلم «تيتانيك»؟","a":["7","9","11","13"],"c":2,"d":3},{"q":"من هو البطل الخارق الذي يطلق خيوطًا من يديه ويتسلق المباني؟","a":["باتمان","سبايدرمان","سوبرمان","آيرون مان"],"c":1,"d":1},{"q":"ما اسم الساحر الصغير صاحب الندبة على جبينه؟","a":["هاري بوتر","رون ويزلي","نيفل","دراكو"],"c":0,"d":1},{"q":"من الممثل الذي لعب دور «آيرون مان» في أفلام مارفل؟","a":["كريس إيفانز","روبرت داوني جونيور","كريس هيمسورث","مارك روفالو"],"c":1,"d":2},{"q":"كم عدد أفلام سلسلة «هاري بوتر»؟","a":["6","7","8","10"],"c":2,"d":2},{"q":"أي فيلم أنيميشن يدور حول لعبة تتحرك عندما لا يراها أحد؟","a":["توي ستوري","سيارات","شريك","إيس إيج"],"c":0,"d":1},{"q":"في أي فيلم تظهر شخصية «وودي»؟","a":["توي ستوري","شريك","البحث عن نيمو","ماداغاسكار"],"c":0,"d":1},{"q":"من هو بطل سلسلة أفلام «المهمة المستحيلة»؟","a":["بروس ويليس","توم كروز","جوني ديب","ويل سميث"],"c":1,"d":1},{"q":"ما اسم السمكة المفقودة في فيلم «البحث عن نيمو»؟","a":["نيمو","دوري","مارلين","بق الفراش"],"c":0,"d":1},{"q":"في أي فيلم يظهر العالم «باندورا»؟","a":["أفاتار","ستار وورز","إنترستيلر","الماتريكس"],"c":0,"d":2},{"q":"من أدى دور «الجوكر» في فيلم 2019؟","a":["هيث ليدجر","خواكين فينيكس","جاريد ليتو","جاك نيكلسون"],"c":1,"d":2},{"q":"ما اسم الفيلم الذي تدور أحداثه حول لعبة «الحبار» الكورية؟","a":["Squid Game","Money Heist","Alice in Borderland","Dark"],"c":0,"d":2},{"q":"في فيلم «الفيل الأزرق» من بطل العمل؟","a":["كريم عبد العزيز","أحمد حلمي","محمد هنيدي","أحمد السقا"],"c":0,"d":2},{"q":"ما اسم الأسد الصغير في فيلم «الأسد الملك»؟","a":["سيمبا","موفاسا","سكار","نالا"],"c":0,"d":1}]},{"id":"geography","title":"جغرافيا","icon":"🌍","questions":[{"q":"ما هي أكبر دولة في العالم مساحةً؟","a":["كندا","الصين","أمريكا","روسيا"],"c":3,"d":1},{"q":"في أي قارة تقع البرازيل؟","a":["أفريقيا","أمريكا الجنوبية","آسيا","أوروبا"],"c":1,"d":1},{"q":"ما هي أكبر صحراء حارة في العالم؟","a":["صحراء جوبي","الصحراء الكبرى","صحراء كالاهاري","صحراء النفود"],"c":1,"d":1},{"q":"ما هي عاصمة كندا؟","a":["تورنتو","أوتاوا","مونتريال","فانكوفر"],"c":1,"d":2},{"q":"ما هي عاصمة تركيا؟","a":["إسطنبول","إزمير","أنقرة","بورصة"],"c":2,"d":2},{"q":"ما هو أعلى جبل في العالم؟","a":["كي 2","إيفرست","كليمنجارو","مون بلان"],"c":1,"d":1},{"q":"ما هي أكبر جزيرة في العالم؟","a":["مدغشقر","غرينلاند","بورنيو","جزيرة العرب"],"c":1,"d":2},{"q":"ما هي عاصمة المغرب؟","a":["الدار البيضاء","مراكش","الرباط","فاس"],"c":2,"d":2},{"q":"أي نهر يمر في مدينة باريس؟","a":["التايمز","السين","الراين","الدانوب"],"c":1,"d":2},{"q":"ما هي عاصمة نيجيريا؟","a":["لاغوس","أبوجا","كانو","أكرا"],"c":1,"d":3},{"q":"ما هي عاصمة البرازيل؟","a":["ريو دي جانيرو","ساو باولو","برازيليا","سلفادور"],"c":2,"d":2},{"q":"ما هي عاصمة اليابان؟","a":["سيول","بكين","طوكيو","بانكوك"],"c":2,"d":1},{"q":"ما هو البحر الواقع بين مصر والسعودية؟","a":["المتوسط","الأحمر","الأسود","العربي"],"c":1,"d":1},{"q":"ما هي عاصمة الأرجنتين؟","a":["ليما","بوينس آيرس","سانتياغو","مونتفيديو"],"c":1,"d":2},{"q":"ما هي أكبر دولة عربية مساحةً؟","a":["السعودية","السودان","الجزائر","ليبيا"],"c":2,"d":2},{"q":"ما هو أطول نهر في أوروبا؟","a":["الدانوب","الراين","الفولغا","السين"],"c":2,"d":3},{"q":"ما هي عاصمة فرنسا؟","a":["ليون","باريس","مارسيليا","نيس"],"c":1,"d":1},{"q":"في أي قارة تقع مصر؟","a":["آسيا","أفريقيا","أوروبا","أستراليا"],"c":1,"d":1},{"q":"ما هو أصغر محيط في العالم؟","a":["الهندي","المتجمد الشمالي","الأطلسي","الهادئ"],"c":1,"d":2},{"q":"ما هي عاصمة ألمانيا؟","a":["ميونخ","برلين","هامبورغ","فرانكفورت"],"c":1,"d":1},{"q":"أي دولة عربية تقع في أقصى غرب أفريقيا العربيّة؟","a":["المغرب","تونس","الجزائر","ليبيا"],"c":0,"d":2},{"q":"ما هي عاصمة السعودية؟","a":["جدة","الرياض","الدمام","مكة"],"c":1,"d":1},{"q":"ما هو البحر الذي يفصل مصر عن السعودية؟","a":["البحر الأحمر","البحر المتوسط","بحر العرب","الخليج العربي"],"c":0,"d":2},{"q":"في أي دولة يقع برج إيفل؟","a":["إيطاليا","فرنسا","بلجيكا","سويسرا"],"c":1,"d":1},{"q":"ما هي أكبر جزيرة في البحر المتوسط؟","a":["صقلية","قبرص","كريت","سردينيا"],"c":0,"d":3}]}];
const MPRIZE=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
let MP=MIL_BUILTIN.slice();
const MC={sel:new Set(MIL_BUILTIN.map(p=>p.id)),diff:'ladder',n:5};
let MQ={t:0,scr:''};
const fstar=(cx,cy,R,r,n,rot=-Math.PI/2)=>Array.from({length:n*2},(_,i)=>{const rr=i%2?r:R,a=rot+Math.PI*i/n;return (cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1)}).join(' ');
const fbands=(dir,cols)=>cols.map((c,i)=>dir==='h'?`<rect y='${i*60/cols.length}' width='90' height='${60/cols.length+.3}' fill='${c}'/>`:`<rect x='${i*90/cols.length}' width='${90/cols.length+.3}' height='60' fill='${c}'/>`).join('');
const ftri=(cx,cy,rot,pat)=>`<g transform='rotate(${rot} ${cx} ${cy})' fill='#000'>${pat.map((s,i)=>{const y=cy-4.6+i*4.6;return s?`<rect x='${cx-7}' y='${y-1.1}' width='14' height='2.2'/>`:`<rect x='${cx-7}' y='${y-1.1}' width='6' height='2.2'/><rect x='${cx+1}' y='${y-1.1}' width='6' height='2.2'/>`}).join('')}</g>`;
const FLAGS={
jp:`<rect width='90' height='60' fill='#fff'/><circle cx='45' cy='30' r='18' fill='#BC002D'/>`,
fr:fbands('v',['#0055A4','#fff','#EF4135']),
it:fbands('v',['#009246','#fff','#CE2B37']),
de:fbands('h',['#000','#DD0000','#FFCE00']),
eg:fbands('h',['#CE1126','#fff','#000'])+`<circle cx='45' cy='30' r='4.2' fill='#C09300'/><rect x='42.5' y='33' width='5' height='3' fill='#C09300'/>`,
br:`<rect width='90' height='60' fill='#009C3B'/><polygon points='45,6 82,30 45,54 8,30' fill='#FFDF00'/><circle cx='45' cy='30' r='12.5' fill='#002776'/><path d='M33 31Q45 24 57 33' stroke='#fff' stroke-width='2' fill='none'/>`,
tr:`<rect width='90' height='60' fill='#E30A17'/><circle cx='34' cy='30' r='14' fill='#fff'/><circle cx='38.5' cy='30' r='11.2' fill='#E30A17'/><polygon points='${fstar(52,30,7,2.8,5)}' fill='#fff'/>`,
mx:fbands('v',['#006847','#fff','#CE1126'])+`<circle cx='45' cy='30' r='7' fill='#8B5A2B'/><circle cx='45' cy='30' r='4.8' fill='#5E8C3A'/>`,
fi:`<rect width='90' height='60' fill='#fff'/><rect x='25' width='12' height='60' fill='#003580'/><rect y='24' width='90' height='12' fill='#003580'/>`,
ch:`<rect width='90' height='60' fill='#DA291C'/><rect x='40' y='14' width='10' height='32' fill='#fff'/><rect x='29' y='25' width='32' height='10' fill='#fff'/>`,
se:`<rect width='90' height='60' fill='#006AA7'/><rect x='25' width='12' height='60' fill='#FECC00'/><rect y='24' width='90' height='12' fill='#FECC00'/>`,
nl:fbands('h',['#AE1C28','#fff','#21468B']),
ie:fbands('v',['#169B62','#fff','#FF883E']),
ps:fbands('h',['#000','#fff','#007A3D'])+`<polygon points='0,0 32,30 0,60' fill='#CE1126'/>`,
ar:`<rect width='90' height='60' fill='#74ACDF'/><rect y='20' width='90' height='20' fill='#fff'/><circle cx='45' cy='30' r='6' fill='#F6B40E'/>`,
ae:`<rect width='90' height='60' fill='#fff'/><rect x='22' width='68' height='20' fill='#00732F'/><rect x='22' y='40' width='68' height='20' fill='#000'/><rect width='22' height='60' fill='#FF0000'/>`,
kw:fbands('h',['#007A3D','#fff','#CE1126'])+`<polygon points='0,0 22,16 22,44 0,60' fill='#000'/>`,
pl:`<rect width='90' height='60' fill='#fff'/><rect y='30' width='90' height='30' fill='#DC143C'/>`,
bd:`<rect width='90' height='60' fill='#006A4E'/><circle cx='40' cy='30' r='18' fill='#F42A41'/>`,
kr:`<rect width='90' height='60' fill='#fff'/><circle cx='45' cy='30' r='12' fill='#0047A0'/><path d='M33 30a12 12 0 0 1 24 0z' fill='#CD2E3A'/><circle cx='39' cy='30' r='6' fill='#CD2E3A'/><circle cx='51' cy='30' r='6' fill='#0047A0'/>`+ftri(17,12,-34,[1,1,1])+ftri(73,12,34,[0,1,0])+ftri(17,48,34,[1,0,1])+ftri(73,48,-34,[0,0,0]),
az:fbands('h',['#00B5E2','#EF3340','#509E2F'])+`<circle cx='42' cy='30' r='8' fill='#fff'/><circle cx='44.5' cy='30' r='6.6' fill='#EF3340'/><polygon points='${fstar(53,30,4.5,2,8)}' fill='#fff'/>`,
pk:`<rect width='90' height='60' fill='#01411C'/><rect width='22' height='60' fill='#fff'/><circle cx='58' cy='30' r='15' fill='#fff'/><circle cx='63.5' cy='26' r='12.5' fill='#01411C'/><polygon points='${fstar(68,25,5.5,2.2,5,-Math.PI/2+.3)}' fill='#fff'/>`,
my:Array.from({length:14},(_,i)=>`<rect y='${(i*60/14).toFixed(2)}' width='90' height='${(60/14+.2).toFixed(2)}' fill='${i%2?'#fff':'#CC0001'}'/>`).join('')+`<rect width='45' height='34.3' fill='#010066'/><circle cx='17' cy='17' r='9' fill='#FFCC00'/><circle cx='20' cy='17' r='7.4' fill='#010066'/><polygon points='${fstar(31,17,7,3,14)}' fill='#FFCC00'/>`,
ma:`<rect width='90' height='60' fill='#C1272D'/><polygon points='${Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*4*Math.PI/5;return (45+15*Math.cos(a)).toFixed(1)+','+(31+15*Math.sin(a)).toFixed(1)}).join(' ')}' fill='none' stroke='#006233' stroke-width='2'/>`
};
const mfmt=n=>Number(n).toLocaleString('en-US');
const mvalid=q=>q&&typeof q.q==='string'&&Array.isArray(q.a)&&q.a.length>=2&&q.a.length<=4&&q.a.every(x=>typeof x==='string')&&Number.isInteger(q.c)&&q.c>=0&&q.c<q.a.length;
function milLoad(){
  fetch('packs.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{
    if(!j||!Array.isArray(j.packs))return;
    j.packs.forEach(p=>{
      if(!p||!p.id||!Array.isArray(p.questions))return;
      const qs=p.questions.filter(mvalid).map(q=>({q:q.q,a:q.a.slice(),c:q.c,d:[1,2,3].includes(q.d)?q.d:2,flag:FLAGS[q.flag]?q.flag:undefined,emoji:typeof q.emoji==='string'?q.emoji.slice(0,8):undefined}));
      if(!qs.length)return;
      const np={id:String(p.id),title:String(p.title||p.id),icon:String(p.icon||'❓').slice(0,8),questions:qs},i=MP.findIndex(x=>x.id===np.id);
      if(i>=0)MP[i]=np;else{MP.push(np);MC.sel.add(np.id)}
    });
    if(S.mode==='mil'&&MQ.scr==='setup')milSetup();
  }).catch(()=>{});
}
function milStop(){clearInterval(MQ.t);MQ.t=0;MQ.lock=true}
function milOpen(){S.mode='mil';try{MP=MIL_BUILTIN.slice()}catch(e){}milChooser()}
function milChooser(){
  milStop();S.mode='mil';
  V(`<div class='og' style='--oc:#F4C542;color:#3B2F47;padding:22px 12px'><h1 class='big'>💰</h1><h2>من سيربح المليون</h2><p style='font-weight:800;margin:6px 0 0'>جاوب صح، اجمع أكتر، واوصل للمليون!</p></div>
  <div class='pnl'>
    <button class='ob' onclick='milSetup()'><i>👥</i><span><small>لاعبين على نفس الموبايل أو أونلاين</small><b>العب مع صاحب</b></span></button>
    <button class='ob' onclick='mlLadderHome()'><i>🏆</i><span><small>50 مرحلة · زعيم كل 10</small><b>الليفلات</b></span></button>
  </div>`);
}
function milSetup(){
  milStop();S.mode='mil';MQ.scr='setup';
  const pc=MP.map(p=>`<button class='chip2 ${MC.sel.has(p.id)?'on':''}' data-p='${esc(p.id)}' onclick='milTogPack(this.dataset.p)'>${esc(p.icon)} ${esc(p.title)} <small dir="ltr">(${p.questions.length})</small></button>`).join('');
  const dc=[['ladder','📈 متدرج (من عادي لاكستريم)'],['1','🟢 عادي'],['2','🟡 صعب'],['3','🔴 اكستريم']].map(([k,t])=>`<button class='chip2 ${MC.diff===k?'on':''}' onclick="MC.diff='${k}';milSetup()">${t}</button>`).join('');
  const nc=[5,8,10].map(n=>`<button class='chip2 ${MC.n===n?'on':''}' onclick='MC.n=${n};milSetup()'>${n}</button>`).join('');
  const rows=S.players.map((p,i)=>`<div class='row'><b>${pn(p)}</b><span><button class='t' onclick='nameForm(${i})'>تعديل</button><button class='t' onclick='del(${i})'>حذف</button></span></div>`).join('');
  V(`<h1>من سيربح المليون</h1><p class='m'>جاوب صح، اجمع أكتر، واوصل للمليون!</p><p class='m'>المواضيع</p><div class='wrap'>${pc}</div><p class='m'>الصعوبة</p><div class='wrap'>${dc}</div><p class='m'>عدد الأسئلة لكل لاعب</p><div class='wrap'>${nc}</div><p class='m'>اللاعبين</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${S.players.length>=1?btn('ابدأ اللعبة','milStart()','bl'):`<p class='m'>أضف لاعب واحد على الأقل</p>`}${btn('🌐 أونلاين',"onOpen('mil')")}${back('رجوع','milChooser()')}`);
}
function milTogPack(id){if(MC.sel.has(id)){if(MC.sel.size>1)MC.sel.delete(id)}else MC.sel.add(id);milSetup()}
function milLevel(r,R){if(MC.diff!=='ladder')return +MC.diff;const t=R<2?0:r/(R-1);return t<.34?1:t<.67?2:3}
function milStart(){ADGAME=true;try{musDuck(true)}catch(e){}
  milStop();
  const P=[...S.players],R=MC.n,pool=MP.filter(p=>MC.sel.has(p.id)).flatMap(p=>p.questions.map(q=>Object.assign({},q,{d:q.d||2})));
  if(!pool.length||!P.length)return milSetup();
  const used=new Set(),plan=[];
  const take=lv=>{
    for(let k=0;k<2;k++){
      for(const L of [lv,lv-1,lv+1,lv-2,lv+2]){
        const c=pool.filter(q=>q.d===L&&!used.has(q));
        if(c.length){const q=pick(c);used.add(q);return q}
      }
      used.clear();
    }
    return pick(pool);
  };
  for(let r=0;r<R;r++){const lv=milLevel(r,R);plan.push(P.map(()=>take(lv)))}
  MQ={t:0,scr:'play',P,R,plan,i:0,sc:Object.fromEntries(P.map(p=>[p,0])),ok:Object.fromEntries(P.map(p=>[p,0]))};
  milPass();
}
function milInfo(){
  const N=MQ.P.length,r=Math.floor(MQ.i/N),p=MQ.i%N,R=MQ.R;
  const t=MC.diff==='ladder'?(R<2?0:r/(R-1)):(milLevel(r,R)-1)/2;
  const prize=MPRIZE[R<2?14:Math.round(r*14/(R-1))];
  return{r,p,name:MQ.P[p],q:MQ.plan[r][p],sec:25,prize,lv:milLevel(r,R)};
}
function milPass(){
  MQ.scr='pass';const I=milInfo(),lv=['','🟢','🟡','🔴'][I.lv];
  V(`<p class='m'>${lv} ${I.r+1}/${MQ.R} · 💰 ${mfmt(I.prize)} · ⏱ ${I.sec}s</p><p>أعطِ الهاتف إلى</p><h1 class='big'>${pn(I.name)}</h1>${btn('جاهز','milQ()','bl')}`);
}
function milQ(){
  const I=milInfo(),q=I.q;MQ.scr='q';MQ.cur=I;
  MQ.opts=shuf(q.a.map((t,k)=>({t,ok:k===q.c})));MQ.lock=false;MQ.last=99;
  const vis=q.flag?`<div class='mfl'><svg viewBox='0 0 90 60' role='img' aria-label='علم دولة'>${FLAGS[q.flag]}</svg></div>`:q.emoji?`<div class='mem'>${esc(q.emoji)}</div>`:'';
  V(`<div class='mhd'><span class='mpill'>${pn(I.name)}</span><span class='mpill'>💰 ${mfmt(I.prize)}</span></div><div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${I.sec}</b></div><div class='mq'>${vis}<p>${esc(q.q)}</p></div><div class='mopts'>${MQ.opts.map((o,i)=>`<button class='mo' id='mo${i}' onclick='milAns(${i})'><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div id='mnx' class='mnx'></div>`);
  MQ.end=Date.now()+I.sec*1000;MQ.tot=I.sec*1000;
  MQ.t=setInterval(milTick,100);
}
function milTick(){
  const left=MQ.end-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn'),tm=document.getElementById('mtm');
  if(!bi||MQ.scr!=='q'){clearInterval(MQ.t);return}
  bi.style.width=Math.max(0,left/MQ.tot*100)+'%';
  const s=Math.max(0,Math.ceil(left/1000));tn.textContent=s;
  if(s<=5&&s>0){tm.classList.add('hot');if(s!==MQ.last){MQ.last=s;msnd('tick',5-s)}}
  if(left<=0){clearInterval(MQ.t);milReveal(-1,0)}
}
function milAns(i){
  if(MQ.lock||MQ.scr!=='q')return;
  clearInterval(MQ.t);milReveal(i,Math.max(0,MQ.end-Date.now())/MQ.tot);
}
function milReveal(i,frac){
  if(MQ.scr!=='q')return;
  MQ.lock=true;MQ.scr='rev';
  const I=MQ.cur,ok=i>=0&&MQ.opts[i].ok;
  document.getElementById('mtm')&&document.getElementById('mtm').classList.remove('hot');
  MQ.opts.forEach((o,k)=>{const b=document.getElementById('mo'+k);if(!b)return;b.disabled=true;if(o.ok)b.classList.add('ok');else if(k===i)b.classList.add('no');else b.classList.add('dim')});
  let msg;
  if(ok){const pts=Math.round(I.prize*(.6+.4*frac));MQ.sc[I.name]+=pts;MQ.ok[I.name]++;msg=`<p class='mfb good'>إجابة صحيحة! 🎉 +${mfmt(pts)}</p>`;msnd('ok');vib(40)}
  else{msg=`<p class='mfb bad'>${i<0?'انتهى الوقت! ⏰':'إجابة غلط ❌'}</p>`;msnd(i<0?'time':'bad');vib([120,60,120])}
  const last=MQ.i+1>=MQ.P.length*MQ.R;
  const nx=document.getElementById('mnx');
  if(nx)nx.innerHTML=msg+btn(last?'النتيجة النهائية':'التالي',last?'milEnd()':'milNext()','bl');
}
function milNext(){MQ.i++;milPass()}
function milEnd(){try{musDuck(false)}catch(e){}
  milStop();const first=MQ.scr!=='end';MQ.scr='end';
  const rows=[...MQ.P].sort((a,b)=>MQ.sc[b]-MQ.sc[a]),top=MQ.sc[rows[0]],winners=rows.filter(p=>MQ.sc[p]===top);
  const med=['🥇','🥈','🥉'];let rk=0,prev=null;
  const lb=rows.map((p,i)=>{if(MQ.sc[p]!==prev){rk=i;prev=MQ.sc[p]}return `<div class='mlb ${MQ.sc[p]===top&&top>0?'w':''}'><span class='mrk'>${med[rk]||rk+1}</span><b>${pn(p)}</b><small>${MQ.ok[p]}/${MQ.R} ✔</small><em>💰 ${mfmt(MQ.sc[p])}</em></div>`}).join('');
  const head=top>0?`<div class='mtro'>🏆</div><h2>${winners.map(pn).join(' + ')} ${winners.length>1?'فازوا!':'فاز!'}</h2>`:`<div class='mtro'>😅</div><h2>محدش جاوب صح المرة دي</h2>`;
  V(`${head}<div class='mlbs'>${lb}</div>${btn('العب تاني','milStart()','bl')}${btn('تغيير الإعدادات','milSetup()')}${back('القائمة','toHome()')}`);
  if(top>0){if(first)dchAdd('mil_win');if(first)winReward();msnd('win');vib([60,40,60,40,150]);milConfetti()}
}
function milConfetti(){
  const c=document.createElement('div');c.className='mconf';c.setAttribute('aria-hidden','true');
  const n=document.documentElement.classList.contains('a-lite')?18:48,cols=['#F4C542','#FD5A4E','#00B8EC','#6CC534','#A56BFF','#fff'];
  for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`left:${rnd(100)}%;background:${cols[i%cols.length]};animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(2.4+Math.random()*1.6).toFixed(2)}s;transform:rotate(${rnd(360)}deg)`;c.appendChild(s)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),5200);
}
function msnd(kind,x){
  if(!CFG.sound)return;
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    const tone=(fr,t0,dur,type,vol,to)=>{const o=OAC.createOscillator(),g=OAC.createGain();o.type=type;o.frequency.setValueAtTime(fr,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+dur+.03)};
    if(kind==='tick'){tone(880+(x||0)*70,T,.09,'square',.045);tone(440+(x||0)*35,T,.12,'sine',.06)}
    else if(kind==='ok'){[660,880,1320].forEach((f,i)=>tone(f,T+i*.09,.22,'triangle',.09))}
    else if(kind==='bad'){tone(240,T,.4,'sawtooth',.07,90);tone(170,T+.14,.4,'square',.045,70)}
    else if(kind==='time'){tone(320,T,.6,'sawtooth',.07,110);tone(160,T+.05,.6,'square',.04,60)}
    else if(kind==='win'){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,T+i*.12,.32,'triangle',.09));tone(262,T,.9,'sine',.05)}
  }catch(e){}
}
milLoad();

/* ===== إعلان: اخفي المساحة لو مفيش إعلان ===== */
function adChk(){try{
  var s=document.getElementById('ad-slot-bottom');if(!s)return;
  var i=s.querySelector('ins.adsbygoogle');if(!i)return;
  if(i.getAttribute('data-ad-status')==='unfilled'){
    ADS.hid=true;
    if(!ADS.retryT)ADS.retryT=setTimeout(function(){ADS.retryT=null;ADS.hid=false;adFill();adSlotSync()},180000);
  }else{ADS.hid=false;if(ADS.retryT){clearTimeout(ADS.retryT);ADS.retryT=null}}
  adSlotSync();
}catch(e){}}
setTimeout(adChk,3000);setInterval(adChk,3000);
/* ===== ترحيب كاثرين أول مرة ===== */
function rexHelloDone(){try{var d=document.getElementById('rexhello');if(d)d.remove()}catch(e){}}
function rexHello(){
  try{
    var en=(typeof LANG!=='undefined'&&LANG==='en');
    if(localStorage.getItem('isq_rexhello')==='1')return;
    var ar=["أهلاً! أنا كاثرين، مساعدة اللعبة.","اللعبة بتتلعب بموبايل واحد بيعدي بينكم: كل واحد يشوف دوره في السر، وبعدين تسألوا بعض أسئلة وتصوّتوا مين الجاسوس.","ولو صحابك مش جانبك، فيه لعب أونلاين: اعمل روم وابعت الكود ليهم.","دوس Play ونبدأ."];
    var eng=["Hey! I'm Catherine, the game's assistant.","You all play on one phone that gets passed around. Everyone sees their role in secret, then you ask each other questions and vote for the impostor.","And if your friends aren't next to you, there's online mode: create a room and send them the code.","Hit Play and let's go."];
    var txt='<div dir="rtl">'+ar.join('<br>')+'</div><div dir="ltr" style="margin-top:10px;opacity:.92">'+eng.join('<br>')+'</div>';
    var d=document.createElement('div');d.className='rxn';d.id='rexhello';
    d.innerHTML='<div class="rxnb"><div class="rxnt">'+txt+'</div><button class="b" style="margin-top:10px" onclick="rexHelloDone()">'+'تمام / Got it'+'</button></div>';
    document.body.appendChild(d);
    localStorage.setItem('isq_rexhello','1');
  }catch(e){}
}
setTimeout(rexHello,1500);

/* extra Millionaire questions for the vs-computer ladder */
const MIL_EXTRA={"football": [{"q": "كم عدد لاعبي فريق كرة القدم داخل الملعب؟", "a": ["9", "10", "11", "12"], "c": 2, "d": 1}, {"q": "أي دولة فازت بكأس العالم 2018؟", "a": ["ألمانيا", "كرواتيا", "فرنسا", "البرازيل"], "c": 2, "d": 1}, {"q": "من فاز بالكرة الذهبية 2023؟", "a": ["ميسي", "هالاند", "مبابي", "بنزيمة"], "c": 0, "d": 2}, {"q": "أي نادٍ مصري يُلقب بـ«القلعة الحمراء»؟", "a": ["الزمالك", "الأهلي", "الإسماعيلي", "المصري"], "c": 1, "d": 1}, {"q": "كم مرة فازت البرازيل بكأس العالم؟", "a": ["3", "4", "5", "6"], "c": 2, "d": 2}, {"q": "من هو الهداف التاريخي لكأس العالم؟", "a": ["بيليه", "رونالدو نازاريو", "ميسي", "كلوزه"], "c": 3, "d": 3}, {"q": "أي منتخب يُلقب بـ«الطواحين»؟", "a": ["ألمانيا", "هولندا", "بلجيكا", "الدنمارك"], "c": 1, "d": 2}, {"q": "أي نادٍ يلعب على ملعب «أولد ترافورد»؟", "a": ["ليفربول", "مانشستر سيتي", "مانشستر يونايتد", "تشيلسي"], "c": 2, "d": 1}, {"q": "كم دقيقة مدة الشوط الواحد في كرة القدم؟", "a": ["30", "40", "45", "50"], "c": 2, "d": 1}, {"q": "من حصل على جائزة أفضل لاعب في كأس العالم 2022؟", "a": ["مبابي", "ميسي", "مودريتش", "جيرو"], "c": 1, "d": 1}, {"q": "أي منتخب فاز بكأس أمم أفريقيا 2023 (التي أُقيمت 2024)؟", "a": ["نيجيريا", "كوت ديفوار", "مصر", "السنغال"], "c": 1, "d": 3}, {"q": "من هو الحارس المصري الملقب بـ«السد العالي»؟", "a": ["أحمد شوبير", "محمد الشناوي", "عصام الحضري", "نادر السيد"], "c": 2, "d": 1}, {"q": "أي نادٍ إسباني يُلقب بـ«البلوغرانا»؟", "a": ["ريال مدريد", "برشلونة", "إشبيلية", "فالنسيا"], "c": 1, "d": 1}, {"q": "كم عدد الأشواط في مباراة كرة القدم؟", "a": ["1", "2", "3", "4"], "c": 1, "d": 1}, {"q": "من فاز بدوري أبطال أوروبا 2024؟", "a": ["دورتموند", "ريال مدريد", "مانشستر سيتي", "بايرن ميونخ"], "c": 1, "d": 2}, {"q": "أي دولة تستضيف كأس العالم 2026 مع كندا والمكسيك؟", "a": ["الولايات المتحدة", "البرازيل", "إسبانيا", "المغرب"], "c": 0, "d": 2}, {"q": "من هو اللاعب الملقب بـ«البرغوث»؟", "a": ["مارادونا", "نيمار", "ميسي", "رونالدينيو"], "c": 2, "d": 1}, {"q": "أي منتخب فاز بكأس العالم 2010؟", "a": ["إسبانيا", "هولندا", "ألمانيا", "إيطاليا"], "c": 0, "d": 2}, {"q": "من درّب مصر في التأهل لكأس العالم 2018؟", "a": ["حسام البدري", "هيكتور كوبر", "حسام حسن", "كارتيرون"], "c": 1, "d": 2}, {"q": "ما اسم ملعب نادي ليفربول؟", "a": ["أنفيلد", "الاتحاد", "الإمارات", "ستامفورد بريدج"], "c": 0, "d": 1}, {"q": "أي منتخب يُلقب بـ«الساموراي الأزرق»؟", "a": ["كوريا الجنوبية", "اليابان", "الصين", "أستراليا"], "c": 1, "d": 2}, {"q": "من هو الهداف التاريخي للدوري الإنجليزي الممتاز؟", "a": ["شيرر", "روني", "صلاح", "أجويرو"], "c": 0, "d": 3}, {"q": "أي نادٍ فاز بالدوري المصري أكثر من غيره؟", "a": ["الزمالك", "الأهلي", "الإسماعيلي", "المصري"], "c": 1, "d": 1}, {"q": "كم مرة فازت الأرجنتين بكأس العالم؟", "a": ["1", "2", "3", "4"], "c": 2, "d": 2}, {"q": "من سجل «هدف القرن» في مونديال 1986؟", "a": ["بيليه", "مارادونا", "زيكو", "ماتيوس"], "c": 1, "d": 2}, {"q": "أي نادٍ ألماني يُلقب بـ«البافاري»؟", "a": ["دورتموند", "بايرن ميونخ", "شالكه", "ليفركوزن"], "c": 1, "d": 1}, {"q": "من هو اللاعب الحاصل على أكبر عدد من الكرات الذهبية؟", "a": ["رونالدو", "ميسي", "كريستيانو رونالدو", "بلاتيني"], "c": 1, "d": 2}, {"q": "كم بطاقة صفراء تؤدي إلى الطرد في المباراة الواحدة؟", "a": ["1", "2", "3", "4"], "c": 1, "d": 1}, {"q": "من هو حارس الأرجنتين في نهائي 2022؟", "a": ["إميليانو مارتينيز", "أوتاميندي", "مولينا", "ديباول"], "c": 0, "d": 3}, {"q": "أي بلد استضاف كأس العالم 2022؟", "a": ["الإمارات", "السعودية", "قطر", "الكويت"], "c": 2, "d": 1}], "media": [{"q": "في أي فيلم تظهر شخصية «سيمبا»؟", "a": ["البحث عن نيمو", "الأسد الملك", "علاء الدين", "طرزان"], "c": 1, "d": 1}, {"q": "من بطل سلسلة أفلام «المهمة المستحيلة»؟", "a": ["توم كروز", "براد بيت", "ليوناردو دي كابريو", "مات ديمون"], "c": 0, "d": 1}, {"q": "ما اسم القرصان في سلسلة «قراصنة الكاريبي»؟", "a": ["باربوسا", "جاك سبارو", "ديفي جونز", "ويل تيرنر"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن أختين إحداهما لها قوى الجليد؟", "a": ["موانا", "إنكانتو", "فروزن", "رابونزل"], "c": 2, "d": 1}, {"q": "من أدى شخصية «الجوكر» في فيلم 2019؟", "a": ["هيث ليدجر", "جاريد ليتو", "خواكين فينيكس", "جاك نيكلسون"], "c": 2, "d": 2}, {"q": "ما اسم الفيلم الذي تتحول فيه دمية خشبية إلى ولد؟", "a": ["بينوكيو", "أليس في بلاد العجائب", "بيتر بان", "شريك"], "c": 0, "d": 1}, {"q": "أي مسلسل يدور حول أصدقاء ومقهى «سنترال بيرك»؟", "a": ["ساينفلد", "فريندز", "ذا أوفيس", "لوست"], "c": 1, "d": 1}, {"q": "من مخرج فيلم «تيتانيك»؟", "a": ["ستيفن سبيلبرغ", "كريستوفر نولان", "جيمس كاميرون", "ريدلي سكوت"], "c": 2, "d": 2}, {"q": "ما اسم المدينة التي يحميها «باتمان»؟", "a": ["متروبوليس", "جوثام", "ستار سيتي", "سنترال سيتي"], "c": 1, "d": 1}, {"q": "ما اسم مدرسة السحر في سلسلة «هاري بوتر»؟", "a": ["هوجورتس", "درسترانج", "بوتباتون", "إلفن"], "c": 0, "d": 1}, {"q": "أي فيلم عن سمكة مهرّجة مفقودة؟", "a": ["حياة حشرة", "البحث عن نيمو", "سيارات", "الوحوش"], "c": 1, "d": 1}, {"q": "من يقول «أنا ملك العالم» في فيلم تيتانيك؟", "a": ["جاك", "كاليد", "روز", "بروك"], "c": 0, "d": 2}, {"q": "في أي فيلم اجتمع «الرجل الحديدي» و«كابتن أمريكا» لأول مرة؟", "a": ["المنتقمون", "الحرب الأهلية", "الرجل الحديدي 3", "ثور"], "c": 0, "d": 2}, {"q": "من أدى شخصية «جاك سبارو»؟", "a": ["أورلاندو بلوم", "جوني ديب", "جيفري راش", "أنطونيو بانديراس"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن المشاعر داخل رأس طفلة؟", "a": ["كوكو", "إنسايد أوت", "زوتوبيا", "أب"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن أرنبة شرطية في مدينة حيوانات؟", "a": ["زوتوبيا", "سنغ", "مادغاسكار", "أيس إيج"], "c": 0, "d": 1}, {"q": "من مخرج سلسلة «سيد الخواتم»؟", "a": ["بيتر جاكسون", "كريستوفر نولان", "جورج لوكاس", "جيمس كاميرون"], "c": 0, "d": 2}, {"q": "أي مسلسل عن عائلة مافيا في نيوجيرسي؟", "a": ["بريكنغ باد", "ذا سوبرانوس", "لوست", "ديكستر"], "c": 1, "d": 3}, {"q": "من هو رب الأسرة في «ذا سيمبسونز»؟", "a": ["بارت", "هومر", "ليزا", "مارج"], "c": 1, "d": 1}, {"q": "أي فيلم أنمي ياباني فاز بأوسكار 2003؟", "a": ["المخطوفة", "الأميرة مونونوكي", "جاري توتورو", "نوسيكا"], "c": 0, "d": 3}, {"q": "من بطل سلسلة أفلام «جون ويك»؟", "a": ["ليام نيسون", "كيانو ريفز", "جيسون ستاثام", "دواين جونسون"], "c": 1, "d": 1}, {"q": "ما اسم الكرتون الذي بطله قط وفأر؟", "a": ["توم وجيري", "باغز باني", "ميكي ماوس", "بينك بانثر"], "c": 0, "d": 1}, {"q": "من أدى شخصية «نئو» في فيلم «ماتريكس»؟", "a": ["لورنس فيشبورن", "هوغو ويفينغ", "كيانو ريفز", "توم هانكس"], "c": 2, "d": 2}, {"q": "أي مسلسل يدور في مكتب ورق في مدينة سكرانتون؟", "a": ["باركس آند ريك", "ذا أوفيس", "بروكلين ناين-ناين", "سكرابز"], "c": 1, "d": 3}, {"q": "أي فيلم كرتوني عن فتاة صينية تتنكر كمحاربة؟", "a": ["مولان", "موانا", "بوكاهونتاس", "ياسمين"], "c": 0, "d": 1}, {"q": "من لعب دور «فورست غامب»؟", "a": ["تيم روبنز", "توم هانكس", "مورغان فريمان", "روبن ويليامز"], "c": 1, "d": 2}, {"q": "من هو الشرير في فيلم «الأسد الملك»؟", "a": ["أورسولا", "سكار", "جارفار", "هاديس"], "c": 1, "d": 1}, {"q": "من أدى شخصية «هانيبال ليكتر» في «صمت الحملان»؟", "a": ["أنتوني هوبكنز", "برايان كرانستون", "مادس ميكلسن", "جاك نيكلسون"], "c": 0, "d": 3}, {"q": "أي فيلم كرتوني عن عائلة من الوحوش؟", "a": ["شركة المرعبين", "الوحوش", "كوكو", "أب"], "c": 0, "d": 2}, {"q": "ما اسم المسلسل عن معلمة كيمياء تتحول لتاجر مخدرات؟", "a": ["بريكنغ باد", "ناركوس", "أوزارك", "لوست"], "c": 0, "d": 2}], "general": [{"q": "ما هي عاصمة أستراليا؟", "a": ["سيدني", "ملبورن", "كانبيرا", "بيرث"], "c": 2, "d": 1}, {"q": "كم عدد قارات العالم؟", "a": ["5", "6", "7", "8"], "c": 2, "d": 1}, {"q": "ما هو أكبر محيط في العالم؟", "a": ["الأطلسي", "الهندي", "الهادي", "المتجمد الشمالي"], "c": 2, "d": 1}, {"q": "من كتب رواية «مئة عام من العزلة»؟", "a": ["غابرييل غارسيا ماركيز", "بابلو نيرودا", "خورخي بورخيس", "إيزابيل الليندي"], "c": 0, "d": 3}, {"q": "ما هو العنصر الكيميائي الذي رمزه O؟", "a": ["الذهب", "الأكسجين", "الفضة", "الحديد"], "c": 1, "d": 1}, {"q": "كم عدد أضلاع المثلث؟", "a": ["2", "3", "4", "5"], "c": 1, "d": 1}, {"q": "ما هي أطول سلسلة جبال في العالم؟", "a": ["الهيمالايا", "الأنديز", "الألب", "روكي"], "c": 1, "d": 2}, {"q": "في أي سنة هبط الإنسان على القمر أول مرة؟", "a": ["1965", "1969", "1972", "1959"], "c": 1, "d": 2}, {"q": "ما هو أسرع حيوان بري؟", "a": ["الأسد", "الفهد", "الحصان", "الغزال"], "c": 1, "d": 1}, {"q": "كم عدد أيام شهر فبراير في السنة الكبيسة؟", "a": ["28", "29", "30", "31"], "c": 1, "d": 1}, {"q": "ما هي عملة اليابان؟", "a": ["اليوان", "الين", "الوون", "الدولار"], "c": 1, "d": 2}, {"q": "من اخترع المصباح الكهربائي التجاري؟", "a": ["نيكولا تسلا", "توماس إديسون", "جراهام بيل", "ألبرت أينشتاين"], "c": 1, "d": 2}, {"q": "ما هو أكبر كوكب في المجموعة الشمسية؟", "a": ["زحل", "المشتري", "نبتون", "الأرض"], "c": 1, "d": 1}, {"q": "ما هي اللغة الأكثر تحدثًا كلغة أم في العالم؟", "a": ["الإنجليزية", "الصينية الماندرين", "الإسبانية", "الهندية"], "c": 1, "d": 2}]};
/* أعلام إضافية لأسئلة المليون (سكربت المنشور) */
Object.assign(FLAGS,{
ru:fbands('h',['#fff','#0039A6','#D52B1E']),
bg:fbands('h',['#fff','#00966E','#D62612']),
hu:fbands('h',['#CE2939','#fff','#436F4D']),
lt:fbands('h',['#FDB913','#006A44','#C1272D']),
ee:fbands('h',['#0072CE','#000','#fff']),
at:fbands('h',['#ED2939','#fff','#ED2939']),
am:fbands('h',['#D90012','#0033A0','#F2A800']),
co:`<rect width='90' height='30' fill='#FCD116'/><rect y='30' width='90' height='15' fill='#003893'/><rect y='45' width='90' height='15' fill='#CE1126'/>`,
ye:fbands('h',['#CE1126','#fff','#000']),
sd:fbands('h',['#D21034','#fff','#000'])+`<polygon points='0,0 30,30 0,60' fill='#007229'/>`,
lu:fbands('h',['#ED2939','#fff','#00A1DE']),
bo:fbands('h',['#D52B1E','#F9E300','#007934']),
gh:fbands('h',['#CE1126','#FCD116','#006B3F'])+`<polygon points='${fstar(45,30,10,4,5)}' fill='#000'/>`,
bf:fbands('h',['#EF2B2D','#009E49'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#FCD116'/>`,
id:fbands('h',['#CE1126','#fff']),
ua:fbands('h',['#0057B7','#FFD700']),
cr:`<rect width='90' height='10' fill='#002B7F'/><rect y='10' width='90' height='10' fill='#fff'/><rect y='20' width='90' height='20' fill='#CE1126'/><rect y='40' width='90' height='10' fill='#fff'/><rect y='50' width='90' height='10' fill='#002B7F'/>`,
th:`<rect width='90' height='10' fill='#A51931'/><rect y='10' width='90' height='10' fill='#F4F5F8'/><rect y='20' width='90' height='20' fill='#2D2A4A'/><rect y='40' width='90' height='10' fill='#F4F5F8'/><rect y='50' width='90' height='10' fill='#A51931'/>`,
mm:fbands('h',['#FECB00','#34B233','#EA2839'])+`<polygon points='${fstar(45,30,13,5.2,5)}' fill='#fff'/>`,
sg:`<rect width='90' height='30' fill='#EE2536'/><rect y='30' width='90' height='30' fill='#fff'/><circle cx='24' cy='15' r='9.5' fill='#fff'/><circle cx='27.5' cy='15' r='8.2' fill='#EE2536'/>`+Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return `<polygon points='${fstar(38+Math.cos(a)*6.5,15+Math.sin(a)*6.5,2.2,0.9,5)}' fill='#fff'/>`}).join(''),
sl:fbands('h',['#1EB53A','#fff','#0072C6']),
ga:fbands('h',['#009E60','#FCD116','#3A75C4']),
ro:fbands('v',['#002B7F','#FCD116','#CE1126']),
ng:fbands('v',['#008751','#fff','#008751']),
pe:fbands('v',['#D91023','#fff','#D91023']),
ci:fbands('v',['#F77F00','#fff','#009E60']),
gn:fbands('v',['#CE1126','#FCD116','#009460']),
ml:fbands('v',['#14B53A','#FCD116','#CE1126']),
sn:fbands('v',['#00853F','#FDEF42','#E31B23'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#00853F'/>`,
cm:fbands('v',['#007A5E','#CE1126','#FCD116'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#FCD116'/>`,
mt:fbands('v',['#fff','#CF142B']),
be:fbands('v',['#000','#FDDA24','#EF3340']),
dk:`<rect width='90' height='60' fill='#C8102E'/><rect x='25' width='10' height='60' fill='#fff'/><rect y='25' width='90' height='10' fill='#fff'/>`,
no:`<rect width='90' height='60' fill='#BA0C2F'/><rect x='22' width='16' height='60' fill='#fff'/><rect y='22' width='90' height='16' fill='#fff'/><rect x='26' width='8' height='60' fill='#00205B'/><rect y='26' width='90' height='8' fill='#00205B'/>`,
is:`<rect width='90' height='60' fill='#02529C'/><rect x='22' width='16' height='60' fill='#fff'/><rect y='22' width='90' height='16' fill='#fff'/><rect x='26' width='8' height='60' fill='#DC1E35'/><rect y='26' width='90' height='8' fill='#DC1E35'/>`,
ge:`<rect width='90' height='60' fill='#fff'/><rect x='39' width='12' height='60' fill='#FF0000'/><rect y='24' width='90' height='12' fill='#FF0000'/>`,
gr:Array.from({length:9},(_,i)=>`<rect y='${(i*60/9).toFixed(2)}' width='90' height='${(60/9+0.2).toFixed(2)}' fill='${i%2?'#fff':'#0D5EAF'}'/>`).join('')+`<rect width='33.3' height='33.3' fill='#0D5EAF'/><rect x='13.3' width='6.7' height='33.3' fill='#fff'/><rect y='13.3' width='33.3' height='6.7' fill='#fff'/>`,
cz:`<rect width='90' height='30' fill='#fff'/><rect y='30' width='90' height='30' fill='#D7141A'/><polygon points='0,0 45,30 0,60' fill='#11457E'/>`,
cl:`<rect width='90' height='30' fill='#fff'/><rect y='30' width='90' height='30' fill='#D52B1E'/><rect width='30' height='30' fill='#0039A6'/><polygon points='${fstar(15,15,7.5,3,5)}' fill='#fff'/>`,
cu:Array.from({length:5},(_,i)=>`<rect y='${i*12}' width='90' height='12.2' fill='${i%2?'#fff':'#002A8F'}'/>`).join('')+`<polygon points='0,0 34,30 0,60' fill='#CF142B'/><polygon points='${fstar(11,30,6.5,2.6,5)}' fill='#fff'/>`,
pa:`<rect width='45' height='30' fill='#fff'/><rect x='45' width='45' height='30' fill='#D21034'/><rect y='30' width='45' height='30' fill='#005293'/><rect x='45' y='30' width='45' height='30' fill='#fff'/><polygon points='${fstar(22.5,15,7,2.8,5)}' fill='#005293'/><polygon points='${fstar(67.5,45,7,2.8,5)}' fill='#D21034'/>`,
jm:`<rect width='90' height='60' fill='#009B3A'/><polygon points='0,0 90,0 45,30' fill='#000'/><polygon points='0,60 90,60 45,30' fill='#000'/><line x1='0' y1='0' x2='90' y2='60' stroke='#FED100' stroke-width='8'/><line x1='0' y1='60' x2='90' y2='0' stroke='#FED100' stroke-width='8'/>`,
vn:`<rect width='90' height='60' fill='#DA251D'/><polygon points='${fstar(45,30,13,5.2,5)}' fill='#FFCD00'/>`,
cn:`<rect width='90' height='60' fill='#DE2910'/><polygon points='${fstar(20,18,10,4,5)}' fill='#FFDE00'/>`+[[34,7],[40,14],[40,23],[34,30]].map(p=>`<polygon points='${fstar(p[0],p[1],3.4,1.4,5)}' fill='#FFDE00'/>`).join(''),
tn:`<rect width='90' height='60' fill='#E70013'/><circle cx='45' cy='30' r='15' fill='#fff'/><circle cx='43' cy='30' r='10' fill='#E70013'/><circle cx='46.5' cy='30' r='8.6' fill='#fff'/><polygon points='${fstar(55,30,5,2,5)}' fill='#E70013'/>`,
dz:`<rect width='45' height='60' fill='#006233'/><rect x='45' width='45' height='60' fill='#fff'/><circle cx='53' cy='30' r='10' fill='#D21034'/><circle cx='56.5' cy='30' r='8.6' fill='#fff'/><polygon points='${fstar(65,30,5,2,5)}' fill='#D21034'/>`,
qa:`<rect width='90' height='60' fill='#8A1538'/><rect width='30' height='60' fill='#fff'/>`+Array.from({length:9},(_,i)=>`<polygon points='30,${(i*60/9).toFixed(2)} 40,${(i*60/9+60/18).toFixed(2)} 30,${((i+1)*60/9).toFixed(2)}' fill='#fff'/>`).join(''),
bh:`<rect width='90' height='60' fill='#CE1126'/><rect width='30' height='60' fill='#fff'/>`+Array.from({length:5},(_,i)=>`<polygon points='30,${i*12} 40,${i*12+6} 30,${i*12+12}' fill='#fff'/>`).join(''),
mv:`<rect width='90' height='60' fill='#D21034'/><rect x='14' y='15' width='62' height='30' fill='#007E3A'/><circle cx='42' cy='30' r='9' fill='#fff'/><circle cx='46' cy='30' r='8' fill='#007E3A'/>`,
tz:`<rect width='90' height='60' fill='#1EB53A'/><polygon points='0,60 90,0 90,60' fill='#00A3DD'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='17' width='130' height='26' fill='#FCD116'/><rect x='-20' y='21' width='130' height='18' fill='#000'/></g>`,
et:fbands('h',['#078930','#FCDD09','#DA121A'])+`<circle cx='45' cy='30' r='14' fill='#0F47AF'/><polygon points='${fstar(45,30,8,3.2,5)}' fill='#FCDD09'/>`,
so:`<rect width='90' height='60' fill='#4189DD'/><polygon points='${fstar(45,30,13,5.2,5)}' fill='#fff'/>`,
ne:fbands('h',['#E05206','#fff','#0DB02B'])+`<circle cx='45' cy='30' r='7' fill='#E05206'/>`,
bj:`<rect width='90' height='60' fill='#FCD116'/><rect y='30' width='90' height='30' fill='#E8112D'/><rect width='30' height='60' fill='#008751'/>`,
gm:`<rect width='90' height='60' fill='#CE1126'/><rect y='19' width='90' height='3' fill='#fff'/><rect y='22' width='90' height='16' fill='#0C1C8C'/><rect y='38' width='90' height='3' fill='#fff'/><rect y='41' width='90' height='19' fill='#3A7728'/>`,
lr:Array.from({length:11},(_,i)=>`<rect y='${(i*60/11).toFixed(2)}' width='90' height='${(60/11+0.2).toFixed(2)}' fill='${i%2?'#fff':'#BF0A30'}'/>`).join('')+`<rect width='38' height='27.3' fill='#002868'/><polygon points='${fstar(19,13.6,8,3.2,5)}' fill='#fff'/>`,
mg:`<rect width='90' height='60' fill='#FC3D32'/><rect y='30' width='90' height='30' fill='#007E3A'/><rect width='30' height='60' fill='#fff'/>`,
mu:`<rect width='90' height='15' fill='#EA2839'/><rect y='15' width='90' height='15' fill='#1A206D'/><rect y='30' width='90' height='15' fill='#FFD500'/><rect y='45' width='90' height='15' fill='#00A551'/>`,
bw:`<rect width='90' height='60' fill='#6C9BD2'/><rect y='20' width='90' height='20' fill='#fff'/><rect y='23' width='90' height='14' fill='#000'/>`,
lv:`<rect width='90' height='60' fill='#9E3039'/><rect y='24' width='90' height='12' fill='#fff'/>`,
hn:`<rect width='90' height='60' fill='#0073CF'/><rect y='20' width='90' height='20' fill='#fff'/>`+[[45,25],[34,30],[56,30],[38,36],[52,36]].map(p=>`<polygon points='${fstar(p[0],p[1],3.2,1.3,5)}' fill='#0073CF'/>`).join(''),
jo:fbands('h',['#000','#fff','#007A3D'])+`<polygon points='0,0 32,30 0,60' fill='#CE1126'/><polygon points='${fstar(10,30,4.5,2,7)}' fill='#fff'/>`,
ly:fbands('h',['#E70013','#000','#239E46'])+`<circle cx='44' cy='30' r='9' fill='#fff'/><circle cx='47' cy='30' r='7.6' fill='#000'/><polygon points='${fstar(55,30,4.5,1.8,5)}' fill='#fff'/>`,
mr:`<rect width='90' height='60' fill='#00A95C'/><rect width='90' height='9' fill='#D01C1F'/><rect y='51' width='90' height='9' fill='#D01C1F'/><circle cx='45' cy='34' r='8.5' fill='#FFD100'/><circle cx='45' cy='30.5' r='7' fill='#00A95C'/><polygon points='${fstar(45,22,3.6,1.5,5)}' fill='#FFD100'/>`,
sy:fbands('h',['#CE1126','#fff','#000'])+`<polygon points='${fstar(34,30,4.5,1.8,5)}' fill='#007A3D'/><polygon points='${fstar(56,30,4.5,1.8,5)}' fill='#007A3D'/>`,
ve:fbands('h',['#FFCC00','#00247D','#CF142B'])+Array.from({length:8},(_,i)=>{const a=Math.PI*(1.11+0.11*i);return `<polygon points='${fstar(45+Math.cos(a)*15,42+Math.sin(a)*15,2.6,1.1,5)}' fill='#fff'/>`}).join(''),
rw:`<rect width='90' height='60' fill='#00A1DE'/><rect y='30' width='90' height='15' fill='#FAD201'/><rect y='45' width='90' height='15' fill='#20603D'/><circle cx='70' cy='15' r='6' fill='#E5BE01'/>`+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1='${(70+Math.cos(a)*7).toFixed(1)}' y1='${(15+Math.sin(a)*7).toFixed(1)}' x2='${(70+Math.cos(a)*10).toFixed(1)}' y2='${(15+Math.sin(a)*10).toFixed(1)}' stroke='#E5BE01' stroke-width='1.3'/>`}).join(''),
cd:`<rect width='90' height='60' fill='#007FFF'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='16' width='130' height='28' fill='#F7D618'/><rect x='-20' y='20' width='130' height='20' fill='#CE1021'/></g><polygon points='${fstar(16,14,9,3.6,5)}' fill='#F7D618'/>`,
cg:`<rect width='90' height='60' fill='#009543'/><polygon points='0,60 90,0 90,60' fill='#DC241F'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='23' width='130' height='14' fill='#FBDE4A'/></g>`,
tg:Array.from({length:5},(_,i)=>`<rect y='${i*12}' width='90' height='12.2' fill='${i%2?'#FFCE00':'#006A4E'}'/>`).join('')+`<rect width='34' height='36' fill='#D21034'/><polygon points='${fstar(17,18,7,2.8,5)}' fill='#fff'/>`,
cf:`<rect width='90' height='15' fill='#003082'/><rect y='15' width='90' height='15' fill='#fff'/><rect y='30' width='90' height='15' fill='#289728'/><rect y='45' width='90' height='15' fill='#FFCE00'/><rect x='33' width='18' height='60' fill='#D21034'/><polygon points='${fstar(12,12,6,2.4,5)}' fill='#FFCE00'/>`,
gw:`<rect width='90' height='60' fill='#FCD116'/><rect y='30' width='90' height='30' fill='#009E49'/><rect width='30' height='60' fill='#CE1126'/><polygon points='${fstar(15,30,8,3.2,5)}' fill='#000'/>`,
st:`<rect width='90' height='20' fill='#12AD2B'/><rect y='20' width='90' height='20' fill='#FFCE00'/><rect y='40' width='90' height='20' fill='#12AD2B'/><rect width='22' height='60' fill='#D21034'/><polygon points='${fstar(40,30,4,1.6,5)}' fill='#000'/><polygon points='${fstar(52,30,4,1.6,5)}' fill='#000'/>`,
km:`<rect width='90' height='15' fill='#FFC61E'/><rect y='15' width='90' height='15' fill='#fff'/><rect y='30' width='90' height='15' fill='#CE1126'/><rect y='45' width='90' height='15' fill='#3A75C4'/><polygon points='0,0 46,30 0,60' fill='#3D8E33'/><circle cx='15' cy='30' r='7' fill='#fff'/><circle cx='18.2' cy='30' r='5.9' fill='#3D8E33'/>`+Array.from({length:4},(_,i)=>`<polygon points='${fstar(28,19+i*6,2.4,1,5)}' fill='#fff'/>`).join(''),
dj:`<rect width='90' height='30' fill='#6AB2E7'/><rect y='30' width='90' height='30' fill='#12AD2B'/><polygon points='0,0 44,30 0,60' fill='#fff'/><polygon points='${fstar(15,30,7,3,5)}' fill='#D7141A'/>`
});

/* أسئلة إضافية لمليونير اللعبة (سكربت المنشور) */
/* تُضاف لمفاتيح MIL_EXTRA الموجودة بدل ما تستبدلها */
(function(){var Q={"general":[{"q":"ما هي عاصمة مصر؟","a":["الإسكندرية","القاهرة","الجيزة","طنطا"],"c":1,"d":1},{"q":"ما هو الفيتامين الذي يصنعه الجسم بمساعدة أشعة الشمس؟","a":["فيتامين أ","فيتامين سي","فيتامين د","فيتامين ب12"],"c":2,"d":1},{"q":"ما هو أصلب معدن طبيعي؟","a":["الحديد","الكوارتز","الألماس","الذهب"],"c":2,"d":1},{"q":"كم عدد الغرف في قلب الإنسان؟","a":["2","4","3","5"],"c":1,"d":1},{"q":"أي كوكب يُعرف بحلقاته الواضحة حوله؟","a":["المشتري","نبتون","زحل","أورانوس"],"c":2,"d":1},{"q":"ما هو أطول برج في العالم؟","a":["برج إيفل","برج شنغهاي","برج خليفة","أبراج الكويت"],"c":2,"d":1},{"q":"من صاحب نظرية النسبية؟","a":["نيوتن","جاليليو","داروين","أينشتاين"],"c":3,"d":1},{"q":"ما هي أطول سورة في القرآن الكريم؟","a":["آل عمران","البقرة","النساء","الكهف"],"c":1,"d":1},{"q":"كم عدد سور القرآن الكريم؟","a":["112","116","114","120"],"c":2,"d":1},{"q":"كم عدد حروف اللغة العربية؟","a":["26","28","29","30"],"c":1,"d":1},{"q":"ما هي العملة الرسمية في مصر؟","a":["الريال","الجنيه المصري","الدينار","الدرهم"],"c":1,"d":1},{"q":"ما هو الحيوان الذي ينام واقفًا؟","a":["القط","الكلب","الحصان","الأسد"],"c":2,"d":1},{"q":"كم عدد أذرع الأخطبوط؟","a":["6","10","12","8"],"c":3,"d":1},{"q":"ما هو أكبر حيوان بري؟","a":["وحيد القرن","الفيل الأفريقي","الزرافة","الجاموس"],"c":1,"d":1},{"q":"ما هي المادة الأساسية في صناعة الزجاج؟","a":["الطين","الحجر الجيري","الرمل","الملح"],"c":2,"d":1},{"q":"ما هو أصغر كوكب في المجموعة الشمسية؟","a":["المريخ","الزهرة","الأرض","عطارد"],"c":3,"d":1},{"q":"ما هي العملة الموحدة لمعظم دول الاتحاد الأوروبي؟","a":["الدولار","اليورو","الجنيه الإسترليني","الفرنك"],"c":1,"d":1},{"q":"ما هو الرمز الكيميائي للماء؟","a":["CO2","O2","H2O","NaCl"],"c":2,"d":1},{"q":"كم عدد أضلاع الشكل الثماني؟","a":["6","8","10","12"],"c":1,"d":1},{"q":"ما هي نتيجة 7 × 8؟","a":["54","56","58","64"],"c":1,"d":1},{"q":"كم مجموع زوايا المثلث بالدرجات؟","a":["90","180","270","360"],"c":1,"d":1},{"q":"كم عدد درجات الدائرة الكاملة؟","a":["180","270","360","400"],"c":2,"d":1},{"q":"من مؤسس شركة أبل؟","a":["بيل جيتس","مارك زوكربيرغ","ستيف جوبز","إيلون ماسك"],"c":2,"d":1},{"q":"من مؤسس فيسبوك؟","a":["إيلون ماسك","مارك زوكربيرغ","جاك دورسي","بيل جيتس"],"c":1,"d":1},{"q":"ما هو الحيوان الذي يُلقب بملك الغابة؟","a":["النمر","الفيل","الأسد","الذئب"],"c":2,"d":1},{"q":"ما هو الغاز الذي يُستخدم في البالونات ليجعلها تطير؟","a":["الهيدروجين","الهيليوم","الأكسجين","النيتروجين"],"c":1,"d":1},{"q":"ما هو أطول عظم في جسم الإنسان؟","a":["عظم الساق","عظم العضد","عظم الفخذ","عظم الترقوة"],"c":2,"d":2},{"q":"كم عدد أسنان الإنسان البالغ؟","a":["28","30","36","32"],"c":3,"d":2},{"q":"ما هو العضو الذي يفرز الأنسولين؟","a":["الكبد","البنكرياس","الكلية","الطحال"],"c":1,"d":2},{"q":"ما هو المعدن السائل في درجة حرارة الغرفة؟","a":["الرصاص","الزئبق","الألومنيوم","القصدير"],"c":1,"d":2},{"q":"ما هو الرمز الكيميائي للحديد؟","a":["Fe","F","Ir","Hd"],"c":0,"d":2},{"q":"كم يستغرق ضوء الشمس للوصول إلى الأرض؟","a":["8 ثوان","8 ساعات","8 دقائق","80 دقيقة"],"c":2,"d":2},{"q":"من أول إنسان صعد إلى الفضاء؟","a":["نيل أرمسترونج","يوري غاغارين","جون جلين","بز ألدرين"],"c":1,"d":2},{"q":"من اكتشف البنسلين؟","a":["لويس باستور","ألكسندر فلمنغ","روبرت كوخ","إدوارد جينر"],"c":1,"d":2},{"q":"من مؤلف رواية «الحرافيش»؟","a":["يوسف إدريس","إحسان عبد القدوس","نجيب محفوظ","توفيق الحكيم"],"c":2,"d":2},{"q":"ما هو أكبر مسجد في العالم؟","a":["المسجد النبوي","المسجد الأزرق","المسجد الحرام","مسجد الحسن الثاني"],"c":2,"d":2},{"q":"ما هي أكبر دولة عربية من حيث عدد السكان؟","a":["السعودية","الجزائر","العراق","مصر"],"c":3,"d":2},{"q":"ما هو الطائر الأسرع في العالم؟","a":["النسر","الشاهين","السنونو","البومة"],"c":1,"d":2},{"q":"كم عدد عيون العنكبوت؟","a":["4","8","6","2"],"c":1,"d":2},{"q":"ما هو الجهاز الذي يقيس قوة الزلازل؟","a":["البارومتر","مقياس ريشتر","الترمومتر","الهيجرومتر"],"c":1,"d":2},{"q":"ما هي وحدة قياس القوة؟","a":["الجول","الواط","النيوتن","الأمبير"],"c":2,"d":2},{"q":"ما هي وحدة قياس شدة التيار الكهربائي؟","a":["الأمبير","الفولت","الواط","الأوم"],"c":0,"d":2},{"q":"ما هو المعدن المستخدم في صناعة الأسلاك الكهربائية؟","a":["الحديد","النحاس","الرصاص","الزنك"],"c":1,"d":2},{"q":"من اخترع الطائرة؟","a":["توماس إديسون","الأخوان رايت","جراهام بيل","هنري فورد"],"c":1,"d":2},{"q":"من أول من وصل إلى القارة الأمريكية من الأوروبيين؟","a":["ماجلان","كريستوفر كولومبوس","فاسكو دا جاما","ماركو بولو"],"c":1,"d":2},{"q":"من قاد أول رحلة طافت حول الأرض بحرًا؟","a":["كولومبوس","فاسكو دا جاما","ماجلان","الكابتن كوك"],"c":2,"d":2},{"q":"في أي عام بدأت الحرب العالمية الأولى؟","a":["1912","1914","1918","1920"],"c":1,"d":2},{"q":"في أي عام انتهت الحرب العالمية الثانية؟","a":["1939","1943","1945","1949"],"c":2,"d":2},{"q":"في أي عام تأممت مصر قناة السويس؟","a":["1948","1956","1967","1973"],"c":1,"d":2},{"q":"في أي مدينة يقع مقر الأمم المتحدة؟","a":["جنيف","نيويورك","باريس","فيينا"],"c":1,"d":2},{"q":"ما هو الرمز الكيميائي لملح الطعام؟","a":["NaCl","KCl","CaCO3","H2SO4"],"c":0,"d":2},{"q":"ما هو العضو الذي ينقي الدم من السموم؟","a":["الكلية","الكبد","الطحال","البنكرياس"],"c":1,"d":2},{"q":"أي من هذه الأعداد عدد أولي؟","a":["15","21","17","27"],"c":2,"d":2},{"q":"من صاحب نظرية التطور؟","a":["مندل","داروين","باستور","لامارك"],"c":1,"d":2},{"q":"ما هو أكبر كوكب في المجموعة الشمسية بعد المشتري؟","a":["زحل","نبتون","أورانوس","الأرض"],"c":0,"d":2},{"q":"ما هو المعدن الأكثر استخدامًا في بطاريات الهواتف القابلة للشحن؟","a":["الحديد","الليثيوم","النحاس","الزنك"],"c":1,"d":2},{"q":"في أي مدينة يقع هرم خوفو؟","a":["الأقصر","الجيزة","أسوان","سقارة"],"c":1,"d":2},{"q":"في أي مدينة يقع السد العالي؟","a":["الأقصر","أسوان","قنا","إدفو"],"c":1,"d":2},{"q":"ما هو أكبر إنجاز طبي ارتبط باسم ألكسندر فلمنغ؟","a":["لقاح شلل الأطفال","اكتشاف البنسلين","أول عملية قلب مفتوح","اكتشاف فيتامين سي"],"c":1,"d":2},{"q":"ما هو أصغر عظم في جسم الإنسان؟","a":["عظمة الركاب","عظمة الترقوة","عظمة الكعبرة","عظمة السلامية"],"c":0,"d":3},{"q":"ما هو العنصر الأكثر وفرة في القشرة الأرضية؟","a":["السيليكون","الحديد","الأكسجين","الألومنيوم"],"c":2,"d":3},{"q":"ما هو الكوكب الأكثر حرارة في المجموعة الشمسية؟","a":["عطارد","الزهرة","المريخ","المشتري"],"c":1,"d":3},{"q":"في أي مدينة يقع المسجد الأزرق؟","a":["القاهرة","إسطنبول","دلهي","سمرقند"],"c":1,"d":3},{"q":"من رسم سقف كنيسة سيستينا؟","a":["ليوناردو دا فينشي","مايكل أنجلو","رافائيل","بوتيتشيلي"],"c":1,"d":3},{"q":"في أي عام فاز نجيب محفوظ بجائزة نوبل في الأدب؟","a":["1978","1988","1994","2002"],"c":1,"d":3},{"q":"من نقل كتاب «كليلة ودمنة» إلى العربية؟","a":["الجاحظ","ابن خلدون","ابن المقفع","الأصمعي"],"c":2,"d":3},{"q":"ما هو أعمق بحيرة في العالم؟","a":["بحيرة فيكتوريا","بحيرة بايكال","بحيرة سوبيريور","البحر الميت"],"c":1,"d":3},{"q":"ما هو أكبر زاحف في العالم؟","a":["الأناكوندا","التنين الكومودو","تمساح المياه المالحة","السلحفاة العملاقة"],"c":2,"d":3},{"q":"أي حيوان لديه أطول فترة حمل؟","a":["الحوت","الفيل","الزرافة","وحيد القرن"],"c":1,"d":3},{"q":"كم عدد قلوب الأخطبوط؟","a":["1","2","3","4"],"c":2,"d":3},{"q":"أي كوكب يمتلك أكبر عدد من الأقمار؟","a":["المشتري","زحل","أورانوس","نبتون"],"c":1,"d":3},{"q":"ما هو أقرب نجم إلى الأرض؟","a":["الشمس","بروكسيما سنتوري","سيريوس","نجم القطب"],"c":0,"d":3},{"q":"ما هي أكبر صحراء في العالم إذا حسبنا الصحاري الباردة أيضًا؟","a":["الصحراء الكبرى","القارة القطبية الجنوبية","صحراء جوبي","صحراء كالاهاري"],"c":1,"d":3},{"q":"في أي قارة تقع صحراء أتاكاما؟","a":["أفريقيا","آسيا","أمريكا الجنوبية","أستراليا"],"c":2,"d":3},{"q":"من أول رئيس لمصر بعد ثورة 1952؟","a":["جمال عبد الناصر","محمد نجيب","أنور السادات","حسني مبارك"],"c":1,"d":3},{"q":"كم عدد الدول الأعضاء في جامعة الدول العربية؟","a":["18","20","22","24"],"c":2,"d":3},{"q":"ما هو أكبر بركان نشط في العالم؟","a":["إتنا","فيزوف","مونا لوا","كراكاتوا"],"c":2,"d":3},{"q":"أي دولة تمتلك أكبر عدد من البراكين النشطة؟","a":["اليابان","إندونيسيا","إيطاليا","أيسلندا"],"c":1,"d":3},{"q":"كم عدد اللغات الرسمية في الأمم المتحدة؟","a":["4","5","6","8"],"c":2,"d":3},{"q":"ما هي فصيلة الدم التي تُعد المانح العام؟","a":["A موجب","AB موجب","B سالب","O سالب"],"c":3,"d":3},{"q":"ما هو الاسم القديم لمدينة إسطنبول؟","a":["بيزنطة","أثينا","أنطاكية","الإسكندرية"],"c":0,"d":3},{"q":"ما هي أقدم جامعة ما زالت تعمل في العالم؟","a":["جامعة القرويين","جامعة الأزهر","جامعة بولونيا","جامعة أكسفورد"],"c":0,"d":3}],"football":[{"q":"ما معنى «هاتريك» في كرة القدم؟","a":["3 أهداف في مباراة واحدة","هدفان في المباراة","3 تمريرات حاسمة","3 بطاقات صفراء"],"c":0,"d":1},{"q":"ماذا تعني البطاقة الحمراء في كرة القدم؟","a":["إنذار للاعب","طرد اللاعب من المباراة","تبديل اللاعب","احتساب هدف"],"c":1,"d":1},{"q":"ما هي البطولة القارية للأندية في أوروبا؟","a":["كأس العالم للأندية","دوري أبطال أوروبا","الدوري الأوروبي","كأس السوبر الأوروبي"],"c":1,"d":1},{"q":"ما هي البطولة القارية للأندية في أفريقيا؟","a":["دوري أبطال أفريقيا","كأس الكونفدرالية","كأس الأمم الأفريقية","الدوري الأفريقي"],"c":0,"d":1},{"q":"ما هي جائزة «الكرة الذهبية»؟","a":["جائزة أفضل لاعب","جائزة أفضل مدرب","جائزة أفضل حارس","جائزة أفضل هدف"],"c":0,"d":1},{"q":"من الجهة التي تنظم كأس العالم لكرة القدم؟","a":["الفيفا","الاتحاد الأوروبي","اللجنة الأولمبية","الاتحاد الأفريقي"],"c":0,"d":1},{"q":"كل كم سنة تُقام كأس العالم لكرة القدم؟","a":["سنتان","3 سنوات","4 سنوات","5 سنوات"],"c":2,"d":1},{"q":"ما هي البطولة الأوروبية للمنتخبات؟","a":["كوبا أمريكا","اليورو","كأس آسيا","كأس القارات"],"c":1,"d":1},{"q":"أي منتخب يُلقب بـ«الفراعنة»؟","a":["المغرب","تونس","مصر","الجزائر"],"c":2,"d":1},{"q":"أي منتخب يُلقب بـ«نسور قرطاج»؟","a":["تونس","مصر","المغرب","ليبيا"],"c":0,"d":1},{"q":"أي منتخب يُلقب بـ«أسود الأطلس»؟","a":["الجزائر","المغرب","السنغال","الكاميرون"],"c":1,"d":1},{"q":"من اللاعب المصري الذي لعب لنادي ليفربول؟","a":["محمد صلاح","محمد أبو تريكة","أحمد حسن","عمرو زكي"],"c":0,"d":1},{"q":"في أي مدينة يلعب نادي ريال مدريد؟","a":["برشلونة","مدريد","إشبيلية","فالنسيا"],"c":1,"d":1},{"q":"في أي دولة يلعب نادي بايرن ميونخ؟","a":["النمسا","سويسرا","ألمانيا","هولندا"],"c":2,"d":1},{"q":"في أي دولة يلعب نادي باريس سان جيرمان؟","a":["بلجيكا","فرنسا","إيطاليا","البرتغال"],"c":1,"d":1},{"q":"من هو زين الدين زيدان؟","a":["لاعب ومدرب فرنسي","لاعب برازيلي","حارس إيطالي","مدرب ألماني"],"c":0,"d":1},{"q":"من اللاعب النرويجي الذي يلعب لمانشستر سيتي؟","a":["إيرلينج هالاند","مارتن أوديغارد","ألكسندر إيزاك","راسموس هويلوند"],"c":0,"d":1},{"q":"ما معنى «أوفسايد» في كرة القدم؟","a":["التسلل","التمرير","العرضية","الركلة الركنية"],"c":0,"d":1},{"q":"أي قارة تُمثلها بطولة كوبا أمريكا؟","a":["أوروبا","أمريكا الجنوبية","أفريقيا","آسيا"],"c":1,"d":1},{"q":"ما اسم بطولة المنتخبات في قارة آسيا؟","a":["كأس آسيا","كأس الخليج","كأس أوقيانوسيا","كأس آسيا للأندية"],"c":0,"d":1},{"q":"كم يبعد نقطة الجزاء عن المرمى؟","a":["9 أمتار","10 أمتار","11 مترًا","12 مترًا"],"c":2,"d":2},{"q":"كم عدد أشواط الوقت الإضافي في كرة القدم؟","a":["شوط واحد","شوطان","ثلاثة أشواط","أربعة أشواط"],"c":1,"d":2},{"q":"ما معنى أن يخرج الفريق بـ«شباك نظيفة»؟","a":["لم يستقبل أي هدف","لم يسجل أي هدف","تعادل سلبي","فاز بثلاثية"],"c":0,"d":2},{"q":"أي بطولة تُعد أقدم مسابقة كرة قدم في العالم؟","a":["كأس الاتحاد الإنجليزي","دوري أبطال أوروبا","كأس العالم","الدوري الإسباني"],"c":0,"d":2},{"q":"ما اسم الملعب الذي يلعب عليه ناديا ميلان وإنتر؟","a":["سان سيرو","الملعب الأولمبي","ديلي أليانز","ملعب مارادونا"],"c":0,"d":2},{"q":"في أي دولة يلعب نادي أياكس؟","a":["بلجيكا","هولندا","ألمانيا","الدنمارك"],"c":1,"d":2},{"q":"في أي دولة يلعب نادي بنفيكا؟","a":["إسبانيا","البرتغال","البرازيل","إيطاليا"],"c":1,"d":2},{"q":"في أي دولة يلعب نادي غلطة سراي؟","a":["اليونان","تركيا","مصر","قبرص"],"c":1,"d":2},{"q":"أي نادٍ يُلقب بـ«البلوز»؟","a":["تشيلسي","مانشستر سيتي","إيفرتون","توتنهام"],"c":0,"d":2},{"q":"أي نادٍ يُلقب بـ«الريدز»؟","a":["مانشستر يونايتد","ليفربول","أرسنال","نيوكاسل"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الأسود غير المروضة»؟","a":["نيجيريا","الكاميرون","غانا","السنغال"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الديوك»؟","a":["إيطاليا","فرنسا","بلجيكا","إنجلترا"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«السامبا»؟","a":["الأرجنتين","البرازيل","أوروغواي","كولومبيا"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الأزوري»؟","a":["إسبانيا","إيطاليا","ألمانيا","البرتغال"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«لا روخا»؟","a":["إسبانيا","المكسيك","تشيلي","البرتغال"],"c":0,"d":2},{"q":"أي منتخب يُلقب بـ«الصقور الخضر»؟","a":["الإمارات","السعودية","قطر","الكويت"],"c":1,"d":2},{"q":"من اللاعب المصري الملقب بـ«ميدو»؟","a":["أحمد حسام","عمرو زكي","محمد بركات","حسام غالي"],"c":0,"d":2},{"q":"من اللاعب البرازيلي الملقب بـ«الظاهرة»؟","a":["رونالدينيو","رونالدو","ريفالدو","روماريو"],"c":1,"d":2},{"q":"من اللاعب الفرنسي الذي انتقل إلى ريال مدريد عام 2024؟","a":["أنطوان جريزمان","كيليان مبابي","عثمان ديمبيلي","أوليفيه جيرو"],"c":1,"d":2},{"q":"من اللاعب البرازيلي الذي لعب لبرشلونة ثم لباريس سان جيرمان؟","a":["نيمار","فينيسيوس جونيور","رودريغو","فيليبي كوتينيو"],"c":0,"d":2},{"q":"أي نادٍ فاز بالدوري الإنجليزي الممتاز موسم 2023-2024؟","a":["أرسنال","ليفربول","مانشستر سيتي","تشيلسي"],"c":2,"d":2},{"q":"أي نادٍ فاز بالدوري الإسباني موسم 2023-2024؟","a":["برشلونة","ريال مدريد","أتلتيكو مدريد","جيرونا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس أوروبا (يورو) 2024؟","a":["إنجلترا","إسبانيا","فرنسا","ألمانيا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 2014؟","a":["جنوب أفريقيا","البرازيل","روسيا","ألمانيا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 1994؟","a":["المكسيك","الولايات المتحدة","إيطاليا","فرنسا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 1998؟","a":["إيطاليا","فرنسا","بلجيكا","إسبانيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 2006؟","a":["فرنسا","إيطاليا","البرازيل","ألمانيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 2002؟","a":["ألمانيا","البرازيل","الأرجنتين","تركيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 1986؟","a":["ألمانيا","الأرجنتين","إيطاليا","البرازيل"],"c":1,"d":2},{"q":"كم عدد أندية الدوري الإنجليزي الممتاز؟","a":["18","20","22","24"],"c":1,"d":2},{"q":"أي نادٍ سعودي يُلقب بـ«الزعيم»؟","a":["النصر","الهلال","الاتحاد","الأهلي"],"c":1,"d":2},{"q":"أي نادٍ مصري يُلقب بـ«القلعة البيضاء»؟","a":["الأهلي","الزمالك","الإسماعيلي","المصري"],"c":1,"d":2},{"q":"كم عدد المنتخبات التي شاركت في كأس العالم 2022؟","a":["24","32","36","48"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2010؟","a":["غانا","مصر","الجزائر","نيجيريا"],"c":1,"d":2},{"q":"من هو أكثر لاعب مشاركة مع المنتخب المصري؟","a":["أحمد حسن","حسام حسن","وائل جمعة","عصام الحضري"],"c":0,"d":2},{"q":"من اللاعب المصري الملقب بـ«الساحر»؟","a":["محمد أبو تريكة","محمد بركات","أحمد حسن","حسام غالي"],"c":0,"d":2},{"q":"أي نادٍ يُلقب بـ«الميرينغي»؟","a":["برشلونة","ريال مدريد","أتلتيكو مدريد","إشبيلية"],"c":1,"d":3},{"q":"أي نادٍ يُلقب بـ«البيانكونيري»؟","a":["ميلان","إنتر","يوفنتوس","روما"],"c":2,"d":3},{"q":"أي منتخب يُلقب بـ«المانشافت»؟","a":["النمسا","ألمانيا","سويسرا","هولندا"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2018؟","a":["كريستيانو رونالدو","لوكا مودريتش","أنطوان جريزمان","محمد صلاح"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2022؟","a":["ليونيل ميسي","كريم بنزيمة","كيليان مبابي","إيرلينج هالاند"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2024؟","a":["فينيسيوس جونيور","رودري","جود بيلينغهام","إيرلينج هالاند"],"c":1,"d":3},{"q":"أي منتخب فاز بكوبا أمريكا 2024؟","a":["البرازيل","الأرجنتين","كولومبيا","أوروغواي"],"c":1,"d":3},{"q":"أي منتخب فاز بيورو 2020 التي أُقيمت عام 2021؟","a":["إنجلترا","إيطاليا","إسبانيا","الدنمارك"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2021 التي أُقيمت عام 2022؟","a":["مصر","السنغال","الجزائر","الكاميرون"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2019؟","a":["السنغال","الجزائر","نيجيريا","تونس"],"c":1,"d":3},{"q":"أي دولتين استضافتا كأس العالم 2002؟","a":["اليابان وكوريا الجنوبية","الصين واليابان","ألمانيا وفرنسا","كوريا الشمالية واليابان"],"c":0,"d":3},{"q":"أي منتخب فاز بأول كأس عالم عام 1930؟","a":["البرازيل","أوروغواي","الأرجنتين","إيطاليا"],"c":1,"d":3},{"q":"أي منتخب فاز بأول كأس أوروبا للمنتخبات عام 1960؟","a":["ألمانيا","الاتحاد السوفيتي","إيطاليا","إسبانيا"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 1966؟","a":["ألمانيا","إنجلترا","البرازيل","البرتغال"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 1990؟","a":["الأرجنتين","ألمانيا الغربية","إيطاليا","البرازيل"],"c":1,"d":3},{"q":"أي نادٍ فاز بدوري أبطال أفريقيا عام 2024؟","a":["الزمالك","الأهلي","الترجي","الوداد"],"c":1,"d":3},{"q":"أي نادٍ مصري يُلقب بـ«الدراويش»؟","a":["الإسماعيلي","المصري","الاتحاد السكندري","إنبي"],"c":0,"d":3},{"q":"من طُرد في نهائي كأس العالم 2006؟","a":["زين الدين زيدان","فابيو كانافارو","تيري هنري","أندريا بيرلو"],"c":0,"d":3},{"q":"من اللاعب الملقب بـ«الملك» في كرة القدم؟","a":["بيليه","مارادونا","يوهان كرويف","فرانتس بكنباور"],"c":0,"d":3},{"q":"أي منتخب فاز بكأس العالم 1950؟","a":["البرازيل","أوروغواي","إيطاليا","السويد"],"c":1,"d":3},{"q":"أي منتخب أفريقي وصل إلى نصف نهائي كأس العالم 2022؟","a":["السنغال","المغرب","غانا","الكاميرون"],"c":1,"d":3}],"flags":[{"q":"خمّن الدولة من العلم","a":["روسيا","أوكرانيا","بولندا","التشيك"],"c":0,"d":1,"flag":"ru"},{"q":"خمّن الدولة من العلم","a":["ليتوانيا","بلغاريا","إستونيا","ألمانيا"],"c":1,"d":2,"flag":"bg"},{"q":"خمّن الدولة من العلم","a":["بولندا","إندونيسيا","هنغاريا","النمسا"],"c":2,"d":1,"flag":"hu"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","رومانيا","الغابون","ليتوانيا"],"c":3,"d":2,"flag":"lt"},{"q":"خمّن الدولة من العلم","a":["إستونيا","بوتسوانا","الأرجنتين","غامبيا"],"c":0,"d":2,"flag":"ee"},{"q":"خمّن الدولة من العلم","a":["لاتفيا","النمسا","بيرو","بولندا"],"c":1,"d":1,"flag":"at"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","ليتوانيا","أرمينيا","رومانيا"],"c":2,"d":2,"flag":"am"},{"q":"خمّن الدولة من العلم","a":["فنزويلا","بيرو","بوليفيا","كولومبيا"],"c":3,"d":1,"flag":"co"},{"q":"خمّن الدولة من العلم","a":["اليمن","ليبيا","لبنان","الأردن"],"c":0,"d":1,"flag":"ye"},{"q":"خمّن الدولة من العلم","a":["الإمارات","السودان","الكويت","فلسطين"],"c":1,"d":1,"flag":"sd"},{"q":"خمّن الدولة من العلم","a":["النمسا","المجر","لوكسمبورغ","بلغاريا"],"c":2,"d":2,"flag":"lu"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","فنزويلا","بيرو","بوليفيا"],"c":3,"d":2,"flag":"bo"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","الكاميرون","مالي"],"c":0,"d":1,"flag":"gh"},{"q":"خمّن الدولة من العلم","a":["النيجر","بوركينا فاسو","السنغال","غينيا"],"c":1,"d":2,"flag":"bf"},{"q":"خمّن الدولة من العلم","a":["بولندا","سنغافورة","إندونيسيا","تايلاند"],"c":2,"d":2,"flag":"id"},{"q":"خمّن الدولة من العلم","a":["السويد","فنلندا","إستونيا","أوكرانيا"],"c":3,"d":1,"flag":"ua"},{"q":"خمّن الدولة من العلم","a":["كوستاريكا","تايلاند","هولندا","كوريا الشمالية"],"c":0,"d":2,"flag":"cr"},{"q":"خمّن الدولة من العلم","a":["كوستاريكا","تايلاند","هولندا","لوكسمبورغ"],"c":1,"d":1,"flag":"th"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","ميانمار","الكاميرون"],"c":2,"d":2,"flag":"mm"},{"q":"خمّن الدولة من العلم","a":["إندونيسيا","ماليزيا","تايلاند","سنغافورة"],"c":3,"d":2,"flag":"sg"},{"q":"خمّن الدولة من العلم","a":["سيراليون","بوتسوانا","إستونيا","الغابون"],"c":0,"d":2,"flag":"sl"},{"q":"خمّن الدولة من العلم","a":["ليتوانيا","الغابون","الكونغو","سيراليون"],"c":1,"d":2,"flag":"ga"},{"q":"خمّن الدولة من العلم","a":["بلجيكا","إيطاليا","رومانيا","أيرلندا"],"c":2,"d":1,"flag":"ro"},{"q":"خمّن الدولة من العلم","a":["بيرو","النمسا","إيطاليا","نيجيريا"],"c":3,"d":1,"flag":"ng"},{"q":"خمّن الدولة من العلم","a":["بيرو","بولندا","إندونيسيا","مالطا"],"c":0,"d":1,"flag":"pe"},{"q":"خمّن الدولة من العلم","a":["أيرلندا","ساحل العاج","إيطاليا","الهند"],"c":1,"d":3,"flag":"ci"},{"q":"خمّن الدولة من العلم","a":["مالي","السنغال","غينيا","الكاميرون"],"c":2,"d":2,"flag":"gn"},{"q":"خمّن الدولة من العلم","a":["غينيا","السنغال","بوركينا فاسو","مالي"],"c":3,"d":2,"flag":"ml"},{"q":"خمّن الدولة من العلم","a":["السنغال","مالي","الكاميرون","غانا"],"c":0,"d":2,"flag":"sn"},{"q":"خمّن الدولة من العلم","a":["السنغال","الكاميرون","مالي","غينيا"],"c":1,"d":2,"flag":"cm"},{"q":"خمّن الدولة من العلم","a":["بيرو","إندونيسيا","مالطا","بولندا"],"c":2,"d":2,"flag":"mt"},{"q":"خمّن الدولة من العلم","a":["ألمانيا","رومانيا","إيطاليا","بلجيكا"],"c":3,"d":1,"flag":"be"},{"q":"خمّن الدولة من العلم","a":["الدنمارك","النرويج","السويد","فنلندا"],"c":0,"d":1,"flag":"dk"},{"q":"خمّن الدولة من العلم","a":["الدنمارك","النرويج","آيسلندا","السويد"],"c":1,"d":2,"flag":"no"},{"q":"خمّن الدولة من العلم","a":["النرويج","الدنمارك","آيسلندا","فنلندا"],"c":2,"d":2,"flag":"is"},{"q":"خمّن الدولة من العلم","a":["سويسرا","الدنمارك","اليونان","جورجيا"],"c":3,"d":2,"flag":"ge"},{"q":"خمّن الدولة من العلم","a":["اليونان","الأرجنتين","أوروغواي","فنلندا"],"c":0,"d":1,"flag":"gr"},{"q":"خمّن الدولة من العلم","a":["الفلبين","التشيك","كوبا","سلوفاكيا"],"c":1,"d":2,"flag":"cz"},{"q":"خمّن الدولة من العلم","a":["كوبا","بورتوريكو","تشيلي","بنما"],"c":2,"d":2,"flag":"cl"},{"q":"خمّن الدولة من العلم","a":["تشيلي","بورتوريكو","بنما","كوبا"],"c":3,"d":2,"flag":"cu"},{"q":"خمّن الدولة من العلم","a":["بنما","كوبا","تشيلي","الدومينيكان"],"c":0,"d":3,"flag":"pa"},{"q":"خمّن الدولة من العلم","a":["جنوب أفريقيا","جامايكا","تنزانيا","الكونغو"],"c":1,"d":3,"flag":"jm"},{"q":"خمّن الدولة من العلم","a":["الصين","تركيا","فيتنام","تونس"],"c":2,"d":1,"flag":"vn"},{"q":"خمّن الدولة من العلم","a":["فيتنام","تركيا","المغرب","الصين"],"c":3,"d":1,"flag":"cn"},{"q":"خمّن الدولة من العلم","a":["تونس","تركيا","الجزائر","سنغافورة"],"c":0,"d":2,"flag":"tn"},{"q":"خمّن الدولة من العلم","a":["تونس","الجزائر","باكستان","تركيا"],"c":1,"d":2,"flag":"dz"},{"q":"خمّن الدولة من العلم","a":["البحرين","الإمارات","قطر","الكويت"],"c":2,"d":3,"flag":"qa"},{"q":"خمّن الدولة من العلم","a":["قطر","عُمان","الأردن","البحرين"],"c":3,"d":3,"flag":"bh"},{"q":"خمّن الدولة من العلم","a":["المالديف","بنغلاديش","باكستان","سنغافورة"],"c":0,"d":3,"flag":"mv"},{"q":"خمّن الدولة من العلم","a":["جامايكا","تنزانيا","الكونغو","ناميبيا"],"c":1,"d":3,"flag":"tz"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","إثيوبيا","الكاميرون"],"c":2,"d":3,"flag":"et"},{"q":"خمّن الدولة من العلم","a":["فيتنام","تركيا","المالديف","الصومال"],"c":3,"d":2,"flag":"so"},{"q":"خمّن الدولة من العلم","a":["النيجر","الهند","أيرلندا","ساحل العاج"],"c":0,"d":3,"flag":"ne"},{"q":"خمّن الدولة من العلم","a":["إثيوبيا","بنين","مالي","غينيا"],"c":1,"d":3,"flag":"bj"},{"q":"خمّن الدولة من العلم","a":["بوتسوانا","سيراليون","غامبيا","الغابون"],"c":2,"d":3,"flag":"gm"},{"q":"خمّن الدولة من العلم","a":["الولايات المتحدة","ماليزيا","بورتوريكو","ليبيريا"],"c":3,"d":3,"flag":"lr"},{"q":"خمّن الدولة من العلم","a":["مدغشقر","فرنسا","إيطاليا","أيرلندا"],"c":0,"d":2,"flag":"mg"},{"q":"خمّن الدولة من العلم","a":["بوتسوانا","موريشيوس","غامبيا","الغابون"],"c":1,"d":3,"flag":"mu"},{"q":"خمّن الدولة من العلم","a":["إستونيا","الأرجنتين","بوتسوانا","الصومال"],"c":2,"d":3,"flag":"bw"},{"q":"خمّن الدولة من العلم","a":["النمسا","بيرو","المجر","لاتفيا"],"c":3,"d":3,"flag":"lv"},{"q":"خمّن الدولة من العلم","a":["هندوراس","السلفادور","نيكاراغوا","كوستاريكا"],"c":0,"d":3,"flag":"hn"},{"q":"خمّن الدولة من العلم","a":["فلسطين","الأردن","الإمارات","الكويت"],"c":1,"d":2,"flag":"jo"},{"q":"خمّن الدولة من العلم","a":["السعودية","موريتانيا","ليبيا","العراق"],"c":2,"d":2,"flag":"ly"},{"q":"خمّن الدولة من العلم","a":["السنغال","غانا","الكاميرون","موريتانيا"],"c":3,"d":3,"flag":"mr"},{"q":"خمّن الدولة من العلم","a":["سوريا","اليمن","مصر","لبنان"],"c":0,"d":3,"flag":"sy"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","فنزويلا","الإكوادور","بوليفيا"],"c":1,"d":2,"flag":"ve"},{"q":"خمّن الدولة من العلم","a":["إثيوبيا","بوتسوانا","رواندا","الغابون"],"c":2,"d":3,"flag":"rw"},{"q":"خمّن الدولة من العلم","a":["تنزانيا","ناميبيا","الكونغو","الكونغو الديمقراطية"],"c":3,"d":3,"flag":"cd"},{"q":"خمّن الدولة من العلم","a":["الكونغو","مالي","السنغال","غينيا"],"c":0,"d":3,"flag":"cg"},{"q":"خمّن الدولة من العلم","a":["غانا","توغو","بوليفيا","ليتوانيا"],"c":1,"d":3,"flag":"tg"},{"q":"خمّن الدولة من العلم","a":["الكاميرون","الكونغو","أفريقيا الوسطى","تشاد"],"c":2,"d":3,"flag":"cf"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","مالي","غينيا بيساو"],"c":3,"d":3,"flag":"gw"},{"q":"خمّن الدولة من العلم","a":["ساو تومي وبرينسيبي","غانا","بنين","توغو"],"c":0,"d":3,"flag":"st"},{"q":"خمّن الدولة من العلم","a":["مدغشقر","جزر القمر","موريشيوس","المالديف"],"c":1,"d":3,"flag":"km"},{"q":"خمّن الدولة من العلم","a":["الصومال","إثيوبيا","جيبوتي","إريتريا"],"c":2,"d":3,"flag":"dj"}],"movies":[{"q":"من أدى دور «جاك» في فيلم تايتانيك؟","a":["ليوناردو دي كابريو","براد بيت","توم كروز","جوني ديب"],"c":0,"d":1},{"q":"أي فيلم كرتوني بطله فأر يعمل طباخًا في باريس؟","a":["راتاتوي","سيارات","شريك","كوكو"],"c":0,"d":1},{"q":"أي فيلم كرتوني يدور حول سيارة سباق؟","a":["سيارات","راتاتوي","وول-إي","كوكو"],"c":0,"d":1},{"q":"أي فيلم كرتوني بطله وحش أخضر يعيش في مستنقع؟","a":["شريك","ماداغاسكار","إيس إيج","شركة المرعبين"],"c":0,"d":1},{"q":"من هو القط الذي يظهر في سلسلة أفلام «شريك»؟","a":["القط ذو الحذاء","توم","سيلفستر","غارفيلد"],"c":0,"d":1},{"q":"أي فيلم عن طفل يُترك وحده في المنزل؟","a":["وحيد في المنزل","عائلة آدامز","جومانجي","الطفل الزعيم"],"c":0,"d":1},{"q":"أي فيلم عن فتاة تسقط في حفرة أرنب وتدخل عالمًا عجيبًا؟","a":["أليس في بلاد العجائب","سندريلا","الجميلة والوحش","مولان"],"c":0,"d":1},{"q":"من أدى دور «هاري بوتر» في الأفلام؟","a":["دانيال رادكليف","روبرت باتينسون","إيليا وود","توم فيلتون"],"c":0,"d":1},{"q":"من أدت دور «هيرميون» في أفلام هاري بوتر؟","a":["إيما واتسون","إيما ستون","كيرا نايتلي","ناتالي بورتمان"],"c":0,"d":1},{"q":"من مؤلفة سلسلة «هاري بوتر»؟","a":["ج.ك. رولينغ","أجاثا كريستي","ستيفن كينغ","سوزان كولينز"],"c":0,"d":1},{"q":"ما اسم الشرير في سلسلة هاري بوتر؟","a":["فولدمورت","سارومان","سكار","الجوكر"],"c":0,"d":1},{"q":"من أدت دور «روز» في فيلم تايتانيك؟","a":["كيت وينسلت","نيكول كيدمان","جوليا روبرتس","ساندرا بولوك"],"c":0,"d":1},{"q":"أي فيلم عن حديقة للديناصورات تنقلب إلى كارثة؟","a":["الحديقة الجوراسية","كينغ كونغ","جودزيلا","الأرض الوسطى"],"c":0,"d":1},{"q":"من أدى دور «إنديانا جونز»؟","a":["هاريسون فورد","ميل جيبسون","بروس ويليس","سيلفستر ستالون"],"c":0,"d":1},{"q":"من أدى دور «تيرميناتور»؟","a":["أرنولد شوارزنيجر","جان كلود فاندام","دواين جونسون","فين ديزل"],"c":0,"d":1},{"q":"من أدى دور «روكي» في السلسلة الشهيرة؟","a":["سيلفستر ستالون","بروس ويليس","ميل جيبسون","كيانو ريفز"],"c":0,"d":1},{"q":"من أدت دور «الأرملة السوداء» في أفلام مارفل؟","a":["سكارليت جوهانسون","بري لارسون","زوي سالدانا","آن هاثاواي"],"c":0,"d":1},{"q":"من أدى دور «ثور» في أفلام مارفل؟","a":["كريس هيمسورث","كريس إيفانز","كريس برات","توم هيدلستون"],"c":0,"d":1},{"q":"من أدى دور «كابتن أمريكا»؟","a":["كريس إيفانز","سيباستيان ستان","بول رود","مارك روفالو"],"c":0,"d":1},{"q":"من أدى دور «بلاك بانثر» في أفلام مارفل؟","a":["تشادويك بوزمان","مايكل بي جوردن","أنتوني ماكي","دون شيدل"],"c":0,"d":1},{"q":"من أدى دور «سبايدرمان» في أفلام مارفل الحديثة؟","a":["توم هولاند","أندرو غارفيلد","توبي ماغواير","جيك جيلنهال"],"c":0,"d":1},{"q":"أي فيلم عن سجين يهرب من السجن بعد سنوات طويلة؟","a":["الخلاص من شاوشانك","الوجه المخلوع","الهروب الكبير","ليون"],"c":0,"d":1},{"q":"أي فيلم ديزني عن أميرة تفقد حذاءها؟","a":["سندريلا","سنو وايت","الجميلة والوحش","الجميلة النائمة"],"c":0,"d":1},{"q":"أي فيلم ديزني عن أميرة تعيش مع سبعة أقزام؟","a":["سنو وايت","سندريلا","رابونزل","الجميلة النائمة"],"c":0,"d":1},{"q":"أي أنمي عن نينجا شاب يحلم بأن يصبح هوكاجي؟","a":["ناروتو","ون بيس","ديث نوت","هجوم العمالقة"],"c":0,"d":1},{"q":"أي أنمي عن لاعب كرة قدم صغير؟","a":["كابتن ماجد","سلام دانك","ناروتو","بليتش"],"c":0,"d":1},{"q":"من مخرج فيلم «الحديقة الجوراسية»؟","a":["ستيفن سبيلبرغ","جيمس كاميرون","ريدلي سكوت","مايكل بي"],"c":0,"d":2},{"q":"أي فيلم عن ملاكم يكافح للفوز باللقب العالمي؟","a":["روكي","إعصار","علي","الرجل الحديدي"],"c":0,"d":2},{"q":"أي فيلم عن لعبة فيديو يجد بطلها نفسه داخلها؟","a":["جومانجي","بيكسلز","ريدي بلاير ون","الأرض الوسطى"],"c":0,"d":2},{"q":"من أدى صوت «وودي» في النسخة الإنجليزية من توي ستوري؟","a":["توم هانكس","تيم ألين","روبن ويليامز","بيل هادر"],"c":0,"d":2},{"q":"ما اسم راعي البقر الآخر الذي يظهر في توي ستوري؟","a":["باز لايتير","ريكس","سلينكي","هاملت"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن عائلة من الأبطال الخارقين؟","a":["المدهشون","ميجا مايند","زوتوبيا","راتاتوي"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن رجل آلي صغير ينظف كوكب الأرض؟","a":["وول-إي","بيج هيرو 6","روبوتس","العملاق الحديدي"],"c":0,"d":2},{"q":"أي مسلسل يدور حول صراع على عرش من حديد؟","a":["صراع العروش","ذا ويتشر","الفايكنج","روم"],"c":0,"d":2},{"q":"أي فيلم عن سباقات سيارات غير قانونية؟","a":["سريع وغاضب","تورك","نيد فور سبيد","درايف"],"c":0,"d":2},{"q":"أي فيلم عن كائن فضائي يحاول العودة إلى بيته؟","a":["إي تي","كوزموس","المريخي","إنترستيلر"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن فتاة تنتقل إلى عالم الأرواح في المكسيك؟","a":["كوكو","إنسايد أوت","مولان","برافو"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن صبي يصادق تنينًا؟","a":["كيف تروض تنينك","بيت الوحوش","ماداغاسكار","فرديناند"],"c":0,"d":2},{"q":"من أدى دور «الجوكر» في فيلم «فارس الظلام» عام 2008؟","a":["هيث ليدجر","جاريد ليتو","خواكين فينيكس","جاك نيكلسون"],"c":0,"d":2},{"q":"من أدى دور «دكتور سترينج» في أفلام مارفل؟","a":["بينيديكت كامبرباتش","توم هيدلستون","روبرت داوني جونيور","تشيوتيل إيجيوفور"],"c":0,"d":2},{"q":"ما اسم الأب في فيلم «الأسد الملك»؟","a":["موفاسا","سكار","رافيكي","زازو"],"c":0,"d":2},{"q":"أي فيلم ديزني عن أميرة في برج عالٍ بشعر طويل جدًا؟","a":["رابونزل","مولان","إلسا","تيانا"],"c":0,"d":2},{"q":"أي فيلم ديزني عن شاب يجد مصباحًا سحريًا؟","a":["علاء الدين","مولان","الجميلة والوحش","رابونزل"],"c":0,"d":2},{"q":"أي أنمي عن قرصان يبحث عن كنز أعظم؟","a":["ون بيس","ناروتو","بليتش","دراغون بول"],"c":0,"d":2},{"q":"من الممثل المصري الملقب بـ«الزعيم»؟","a":["عادل إمام","محمد هنيدي","أحمد زكي","نور الشريف"],"c":0,"d":2},{"q":"من بطل سلسلة أفلام «اللمبي»؟","a":["محمد سعد","محمد هنيدي","أحمد حلمي","أحمد آدم"],"c":0,"d":2},{"q":"من مخرج فيلم «الخلاص من شاوشانك»؟","a":["فرانك دارابونت","مارتن سكورسيزي","ديفيد فينشر","ستيفن سبيلبرغ"],"c":0,"d":3},{"q":"من مخرج فيلم «الأب الروحي» (The Godfather)؟","a":["فرانسيس فورد كوبولا","مارتن سكورسيزي","برايان دي بالما","سيدني لوميت"],"c":0,"d":3},{"q":"من أدى دور «مايكل كورليوني» في «الأب الروحي»؟","a":["آل باتشينو","روبرت دي نيرو","مارلون براندو","جو بيشي"],"c":0,"d":3},{"q":"من أدى دور دون فيتو كورليوني في «الأب الروحي»؟","a":["مارلون براندو","آل باتشينو","روبرت دوفال","جيمس كان"],"c":0,"d":3},{"q":"من أدى دور «جيمس بوند» في فيلم «كازينو رويال» عام 2006؟","a":["دانيال كريج","بيرس بروسنان","شون كونري","روجر مور"],"c":0,"d":3},{"q":"من أدت صوت «إلسا» في النسخة الإنجليزية من فروزن؟","a":["إيدينا مينزيل","ديمي لوفاتو","تايلور سويفت","سيلينا غوميز"],"c":0,"d":3},{"q":"من أدى دور «باتمان» في ثلاثية كريستوفر نولان؟","a":["كريستيان بيل","بن أفليك","مايكل كيتون","روبرت باتينسون"],"c":0,"d":3},{"q":"من أدى دور «سوبرمان» في أفلام 2013 وما بعدها؟","a":["هنري كافيل","براندون روث","كريستوفر ريف","تايلر هوكلين"],"c":0,"d":3},{"q":"من أدى دور «سبايدرمان» في أفلام 2002؟","a":["توبي ماغواير","أندرو غارفيلد","توم هولاند","جيك جيلنهال"],"c":0,"d":3},{"q":"من أدى دور «دومينيك توريتو» في سلسلة سريع وغاضب؟","a":["فين ديزل","بول ووكر","دواين جونسون","جيسون ستاثام"],"c":0,"d":3},{"q":"من مخرج فيلم «إنترستيلر»؟","a":["كريستوفر نولان","دينيس فيلنوف","ريدلي سكوت","جيمس كاميرون"],"c":0,"d":3},{"q":"من مخرج فيلم «الكثيب» (Dune)؟","a":["دينيس فيلنوف","كريستوفر نولان","ج.ج. أبرامز","بيتر جاكسون"],"c":0,"d":3},{"q":"من مؤلف «سيد الخواتم»؟","a":["تولكين","سي.إس. لويس","جورج مارتن","فيليب بولمان"],"c":0,"d":3},{"q":"من مؤلف سلسلة «صراع العروش»؟","a":["جورج آر. آر. مارتن","تولكين","سي.إس. لويس","ستيفن كينغ"],"c":0,"d":3},{"q":"من أدى دور «شيرلوك هولمز» في أفلام 2009؟","a":["روبرت داوني جونيور","جود لو","مارك سترونج","راسل كرو"],"c":0,"d":3},{"q":"من أدى دور «شيلدون كوبر» في مسلسل «نظرية الانفجار العظيم»؟","a":["جيم بارسونز","جوني غاليكي","كالاي كوكو","سايمون هيلبرغ"],"c":0,"d":3},{"q":"من أدى دور «الرجل النملة» في أفلام مارفل؟","a":["بول رود","كريس برات","مارك روفالو","جيريمي رينر"],"c":0,"d":3},{"q":"أي فيلم عن طفل يستطيع رؤية الموتى؟","a":["الحاسة السادسة","الشبح","إنسايدوس","الأخرس"],"c":0,"d":3},{"q":"من مخرج فيلم «الحاسة السادسة»؟","a":["م. نايت شيامالان","جوردان بيل","جيمس وان","ديفيد فينشر"],"c":0,"d":3},{"q":"أي فيلم ديزني عن أميرة نائمة لعام 1959؟","a":["الجميلة النائمة","سندريلا","سنو وايت","رابونزل"],"c":0,"d":3},{"q":"من بطل فيلم «كيرة والجن»؟","a":["كريم عبد العزيز","أحمد عز","محمد هنيدي","أمير كرارة"],"c":0,"d":3},{"q":"من بطل فيلم «عسل أسود»؟","a":["أحمد حلمي","محمد هنيدي","أحمد عز","مصطفى شعبان"],"c":0,"d":3},{"q":"أي أنمي يدور حول فريق كرة سلة في المدرسة الثانوية؟","a":["سلام دانك","كابتن ماجد","ناروتو","ون بيس"],"c":0,"d":3},{"q":"من أدى شخصية «البروفيسور» في مسلسل «لا كاسا دي بابيل»؟","a":["ألفارو مورتي","أورسولا كوربيرو","بيدرو ألونسو","ميجيل هيران"],"c":0,"d":3},{"q":"من أدى دور «هالك» في أفلام المنتقمين؟","a":["مارك روفالو","إريك بانا","إدوارد نورتون","لو فيريغنو"],"c":0,"d":3},{"q":"من أدى دور «لوكي» في أفلام مارفل؟","a":["توم هيدلستون","توم هولاند","كريس هيمسورث","إدريس إلبا"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن عجوز يطير ببيته بالبالونات؟","a":["فوق","موانا","كوكو","راتاتوي"],"c":0,"d":1},{"q":"من أدت صوت «موانا» في النسخة الإنجليزية؟","a":["أولي كرافالو","إيدينا مينزيل","زيندايا","سيلينا غوميز"],"c":0,"d":3},{"q":"أي فيلم كرتوني عن ولد يعيش في الأدغال مع الحيوانات؟","a":["كتاب الأدغال","طرزان","الأسد الملك","ماداغاسكار"],"c":0,"d":1},{"q":"من أدى دور «بريان أوكونر» في سلسلة سريع وغاضب؟","a":["بول ووكر","فين ديزل","تايريز جيبسون","لوداكريس"],"c":0,"d":3},{"q":"من أدى دور «سبايدرمان» في فيلم «ذا أميزينج سبايدرمان»؟","a":["أندرو غارفيلد","توبي ماغواير","توم هولاند","تشارلي كوز"],"c":0,"d":3},{"q":"في أي فيلم يلعب ليوناردو دي كابريو دور محقق يزور جزيرة للمرضى النفسيين؟","a":["جزيرة شاتر","إنسبشن","ذا ريفينانت","الطيار"],"c":0,"d":3},{"q":"أي مسلسل كرتوني عن عائلة صفراء تعيش في مدينة سبرينغفيلد؟","a":["ذا سيمبسونز","فاميلي غاي","ساوث بارك","بوبي هيل"],"c":0,"d":1}],"geography":[{"q":"ما هي عاصمة اليونان؟","a":["سالونيك","أثينا","باتراس","هيراكليون"],"c":1,"d":1},{"q":"ما هي عاصمة بلجيكا؟","a":["بروج","أنتويرب","بروكسل","غنت"],"c":2,"d":1},{"q":"ما هي عاصمة النمسا؟","a":["فيينا","سالزبورغ","غراتس","لينتس"],"c":0,"d":1},{"q":"ما هي عاصمة السويد؟","a":["غوتنبرغ","مالمو","ستوكهولم","أوبسالا"],"c":2,"d":1},{"q":"ما هي عاصمة الدنمارك؟","a":["كوبنهاغن","آرهوس","أودنسه","آلبورغ"],"c":0,"d":1},{"q":"ما هي عاصمة روسيا؟","a":["سانت بطرسبرغ","موسكو","قازان","نوفوسيبيرسك"],"c":1,"d":1},{"q":"ما هي عاصمة الصين؟","a":["شنغهاي","هونغ كونغ","بكين","غوانغجو"],"c":2,"d":1},{"q":"ما هي عاصمة كوريا الجنوبية؟","a":["بوسان","سيول","إنتشون","دايغو"],"c":1,"d":1},{"q":"ما هي عاصمة إيران؟","a":["أصفهان","شيراز","طهران","تبريز"],"c":2,"d":1},{"q":"ما هي عاصمة العراق؟","a":["البصرة","بغداد","الموصل","أربيل"],"c":1,"d":1},{"q":"ما هي عاصمة سوريا؟","a":["حلب","دمشق","حمص","اللاذقية"],"c":1,"d":1},{"q":"ما هي عاصمة لبنان؟","a":["بيروت","طرابلس","صيدا","صور"],"c":0,"d":1},{"q":"ما هي عاصمة الأردن؟","a":["إربد","الزرقاء","عمّان","العقبة"],"c":2,"d":1},{"q":"ما هي عاصمة السودان؟","a":["الخرطوم","بورتسودان","كسلا","الأبيض"],"c":0,"d":1},{"q":"ما هي عاصمة ليبيا؟","a":["بنغازي","طرابلس","مصراتة","سبها"],"c":1,"d":1},{"q":"ما هي عاصمة تونس؟","a":["صفاقس","سوسة","تونس","بنزرت"],"c":2,"d":1},{"q":"ما هي عاصمة الجزائر؟","a":["وهران","الجزائر","قسنطينة","عنابة"],"c":1,"d":1},{"q":"ما هي عاصمة الولايات المتحدة الأمريكية؟","a":["نيويورك","لوس أنجلوس","واشنطن","شيكاغو"],"c":2,"d":1},{"q":"ما هي عاصمة الإمارات العربية المتحدة؟","a":["دبي","أبوظبي","الشارقة","عجمان"],"c":1,"d":1},{"q":"ما هي عاصمة قطر؟","a":["الدوحة","الوكرة","الخور","الشمال"],"c":0,"d":1},{"q":"ما هي عاصمة الكويت؟","a":["الأحمدي","حولي","الكويت","الجهراء"],"c":2,"d":1},{"q":"أي نهر يمر في مدينة القاهرة؟","a":["النيل","الفرات","دجلة","الأردن"],"c":0,"d":1},{"q":"ما هو البحر الذي يفصل بين أوروبا وأفريقيا؟","a":["البحر الأسود","البحر المتوسط","البحر الأحمر","بحر قزوين"],"c":1,"d":1},{"q":"ما هي أصغر قارة في العالم من حيث المساحة؟","a":["أوروبا","أنتاركتيكا","أستراليا","أمريكا الجنوبية"],"c":2,"d":1},{"q":"ما هي أكبر قارة في العالم من حيث عدد السكان؟","a":["أفريقيا","آسيا","أوروبا","أمريكا الشمالية"],"c":1,"d":1},{"q":"ما هي أكبر دولة في أمريكا الجنوبية؟","a":["الأرجنتين","البرازيل","بيرو","كولومبيا"],"c":1,"d":1},{"q":"أي دولة تحدّ مصر من الغرب؟","a":["السودان","ليبيا","تشاد","النيجر"],"c":1,"d":1},{"q":"أي دولة تحدّ مصر من الجنوب؟","a":["السودان","إثيوبيا","ليبيا","الصومال"],"c":0,"d":1},{"q":"ما هو الممر المائي الذي يربط البحر المتوسط بالبحر الأحمر؟","a":["مضيق هرمز","قناة السويس","مضيق جبل طارق","قناة بنما"],"c":1,"d":1},{"q":"في أي دولة تقع مدينة البتراء؟","a":["سوريا","لبنان","الأردن","العراق"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة الأقصر؟","a":["السودان","مصر","العراق","اليمن"],"c":1,"d":1},{"q":"في أي دولة تقع مدينة إسطنبول؟","a":["اليونان","بلغاريا","تركيا","جورجيا"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة قرطاج الأثرية؟","a":["تونس","ليبيا","الجزائر","المغرب"],"c":0,"d":1},{"q":"في أي دولة يقع جبل فوجي؟","a":["الصين","اليابان","كوريا الجنوبية","تايلاند"],"c":1,"d":1},{"q":"في أي قارة يقع نهر الأمازون؟","a":["أفريقيا","آسيا","أمريكا الجنوبية","أوروبا"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة البصرة؟","a":["إيران","العراق","الكويت","السعودية"],"c":1,"d":1},{"q":"ما هي عاصمة البرتغال؟","a":["بورتو","لشبونة","فارو","براغا"],"c":1,"d":2},{"q":"ما هي عاصمة سويسرا؟","a":["زيوريخ","جنيف","برن","بازل"],"c":2,"d":2},{"q":"ما هي عاصمة النرويج؟","a":["أوسلو","بيرغن","تروندهايم","ستافانغر"],"c":0,"d":2},{"q":"ما هي عاصمة فنلندا؟","a":["تامبيري","هلسنكي","توركو","إسبو"],"c":1,"d":2},{"q":"ما هي عاصمة بولندا؟","a":["كراكوف","وارسو","غدانسك","لودز"],"c":1,"d":2},{"q":"ما هي عاصمة أوكرانيا؟","a":["خاركيف","أوديسا","كييف","لفيف"],"c":2,"d":2},{"q":"ما هي عاصمة الهند؟","a":["مومباي","نيودلهي","كولكاتا","تشيناي"],"c":1,"d":2},{"q":"ما هي عاصمة تايلاند؟","a":["بانكوك","شيانغ ماي","بوكيت","باتايا"],"c":0,"d":2},{"q":"ما هي عاصمة ماليزيا؟","a":["بينانغ","كوالالمبور","جوهور","إيبوه"],"c":1,"d":2},{"q":"ما هي عاصمة أفغانستان؟","a":["كابل","قندهار","هرات","مزار شريف"],"c":0,"d":2},{"q":"ما هي عاصمة اليمن؟","a":["عدن","صنعاء","تعز","الحديدة"],"c":1,"d":2},{"q":"ما هي عاصمة الصومال؟","a":["هرجيسا","مقديشو","بوصاصو","كيسمايو"],"c":1,"d":2},{"q":"ما هي عاصمة إثيوبيا؟","a":["أديس أبابا","ديري داوا","غوندر","مقلي"],"c":0,"d":2},{"q":"ما هي عاصمة كينيا؟","a":["مومباسا","نيروبي","كيسومو","ناكوغا"],"c":1,"d":2},{"q":"ما هي عاصمة البحرين؟","a":["المحرق","المنامة","الرفاع","سترة"],"c":1,"d":2},{"q":"ما هي عاصمة عُمان؟","a":["صلالة","مسقط","صحار","نزوى"],"c":1,"d":2},{"q":"ما هي عاصمة كوبا؟","a":["هافانا","سانتياغو دي كوبا","غوانتانامو","ترينيداد"],"c":0,"d":2},{"q":"ما هي عاصمة تشيلي؟","a":["فالبارايسو","سانتياغو","كونسيبسيون","أنتوفاغاستا"],"c":1,"d":2},{"q":"ما هي عاصمة المكسيك؟","a":["غوادالاخارا","مونتيري","مكسيكو سيتي","بويبلا"],"c":2,"d":2},{"q":"ما هو أعلى جبل في أفريقيا؟","a":["جبل كينيا","كليمنجارو","جبل توبقال","جبل رأس داشن"],"c":1,"d":2},{"q":"ما هي أكبر بحيرة في أفريقيا؟","a":["بحيرة تشاد","بحيرة فيكتوريا","بحيرة تنجانيقا","بحيرة ناصر"],"c":1,"d":2},{"q":"ما هو البحر الواقع بين السعودية وإيران؟","a":["البحر الأحمر","الخليج العربي","بحر العرب","بحر عمان"],"c":1,"d":2},{"q":"ما هي أخفض نقطة على سطح الأرض؟","a":["البحر الميت","خندق ماريانا","منخفض القطارة","وادي الموت"],"c":0,"d":2},{"q":"ما هي أكبر صحراء رملية متصلة في العالم؟","a":["الصحراء الكبرى","الربع الخالي","صحراء النفود","صحراء كالاهاري"],"c":1,"d":2},{"q":"ما هي الصحراء التي تمتد بين الصين ومنغوليا؟","a":["صحراء جوبي","صحراء ثار","صحراء كاراكوم","صحراء كيزيل كوم"],"c":0,"d":2},{"q":"في أي محيط تقع جزر المالديف؟","a":["المحيط الأطلسي","المحيط الهندي","المحيط الهادي","المحيط المتجمد الجنوبي"],"c":1,"d":2},{"q":"في أي محيط تقع جزر هاواي؟","a":["المحيط الهادي","المحيط الأطلسي","المحيط الهندي","المحيط المتجمد الشمالي"],"c":0,"d":2},{"q":"ما هي الدولة الأكثر سكانًا في قارة أفريقيا؟","a":["مصر","نيجيريا","إثيوبيا","جنوب أفريقيا"],"c":1,"d":2},{"q":"ما هي الدولة العربية التي تقع في قارتين؟","a":["مصر","المغرب","اليمن","السودان"],"c":0,"d":2},{"q":"أي جزء من مصر يقع في قارة آسيا؟","a":["الدلتا","سيناء","الصعيد","الواحات"],"c":1,"d":2},{"q":"ما هو المضيق الذي يفصل أفريقيا عن أوروبا؟","a":["مضيق البوسفور","مضيق جبل طارق","مضيق هرمز","مضيق باب المندب"],"c":1,"d":2},{"q":"أي دولة تضم أكبر عدد من المسلمين في العالم؟","a":["السعودية","إندونيسيا","باكستان","مصر"],"c":1,"d":2},{"q":"ما هي أكبر مدينة في إندونيسيا؟","a":["سورابايا","جاكرتا","باندونغ","ميدان"],"c":1,"d":2},{"q":"أي نهر يمر في مدينة لندن؟","a":["السين","التايمز","الراين","الدانوب"],"c":1,"d":2},{"q":"في أي محيط تقع جزيرة مدغشقر؟","a":["المحيط الأطلسي","المحيط الهندي","المحيط الهادي","المحيط المتجمد الجنوبي"],"c":1,"d":2},{"q":"ما هي الدولة التي يقع فيها مضيق البوسفور؟","a":["اليونان","تركيا","بلغاريا","رومانيا"],"c":1,"d":2},{"q":"ما هي أكبر جزيرة في أوروبا؟","a":["صقلية","بريطانيا العظمى","أيسلندا","سردينيا"],"c":1,"d":3},{"q":"ما هي أكبر بحيرة في العالم من حيث المساحة؟","a":["بحيرة سوبيريور","بحر قزوين","بحيرة فيكتوريا","بحيرة بايكال"],"c":1,"d":3},{"q":"ما هي الدولة الواقعة في أقصى شمال قارة أفريقيا؟","a":["مصر","تونس","المغرب","ليبيا"],"c":1,"d":3},{"q":"في أي محيط تقع جزر الكناري؟","a":["المحيط الهندي","المحيط الأطلسي","المحيط الهادي","البحر المتوسط"],"c":1,"d":3},{"q":"أي نهر يمر في مدينة روما؟","a":["التيبر","السين","الدانوب","الراين"],"c":0,"d":3},{"q":"ما هو أطول نهر في قارة آسيا؟","a":["اليانغتسي","الجانج","الميكونغ","السند"],"c":0,"d":3},{"q":"ما هي أكبر جزيرة في البحر الكاريبي؟","a":["هايتي","كوبا","جامايكا","بورتوريكو"],"c":1,"d":3},{"q":"ما هو أعلى شلال في العالم؟","a":["شلالات نياغرا","شلالات آنجل","شلالات فيكتوريا","شلالات إجوازو"],"c":1,"d":3},{"q":"ما هو المضيق الذي يربط البحر الأحمر بخليج عدن؟","a":["مضيق هرمز","مضيق باب المندب","مضيق جبل طارق","مضيق ملقا"],"c":1,"d":3},{"q":"ما هي عاصمة موريتانيا؟","a":["نواكشوط","نواذيبو","روصو","كيفة"],"c":0,"d":3},{"q":"ما هي عاصمة بيرو؟","a":["كيتو","ليما","بوغوتا","لا باز"],"c":1,"d":3},{"q":"ما هي عاصمة كولومبيا؟","a":["كاراكاس","بوغوتا","ميديلين","كيورو"],"c":1,"d":3},{"q":"ما هي عاصمة فنزويلا؟","a":["كاراكاس","ماراكايبو","فالنسيا","غوايانا"],"c":0,"d":3},{"q":"ما هي عاصمة غانا؟","a":["لاغوس","أكرا","أبيدجان","لومي"],"c":1,"d":3},{"q":"ما هي عاصمة السنغال؟","a":["بانجول","داكار","باماكو","كوناكري"],"c":1,"d":3},{"q":"ما هي عاصمة نيوزيلندا؟","a":["أوكلاند","ويلينغتون","كرايستشيرش","هاميلتون"],"c":1,"d":3},{"q":"ما هي عاصمة باكستان؟","a":["كراتشي","إسلام آباد","لاهور","بيشاور"],"c":1,"d":3},{"q":"ما هي عاصمة فيتنام؟","a":["هانوي","هو تشي منه","دا نانغ","هوي"],"c":0,"d":3},{"q":"ما هي العاصمة الرسمية لهولندا؟","a":["لاهاي","أمستردام","روتردام","أوتريخت"],"c":1,"d":3},{"q":"ما هي أكبر إمارة في الإمارات من حيث المساحة؟","a":["دبي","أبوظبي","الشارقة","رأس الخيمة"],"c":1,"d":3},{"q":"أي دولة تمتلك أطول ساحل في العالم؟","a":["روسيا","كندا","أستراليا","إندونيسيا"],"c":1,"d":3},{"q":"في أي دولة تقع مدينة تدمر الأثرية؟","a":["العراق","سوريا","الأردن","لبنان"],"c":1,"d":3},{"q":"ما هي المدينة الأثرية الملقبة بـ«المدينة الوردية»؟","a":["البتراء","تدمر","بعلبك","قرطاج"],"c":0,"d":3},{"q":"في أي دولة تقع صحراء النفود الكبير؟","a":["الجزائر","السعودية","ليبيا","مصر"],"c":1,"d":3}]};Object.keys(Q).forEach(function(k){MIL_EXTRA[k]=(MIL_EXTRA[k]||[]).concat(Q[k])})})();

(function(){try{Object.keys(MIL_EXTRA).forEach(function(k){var p=(MIL_BUILTIN||[]).find(function(x){return x.id===(k==='media'?'movies':k)});if(p&&MIL_EXTRA[k]&&MIL_EXTRA[k].length)p.questions=p.questions.concat(MIL_EXTRA[k])})}catch(e){}})();
/* ===== Millionaire vs-computer ladder: 3 categories x 50 levels, boss every 10 ===== */
const ML_CATS=[['football','⚽','كورة'],['movies','🎬','ميديا'],['general','🧠','ثقافة عامة'],['flags','🚩','أعلام الدول']];
let ML={cat:'football',lv:1,q:null,opts:[],lock:true,t:0,end:0,tot:0};
function mlProg(){try{return JSON.parse(localStorage.getItem('isq_mil_lv')||'{}')}catch(e){return {}}}
function mlSaveP(p){try{localStorage.setItem('isq_mil_lv',JSON.stringify(p))}catch(e){}}
function mlBeaten(cat){const p=mlProg();return Math.min(50,+p[cat]||0)}
function mlBoss(lv){return lv%10===0}
function mlDiff(lv){return lv<=10?1:lv<=30?2:3}
function mlBank(cat){const p=(MIL_BUILTIN||[]).find(x=>x.id===cat);return p?p.questions:[]}
function mlLadderHome(){
  milStop();S.mode='mil';
  const p=mlProg(),cat=ML.cat||'football';
  const tabs=ML_CATS.map(function(c){const k=c[0];return `<button class='chip2 ${cat===k?'on':''}' onclick="ML.cat='${k}';mlLadderHome()">${c[1]} ${c[2]} <small dir="ltr">${Math.min(50,+p[k]||0)}/50</small></button>`}).join('');
  const beaten=mlBeaten(cat);
  let tiles='';
  for(let lv=1;lv<=50;lv++){const boss=mlBoss(lv),open=lv<=beaten+1;
    tiles+=`<button class='mlv ${boss?'boss':''} ${open?'':'lk'}' ${open?`onclick="mlStart('${cat}',${lv})"`:'disabled'}>${boss?'👑':''}${lv}</button>`}
  V(`<h1>من سيربح المليون</h1><p class='m'>تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل</p><div class='wrap'>${tabs}</div><div class='mlgrid'>${tiles}</div>${btn('اللعب مع الأصدقاء','milSetup()')}${back('رجوع','milChooser()')}`);
}
const ML_N=8; /* 8 questions per level, one mistake allowed */
function mlPickQs(cat,lv){
  const bank=mlBank(cat)||[],d=mlDiff(lv);
  const dq=q=>([1,2,3].includes(q.d)?q.d:2);
  const exact=shuf(bank.filter(function(q){return dq(q)===d})),other=shuf(bank.filter(function(q){return dq(q)!==d}));
  const out=exact.slice(0,ML_N);let i=0;
  while(out.length<ML_N&&i<other.length)out.push(other[i++]);
  while(out.length<ML_N&&bank.length)out.push(bank[rnd(bank.length)]);
  return shuf(out);
}
function mlStart(cat,lv){
  const qs=mlPickQs(cat,lv);if(!qs.length)return;
  ML={cat:cat,lv:lv,qs:qs,qi:0,wrong:0,q:qs[0],opts:[],lock:false,t:0,end:0,tot:0};
  mlShow();
}
function mlShow(){
  const q=ML.qs[ML.qi],lv=ML.lv,boss=mlBoss(lv),sec=boss?15:20;
  ML.q=q;ML.opts=shuf(q.a.map(function(t,k){return {t:t,ok:k===q.c}}));
  ML.lock=false;
  const vis=q.flag&&FLAGS[q.flag]?`<div class='mfl'><svg viewBox='0 0 90 60' role='img' aria-label='علم دولة'>${FLAGS[q.flag]}</svg></div>`:q.emoji?`<div class='mem'>${esc(q.emoji)}</div>`:'';
  const life=ML.wrong?`<div style='text-align:center;font-weight:800;margin:2px 0 8px;color:#FF8A80'>💔 آخر فرصة</div>`:`<div style='text-align:center;font-weight:800;margin:2px 0 8px;color:#8AE39A'>❤️ غلطة واحدة مسموحة</div>`;
  V(`<div class='mhd'><span class='mpill'>${boss?'👑 زعيم':'مرحلة'} ${lv}/50 · 📝 ${ML.qi+1}/${ML_N}</span><span class='mpill'>🖥️ الكمبيوتر</span></div><div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${sec}</b></div>${life}<div class='mq'>${vis}<p>${esc(q.q)}</p></div><div class='mopts'>${ML.opts.map(function(o,i){return `<button class='mo' id='mo${i}' onclick='mlAns(${i})'><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`}).join('')}</div><div id='msk' style='margin-top:12px;text-align:center'>${lv>mlBeaten(ML.cat)?coinSkipBtn('mlSkip()'):''}</div><div id='mnx' class='mnx'></div>`);
  ML.end=Date.now()+sec*1000;ML.tot=sec*1000;
  if(ML.t)clearInterval(ML.t);
  ML.t=setInterval(mlTick,100);
}
function mlSkip(){
  if(ML.lock)return;
  const cat=ML.cat,lv=ML.lv;
  if(lv<=mlBeaten(cat))return;
  if(!coinSpend(COIN_SKIP))return;
  ML.lock=true;clearInterval(ML.t);
  const p=mlProg();if(lv>(+p[cat]||0)){p[cat]=lv;mlSaveP(p)}
  coinToast('تم تخطي المرحلة '+lv+' ✔');
  if(lv<50)mlStart(cat,lv+1);else mlLadderHome();
}
function mlTick(){
  const left=ML.end-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn');
  if(!bi||ML.lock){clearInterval(ML.t);return}
  bi.style.width=Math.max(0,left/ML.tot*100)+'%';
  const s=Math.max(0,Math.ceil(left/1000));tn.textContent=s;
  if(left<=0){clearInterval(ML.t);mlAns(-1)}
}
function mlAns(i){
  if(ML.lock)return;
  clearInterval(ML.t);ML.lock=true;
  const ok=i>=0&&ML.opts[i].ok;
  ML.opts.forEach(function(o,k){const b=document.getElementById('mo'+k);if(!b)return;b.disabled=true;
    if(o.ok)b.classList.add('ok');else if(k===i)b.classList.add('no');else b.classList.add('dim')});
  const nx=document.getElementById('mnx'),cat=ML.cat,lv=ML.lv,last=ML.qi>=ML_N-1;
  if(!ok)ML.wrong++;
  if(ML.wrong>=2){
    msnd(i<0?'time':'bad');vib([120,60,120]);
    if(nx)nx.innerHTML=`<p class='mfb bad'>${trT('غلطتين — خسرت المرحلة ❌')}</p>`+btn(trT('جرّب تاني'),'mlStart(\''+cat+'\','+lv+')','bl')+btn(trT('المراحل'),'mlLadderHome()');
    return;
  }
  if(ok){msnd('ok');vib(40)}else{msnd(i<0?'time':'bad');vib([120,60,120])}
  if(last){
    const p=mlProg();if(lv>(+p[cat]||0)){p[cat]=lv;mlSaveP(p)}
    const nxt=lv<50?lv+1:0;
    if(nx)nx.innerHTML=`<p class='mfb good'>${trT(ML.wrong?'عدّت المرحلة بغلطة واحدة! 🎉':'عدّت المرحلة! 🎉')}</p>`+(nxt?btn(trT('المرحلة '+nxt),'mlStart(\''+cat+'\','+nxt+')','bl'):`<p class='mfb good'>${trT('خلصت الـ50 مرحلة! 🏆')}</p>`)+btn(trT('المراحل'),'mlLadderHome()');
    return;
  }
  if(nx)nx.innerHTML=`<p class='mfb ${ok?'good':'bad'}'>${trT(ok?'صح ✔':(i<0?'انتهى الوقت! ⏰ — فاضل غلطة واحدة':'غلط ❌ — فاضل غلطة واحدة'))}</p>`+btn(trT('السؤال التالي'),'mlNext()','bl');
}
function mlNext(){if(ML.qi<ML_N-1){ML.qi++;mlShow()}}

/* ===== اللغة / Language ===== */
let LANG4='en';try{const sl=localStorage.getItem('lang');LANG4=(sl==='ar'||sl==='en'||sl==='fr'||sl==='de')?sl:'en'}catch(e){}
let LANG=(LANG4==='ar')?'ar':'en';
/* ===== الإعدادات ===== */
const CFG={sound:true,vib:true,q:'high',anim:'full'};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('cfg')||'{}'))}catch(e){}
try{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')==='light'?'light':'dark')}catch(e){document.documentElement.setAttribute('data-theme','dark')}
const STK={oops:{c:0,b:0},gw:{c:0,b:0}};
try{const x=JSON.parse(localStorage.getItem('streak')||'{}');['oops','gw'].forEach(k=>{if(x[k])Object.assign(STK[k],{c:+x[k].c||0,b:+x[k].b||0})})}catch(e){}
function stkRec(k,win){const s=STK[k],prev=s.c;if(win){s.c++;if(s.c>s.b)s.b=s.c}else s.c=0;try{localStorage.setItem('streak',JSON.stringify(STK))}catch(e){}return{c:s.c,b:s.b,prev,win}}
const stkBadge=k=>`<div class="stk">🔥 سلسلة الانتصارات ضد الكمبيوتر: <b>${STK[k].c}</b> · الأفضل: <b>${STK[k].b}</b></div>`;
const stkMsg=r=>r.win?`🔥 ${r.c} انتصارات متتالية`:(r.prev>0?`انقطعت السلسلة (كانت ${r.prev})`:'ابدأ سلسلة جديدة');
const cfgSave=()=>{try{localStorage.setItem('cfg',JSON.stringify(CFG))}catch(e){}};
function applyCfg(){const c=document.documentElement.classList;if(!c)return;c.toggle('q-low',CFG.q==='low');c.toggle('q-mid',CFG.q==='mid');c.toggle('a-off',CFG.anim==='off');c.toggle('a-lite',CFG.anim==='lite')}
const SOCIAL={tiktok:'https://www.tiktok.com/@imposter_squad?_r=1&_t=ZS-9BdGWYalzMn',facebook:'https://www.facebook.com/share/1HZ45QFBfY/'};
const vib=p=>{if(CFG.vib&&typeof navigator!=='undefined'&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};

/* ===== الكوينز 🪙 ===== */
const COINK='coinsv2';
const coinEnc=n=>{try{return btoa(encodeURIComponent('IS\u2022'+n+'\u2022'+String(n).split('').reverse().join('')))}catch(e){return ''}};
const coinDec=s=>{try{const p=decodeURIComponent(atob(s)).split('\u2022');if(p.length===3&&p[0]==='IS'&&p[1]===p[2].split('').reverse().join('')){const n=parseInt(p[1],10);if(Number.isFinite(n)&&n>=0&&n<=9999999)return n}}catch(e){}return null};
let COINS=0;try{const d=coinDec(localStorage.getItem(COINK)||'');COINS=d===null?Math.max(0,parseInt(localStorage.getItem('coins')||'0',10)||0):d}catch(e){}
const COIN_WIN=10,COIN_ASK=20,COIN_CARD=20,COIN_AD=40,COIN_SKIP=40;
function coinSave(){try{localStorage.setItem(COINK,coinEnc(COINS));localStorage.removeItem('coins')}catch(e){}}
function coinRefresh(){['coinn','coinn2','coinf'].forEach(i=>{const e=document.getElementById(i);if(e)e.textContent=COINS})}
function coinFloat(){try{
  let f=document.getElementById('coinfl');
  if(!f){f=document.createElement('div');f.id='coinfl';f.setAttribute('aria-label','الكوينز');
    f.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);inset-inline-end:12px;z-index:60;background:#F4C542;color:#3B2F47;font-weight:800;font-size:14px;padding:5px 12px;border-radius:999px;box-shadow:0 2px 0 rgba(0,0,0,.25);pointer-events:none';
    f.innerHTML='🪙 <b id="coinf"></b>';document.body.appendChild(f)}
  const own=document.getElementById('coinb')||document.getElementById('coinn2')||document.getElementById('splash')||document.querySelector('.hm-welcome');
  f.style.display=own?'none':'block';coinRefresh();
}catch(e){}}
function coinToast(t){try{const d=document.createElement('div');d.textContent=trT(t);d.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);background:#3B2F47;color:#FFD54A;font-weight:800;padding:10px 18px;border-radius:999px;z-index:99;box-shadow:0 6px 20px rgba(0,0,0,.35);pointer-events:none;font-size:16px;max-width:90vw;text-align:center;transition:opacity .4s';document.body.appendChild(d);setTimeout(()=>{d.style.opacity='0'},1900);setTimeout(()=>d.remove(),2400)}catch(e){}}
function coinAdd(n){COINS=Math.min(9999999,COINS+n);coinSave();coinRefresh();coinToast('+'+n+' 🪙');fbSave();return n}
function coinSpend(n){if(COINS<n){coinToast('محتاج '+n+' كوين 🪙 — معاك '+COINS);return false}COINS-=n;coinSave();coinRefresh();fbSave();return true}
const PZ_OPEN='pz_open',PZ_BUY='pz_buy';
const TESTMODE=/[?&]t=1(&|$)/.test(location.search||'');
async function prizeClaim(kind){
  try{
    if(TESTMODE)return;
    const key=kind==='buy'?PZ_BUY:PZ_OPEN;
    if(localStorage.getItem(key))return;
    const path=kind==='buy'?'first-buy-claim':'first-claim';
    const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
    const to=ctl?setTimeout(()=>{try{ctl.abort()}catch(e){}},4000):null;
    const r=await fetch('https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:ctl?ctl.signal:undefined});
    if(to)clearTimeout(to);
    if(!r||!r.ok)return;
    let d=null;try{d=await r.json()}catch(e){d=null}
    localStorage.setItem(key,'1');
    if(d&&d.claimed){
      coinAdd(600);
      const ar=LANG!=='en';
      coinToast(kind==='buy'
        ?(ar?'🎉 أنت أول واحد في العالم يشتري من المحل! +600 🪙':'🎉 You are the first person in the world to buy from the shop! +600 🪙')
        :(ar?'🎉 أنت أول واحد في العالم يفتح اللعبة! +600 🪙':'🎉 You are the first person in the world to open the game! +600 🪙'));
    }
  }catch(e){}
}
function coinTop(){
  return `<button class="chip2" id="coinb" onclick="shopOpen()" aria-label="الكوينز" style="font-weight:800;background:#F4C542;color:#3B2F47;border-color:#F4C542">🪙 <b id="coinn">${COINS}</b></button>`;
}

/* ===== تسجيل الدخول بجوجل + حفظ الكوينز على أي جهاز (Firebase Auth + Firestore) ===== */
const FB_CFG={apiKey:"AIzaSyAFGhG7g4_MZ0MXZivDMBLYXi0VFqkh-YE",authDomain:"imposter-squad-7f29a.firebaseapp.com",projectId:"imposter-squad-7f29a",storageBucket:"imposter-squad-7f29a.firebasestorage.app",messagingSenderId:"137104694730",appId:"1:137104694730:web:f4cfbd4978ddee993bc333"};
let FB=null,FBAUTH=null,FBDB=null,FBBUSY=false,FBERR='';
const GICON='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.5-4.2 6.6-10.3 6.6-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.6-5.9c-2 1.4-4.7 2.4-7.6 2.4-6.4 0-11.7-3.7-13.6-8.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
function fbUser(){try{return (FBAUTH&&FBAUTH.currentUser)||null}catch(e){return null}}
function fbLoad(tag){return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://www.gstatic.com/firebasejs/10.12.2/'+tag+'.js';sc.async=true;sc.onload=()=>res();sc.onerror=()=>rej(new Error('load '+tag));document.head.appendChild(sc)})}
async function fbReady(){
  if(FB)return FB;
  await fbLoad('firebase-app-compat');
  await fbLoad('firebase-auth-compat');
  await fbLoad('firebase-firestore-compat');
  FB=firebase.initializeApp(FB_CFG);FBAUTH=firebase.auth();FBDB=firebase.firestore();try{FBAUTH.onAuthStateChanged(u=>{fbSync(u)})}catch(e){};return FB;
}
function fbWire(){
  fbReady().then(()=>{FBAUTH.onAuthStateChanged(u=>{fbSync(u)})}).catch(()=>{});
}
function fbMaybe(){try{if(localStorage.getItem('fbw')==='1')fbWire()}catch(e){}}
function inFrame(){try{return window.top!==window.self}catch(e){return true}}
function openStandalone(){try{window.open(SITE_STANDALONE,'_blank','noopener')}catch(e){try{location.href=SITE_STANDALONE}catch(_){}}}
const SITE_STANDALONE='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';
function signInHelp(){
  const en=LANG==='en';
  V(`<h2>${en?'Sign in with Google':'تسجيل الدخول بجوجل'}</h2>
  <p class="m">${en?'Google sign-in does not work inside the game frame. Open the game in its own tab and sign in there — your coins will still be there when you come back.':'تسجيل الدخول بجوجل مش شغال جوه إطار اللعبة. افتح اللعبة في تاب لوحدها وسجّل الدخول هناك — كوينزك هتفضل زي ما هي لما ترجع.'}</p>
  ${btn(en?'Open the game in its own tab':'افتح اللعبة في تاب لوحدها','openStandalone()','bl')}
  ${back(en?'Back':'رجوع','toHome()')}`);
}
async function fbSignIn(){
  if(FBBUSY)return;FBBUSY=true;FBERR='';
  try{
    if(inFrame()){signInHelp();return}
    await fbReady();
    const p=new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({prompt:'select_account'});
    await FBAUTH.signInWithPopup(p);
    try{localStorage.setItem('fbw','1');localStorage.setItem('authpick','google')}catch(e){}
    if(document.querySelector('.hm'))home();
    coinToast(LANG==='en'?'Signed in':'تم تسجيل الدخول');
  }catch(e){
    FBERR=(e&&e.code)||'';
    const msg=String((e&&e.message)||'');
    if(FBERR==='auth/popup-closed-by-user'||FBERR==='auth/cancelled-popup-request')return;
    if(/initial state|sessionStorage|storage-partition|redirect/i.test(msg+FBERR)){signInHelp();return}
    coinToast(LANG==='en'?'Could not sign in right now — try again':'مش قادر أسجل الدخول دلوقتي — جرّب تاني');
  }
  finally{FBBUSY=false}
}
async function fbSignOut(){try{await fbReady();await FBAUTH.signOut()}catch(e){}try{localStorage.removeItem('fbw')}catch(e){}if(document.querySelector('.hm'))home();coinToast('تم تسجيل الخروج')}
async function fbSync(u){
  try{
    if(!u){return}
    const ref=FBDB.collection('users').doc(u.uid);
    const snap=await ref.get();
    const remote=snap.exists?(parseInt(snap.data().coins,10)||0):null;
    if(remote!==null&&remote>COINS){COINS=remote;coinSave();coinRefresh()}
    else if(remote===null||COINS>remote){await ref.set({coins:COINS,name:u.displayName||'',updated:Date.now()},{merge:true})}
    coinFloat();
    if(document.querySelector('.hm'))home();
  }catch(e){}
}
function fbSave(){
  const u=fbUser();if(!u||!FBDB)return;
  try{FBDB.collection('users').doc(u.uid).set({coins:COINS,name:u.displayName||'',updated:Date.now()},{merge:true}).catch(()=>{})}catch(e){}
}

/* ===== شاشة أول زيارة: جوجل أو ضيف ===== */
const AUTHPICK='authpick';
function authPick(){try{return localStorage.getItem(AUTHPICK)||''}catch(e){return ''}}
function setAuthPick(v){try{localStorage.setItem(AUTHPICK,v)}catch(e){}}
function welcome(){
  V.h=1;
  V(`<div class="hm-welcome"><div class="hmw-lang" dir="ltr"><button class="chip2 ${LANG4==='en'?'on':''}" onclick="setLangW('en')">English</button><button class="chip2 ${LANG4==='fr'?'on':''}" onclick="setLangW('fr')">Français</button><button class="chip2 ${LANG4==='de'?'on':''}" onclick="setLangW('de')">Deutsch</button><button class="chip2 ${LANG4==='ar'?'on':''}" onclick="setLangW('ar')">العربية</button></div>
  <div class="hmw-art">${DET}</div><h1>Imposter Squad</h1><p class="m">العب مع صحابك من أي مكان</p>
  <button class="hmw-g" onclick="pickGoogle()">${GICON}<b>المتابعة بجوجل</b></button>
  <button class="hmw-guest" onclick="pickGuest()">العب كضيف</button>
  <p class="m s">الكوينز بتتحفظ على أي جهاز لما تسجل دخول</p></div>`);
  try{const f=document.getElementById('coinfl');if(f)f.style.display='none'}catch(e){}
}
function setLangW(l){LANG4=(l==='ar'||l==='fr'||l==='de'||l==='en')?l:'en';LANG=(LANG4==='ar')?'ar':'en';try{localStorage.setItem('lang',LANG4)}catch(e){}applyDir();welcome()}
function pickGuest(){setAuthPick('guest');home()}
async function pickGoogle(){await fbSignIn();if(fbUser()){setAuthPick('google');home()}}
function acctChip(){
  const u=fbUser();
  if(u)return `<button class="hm-acct on" onclick="acctOpen()" aria-label="الحساب">${u.photoURL?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:'<b>👤</b>'}</button>`;
  return `<button class="hm-acct" onclick="fbSignIn()" aria-label="دخول بجوجل">${GICON}<b>دخول</b></button>`;
}
function acctOpen(){
  const u=fbUser();
  V(`<h2>الحساب</h2>`+(u?`<p style="font-weight:800">${esc(u.displayName||'')}</p><p class="m s">${esc(u.email||'')}</p><p class="m">الكوينز متزامنة: <b>${COINS}</b> 🪙</p>${btn('تسجيل الخروج','fbSignOut()')}`:`<p class="m">سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز</p>${btn('دخول بجوجل','fbSignIn()','bl')}`)+back('رجوع','toHome()'));
}
function coinInfo(){
  V(`<div class='mtro' style='font-size:64px'>🪙</div><h1 id='coinn2'>${COINS}</h1><h2>الكوينز</h2>
  <p class='m'>اكسب <b>${COIN_WIN}</b> كوين مع كل دور تكسبه في أي لعبة</p>
  <p class='m'>وكمان <b>${COIN_WIN}</b> كوين لما تكسب مرحلة في خمّن الشخصية</p>
  <p class='m'>🃏 كارت زيادة في Oops (أوفلاين) · <b>${COIN_CARD}</b> كوين</p>
  <p class='m'>❓ سؤال زيادة في خمّن الشخصية (أوفلاين) · <b>${COIN_ASK}</b> كوين</p>
  <p class='m'>🪙 تخطي أي مرحلة في خمّن الشخصية أو المليون · <b>${COIN_SKIP}</b> كوين</p>
  <p class='m'>🎁 مكافأة دخول يومية 30 كوين</p>
  <p class='m'>📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية</p>
  ${btn('📺 شاهد إعلان واكسب '+COIN_AD+' 🪙','coinAd()','g')}
  ${back('رجوع','toHome()')}`);
}
function coinAd(){adReward('earn_coins',()=>coinAdd(COIN_AD))}

/* ===== coin shop: tap the coin counter to open ===== */
const SHOPK='shop1';
const SHOP_ITEMS=[
 {id:'th_sky',k:'theme',p:120,ar:'ثيم سماوي',en:'Sky theme',v:{blue:'#0EA5E9',navy:'#123A5A'}},
 {id:'th_sunset',k:'theme',p:120,ar:'ثيم غروب',en:'Sunset theme',v:{blue:'#E2572B',navy:'#3B2340'}},
 {id:'th_forest',k:'theme',p:180,ar:'ثيم غابة',en:'Forest theme',v:{blue:'#2E9E4F',navy:'#1E3A2B'}},
 {id:'th_grape',k:'theme',p:225,ar:'ثيم عنبي',en:'Grape theme',v:{blue:'#8B5CF6',navy:'#2E2450'}},
 {id:'th_gold',k:'theme',p:300,ar:'ثيم ذهبي',en:'Gold theme',v:{blue:'#C9962B',navy:'#3A2E12'}},
 {id:'th_neon',k:'theme',p:225,ar:'ثيم نيون',en:'Neon theme',v:{blue:'#00E5FF',navy:'#0B0F2B'}},
 {id:'th_sea',k:'theme',p:180,ar:'ثيم البحر',en:'Sea theme',v:{blue:'#1FA3A3',navy:'#0D2E3A'}},
 {id:'th_newyear',k:'theme',p:240,ar:'ثيم رأس السنة',en:'New Year theme',v:{blue:'#D4AF37',navy:'#1A0E2E',ny:1}},
 {id:'nc_gold',k:'name',p:225,ar:'اسمك بلون ذهبي',en:'Gold name',v:{c:'#F4C542'}},
 {id:'nc_rose',k:'name',p:120,ar:'اسم وردي',en:'Rose name',v:{c:'#FF6FA5'}},
 {id:'nc_mint',k:'name',p:120,ar:'اسم نعناعي',en:'Mint name',v:{c:'#34D399'}},
 {id:'nc_sky',k:'name',p:120,ar:'اسم سماوي',en:'Sky name',v:{c:'#38BDF8'}},
 {id:'nc_violet',k:'name',p:150,ar:'اسم بنفسجي',en:'Violet name',v:{c:'#A78BFA'}},
 {id:'nc_neon',k:'name',p:180,ar:'اسم نيون',en:'Neon name',v:{c:'#00E5FF'}},
 {id:'nc_gold2',k:'name',p:300,ar:'اسم ذهبي لامع',en:'Shiny gold name',v:{c:'#FFD75E'}},
 {id:'fr_gold',k:'frame',p:180,ar:'إطار ذهبي',en:'Gold frame',v:{c:'#F4C542'}},
 {id:'fr_rose',k:'frame',p:135,ar:'إطار وردي',en:'Rose frame',v:{c:'#FF6FA5'}},
 {id:'fr_mint',k:'frame',p:135,ar:'إطار نعناعي',en:'Mint frame',v:{c:'#34D399'}},
 {id:'fr_neon',k:'frame',p:225,ar:'إطار نيون',en:'Neon frame',v:{c:'#00E5FF'}},
 {id:'fr_newyear',k:'frame',p:270,ar:'إطار رأس السنة',en:'New Year frame',v:{c:'#D4AF37'}},
 {id:'cb_night',k:'card',p:120,ar:'ظهر كارت ليلي',en:'Night card back',v:{bg:'#2D3562',fg:'#8FA0FF'}},
 {id:'cb_sand',k:'card',p:120,ar:'ظهر كارت رملي',en:'Sand card back',v:{bg:'#F3E3C3',fg:'#A9803A'}},
 {id:'cb_rose',k:'card',p:150,ar:'ظهر كارت وردي',en:'Rose card back',v:{bg:'#FFD9E6',fg:'#C2557F'}},
 {id:'fx_confetti',k:'fx',p:180,ar:'كونفيتي وقت الفوز',en:'Confetti on win',v:{f:'confetti'}},
 {id:'fx_thunder',k:'fx',p:225,ar:'برق وقت الفوز',en:'Thunder on win',v:{f:'thunder'}},
 {id:'fx_stars',k:'fx',p:270,ar:'نجوم وقت الفوز',en:'Stars on win',v:{f:'stars'}},
 {id:'fx_fireworks',k:'fx',p:300,ar:'ألعاب نارية وقت الفوز',en:'Fireworks on win',v:{f:'fireworks'}},
 {id:'cb_newyear',k:'card',p:210,ar:'ظهر كارت رأس السنة',en:'New Year card back',v:{bg:'#1A0E2E',fg:'#F4C542'}}
];
function shopGet(){let x;try{x=JSON.parse(localStorage.getItem(SHOPK)||'{}')}catch(e){x={}}
  if(!x||typeof x!=='object')x={};x.o=x.o||{};x.eq=x.eq||{};return x}
function shopSave(x){try{localStorage.setItem(SHOPK,JSON.stringify(x))}catch(e){}}
function shopItem(id){return SHOP_ITEMS.find(i=>i.id===id)||null}
function shopEqItem(k){const x=shopGet();return shopItem(x.eq[k]||'')||null}
function shopOwned(id){return !!shopGet().o[id]}
function shopApply(){
  const d=document.documentElement,t=shopEqItem('theme'),n=shopEqItem('name'),f=shopEqItem('frame');
  if(t){d.style.setProperty('--blue',t.v.blue);d.style.setProperty('--navy',t.v.navy)}
  else{d.style.removeProperty('--blue');d.style.removeProperty('--navy')}
  if(n)d.style.setProperty('--nc',n.v.c);else d.style.removeProperty('--nc');
  if(f)d.style.setProperty('--fr',f.v.c);else d.style.removeProperty('--fr');
  try{
    if(t&&t.v&&t.v.ny){d.setAttribute('data-ny','1');if(!document.querySelector('.ny-sky')){var sk=document.createElement('div');sk.className='ny-sky';document.body.appendChild(sk)}}
    else{d.removeAttribute('data-ny');var old=document.querySelector('.ny-sky');if(old)old.remove()}
  }catch(e){}
  myNameTag();
}
function nyCrackle(){
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    for(let i=0;i<5;i++){
      const t0=T+i*0.13+Math.random()*0.05;
      const o=OAC.createOscillator(),g=OAC.createGain();
      o.type='triangle';o.frequency.setValueAtTime(900+Math.random()*700,t0);o.frequency.exponentialRampToValueAtTime(180,t0+0.16);
      g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.06,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.2);
      o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+0.22);
    }
  }catch(e){}
}
function nyOn(){try{const t=shopEqItem('theme');return !!(t&&t.v&&t.v.ny)}catch(e){return false}}
function nyLeft(){
  const now=new Date(),y=now.getFullYear();
  let t=new Date(y+1,0,1,0,0,0);
  if(now.getMonth()===0&&now.getDate()===1)return null;
  const ms=t-now,d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000);
  return {d,h,m};
}
function nySplash(){
  if(!nyOn())return '';
  const en=LANG==='en',r=nyLeft();
  if(!r)return `<div class="ny-splash"><b>🎉 ${en?'Happy New Year!':'كل سنة وأنت طيب!'}</b><small>${en?'New year, new rounds of Imposter Squad':'سنة جديدة وجولات جديدة'}</small></div>`;
  const t=en?`${r.d}d ${r.h}h ${r.m}m`:`${r.d} يوم ${r.h} ساعة ${r.m} دقيقة`;
  return `<div class="ny-splash"><b>🎆 ${en?'New Year in':'رأس السنة بعد'} ${t}</b><small>${en?'Fireworks, confetti and a gold frame are waiting in the shop':'ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل'}</small></div>`;
}
function shopPrev(id){
  const it=shopItem(id);if(!it)return;
  const d=document.documentElement;
  try{
    if(it.k==='theme'){d.style.setProperty('--blue',it.v.blue);d.style.setProperty('--navy',it.v.navy);
      if(it.v.ny){d.setAttribute('data-ny','1');if(!document.querySelector('.ny-sky')){const sk=document.createElement('div');sk.className='ny-sky';document.body.appendChild(sk)}}
      else{d.removeAttribute('data-ny');const o=document.querySelector('.ny-sky');if(o)o.remove()}}
    else if(it.k==='name'){d.style.setProperty('--nc',it.v.c)}
    else if(it.k==='frame'){d.style.setProperty('--fr',it.v.c)}
    else if(it.k==='fx'){const box=document.createElement('div');box.className='winfx winfx-'+it.v.f;let h='';
      if(it.v.f==='fireworks'){const cols=['#F4C542','#FF6FA5','#00E5FF','#FFD75E','#A78BFA'];
        for(let b=0;b<4;b++){const cx=(12+Math.random()*76).toFixed(1),cy=(14+Math.random()*45).toFixed(1),col=cols[b%cols.length];
          for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2,r=60+Math.random()*70;
            h+=`<i style="--c:${col};--d:1.2s;--tx:${(Math.cos(a)*r).toFixed(0)}px;--ty:${(Math.sin(a)*r).toFixed(0)}px;left:${cx}%;top:${cy}%"></i>`}}}
      else if(it.v.f==='confetti'){for(let i=0;i<40;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:1.2s;--c:hsl(${(Math.random()*360)|0} 90% 60%)"></i>`}}
      else if(it.v.f==='stars'){for(let i=0;i<26;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:1.2s;--s:16px">★</i>`}}
      else{h='<b>⚡</b>'}
      box.innerHTML=h;document.body.appendChild(box);setTimeout(()=>{try{box.remove()}catch(e){}},2400);
      if(it.v.f==='fireworks')try{nyCrackle()}catch(e){}}
    else if(it.k==='card'){coinToast((LANG==='en'?'Preview: ':'معاينة: ')+(LANG==='en'?it.en:it.ar))}
  }catch(e){}
  setTimeout(()=>{try{shopApply()}catch(e){}},4000);
}
function winReward(){try{winFx()}catch(e){}coinAdd(COIN_WIN)}
function winFx(){
  let it=null;try{it=shopEqItem('fx')}catch(e){}
  if(!it||!it.v||!it.v.f)return;
  const f=it.v.f;
  const box=document.createElement('div');box.className='winfx winfx-'+f;
  let h='';
  if(f==='confetti'){for(let i=0;i<40;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:${(0.9+Math.random()*1.1).toFixed(2)}s;--t:${(-20-Math.random()*40)|0}deg;--c:hsl(${(Math.random()*360)|0} 90% 60%)"></i>`}}
  else if(f==='stars'){for(let i=0;i<26;i++){h+=`<i style="--x:${(Math.random()*100).toFixed(1)}%;--d:${(0.8+Math.random()*1.2).toFixed(2)}s;--s:${(10+Math.random()*18)|0}px">★</i>`}}
  else if(f==='fireworks'){const cols=['#F4C542','#FF6FA5','#00E5FF','#FFD75E','#A78BFA'];
    for(let b=0;b<4;b++){const cx=(12+Math.random()*76).toFixed(1),cy=(14+Math.random()*45).toFixed(1),col=cols[b%cols.length],dl=(b*0.28).toFixed(2);
      for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2,r=60+Math.random()*70;
        h+=`<i style="--c:${col};--d:${(1.1+Math.random()*0.5).toFixed(2)}s;--tx:${(Math.cos(a)*r).toFixed(0)}px;--ty:${(Math.sin(a)*r).toFixed(0)}px;left:${cx}%;top:${cy}%;animation-delay:${dl}s"></i>`}}
    try{nyCrackle()}catch(e){}
  }
  else{h='<b>⚡</b>'}
  box.innerHTML=h;
  document.body.appendChild(box);
  setTimeout(()=>{try{box.remove()}catch(e){}},2600);
}
function myName(){const u=fbUser();if(u&&u.displayName&&String(u.displayName).trim())return u.displayName;try{const o=olSaved();if(o&&String(o).trim())return String(o)}catch(e){}try{const g=localStorage.getItem('pname');if(g&&String(g).trim())return String(g)}catch(e){}return ''}
function nameTagChip(){
  let n='';try{n=myName()||''}catch(e){}
  n=nmOk(n)||nmLabel();
  let f=null;try{f=shopEqItem('frame')}catch(e){}
  const ring=f?'box-shadow:0 0 0 2px '+f.v.c+';':'';
  return `<span class="chip2 nmchip" style="font-weight:800;${ring}">${esc(String(n).slice(0,12))}</span>`;
}
function shopPreviewName(){try{const n=myName();if(n&&n.trim())return n}catch(e){}
 try{if(typeof olSaved==='function'){const o=olSaved();if(o&&String(o).trim())return String(o)}}catch(e){}
 return LANG==='en'?'Your name':'اسمك'}
/* ===== Catherine note: one-time message shown to specific player names =====
   Edit REXNOTE.names or REXNOTE.text to change who sees it and what it says.
   Set REXNOTE.on=false to switch it off. To show it again on a device,
   clear the isq_rexnote_seen key in localStorage. */
const REXNOTE={on:true,names:['فانتازي','محمد محمد'],text:'Delete the application.',key:'isq_rexnote_seen'};
function rexNoteSeen(){try{const a=JSON.parse(localStorage.getItem(REXNOTE.key)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function rexNoteCheck(){
  try{
    if(!REXNOTE.on)return;
    const n=String(myName()||'').trim();if(!n)return;
    if(REXNOTE.names.map(function(x){return String(x).trim()}).indexOf(n)<0)return;
    if(rexNoteSeen().indexOf(n)>=0)return;
    setTimeout(function(){rexNoteShow(n)},450);
  }catch(e){}
}
function rexNoteShow(n){
  try{
    if(document.getElementById('rexnote'))return;
    const ar=LANG!=='en';
    const d=document.createElement('div');
    d.id='rexnote';d.className='rxn';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    d.innerHTML='<div class="rxnb"><div class="rxnt">'+esc(REXNOTE.text)+'</div><button class="b bl" id="rxnok">'+(ar?'تمام':'OK')+'</button></div>';
    document.body.appendChild(d);
    const done=function(){try{const s=rexNoteSeen();if(s.indexOf(n)<0){s.push(n);localStorage.setItem(REXNOTE.key,JSON.stringify(s))}}catch(e){};try{d.remove()}catch(e){}};
    const ok=d.querySelector('#rxnok');if(ok)ok.onclick=done;
    d.addEventListener('click',function(e){if(e.target===d)done()});
  }catch(e){}
}
function myNameTag(){
  const n=myName();if(!n||!n.trim()||n.trim().length<3)return;
  try{
    const root=document.getElementById('app')||document.body;
    if(!root)return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),hits=[];
    while(w.nextNode()){const t=w.currentNode;if(t.nodeValue&&t.nodeValue.indexOf(n)>-1&&!(t.parentElement&&t.parentElement.classList&&t.parentElement.classList.contains('nc')))hits.push(t)}
    hits.forEach(t=>{
      const parts=t.nodeValue.split(n);if(parts.length<2)return;
      const frag=document.createDocumentFragment();
      parts.forEach((p,i)=>{if(p)frag.appendChild(document.createTextNode(p));if(i<parts.length-1){const sp=document.createElement('span');sp.className='nc';sp.textContent=n;try{if(shopEqItem('frame'))sp.setAttribute('data-fr','1')}catch(e){}frag.appendChild(sp)}});
      t.parentNode.replaceChild(frag,t);
    });
  }catch(e){}
}
function shopBuy(id){
  const it=shopItem(id);if(!it)return;
  const x=shopGet();
  if(x.o[id]){shopEquip(id);return}
  if(!coinSpend(it.p))return;
  x.o[id]=1;x.eq[it.k]=id;shopSave(x);shopApply();obeep(880,.25);setTimeout(()=>prizeClaim('buy'),400);coinToast('🛍️ '+(LANG==='en'?'Bought: ':'اشتريت: ')+(LANG==='en'?it.en:it.ar));
  shopOpen();
}
function shopEquip(id){
  const it=shopItem(id);if(!it)return;
  const x=shopGet();if(!x.o[id])return;
  x.eq[it.k]=x.eq[it.k]===id?'':id;shopSave(x);shopApply();obeep(660,.15);shopOpen();
}
function shopRow(it){
  const en=LANG==='en',x=shopGet(),own=!!x.o[it.id],eq=x.eq[it.k]===it.id;
  const label=en?it.en:it.ar;
  const act=eq?`<button class="b" style="padding:6px 14px;font-size:13px;background:#2E9E4F;color:#fff;border-color:#2E9E4F" onclick="shopEquip('${it.id}')">${en?'equipped ✔ (tap to remove)':'مفعّل ✔ (اضغط عشان تشيله)'}</button>`:own?`<button class="b" style="padding:6px 14px;font-size:13px" onclick="shopEquip('${it.id}')">${en?'equip':'تفعيل'}</button>`:`<button class="b g" style="padding:6px 14px;font-size:13px" onclick="shopBuy('${it.id}')">${it.p} 🪙</button>`;
  return `<div class="dchr" style="align-items:center"><span class="dchn">${label}</span><button class="b" style="padding:6px 10px;font-size:13px;margin-inline-end:6px" onclick="shopPrev('${it.id}')" aria-label="${en?'Preview':'معاينة'}">👁</button>${act}</div>`;
}
function shopOpen(){
  const en=LANG==='en',sec=(k,ic,t)=>`<div class="dchc" style="margin-bottom:12px"><div class="dchh" style="margin-bottom:4px"><span>${ic} ${t}</span></div>${SHOP_ITEMS.filter(i=>i.k===k).map(shopRow).join('')}</div>`;
  V(`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 6px">
    <button class="chip2" onclick="toHome()" aria-label="${en?'Back':'رجوع'}" style="font-size:18px;padding:8px 14px">←</button>
    <div style="text-align:center;line-height:1.15"><b id='coinn2' style="font-size:26px">${COINS} 🪙</b><div class="m s" style="margin-top:2px">${en?'your balance':'رصيدك'}</div></div>
    <span style="width:40px"></span>
  </div>
  <h2 style="margin:6px 0 10px">🛍️ ${en?'Coin shop':'محل الكوينز'}</h2>
  ${storeOn()?`<div class="dchc" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px"><div><div style="font-weight:800;font-size:15px">🪙 ${en?'Need more coins?':'محتاج كوينز أكتر؟'}</div><div class="m s">${en?'Buy a pack in the store':'اشتري باكيت من المتجر'}</div></div><button class="b bl" style="padding:8px 16px;font-size:14px" onclick="storeOpen()">${en?'See packs':'شوف الباكيتات'}</button></div>`:''}
  <div class="dchc" id="dchbox" style="margin-bottom:10px">${dchInner()}</div>
  <div class="dchc" style="margin-bottom:10px;display:flex;align-items:center;gap:12px;justify-content:center">
    <span style="width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--surf);box-shadow:0 0 0 3px var(--fr,transparent);font-size:20px">👤</span>
    <span class="nc" style="font-weight:800;font-size:17px">${esc(shopPreviewName())}</span>
  </div>
  <p class='m s' style='margin-bottom:10px'>${en?'Spend your coins on themes and cosmetics. Tap again to unequip.':'اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.'}</p>
  ${sec('theme','🎨',en?'Themes':'الثيمات')}${sec('name','🔤',en?'Name colors':'ألوان الاسم')}${sec('frame','🖼️',en?'Avatar frames':'إطارات الصورة')}${sec('card','🃏',en?'Card backs (Oops)':'ظهور الكروت (Oops)')}${sec('fx','✨',en?'Win effects':'تأثيرات الفوز')}
  ${btn(en?'How to earn coins':'إزاي أكسب كوينز؟','coinInfo()')}`);
}

/* ===== coin store: buy coins with real money =====
   Nothing here takes money while STORE_LIVE is false: the shop card and the
   store page stay hidden, and the buy buttons are disabled "coming soon".
   Turn STORE_LIVE on only after the payment account is connected and a real
   purchase has been tested end to end. Prices live in STORE_PACKS. */
const STORE_LIVE=false;
const STORE_PACKS=[
  {id:'c200',coins:200,price:50},
  {id:'c450',coins:450,price:100},
  {id:'c1000',coins:1000,price:200},
  {id:'c2200',coins:2200,price:400,tag:1},
  {id:'c5000',coins:5000,price:800}
];
function storeOn(){try{return STORE_LIVE||/[?&]store=1(&|$)/.test(location.search||'')}catch(e){return STORE_LIVE}}
function storePackCard(p){
  const en=LANG==='en';
  const price=en?('EGP '+p.price):(p.price+' ج.م');
  const tag=p.tag?`<span style="position:absolute;inset-inline-end:8px;top:-9px;background:#F4C542;color:#3B2F47;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px">${en?'best value':'أفضل قيمة'}</span>`:'';
  const act=STORE_LIVE
    ?`<button class="b bl" style="padding:8px 12px;font-size:14px;width:100%" onclick="storeBuy('${p.id}')">${en?'Buy':'اشتري'}</button>`
    :`<button class="b" style="padding:8px 12px;font-size:14px;width:100%;opacity:.55;cursor:default" disabled aria-disabled="true">${en?'Coming soon':'قريبًا'}</button>`;
  return `<div class="dchc" style="margin:0;padding:12px 10px;text-align:center;position:relative">${tag}
    <div style="font-size:24px;line-height:1.1">🪙</div>
    <div style="font-weight:800;font-size:21px;margin:2px 0 0">${p.coins.toLocaleString('en-US')}</div>
    <div class="m s" style="margin-bottom:8px">${en?'coins':'كوين'}</div>
    <div style="font-weight:800;font-size:15px;margin-bottom:8px">${price}</div>
    ${act}</div>`;
}
function storeBuy(id){
  /* payment is not connected yet: never grant coins or show a success here */
  if(!STORE_LIVE){coinToast(LANG==='en'?'Buying is not open yet':'الشراء لسه مش مفتوح');return}
  return;
}
function storeOpen(){
  const en=LANG==='en';
  const note=STORE_LIVE?'':
    `<div class="dchc" style="background:#F4C542;border-color:#F4C542;color:#3B2F47;font-weight:800;font-size:14px;line-height:1.6;text-align:center">${en?'Buying is not open yet. Coming very soon.':'الشراء لسه مش مفتوح. قريب جدًا.'}</div>`;
  V(`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 6px">
    <button class="chip2" onclick="shopOpen()" aria-label="${en?'Back':'رجوع'}" style="font-size:18px;padding:8px 14px">←</button>
    <div style="text-align:center;line-height:1.15"><b id='coinn2' style="font-size:26px">${COINS} 🪙</b><div class="m s" style="margin-top:2px">${en?'your balance':'رصيدك'}</div></div>
    <span style="width:40px"></span>
  </div>
  <h2 style="margin:6px 0 4px">🪙 ${en?'More coins':'كوينز أكتر'}</h2>
  <p class="m s" style="margin-bottom:10px">${en?'Pick a pack and the coins land on your account right away.':'اختار باكيت والكوينز بتنزل على حسابك على طول.'}</p>
  ${note}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">${STORE_PACKS.map(storePackCard).join('')}</div>
  <p class="m s">${en?'Coins are saved to the account you are signed in with, and they never expire.':'الكوينز بتتحفظ على الحساب اللي مسجّل بيه، ومش بتنتهي.'}</p>
  ${back(en?'Back to the coin shop':'رجوع لمحل الكوينز','shopOpen()')}`);
}

/* ===== المكافأة اليومية 🎁 ===== */
const DAILYK='dailyb2',COIN_DAILY=30;
const dstr=o=>{const t=new Date();t.setDate(t.getDate()-(o||0));return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
function dailyGet(){try{const x=JSON.parse(localStorage.getItem(DAILYK)||'{}');return{d:String(x.d||''),s:+x.s||0}}catch(e){return{d:'',s:0}}}
function dailyDue(){return dailyGet().d!==dstr(0)}
function dailyNextStreak(){const g=dailyGet();return (g.d===dstr(0)||g.d===dstr(1))?g.s+1:1}
function dailyAmt(){return COIN_DAILY}
function dailyBar(){
  if(!dailyDue())return '';
  const en=LANG==='en',s=dailyNextStreak();
  return `<button class="b g" id="dlyslot" onclick="dailyClaim()" style="background:#F4C542;color:#3B2F47;border-color:#F4C542;font-weight:800;margin-bottom:10px">🎁 ${en?'Daily gift':'مكافأة يومية'}: ${dailyAmt()} 🪙${s>1?` · 🔥 ${s} ${en?'days':'يوم'}`:''}</button>`;
}
function dailyClaim(){
  if(!dailyDue())return;
  const s=dailyNextStreak(),amt=dailyAmt();
  try{localStorage.setItem(DAILYK,JSON.stringify({d:dstr(0),s}))}catch(e){}
  coinAdd(amt);obeep(880,.3);
  try{const el=document.getElementById('dlyslot');if(el)el.remove()}catch(e){}
}

/* ===== daily challenges: 3 challenges, new set every day, reset at local midnight ===== */
const DCHK='dch1';
const DCH_POOL=[
 {id:'imp',type:'imp',goal:3,coin:25,ar:'العب 3 جولات إمبوستر',en:'Play 3 Imposter rounds'},
 {id:'bomb',type:'bomb',goal:3,coin:20,ar:'العب 3 جولات قنبلة',en:'Play 3 Bomb rounds'},
 {id:'gw',type:'gw_win',goal:2,coin:30,ar:'اكسب جولتين خمّن الشخصية',en:'Win 2 Guess the Character rounds'},
 {id:'oops',type:'oops_win',goal:2,coin:30,ar:'اكسب جولتين Oops',en:'Win 2 Oops rounds'},
 {id:'mil',type:'mil_win',goal:1,coin:25,ar:'اكسب جولة المليون',en:'Win a Millionaire round'},
 {id:'online',type:'online',goal:1,coin:40,ar:'اكسب جولة أونلاين',en:'Win an online round'},
 {id:'ask',type:'ask',goal:2,coin:10,ar:'اسأل كاثرين سؤالين',en:'Ask Catherine 2 questions'}
];
function dchSeed(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h||1}
function dchToday(){
  const pool=DCH_POOL.slice(),pick=[];let s=dchSeed(dstr(0));
  while(pick.length<3&&pool.length){s=(s*1103515245+12345)>>>0;pick.push(pool.splice(s%pool.length,1)[0])}
  return pick;
}
function dchGet(){let x;try{x=JSON.parse(localStorage.getItem(DCHK)||'{}')}catch(e){x={}}
  if(!x||x.d!==dstr(0))x={d:dstr(0),p:{},c:{}};
  return x;
}
function dchSave(x){try{localStorage.setItem(DCHK,JSON.stringify(x))}catch(e){}}
function dchAdd(type){
  const x=dchGet();let hit=false;
  dchToday().forEach(c=>{
    if(c.type!==type||x.c[c.id])return;
    const cur=+x.p[c.id]||0;if(cur>=c.goal)return;
    x.p[c.id]=cur+1;hit=true;
    if(x.p[c.id]>=c.goal){x.c[c.id]=1;
      setTimeout(()=>{coinAdd(c.coin);coinToast('🎯 '+(LANG==='en'?'Challenge done: ':'تحدي مكتمل: ')+(LANG==='en'?c.en:c.ar)+' +'+c.coin+' 🪙')},350)}
  });
  if(hit){dchSave(x);dchRender()}
}
function dchInner(){
  const x=dchGet(),en=LANG==='en';
  return `<div class="dchh"><span>🎯 ${en?'Today challenges':'تحديات اليوم'}</span><small>${en?'new set every day':'بتتغير كل يوم'}</small></div>`+
   dchToday().map(c=>{const v=Math.min(c.goal,+x.p[c.id]||0),done=!!x.c[c.id];
     return `<div class="dchr"><span class="dchn">${done?'✅':(v>0?'🔸':'▫️')} ${esc(en?c.en:c.ar)}</span><span class="dchp">${done?(en?'done':'خلص'):v+'/'+c.goal} · +${c.coin} 🪙</span></div>`}).join('');
}
function dchRender(){const e=document.getElementById('dchbox');if(e)e.innerHTML=dchInner()}
function dchCard(){return `<div class="dchc" id="dchbox">${dchInner()}</div>`}

/* ===== إعلانات H5 Games Ads (إعلانات المكافأة) =====
   حط الـ Publisher ID بتاعك في ADS.client. ADS.test=true لوضع التجربة (شيله قبل النشر). */
const ADS={client:'ca-pub-8682422749659743',test:false,busy:false};
let ADGAME=false;
function adSlotSync(){try{const s=document.getElementById('ad-slot-bottom');if(!s)return;const show=!ADGAME&&!ADS.hid;s.style.display=show?'':'none';s.setAttribute('data-hid',show?'0':'1')}catch(e){}}
function adFill(){try{const s=document.getElementById('ad-slot-bottom');if(!s)return;const o=s.querySelector('ins.adsbygoogle');if(o){const n=o.cloneNode(false);n.removeAttribute('data-ad-status');o.parentNode.replaceChild(n,o)};(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}}
window.adsbygoogle=window.adsbygoogle||[];
window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o)};
ADS.ready=!/X{6,}/.test(ADS.client);
(function(){try{
  if(!ADS.ready||document.querySelector('script[data-ad-client],script[src*="adsbygoogle.js"]'))return;
  const s=document.createElement('script');s.async=true;s.setAttribute('data-ad-client',ADS.client);
  if(ADS.test)s.setAttribute('data-adbreak-test','on');
  s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
  document.head.appendChild(s);
}catch(e){}})();
try{adConfig({preloadAdBreaks:'on',sound:CFG.sound?'on':'off'})}catch(e){}
function adReward(name,onReward){
  if(ADS.busy)return;
  if(!ADS.ready){coinToast('الإعلانات مش متفعّلة');return}
  ADS.busy=true;
  let shown=false,viewed=false,dismissed=false,done=false,paid=false,snd=CFG.sound;
  const end=()=>{done=true;ADS.busy=false;clearTimeout(w);CFG.sound=snd};
  /* long safety net only: it releases the button and never pays without adViewed */
  const w=setTimeout(()=>{if(!done){end();coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}},120000);
  try{
    adBreak({
      type:'reward',name:name,
      beforeAd:()=>{shown=true;snd=CFG.sound;CFG.sound=false},
      afterAd:()=>{CFG.sound=snd},
      beforeReward:show=>{show()},
      adDismissed:()=>{dismissed=true},
      adViewed:()=>{viewed=true;if(!paid){paid=true;try{onReward()}catch(e){}}},
      adBreakDone:()=>{
        if(done)return;end();
        if(!paid){if(dismissed)coinToast('لازم تكمّل الإعلان للآخر عشان تاخد المكافأة');else coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}
      }
    });
  }catch(e){end();coinToast('الإعلانات مش متاحة دلوقتي، جرّب بعد شوية')}
}
const EN={
'من سيربح المليون':'Who Wants to Be a Millionaire','المليون':'Millionaire','جاوب صح، اجمع أكتر، واوصل للمليون!':'Answer right, earn more, and reach the million!','المواضيع':'Topics','الصعوبة':'Difficulty','عدد الأسئلة لكل لاعب':'Questions per player','📈 متدرج (من عادي لاكستريم)':'📈 Ladder (normal to extreme)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Hard','🔴 اكستريم':'🔴 Extreme','ثقافة عامة':'General knowledge','كورة':'Football','أعلام الدول':'Country flags','أضف لاعب واحد على الأقل':'Add at least one player','جاهز':'Ready','التالي':'Next','النتيجة النهائية':'Final results','إجابة صحيحة!':'Correct!','إجابة غلط':'Wrong answer','انتهى الوقت!':"Time's up!",'خمّن الدولة من العلم':'Guess the country from the flag','محدش جاوب صح المرة دي':'Nobody got one right this time','فازوا!':'win!','فاز!':'wins!','تغيير الإعدادات':'Change settings','أعطِ الهاتف إلى':'Hand the phone to',
'في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'On your turn draw a card, then tap the glowing pawn you want to move. If only one move is possible it plays by itself.',
'اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!':"Pick a character, ask about your opponent's character, and flip away the faces that don't match. First to guess it wins!",
'اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!':"Draw cards and move your pawns around the board. Send opponents' pawns home. First to get every pawn into the castle wins!",
'الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت':"Slides: land on the first tile of a slide that isn't your color and you slide to its end; any pawn on it goes home",
'بدّل مكان بيدقك مع بيدق لخصم على المسار':"Swap your pawn's place with an opponent's pawn on the track",
'اختار بيدقًا لخصم على المسار وارجّعه للبيت':"Pick an opponent's pawn on the track and send it home",
'لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.':"Landing on an opponent's pawn sends it home. You can't land on your own pawn, and pawns in the lane and castle are safe.",
'البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'A pawn goes one lap around the board, then enters its colored castle lane',
'ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'then the castle. You must reach the castle with the exact count.',
'استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.':"Use the answers to remove characters that don't match.",
'تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Move forward, or bring a pawn out of home to the start tile',
'بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار':"Swap your pawn with an opponent's pawn, both on the track",
'لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'If no move is possible with the card, the turn passes automatically.',
'أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'First to bring all three pawns to the castle wins.',
'اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.':"Ask questions to learn your opponent's character traits.",
'اضغط على الشخصية اللي تظن إنها شخصية خصمك':"Tap the character you think is your opponent's",
'أعطِ الموبايل له، وما حدش يبص على الشاشة':"Hand the phone over and don't peek at the screen",
'اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Pick one or more types, or Random for all types',
'أول واحد يخمّن شخصية خصمه يكسب اللعبة.':"First to guess the opponent's character wins.",
'تقدّم بأي بيدق على المسار أو في الممر':'Move any pawn on the track or in the lane',
'اسأل سؤال عشان تعرف مواصفات شخصية خصمك':"Ask a question to learn your opponent's traits",
'لو مقفول: الامبوستر بيشوف':'If off: the imposter sees',
'اضغط على القنبلة لتمريرها للي بعدك':'Tap the bomb to pass it on',
'اللاعب التاني يبعد عينه عن الشاشة':'The other player looks away',
'اتكشف بالتصويت':'Caught by the vote','نجا من التصويت':'Survived the vote',
'تلعبوا بالتناوب مع عقارب الساعة.':'Take turns clockwise.',
'رجّع بيدق لخصم من المسار للبيت':"Send an opponent's pawn from the track home",
'لا توجد حركة متاحة بهذا الكارت':'No move available with this card',
'اختار شخصيتك في بداية اللعبة.':'Choose your character at the start of the game.',
'اضغط على الكروت في المنتصف':'Tap the cards in the middle',
'أو أخرج بيدقًا من البيت':'or bring a pawn out of home',
'ارجع للخلف ببيدق على المسار':'Move back with a pawn on the track',
'للخلف ببيدق على المسار':'back with a pawn on the track',
'مش من البيت ولا الممر':'not from home or the lane',
'الامبوستر ياخد كلمة مختلفة':'The imposter gets a different word',
'الامبوستر نجا من التصويت':'The imposter survived the vote',
'كام كمبيوتر ضدك؟':'How many computers?','كام لاعب؟':'How many players?',
'اذكر لاعب في الدوري الإيطالي':'Name a Serie A player','اذكر نادي في الدوري الإسباني':'Name a La Liga club','اذكر دولة فازت بكأس العالم':'Name a World Cup winner','اذكر نادي في الدوري المصري':'Name an Egyptian league club','اذكر ماركة مشروبات غازية':'Name a soft drink brand','اذكر أكلة بتتعمل بالأرز':'Name a dish made with rice','اذكر فيلم له أجزاء كتير':'Name a movie with many sequels','اذكر لاعب في ريال مدريد':'Name a Real Madrid player','اذكر فيلم كوميدي مصري':'Name an Egyptian comedy','اذكر مطعم وجبات سريعة':'Name a fast food restaurant','اذكر فيلم لأحمد حلمي':'Name an Ahmed Helmy movie','اذكر لاعب بيلبس رقم':'Name a player who wears number','اذكر فيلم أنيميشن':'Name an animated movie','اذكر فيلم رومانسي':'Name a romantic movie','اذكر لاعب برازيلي':'Name a Brazilian player','اذكر مسلسل رمضاني':'Name a Ramadan series','اذكر نادي إنجليزي':'Name an English club','اذكر أكلة بتتشوى':'Name a grilled dish','اذكر شخصية كرتون':'Name a cartoon character','اذكر ممثل أمريكي':'Name an American actor','اذكر ممثلة مصرية':'Name an Egyptian actress','اذكر أكلة مصرية':'Name an Egyptian dish','اذكر فاكهة صيفي':'Name a summer fruit','اذكر مخرج مشهور':'Name a famous director','اذكر مدرب مشهور':'Name a famous coach','اذكر ملعب مشهور':'Name a famous stadium','اذكر نوع حلويات':'Name a type of dessert','اذكر نوع مكرونة':'Name a type of pasta','اذكر أكلة شارع':'Name a street food','اذكر حارس مرمى':'Name a goalkeeper','اذكر خضار ورقي':'Name a leafy vegetable','اذكر فيلم أكشن':'Name an action movie','اذكر لاعب مصري':'Name an Egyptian player','اذكر فيلم رعب':'Name a horror movie','اذكر نوع جبنة':'Name a type of cheese','اذكر نوع عصير':'Name a type of juice',
'لاعب جديد':'New player','تعديل الاسم':'Edit name','الامبوستر يختار الكلمة':'The imposter picks the word','محتاج لاعبين على الأقل':'Need at least two players','لاعبين على الأقل':'players at least','محتاج':'Need',
'الكمبيوتر':'Computer','كمبيوتر':'Computer','الامبوستر عرف الكلمة':'The imposter got the word','الامبوستر مخمّنش صح':'The imposter guessed wrong','كلمة الامبوستر كانت:':"The imposter's word was:",'اختار أنواع الأسئلة':'Choose question types','أعطِ الموبايل للاعب':'Hand the phone to player','صعبة، غيّر السؤال':'Too hard, change it','وأرجع بيدقًا للبيت':'and sent a pawn home','اكتب الاسم الأول':'Enter a name first','حركة واحدة متاحة':'only one move available','الكمبيوتر بيفكر…':'The computer is thinking…','بيادق في «البيت»':'pawns in "Home"','ودخل ممر القلعة':'and entered the castle lane','أعطِ الهاتف إلى':'Hand the phone to','ابدأ بسحب كارت':'Start by drawing a card','الاسم ده موجود':'Name already exists','إخفاء والتالي':'Hide & next','اختار شخصيتك':'Choose your character','القطرة الملونة':'the colored drop','الصوت: شغال':'Sound: on','الصوت: مقفول':'Sound: off','القنبلة فرقعت!':'The bomb exploded!','الكمبيوتر سأل:':'The computer asked:','رجوع للرئيسية':'Back to home','سحبت':'drew','سحب':'drew','اختار شخصيتك!':'Choose your character!','تأكيد التخمين':'Confirm guess','تبديل':'Swap','ضربة':'Hit','عدد اللاعبين':'Number of players','إعادة اللعب':'Play again','ابدأ اللعبة':'Start game','الامبوستر هو':'The imposter is','تغيير الفئة':'Change category','خانة واحدة':'1 tile','خانتين':'2 tiles','خانات':'tiles','خانة':'tiles','خمّن الشخصية':'Guess Who','دورك':'Your turn','دور':'Turn:','شاكك في مين؟':'Who do you suspect?','وبدّل المكان':'and swapped places','إنهاء الدور':'End turn','اختار الفئة':'Choose a category','اعرض كلمتي':'Show my word','الدور على':'Turn:','اللي اتخمّن':'Guessed','كسبت':'won','كسب':'won','ونزل زحليقة':'and took a slide','ووصل القلعة':'and reached the castle','اسم اللاعب':'Player name','الإعدادات':'Settings','موسيقى الخلفية':'Background music','الموسيقى':'Music','العب تاني':'Play again','تخمّن إنها':'Guess it is','خانات آمنة':'safe tiles','خصمك اختار':'Opponent chose','سوبر ماركت':'Supermarket','فزت':'won','فاز':'won','كرة القدم':'Football','كل الأنواع':'all types','لاعب جديد':'New player','التصويت ·':'Voting ·','بأي بيدق':'with any pawn','تخمين غلط':'wrong guess','حتى بيدقك':'even yours','دور جديد':'New round','أنت برّه':'You are out','السعودية':'Saudi Arabia','القائمة':'Menu','اللاعبين':'Players','تخمين صح':'correct guess','كيف تلعب':'How to play','لكل لاعب':'Each player has','أفلام':'Movies','أكلات':'Food','إسبانيا':'Spain','إيطاليا':'Italy','الأحمر':'Red','الأخضر':'Green','الأزرق':'Blue','الأصفر':'Yellow','التالي':'Next','العب ضد':'Play vs','القنبلة':'Bomb','الكلمة:':'Word:','تقدّم':'Move','حيوانات':'Animals','عشوائي':'Random','لاعبين':'players','للخلف':'Back','أمريكا':'USA','ارجع':'Move back','السؤال':'Question','الفئة:':'Category:','الكروت':'Cards','اللاعب':'Player','النقاط':'Points','تعديل':'Edit','عشوائي':'Random','لاعب':'Player','مستشفى':'Hospital','موسيقي':'Musician','أماكن':'Places','أنت':'You','إغلاق':'Close','إلغاء':'Cancel','الصين':'China','العب':'Play','الهند':'India','بيتزا':'Pizza','تأكيد':'Confirm','تمام!':'Done!','تمام':'OK','جاهز':'Ready','خسران':'loses','خمّنت':'You guessed','دلفين':'Dolphin','زرافة':'Giraffe','سوريا':'Syria','شخصية':'character','فرنسا':'France','كافيه':'Cafe','محامي':'Lawyer','مدرسة':'School','مهندس':'Engineer','ميكس':'Mix','نودلز':'Noodles','وظائف':'Jobs','أيوه':'Yes','اسأل':'Ask','برجر':'Burger','حصان':'Horse','حفظ':'Save','خروج':'Exit','خمّن':'Guess','رجوع':'Back','سوشي':'Sushi','شاطئ':'Beach','شرطي':'Police officer','صديق':'a friend','طباخ':'Chef','طبيب':'Doctor','طيار':'Pilot','فندق':'Hotel','كشري':'Koshary','لوحة':'board','مدرس':'Teacher','مطار':'Airport','أسد':'Lion','أكل':'Food','بن':'Ben','تم':'Done','حذف':'Delete','خطأ':'Wrong','دول':'Countries','فيل':'Elephant','قطة':'Cat','كلب':'Dog','مصر':'Egypt','مول':'Mall','نمر':'Tiger','لا':'No','من':'of','اضغط عشان تبدأ':'Tap to start','في':'in',
'ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar',
'لون البشرة':'Skin tone','الجنس':'Gender','لون العين':'Eye color','إكسسوارات':'Accessories','طول الشعر':'Hair length','لون الشعر':'Hair color','اللحية':'Facial hair','فاتح':'Light','وسط':'Medium','غامق':'Dark','ولد':'Boy','بنت':'Girl','بني':'Brown','أزرق':'Blue','أخضر':'Green','نظارة':'Glasses','قبعة':'Hat','حلق':'Earrings','لا يوجد':'None','أصلع':'Bald','قصير':'Short','طويل':'Long','أسود':'Black','أشقر':'Blonde','أحمر':'Red','رمادي':'Gray','شنب':'Mustache','لحية':'Beard',
'اختار':'Choose','اختار شخصيتك:':'Choose your character:','اسأل أسئلة':'Ask questions','كام':'How many','تحتاج':'Need','على الأقل':'at least','ضدك':'against you','اللي':'that','الشخصية':'character','أنت +':'You +','خصمك':'opponent','الدور':'turn','الدور على:':'Turn:','دور ':'Turn:'
};
Object.assign(EN,{'ورجع للبيت 🏠':'and went back home 🏠','ولو عدّى البداية بيرجع للبيت':'if it passes the start it goes back home','الوضع الداكن':'Dark mode','سأل:':'asked:','المستوى':'Level','اختار المستوى':'Choose level','عادي':'Normal','صعب':'Hard','اكستريم':'Extreme','دور الكمبيوتر':"Computer's turn",'الكمبيوتر بيفكر…':'Computer is thinking…','الكمبيوتر بيخمّن…':'Computer is guessing…','الكمبيوتر بيسأل:':'Computer asks:','الكمبيوتر بيشيل الشخصيات المستبعدة…':'Computer is eliminating characters…','الكمبيوتر خلّص دوره':'Computer finished its turn'});
delete EN['دور '];delete EN['الدور على:'];delete EN['اختار شخصيتك:'];
Object.assign(EN,{'الجودة (الدقة)':'Quality (Resolution)','الحركة (الفريمات)':'Motion (Frames)','الصوت':'Sound','الاهتزاز':'Vibration','شغال':'On','مقفول':'Off','عالية':'High','متوسطة':'Medium','منخفضة':'Low','كاملة · 60':'Full · 60','خفيفة · 30':'Light · 30','بدون':'None','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'Vibration only works on phones that support it. Low quality and light motion save battery and run smoother on weak devices.'});
Object.assign(EN,{'تابعنا':'Follow us','تيك توك':'TikTok','فيسبوك':'Facebook'});
Object.assign(EN,{'سلسلة الانتصارات ضد الكمبيوتر':'Win streak vs Computer','الأفضل':'Best','انتصارات متتالية':'wins in a row','انقطعت السلسلة':'Streak broken','ابدأ سلسلة جديدة':'Start a new streak'});
Object.assign(EN,{'اختار الوضع':'Choose mode','المراحل':'Levels','مرحلة':'levels','كلاسيك':'Classic','المرحلة':'Level','زعيم المرحلة':'Boss level','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Beat a level to unlock the next one','مبتدئ':'Beginner','متوسط':'Intermediate','محترف':'Pro','خبير':'Expert','أسطورة':'Legend','الزعيم بيبدأ بميزة':'The boss starts with an advantage','الكمبيوتر بيبدأ بميزة':'The computer starts with an advantage','شخصيات مستبعدة من البداية':'characters already ruled out','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'The boss never slips up and guesses as soon as it is sure','ابدأ':'Start','المرحلة التالية':'Next level','حاول تاني':'Try again','هزمت الزعيم!':'You beat the boss!','خلصت كل المراحل!':'You beat all the levels!','فتحت المرحلة':'You unlocked level','خلصت':'completed'});
Object.assign(EN,{'🎁 مكافأة يومية:':'🎁 Daily bonus:','🎁 مكافأة دخول يومية 30 كوين':'🎁 Daily login bonus: 30 coins',' يوم':' day','📺 شاهد إعلان واكسب':'📺 Watch an ad and earn','الكوينز':'Coins','كوين':'coins','معاك':'you have','اكسب':'Earn','وكمان':'Plus','مع كل دور تكسبه في أي لعبة':'for every round you win in any game','لما تكسب مرحلة في خمّن الشخصية':'when you win a level in Guess the Character','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Extra card in Oops (offline)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Extra question in Guess the Character (offline)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Watch an ad to skip a level in Guess the Character','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Watch an ad to skip this level','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Ads are not available right now, try again later','الإعلانات مش متفعّلة':'Ads are not enabled','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Watch the whole ad to get the reward','تم تخطي المرحلة':'Skipped level','🪙 كارت زيادة':'🪙 Extra card','🪙 سؤال زيادة':'🪙 Extra question','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Extra card active — you will draw another card after this one','🃏 اسحب كارت الزيادة':'🃏 Draw your extra card','كارت زيادة! اسحب كارت تاني':'Extra card! Draw again'});
Object.assign(EN,{'أونلاين':'Online','العب الامبوستر مع صحابك من أي مكان':'Play Imposter with friends from anywhere','اسمك':'Your name','إنشاء غرفة':'Create room','أو انضم لغرفة':'or join a room','كود الغرفة':'Room code','انضم':'Join','اكتب اسمك الأول':'Enter your name first','اكتب كود الغرفة (5 حروف)':'Enter the 5-character room code','بيتم إنشاء الغرفة…':'Creating room…','بيتم الاتصال…':'Connecting…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Cannot reach the server — check your internet','الغرفة مش موجودة أو مفيش اتصال':'Room not found or no connection','الغرفة مش موجودة':'Room not found','اللعبة بدأت بالفعل':'The game has already started','الغرفة مليانة':'The room is full','انقطع الاتصال':'Disconnected','غرفة':'Room','لاعبين':'players','📋 نسخ الرابط':'📋 Copy link','تم نسخ الرابط ✔':'Link copied ✔','(أنت)':'(you)','مستني الهوست يبدأ التصويت':'Waiting for the host to start voting','مستني الهوست':'Waiting for the host','مستني الباقي…':'Waiting for the others…','جاهز ✔':'Ready ✔','إخفاء':'Hide','يسأل':'asks','ابدأ التصويت':'Start voting','اتصوّت ✔ — مستني الباقي':'Vote cast ✔ — waiting for the others','مستني':'Waiting for','يختار الكلمة':'to pick the word','الامبوستر نجا من التصويت':'The imposter survived the vote','الامبوستر كان:':'The imposter was:','رجوع للوبي':'Back to lobby','إلغاء الجولة':'Cancel round','الامبوستر خرج من الغرفة — الجولة اتلغت':'The imposter left the room — round cancelled','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Fewer than 3 players — round cancelled','شارك الكود مع صحابك':'Share the code with your friends','الهوست بيختار الفئة':'The host picks the category','الامبوستر هو':'The imposter is'});
Object.assign(EN,{'لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'The group spy game for your crew (Imposter Squad): play online or on the same phone, free with no download, and enjoy Bomb, Guess the Character and Millionaire with your friends.'});
Object.assign(EN,{'الإمبوستر':'the Imposter'});
Object.assign(EN,{'العب مع صحابك من أي مكان':'Play with friends from anywhere','اللعبة':'Game','اللعبة:':'Game:','العب مع صديق':'Play with a friend','على نفس الجهاز':'On the same device','عدد الأسئلة':'Number of questions','لاعب خرج — اللعبة اتلغت':'A player left — game cancelled','تأكيد التخمين':'Confirm guess','جاوبوا':'answered','اختار شخصيتك':'Choose your character'});
Object.assign(EN,{'دخول':'Sign in','تسجيل الخروج':'Sign out','الحساب':'Account','الكوينز متزامنة':'Coins synced','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Sign in with Google so your coins follow you to any device','دخول بجوجل':'Sign in with Google','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Could not sign in right now — try again','تم تسجيل الدخول':'Signed in','تم تسجيل الخروج':'Signed out'});
Object.assign(EN,{'المتابعة بجوجل':'Continue with Google','العب كضيف':'Play as guest','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Your coins follow you to any device when you sign in'});
Object.assign(EN,{'تسريحة الشعر':'Hair style','كيرلي':'Curly','كعكة':'Bun','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','كمبيوتر':'Computer','مساعدة':'Help','اسأل عن اللعبة…':'Ask about the game…','أرسل':'Send','الجديد':'News','الإشعارات':'Notifications','مفيش إشعارات جديدة 🎉':'No new notifications 🎉','بقى أونلاين 🟢':'is online 🟢','إيه الجديد':'What is new','🔔 الإشعارات':'🔔 Notifications','مساعد اللعبة':'Game helper','يجاوب عن اللعبة بس':'Answers about the game only','رسائل جديدة':'New messages'});
Object.assign(EN,{'كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Ask me about the game or anything else','رسالة صوتية':'Voice message','ابعت لصحابك':'Send to your friends'});
Object.assign(EN,{'مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Could not reach the host. Your network is probably blocking the direct connection between the devices. Try the same Wi-Fi or another network (still trying…)','لسه بيحاول يتصل بصاحب الغرفة…':'Still trying to reach the host…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Room not found. Check the code and make sure the host is still in the room'});
const FRM={'من سيربح المليون':'Qui veut gagner des millions','المليون':'Le Million','جاوب صح، اجمع أكتر، واوصل للمليون!':'Réponds juste, gagne plus, et atteins le million !','المواضيع':'Thèmes','الصعوبة':'Difficulté','عدد الأسئلة لكل لاعب':'Questions par joueur','📈 متدرج (من عادي لاكستريم)':'📈 Progressif (normal à extrême)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Difficile','🔴 اكستريم':'🔴 Extrême','ثقافة عامة':'Culture générale','كورة':'Football','أعلام الدول':'Drapeaux','أضف لاعب واحد على الأقل':'Ajoute au moins un joueur','جاهز':'Prêt','التالي':'Suivant','النتيجة النهائية':'Résultats finaux','إجابة صحيحة!':'Bonne réponse !','إجابة غلط':'Mauvaise réponse','خمّن الدولة من العلم':'Devine le pays d\'après le drapeau','محدش جاوب صح المرة دي':'Personne n\'a trouvé cette fois','فازوا!':'gagnent !','فاز!':'gagne !','تغيير الإعدادات':'Changer les réglages','أعطِ الهاتف إلى':'Passe le téléphone à','في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'À ton tour, tire une carte, puis touche le pion allumé que tu veux déplacer. S\'il n\'y a qu\'un seul coup possible, il se joue tout seul.','البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'Un pion fait un tour du plateau, puis entre dans l\'allée colorée de son château','ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'puis le château. Il faut atteindre le château avec le compte exact.','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Avance, ou sors un pion de la maison vers la case de départ','لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'Si aucun coup n\'est possible avec la carte, le tour passe automatiquement.','أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'Le premier à amener ses trois pions au château gagne.','اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Choisis un ou plusieurs types, ou Aléatoire pour tous','تقدّم بأي بيدق على المسار أو في الممر':'Avance avec n\'importe quel pion sur la piste ou dans l\'allée','لو مقفول: الامبوستر بيشوف':'Si c\'est coupé : l\'imposteur voit','اضغط على القنبلة لتمريرها للي بعدك':'Touche la bombe pour la passer au suivant','اللاعب التاني يبعد عينه عن الشاشة':'L\'autre joueur détourne les yeux','اتكشف بالتصويت':'Démasqué au vote','نجا من التصويت':'A survécu au vote','تلعبوا بالتناوب مع عقارب الساعة.':'Vous jouez chacun votre tour dans le sens des aiguilles d\'une montre.','لا توجد حركة متاحة بهذا الكارت':'Aucun coup possible avec cette carte','اختار شخصيتك في بداية اللعبة.':'Choisis ton personnage au début de la partie.','اضغط على الكروت في المنتصف':'Touche les cartes au milieu','أو أخرج بيدقًا من البيت':'ou sors un pion de la maison','ارجع للخلف ببيدق على المسار':'Recule avec un pion sur la piste','للخلف ببيدق على المسار':'en arrière avec un pion sur la piste','مش من البيت ولا الممر':'ni de la maison ni de l\'allée','الامبوستر ياخد كلمة مختلفة':'L\'imposteur reçoit un mot différent','الامبوستر نجا من التصويت':'L\'imposteur a survécu au vote','كام كمبيوتر ضدك؟':'Combien d\'ordinateurs ?','كام لاعب؟':'Combien de joueurs ?','اذكر لاعب في الدوري الإيطالي':'Cite un joueur de Serie A','اذكر نادي في الدوري الإسباني':'Cite un club de Liga','اذكر دولة فازت بكأس العالم':'Cite un pays qui a gagné la Coupe du monde','اذكر نادي في الدوري المصري':'Cite un club du championnat égyptien','اذكر ماركة مشروبات غازية':'Cite une marque de soda','اذكر أكلة بتتعمل بالأرز':'Cite un plat à base de riz','اذكر فيلم له أجزاء كتير':'Cite un film avec beaucoup de suites','اذكر لاعب في ريال مدريد':'Cite un joueur du Real Madrid','اذكر فيلم كوميدي مصري':'Cite une comédie égyptienne','اذكر مطعم وجبات سريعة':'Cite un fast-food','اذكر فيلم لأحمد حلمي':'Cite un film d\'Ahmed Helmy','اذكر لاعب بيلبس رقم':'Cite un joueur qui porte le numéro','اذكر فيلم أنيميشن':'Cite un film d\'animation','اذكر فيلم رومانسي':'Cite un film romantique','اذكر لاعب برازيلي':'Cite un joueur brésilien','اذكر مسلسل رمضاني':'Cite une série du Ramadan','اذكر نادي إنجليزي':'Cite un club anglais','اذكر أكلة بتتشوى':'Cite un plat grillé','اذكر شخصية كرتون':'Cite un personnage de dessin animé','اذكر ممثل أمريكي':'Cite un acteur américain','اذكر ممثلة مصرية':'Cite une actrice égyptienne','اذكر أكلة مصرية':'Cite un plat égyptien','اذكر فاكهة صيفي':'Cite un fruit d\'été','اذكر مخرج مشهور':'Cite un réalisateur célèbre','اذكر مدرب مشهور':'Cite un entraîneur célèbre','اذكر ملعب مشهور':'Cite un stade célèbre','اذكر نوع حلويات':'Cite un type de dessert','اذكر نوع مكرونة':'Cite un type de pâtes','اذكر أكلة شارع':'Cite un plat de rue','اذكر حارس مرمى':'Cite un gardien de but','اذكر خضار ورقي':'Cite un légume vert','اذكر فيلم أكشن':'Cite un film d\'action','اذكر لاعب مصري':'Cite un joueur égyptien','اذكر فيلم رعب':'Cite un film d\'horreur','اذكر نوع جبنة':'Cite un type de fromage','اذكر نوع عصير':'Cite un jus','لاعب جديد':'Nouveau joueur','تعديل الاسم':'Modifier le nom','الامبوستر يختار الكلمة':'L\'imposteur choisit le mot','محتاج لاعبين على الأقل':'Il faut au moins deux joueurs','لاعبين على الأقل':'joueurs au minimum','محتاج':'Il faut','الكمبيوتر':'Ordinateur','كمبيوتر':'ordinateur','الامبوستر عرف الكلمة':'L\'imposteur a trouvé le mot','الامبوستر مخمّنش صح':'L\'imposteur n\'a pas trouvé','اختار أنواع الأسئلة':'Choisis les types de questions','أعطِ الموبايل للاعب':'Passe le téléphone au joueur','صعبة، غيّر السؤال':'Trop dur, change de question','وأرجع بيدقًا للبيت':'et a renvoyé un pion à la maison','اكتب الاسم الأول':'Écris d\'abord un nom','حركة واحدة متاحة':'un seul coup possible','الكمبيوتر بيفكر…':'L\'ordinateur réfléchit…','بيادق في «البيت»':'pions dans la « maison »','ودخل ممر القلعة':'et est entré dans l\'allée du château','أعطِ الهاتف إلى':'Passe le téléphone à','ابدأ بسحب كارت':'Commence par tirer une carte','الاسم ده موجود':'Ce nom existe déjà','إخفاء والتالي':'Cacher et suivant','اختار شخصيتك':'Choisis ton personnage','القطرة الملونة':'la goutte colorée','الصوت: شغال':'Son : activé','الصوت: مقفول':'Son : coupé','القنبلة فرقعت!':'La bombe a explosé !','الكمبيوتر سأل:':'L\'ordinateur a demandé :','رجوع للرئيسية':'Retour à l\'accueil','سحبت':'a tiré','سحب':'a tiré','اختار شخصيتك!':'Choisis ton personnage !','تأكيد التخمين':'Confirmer la réponse','تبديل':'Échanger','ضربة':'Touché','عدد اللاعبين':'Nombre de joueurs','إعادة اللعب':'Rejouer','ابدأ اللعبة':'Commencer la partie','الامبوستر هو':'L\'imposteur est','تغيير الفئة':'Changer de catégorie','خانة واحدة':'1 case','خانتين':'2 cases','خانات':'cases','خانة':'cases','خمّن الشخصية':'Qui est-ce ?','دورك':'À toi','دور':'Tour :','شاكك في مين؟':'Qui soupçonnes-tu ?','وبدّل المكان':'et a échangé les places','إنهاء الدور':'Fin du tour','اختار الفئة':'Choisis une catégorie','اعرض كلمتي':'Voir mon mot','الدور على':'Au tour de','اللي اتخمّن':'Trouvé','كسبت':'a gagné','كسب':'gagne','ونزل زحليقة':'et a pris le toboggan','ووصل القلعة':'et a atteint le château','اسم اللاعب':'Nom du joueur','الإعدادات':'Réglages','موسيقى الخلفية':'Musique de fond','الموسيقى':'Musique','العب تاني':'Rejouer','تخمّن إنها':'Devine que c\'est','خانات آمنة':'cases sûres','خصمك اختار':'L\'adversaire a choisi','سوبر ماركت':'Supermarché','فزت':'gagné','فاز':'gagne','كرة القدم':'Football','كل الأنواع':'tous les types','لاعب جديد':'Nouveau joueur','التصويت ·':'Vote ·','بأي بيدق':'avec n\'importe quel pion','تخمين غلط':'mauvaise réponse','حتى بيدقك':'même le tien','دور جديد':'Nouveau tour','أنت برّه':'Tu es éliminé','السعودية':'Arabie saoudite','القائمة':'Menu','اللاعبين':'Joueurs','تخمين صح':'bonne réponse','كيف تلعب':'Comment jouer','لكل لاعب':'Chaque joueur a','أفلام':'Films','أكلات':'Plats','إسبانيا':'Espagne','إيطاليا':'Italie','الأحمر':'Rouge','الأخضر':'Vert','الأزرق':'Bleu','الأصفر':'Jaune','التالي':'Suivant','العب ضد':'Jouer contre','القنبلة':'La bombe','الكلمة:':'Mot :','تقدّم':'Avancer','حيوانات':'Animaux','عشوائي':'Aléatoire','لاعبين':'joueurs','للخلف':'Reculer','أمريكا':'États-Unis','ارجع':'Recule','السؤال':'Question','الفئة:':'Catégorie :','الكروت':'Cartes','اللاعب':'Joueur','النقاط':'Points','تعديل':'Modifier','عشوائي':'Aléatoire','لاعب':'Joueur','مستشفى':'Hôpital','موسيقي':'Musicien','أماكن':'Lieux','أنت':'Toi','إغلاق':'Fermer','إلغاء':'Annuler','الصين':'Chine','العب':'Jouer','الهند':'Inde','بيتزا':'Pizza','تأكيد':'Confirmer','تمام!':'Parfait !','تمام':'D\'accord','جاهز':'Prêt','خسران':'perd','خمّنت':'Tu as deviné','دلفين':'Dauphin','زرافة':'Girafe','سوريا':'Syrie','شخصية':'personnage','فرنسا':'France','كافيه':'Café','محامي':'Avocat','مدرسة':'École','مهندس':'Ingénieur','ميكس':'Mix','نودلز':'Nouilles','وظائف':'Métiers','أيوه':'Oui','اسأل':'Demander','برجر':'Burger','حصان':'Cheval','حفظ':'Enregistrer','خروج':'Quitter','خمّن':'Deviner','رجوع':'Retour','سوشي':'Sushi','شاطئ':'Plage','شرطي':'Policier','صديق':'un ami','طباخ':'Cuisinier','طبيب':'Médecin','طيار':'Pilote','فندق':'Hôtel','كشري':'Koshary','لوحة':'plateau','مدرس':'Professeur','مطار':'Aéroport','أسد':'Lion','أكل':'Nourriture','بن':'Ben','تم':'Terminé','حذف':'Supprimer','خطأ':'Faux','دول':'Pays','فيل':'Éléphant','قطة':'Chat','كلب':'Chien','مصر':'Égypte','مول':'Centre commercial','نمر':'Tigre','لا':'Non','من':'de','اضغط عشان تبدأ':'Touche pour commencer','في':'dans','ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar','لون البشرة':'Carnation','الجنس':'Genre','لون العين':'Couleur des yeux','إكسسوارات':'Accessoires','طول الشعر':'Longueur des cheveux','لون الشعر':'Couleur des cheveux','اللحية':'Barbe','فاتح':'Clair','وسط':'Moyen','غامق':'Foncé','ولد':'Garçon','بنت':'Fille','بني':'Marron','أزرق':'Bleu','أخضر':'Vert','نظارة':'Lunettes','قبعة':'Chapeau','حلق':'Boucles d\'oreilles','لا يوجد':'Aucun','أصلع':'Chauve','قصير':'Court','طويل':'Long','أسود':'Noir','أشقر':'Blond','أحمر':'Roux','رمادي':'Gris','شنب':'Moustache','لحية':'Barbe','اختار':'Choisir','اختار شخصيتك:':'Choisis ton personnage :','اسأل أسئلة':'Pose des questions','كام':'Combien','تحتاج':'Il faut','على الأقل':'au moins','ضدك':'contre toi','اللي':'qui','الشخصية':'personnage','أنت +':'Toi +','خصمك':'adversaire','الدور':'tour','الدور على:':'Au tour de :','دور ':'Tour '};
const DEM={'من سيربح المليون':'Wer wird Millionär','المليون':'Millionär','جاوب صح، اجمع أكتر، واوصل للمليون!':'Antworte richtig, sammle mehr und erreiche die Million!','المواضيع':'Themen','الصعوبة':'Schwierigkeit','عدد الأسئلة لكل لاعب':'Fragen pro Spieler','📈 متدرج (من عادي لاكستريم)':'📈 Steigend (normal bis extrem)','🟢 عادي':'🟢 Normal','🟡 صعب':'🟡 Schwer','🔴 اكستريم':'🔴 Extrem','ثقافة عامة':'Allgemeinwissen','كورة':'Fußball','أعلام الدول':'Flaggen','أضف لاعب واحد على الأقل':'Füge mindestens einen Spieler hinzu','جاهز':'Bereit','التالي':'Weiter','النتيجة النهائية':'Endergebnis','إجابة صحيحة!':'Richtig!','إجابة غلط':'Falsche Antwort','خمّن الدولة من العلم':'Errate das Land an der Flagge','محدش جاوب صح المرة دي':'Diesmal hat es keiner gewusst','فازوا!':'gewinnen!','فاز!':'gewinnt!','تغيير الإعدادات':'Einstellungen ändern','أعطِ الهاتف إلى':'Gib das Handy an','في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.':'Zieh zuerst eine Karte und tippe dann die leuchtende Figur an, die du bewegen willst. Gibt es nur einen Zug, läuft er von selbst.','البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون':'Eine Figur läuft einmal ums Brett und geht dann in die farbige Gasse ihrer Burg','ثم القلعة. لازم توصل القلعة بالعدد المظبوط.':'dann die Burg. Du musst die Burg mit der genauen Zahl erreichen.','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج':'Zieh vorwärts oder hol eine Figur aus dem Haus auf das Startfeld','لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.':'Ist mit der Karte kein Zug möglich, geht der Zug automatisch weiter.','أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.':'Wer zuerst alle drei Figuren zur Burg bringt, gewinnt.','اختار نوع أو أكتر، أو عشوائي لكل الأنواع':'Wähle eine oder mehrere Arten, oder Zufall für alle','تقدّم بأي بيدق على المسار أو في الممر':'Zieh mit einer beliebigen Figur auf der Strecke oder in der Gasse','لو مقفول: الامبوستر بيشوف':'Wenn aus: der Imposter sieht','اضغط على القنبلة لتمريرها للي بعدك':'Tippe die Bombe an, um sie weiterzugeben','اللاعب التاني يبعد عينه عن الشاشة':'Der andere Spieler schaut weg','اتكشف بالتصويت':'Bei der Abstimmung erwischt','نجا من التصويت':'Abstimmung überlebt','تلعبوا بالتناوب مع عقارب الساعة.':'Ihr spielt abwechselnd im Uhrzeigersinn.','لا توجد حركة متاحة بهذا الكارت':'Mit dieser Karte ist kein Zug möglich','اختار شخصيتك في بداية اللعبة.':'Wähle deine Figur am Anfang der Partie.','اضغط على الكروت في المنتصف':'Tippe auf die Karten in der Mitte','أو أخرج بيدقًا من البيت':'oder hol eine Figur aus dem Haus','ارجع للخلف ببيدق على المسار':'Geh mit einer Figur auf der Strecke zurück','للخلف ببيدق على المسار':'zurück mit einer Figur auf der Strecke','مش من البيت ولا الممر':'nicht aus dem Haus oder der Gasse','الامبوستر ياخد كلمة مختلفة':'Der Imposter bekommt ein anderes Wort','الامبوستر نجا من التصويت':'Der Imposter hat die Abstimmung überlebt','كام كمبيوتر ضدك؟':'Wie viele Computer?','كام لاعب؟':'Wie viele Spieler?','اذكر لاعب في الدوري الإيطالي':'Nenne einen Spieler der Serie A','اذكر نادي في الدوري الإسباني':'Nenne einen Verein der La Liga','اذكر دولة فازت بكأس العالم':'Nenne ein Land, das die WM gewonnen hat','اذكر نادي في الدوري المصري':'Nenne einen Verein der ägyptischen Liga','اذكر ماركة مشروبات غازية':'Nenne eine Limonadenmarke','اذكر أكلة بتتعمل بالأرز':'Nenne ein Gericht mit Reis','اذكر فيلم له أجزاء كتير':'Nenne einen Film mit vielen Fortsetzungen','اذكر لاعب في ريال مدريد':'Nenne einen Spieler von Real Madrid','اذكر فيلم كوميدي مصري':'Nenne eine ägyptische Komödie','اذكر مطعم وجبات سريعة':'Nenne einen Fast-Food-Laden','اذكر فيلم لأحمد حلمي':'Nenne einen Film mit Ahmed Helmy','اذكر لاعب بيلبس رقم':'Nenne einen Spieler mit der Nummer','اذكر فيلم أنيميشن':'Nenne einen Animationsfilm','اذكر فيلم رومانسي':'Nenne einen Liebesfilm','اذكر لاعب برازيلي':'Nenne einen brasilianischen Spieler','اذكر مسلسل رمضاني':'Nenne eine Ramadan-Serie','اذكر نادي إنجليزي':'Nenne einen englischen Verein','اذكر أكلة بتتشوى':'Nenne ein Grillgericht','اذكر شخصية كرتون':'Nenne eine Zeichentrickfigur','اذكر ممثل أمريكي':'Nenne einen amerikanischen Schauspieler','اذكر ممثلة مصرية':'Nenne eine ägyptische Schauspielerin','اذكر أكلة مصرية':'Nenne ein ägyptisches Gericht','اذكر فاكهة صيفي':'Nenne eine Sommerfrucht','اذكر مخرج مشهور':'Nenne einen berühmten Regisseur','اذكر مدرب مشهور':'Nenne einen berühmten Trainer','اذكر ملعب مشهور':'Nenne ein berühmtes Stadion','اذكر نوع حلويات':'Nenne eine Nachspeise','اذكر نوع مكرونة':'Nenne eine Nudelsorte','اذكر أكلة شارع':'Nenne Streetfood','اذكر حارس مرمى':'Nenne einen Torwart','اذكر خضار ورقي':'Nenne ein Blattgemüse','اذكر فيلم أكشن':'Nenne einen Actionfilm','اذكر لاعب مصري':'Nenne einen ägyptischen Spieler','اذكر فيلم رعب':'Nenne einen Horrorfilm','اذكر نوع جبنة':'Nenne eine Käsesorte','اذكر نوع عصير':'Nenne eine Saftsorte','لاعب جديد':'Neuer Spieler','تعديل الاسم':'Namen ändern','الامبوستر يختار الكلمة':'Der Imposter wählt das Wort','محتاج لاعبين على الأقل':'Mindestens zwei Spieler nötig','لاعبين على الأقل':'Spieler mindestens','محتاج':'Es fehlen','الكمبيوتر':'Computer','كمبيوتر':'Computer','الامبوستر عرف الكلمة':'Der Imposter hat das Wort erraten','الامبوستر مخمّنش صح':'Der Imposter hat falsch geraten','اختار أنواع الأسئلة':'Wähle die Fragetypen','أعطِ الموبايل للاعب':'Gib das Handy an Spieler','صعبة، غيّر السؤال':'Zu schwer, ändere die Frage','وأرجع بيدقًا للبيت':'und hat eine Figur nach Hause geschickt','اكتب الاسم الأول':'Gib zuerst einen Namen ein','حركة واحدة متاحة':'nur ein Zug möglich','الكمبيوتر بيفكر…':'Der Computer überlegt…','بيادق في «البيت»':'Figuren im „Haus“','ودخل ممر القلعة':'und ist in die Burgengasse gezogen','أعطِ الهاتف إلى':'Gib das Handy an','ابدأ بسحب كارت':'Zieh zuerst eine Karte','الاسم ده موجود':'Dieser Name existiert schon','إخفاء والتالي':'Verbergen & weiter','اختار شخصيتك':'Wähle deine Figur','القطرة الملونة':'der farbige Tropfen','الصوت: شغال':'Ton: an','الصوت: مقفول':'Ton: aus','القنبلة فرقعت!':'Die Bombe ist explodiert!','الكمبيوتر سأل:':'Der Computer fragte:','رجوع للرئيسية':'Zurück zur Startseite','سحبت':'zog','سحب':'zog','اختار شخصيتك!':'Wähle deine Figur!','تأكيد التخمين':'Tipp bestätigen','تبديل':'Tauschen','ضربة':'Treffer','عدد اللاعبين':'Anzahl Spieler','إعادة اللعب':'Nochmal spielen','ابدأ اللعبة':'Spiel starten','الامبوستر هو':'Der Imposter ist','تغيير الفئة':'Kategorie wechseln','خانة واحدة':'1 Feld','خانتين':'2 Felder','خانات':'Felder','خانة':'Felder','خمّن الشخصية':'Wer ist es?','دورك':'Du bist dran','دور':'Zug:','شاكك في مين؟':'Wen verdächtigst du?','وبدّل المكان':'und hat die Plätze getauscht','إنهاء الدور':'Zug beenden','اختار الفئة':'Wähle eine Kategorie','اعرض كلمتي':'Mein Wort zeigen','الدور على':'Dran ist','اللي اتخمّن':'Erraten','كسبت':'hat gewonnen','كسب':'gewinnt','ونزل زحليقة':'und ist die Rutsche gerutscht','ووصل القلعة':'und hat die Burg erreicht','اسم اللاعب':'Spielername','الإعدادات':'Einstellungen','موسيقى الخلفية':'Hintergrundmusik','الموسيقى':'Musik','العب تاني':'Nochmal spielen','تخمّن إنها':'Rate, es ist','خانات آمنة':'sichere Felder','خصمك اختار':'Der Gegner hat gewählt','سوبر ماركت':'Supermarkt','فزت':'gewonnen','فاز':'gewinnt','كرة القدم':'Fußball','كل الأنواع':'alle Arten','لاعب جديد':'Neuer Spieler','التصويت ·':'Abstimmung ·','بأي بيدق':'mit beliebiger Figur','تخمين غلط':'falscher Tipp','حتى بيدقك':'sogar deine','دور جديد':'Neue Runde','أنت برّه':'Du bist raus','السعودية':'Saudi-Arabien','القائمة':'Menü','اللاعبين':'Spieler','تخمين صح':'richtiger Tipp','كيف تلعب':'So wird gespielt','لكل لاعب':'Jeder Spieler hat','أفلام':'Filme','أكلات':'Gerichte','إسبانيا':'Spanien','إيطاليا':'Italien','الأحمر':'Rot','الأخضر':'Grün','الأزرق':'Blau','الأصفر':'Gelb','التالي':'Weiter','العب ضد':'Spielen gegen','القنبلة':'Die Bombe','الكلمة:':'Wort:','تقدّم':'Vorwärts','حيوانات':'Tiere','عشوائي':'Zufall','لاعبين':'Spieler','للخلف':'Zurück','أمريكا':'USA','ارجع':'Geh zurück','السؤال':'Frage','الفئة:':'Kategorie:','الكروت':'Karten','اللاعب':'Spieler','النقاط':'Punkte','تعديل':'Ändern','عشوائي':'Zufall','لاعب':'Spieler','مستشفى':'Krankenhaus','موسيقي':'Musiker','أماكن':'Orte','أنت':'Du','إغلاق':'Schließen','إلغاء':'Abbrechen','الصين':'China','العب':'Spielen','الهند':'Indien','بيتزا':'Pizza','تأكيد':'Bestätigen','تمام!':'Fertig!','تمام':'OK','جاهز':'Bereit','خسران':'verliert','خمّنت':'Du hast geraten','دلفين':'Delfin','زرافة':'Giraffe','سوريا':'Syrien','شخصية':'Figur','فرنسا':'Frankreich','كافيه':'Café','محامي':'Anwalt','مدرسة':'Schule','مهندس':'Ingenieur','ميكس':'Mix','نودلز':'Nudeln','وظائف':'Berufe','أيوه':'Ja','اسأل':'Fragen','برجر':'Burger','حصان':'Pferd','حفظ':'Speichern','خروج':'Beenden','خمّن':'Raten','رجوع':'Zurück','سوشي':'Sushi','شاطئ':'Strand','شرطي':'Polizist','صديق':'ein Freund','طباخ':'Koch','طبيب':'Arzt','طيار':'Pilot','فندق':'Hotel','كشري':'Koshary','لوحة':'Brett','مدرس':'Lehrer','مطار':'Flughafen','أسد':'Löwe','أكل':'Essen','بن':'Ben','تم':'Fertig','حذف':'Löschen','خطأ':'Falsch','دول':'Länder','فيل':'Elefant','قطة':'Katze','كلب':'Hund','مصر':'Ägypten','مول':'Einkaufszentrum','نمر':'Tiger','لا':'Nein','من':'von','اضغط عشان تبدأ':'Tippe zum Starten','في':'in','ليلى':'Layla','تامر':'Tamer','سارة':'Sara','منى':'Mona','حسن':'Hassan','روز':'Rose','جاك':'Jack','ليا':'Lia','رامي':'Rami','آية':'Aya','بيلا':'Bella','صوفيا':'Sophia','جون':'John','هدى':'Huda','ثيو':'Theo','آني':'Annie','بول':'Paul','أوليفيا':'Olivia','كلوي':'Chloe','نورا':'Nora','جيمس':'James','بيل':'Bill','جوليا':'Julia','ناعومي':'Naomi','ريان':'Ryan','داود':'David','ميلا':'Mila','يوسف':'Youssef','عمر':'Omar','لون البشرة':'Hautfarbe','الجنس':'Geschlecht','لون العين':'Augenfarbe','إكسسوارات':'Accessoires','طول الشعر':'Haarlänge','لون الشعر':'Haarfarbe','اللحية':'Bart','فاتح':'Hell','وسط':'Mittel','غامق':'Dunkel','ولد':'Junge','بنت':'Mädchen','بني':'Braun','أزرق':'Blau','أخضر':'Grün','نظارة':'Brille','قبعة':'Hut','حلق':'Ohrringe','لا يوجد':'Keine','أصلع':'Glatze','قصير':'Kurz','طويل':'Lang','أسود':'Schwarz','أشقر':'Blond','أحمر':'Rot','رمادي':'Grau','شنب':'Schnurrbart','لحية':'Vollbart','اختار':'Wählen','اختار شخصيتك:':'Wähle deine Figur:','اسأل أسئلة':'Stell Fragen','كام':'Wie viele','تحتاج':'Du brauchst','على الأقل':'mindestens','ضدك':'gegen dich','اللي':'der','الشخصية':'Figur','أنت +':'Du +','خصمك':'Gegner','الدور':'Zug','الدور على:':'Dran ist:','دور ':'Zug '};
Object.assign(FRM,{'ورجع للبيت 🏠':'et est rentré à la maison 🏠','ولو عدّى البداية بيرجع للبيت':'et s\'il dépasse le départ, il rentre à la maison','الوضع الداكن':'Mode sombre','سأل:':'a demandé :','المستوى':'Niveau','اختار المستوى':'Choisis le niveau','عادي':'Normal','صعب':'Difficile','اكستريم':'Extrême','الكمبيوتر بيخمّن…':'L\'ordinateur devine…','الكمبيوتر بيسأل:':'L\'ordinateur demande :','الكمبيوتر بيشيل الشخصيات المستبعدة…':'L\'ordinateur élimine des personnages…','الكمبيوتر خلّص دوره':'L\'ordinateur a fini son tour','الجودة (الدقة)':'Qualité (résolution)','الحركة (الفريمات)':'Animation (images)','الصوت':'Son','الاهتزاز':'Vibration','شغال':'Activé','مقفول':'Désactivé','عالية':'Élevée','متوسطة':'Moyenne','منخفضة':'Faible','كاملة · 60':'Complète · 60','خفيفة · 30':'Légère · 30','بدون':'Aucune','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'La vibration ne marche que sur les téléphones qui la gèrent. Une qualité faible et une animation légère économisent la batterie et rendent le jeu plus fluide sur les appareils modestes.','تابعنا':'Suis-nous','تيك توك':'TikTok','فيسبوك':'Facebook','سلسلة الانتصارات ضد الكمبيوتر':'Série de victoires contre l\'ordinateur','الأفضل':'Record','انتصارات متتالية':'victoires d\'affilée','انقطعت السلسلة':'Série interrompue','ابدأ سلسلة جديدة':'Commence une nouvelle série','اختار الوضع':'Choisis le mode','المراحل':'Niveaux','مرحلة':'niveaux','كلاسيك':'Classique','المرحلة':'Niveau','زعيم المرحلة':'Niveau boss','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Termine un niveau pour débloquer le suivant','مبتدئ':'Débutant','متوسط':'Intermédiaire','محترف':'Pro','خبير':'Expert','أسطورة':'Légende','الزعيم بيبدأ بميزة':'Le boss commence avec un avantage','الكمبيوتر بيبدأ بميزة':'L\'ordinateur commence avec un avantage','شخصيات مستبعدة من البداية':'personnages déjà éliminés','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'Le boss ne se trompe jamais et devine dès qu\'il est sûr','ابدأ':'Commencer','المرحلة التالية':'Niveau suivant','حاول تاني':'Réessayer','هزمت الزعيم!':'Tu as battu le boss !','خلصت كل المراحل!':'Tu as fini tous les niveaux !','فتحت المرحلة':'Tu as débloqué le niveau','خلصت':'terminé','🎁 مكافأة يومية:':'🎁 Bonus quotidien :','🎁 مكافأة دخول يومية 30 كوين':'🎁 Bonus de connexion : 30 pièces',' يوم':' jour','📺 شاهد إعلان واكسب':'📺 Regarde une pub et gagne','الكوينز':'Pièces','كوين':'pièces','معاك':'tu as','اكسب':'Gagne','وكمان':'Et aussi','مع كل دور تكسبه في أي لعبة':'pour chaque manche gagnée dans n\'importe quel jeu','لما تكسب مرحلة في خمّن الشخصية':'quand tu gagnes un niveau dans Devine le personnage','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Une carte en plus dans Oops (hors ligne)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Une question en plus dans Devine le personnage (hors ligne)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Regarde une pub pour passer un niveau de Devine le personnage','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Regarde une pub pour passer ce niveau','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Les pubs ne sont pas disponibles pour l\'instant, réessaie plus tard','الإعلانات مش متفعّلة':'Les pubs ne sont pas activées','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Regarde la pub jusqu\'au bout pour avoir la récompense','تم تخطي المرحلة':'Niveau passé','🪙 كارت زيادة':'🪙 Une carte en plus','🪙 سؤال زيادة':'🪙 Une question en plus','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Carte en plus active — tu piocheras une autre carte après celle-ci','🃏 اسحب كارت الزيادة':'🃏 Pioche ta carte en plus','كارت زيادة! اسحب كارت تاني':'Carte en plus ! Pioche encore','أونلاين':'En ligne','العب الامبوستر مع صحابك من أي مكان':'Joue à l\'imposteur avec tes amis, où que tu sois','اسمك':'Ton nom','إنشاء غرفة':'Créer une partie','أو انضم لغرفة':'ou rejoins une partie','كود الغرفة':'Code de la partie','انضم':'Rejoindre','اكتب اسمك الأول':'Écris d\'abord ton nom','اكتب كود الغرفة (5 حروف)':'Écris le code à 5 caractères','بيتم إنشاء الغرفة…':'Création de la partie…','بيتم الاتصال…':'Connexion…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Impossible de joindre le serveur — vérifie ta connexion','الغرفة مش موجودة أو مفيش اتصال':'Partie introuvable ou pas de connexion','الغرفة مش موجودة':'Partie introuvable','اللعبة بدأت بالفعل':'La partie a déjà commencé','الغرفة مليانة':'La partie est complète','انقطع الاتصال':'Connexion perdue','غرفة':'Partie','📋 نسخ الرابط':'📋 Copier le lien','تم نسخ الرابط ✔':'Lien copié ✔','(أنت)':'(toi)','مستني الهوست يبدأ التصويت':'En attente du lancement du vote par l\'hôte','مستني الهوست':'En attente de l\'hôte','مستني الباقي…':'En attente des autres…','جاهز ✔':'Prêt ✔','إخفاء':'Cacher','يسأل':'demande','ابدأ التصويت':'Lancer le vote','اتصوّت ✔ — مستني الباقي':'Vote envoyé ✔ — en attente des autres','مستني':'En attente de','يختار الكلمة':'pour choisir le mot','الامبوستر كان:':'L\'imposteur était :','رجوع للوبي':'Retour au salon','إلغاء الجولة':'Annuler la manche','الامبوستر خرج من الغرفة — الجولة اتلغت':'L\'imposteur a quitté la partie — manche annulée','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Moins de 3 joueurs — manche annulée','شارك الكود مع صحابك':'Partage le code avec tes amis','الهوست بيختار الفئة':'L\'hôte choisit la catégorie','لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'Le jeu d\'espionnage pour ta bande (Imposter Squad) : joue en ligne ou sur le même téléphone, gratuit et sans téléchargement, avec Bomb, Devine le personnage et Le Million à partager entre amis.','الإمبوستر':'l\'imposteur','العب مع صحابك من أي مكان':'Joue avec tes amis, où que tu sois','اللعبة':'Jeu','اللعبة:':'Jeu :','العب مع صديق':'Joue avec un ami','على نفس الجهاز':'Sur le même appareil','عدد الأسئلة':'Nombre de questions','لاعب خرج — اللعبة اتلغت':'Un joueur est parti — partie annulée','جاوبوا':'ont répondu','دخول':'Connexion','تسجيل الخروج':'Se déconnecter','الحساب':'Compte','الكوينز متزامنة':'Pièces synchronisées','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Connecte-toi avec Google pour garder tes pièces sur tous tes appareils','دخول بجوجل':'Se connecter avec Google','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Impossible de se connecter là, réessaie','تم تسجيل الدخول':'Connecté','تم تسجيل الخروج':'Déconnecté','المتابعة بجوجل':'Continuer avec Google','العب كضيف':'Jouer en invité','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Tes pièces te suivent sur tous tes appareils quand tu te connectes','تسريحة الشعر':'Coiffure','كيرلي':'Bouclé','كعكة':'Chignon','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','مساعدة':'Aide','اسأل عن اللعبة…':'Pose une question sur le jeu…','أرسل':'Envoyer','الجديد':'Nouveautés','الإشعارات':'Notifications','مفيش إشعارات جديدة 🎉':'Aucune nouvelle notification 🎉','بقى أونلاين 🟢':'est en ligne 🟢','إيه الجديد':'Quoi de neuf','🔔 الإشعارات':'🔔 Notifications','مساعد اللعبة':'Aide du jeu','يجاوب عن اللعبة بس':'Répond uniquement sur le jeu','رسائل جديدة':'Nouveaux messages','كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Pose-moi une question sur le jeu ou autre chose','رسالة صوتية':'Message vocal','ابعت لصحابك':'Envoie à tes amis','مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Impossible de joindre l\'hôte. Ton réseau bloque probablement la connexion directe entre les appareils. Essayez le même Wi-Fi ou un autre réseau (on continue d\'essayer…)','لسه بيحاول يتصل بصاحب الغرفة…':'Toujours en train de joindre l\'hôte…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Partie introuvable — vérifie le code et que l\'hôte est toujours là','تعادل! إعادة التصويت بين المتعادلين بس':'Égalité ! Nouveau vote entre les joueurs à égalité seulement'});
Object.assign(DEM,{'ورجع للبيت 🏠':'und ist nach Hause gegangen 🏠','ولو عدّى البداية بيرجع للبيت':'und wenn es über den Start kommt, geht es nach Hause','الوضع الداكن':'Dunkler Modus','سأل:':'fragte:','المستوى':'Stufe','اختار المستوى':'Stufe wählen','عادي':'Normal','صعب':'Schwer','اكستريم':'Extrem','الكمبيوتر بيخمّن…':'Der Computer rät…','الكمبيوتر بيسأل:':'Der Computer fragt:','الكمبيوتر بيشيل الشخصيات المستبعدة…':'Der Computer schließt Figuren aus…','الكمبيوتر خلّص دوره':'Der Computer ist fertig','الجودة (الدقة)':'Qualität (Auflösung)','الحركة (الفريمات)':'Bewegung (Bilder)','الصوت':'Ton','الاهتزاز':'Vibration','شغال':'An','مقفول':'Aus','عالية':'Hoch','متوسطة':'Mittel','منخفضة':'Niedrig','كاملة · 60':'Voll · 60','خفيفة · 30':'Leicht · 30','بدون':'Keine','الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.':'Vibration geht nur auf Handys, die sie unterstützen. Niedrige Qualität und leichte Bewegung sparen Akku und laufen auf schwachen Geräten flüssiger.','تابعنا':'Folge uns','تيك توك':'TikTok','فيسبوك':'Facebook','سلسلة الانتصارات ضد الكمبيوتر':'Siegesserie gegen den Computer','الأفضل':'Bestwert','انتصارات متتالية':'Siege in Folge','انقطعت السلسلة':'Serie unterbrochen','ابدأ سلسلة جديدة':'Starte eine neue Serie','اختار الوضع':'Modus wählen','المراحل':'Stufen','مرحلة':'Stufen','كلاسيك':'Klassisch','المرحلة':'Stufe','زعيم المرحلة':'Boss-Stufe','زعيم':'Boss','خلّص المرحلة عشان تفتح اللي بعدها':'Schaffe eine Stufe, um die nächste zu öffnen','مبتدئ':'Anfänger','متوسط':'Mittelstufe','محترف':'Profi','خبير':'Experte','أسطورة':'Legende','الزعيم بيبدأ بميزة':'Der Boss startet mit einem Vorteil','الكمبيوتر بيبدأ بميزة':'Der Computer startet mit einem Vorteil','شخصيات مستبعدة من البداية':'Figuren von Anfang an ausgeschlossen','الزعيم ما بيغلطش وبيخمّن أول ما يتأكد':'Der Boss irrt sich nie und rät, sobald er sicher ist','ابدأ':'Start','المرحلة التالية':'Nächste Stufe','حاول تاني':'Nochmal versuchen','هزمت الزعيم!':'Du hast den Boss besiegt!','خلصت كل المراحل!':'Du hast alle Stufen geschafft!','فتحت المرحلة':'Du hast Stufe freigeschaltet','خلصت':'geschafft','🎁 مكافأة يومية:':'🎁 Täglicher Bonus:','🎁 مكافأة دخول يومية 30 كوين':'🎁 Anmeldebonus: 30 Münzen',' يوم':' Tag','📺 شاهد إعلان واكسب':'📺 Sieh eine Werbung und verdiene','الكوينز':'Münzen','كوين':'Münzen','معاك':'du hast','اكسب':'Verdiene','وكمان':'Und dazu','مع كل دور تكسبه في أي لعبة':'für jede Runde, die du in einem Spiel gewinnst','لما تكسب مرحلة في خمّن الشخصية':'wenn du eine Stufe in Wer ist es? gewinnst','🃏 كارت زيادة في Oops (أوفلاين)':'🃏 Eine Extrakarte in Oops (offline)','❓ سؤال زيادة في خمّن الشخصية (أوفلاين)':'❓ Eine Extra-Frage in Wer ist es? (offline)','📺 شاهد إعلان وتخطَّ مرحلة في خمّن الشخصية':'📺 Sieh eine Werbung und überspringe eine Stufe in Wer ist es?','📺 شاهد إعلان وتخطَّ المرحلة':'📺 Sieh eine Werbung und überspringe diese Stufe','الإعلانات مش متاحة دلوقتي، جرّب بعد شوية':'Werbung ist gerade nicht verfügbar, versuch es später','الإعلانات مش متفعّلة':'Werbung ist nicht aktiviert','لازم تكمّل الإعلان للآخر عشان تاخد المكافأة':'Sieh die Werbung bis zum Ende, um die Belohnung zu bekommen','تم تخطي المرحلة':'Stufe übersprungen','🪙 كارت زيادة':'🪙 Eine Extrakarte','🪙 سؤال زيادة':'🪙 Eine Extra-Frage','🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 Extrakarte aktiv — du ziehst danach noch eine Karte','🃏 اسحب كارت الزيادة':'🃏 Zieh deine Extrakarte','كارت زيادة! اسحب كارت تاني':'Extrakarte! Zieh noch eine','أونلاين':'Online','العب الامبوستر مع صحابك من أي مكان':'Spiele Imposter mit Freunden, wo du auch bist','اسمك':'Dein Name','إنشاء غرفة':'Raum erstellen','أو انضم لغرفة':'oder tritt einem Raum bei','كود الغرفة':'Raumcode','انضم':'Beitreten','اكتب اسمك الأول':'Gib zuerst deinen Namen ein','اكتب كود الغرفة (5 حروف)':'Gib den 5-stelligen Raumcode ein','بيتم إنشاء الغرفة…':'Raum wird erstellt…','بيتم الاتصال…':'Verbindung läuft…','مش قادر يتصل بالسيرفر — اتأكد من النت':'Server nicht erreichbar — prüfe dein Internet','الغرفة مش موجودة أو مفيش اتصال':'Raum nicht gefunden oder keine Verbindung','الغرفة مش موجودة':'Raum nicht gefunden','اللعبة بدأت بالفعل':'Das Spiel hat schon begonnen','الغرفة مليانة':'Der Raum ist voll','انقطع الاتصال':'Verbindung getrennt','غرفة':'Raum','📋 نسخ الرابط':'📋 Link kopieren','تم نسخ الرابط ✔':'Link kopiert ✔','(أنت)':'(du)','مستني الهوست يبدأ التصويت':'Warte, bis der Host die Abstimmung startet','مستني الهوست':'Warte auf den Host','مستني الباقي…':'Warte auf die anderen…','جاهز ✔':'Bereit ✔','إخفاء':'Verbergen','يسأل':'fragt','ابدأ التصويت':'Abstimmung starten','اتصوّت ✔ — مستني الباقي':'Stimme abgegeben ✔ — warte auf die anderen','مستني':'Warte auf','يختار الكلمة':'um das Wort zu wählen','الامبوستر كان:':'Der Imposter war:','رجوع للوبي':'Zurück zur Lobby','إلغاء الجولة':'Runde abbrechen','الامبوستر خرج من الغرفة — الجولة اتلغت':'Der Imposter hat den Raum verlassen — Runde abgebrochen','عدد اللاعبين قلّ عن 3 — الجولة اتلغت':'Weniger als 3 Spieler — Runde abgebrochen','شارك الكود مع صحابك':'Teile den Code mit deinen Freunden','الهوست بيختار الفئة':'Der Host wählt die Kategorie','لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.':'Das Spionagespiel für deine Clique (Imposter Squad): spielt online oder auf einem Handy, gratis und ohne Download, mit Bombe, Wer ist es? und Wer wird Millionär.','الإمبوستر':'der Imposter','العب مع صحابك من أي مكان':'Spiele mit Freunden, wo du auch bist','اللعبة':'Spiel','اللعبة:':'Spiel:','العب مع صديق':'Spiele mit einem Freund','على نفس الجهاز':'Auf demselben Gerät','عدد الأسئلة':'Anzahl Fragen','لاعب خرج — اللعبة اتلغت':'Ein Spieler ist gegangen — Spiel abgebrochen','جاوبوا':'haben geantwortet','دخول':'Anmelden','تسجيل الخروج':'Abmelden','الحساب':'Konto','الكوينز متزامنة':'Münzen synchron','سجّل دخول بجوجل عشان الكوينز تتحفظ على أي جهاز':'Melde dich mit Google an, damit deine Münzen auf allen Geräten bleiben','دخول بجوجل':'Mit Google anmelden','مش قادر أسجل الدخول دلوقتي — جرّب تاني':'Anmelden geht gerade nicht — versuch es nochmal','تم تسجيل الدخول':'Angemeldet','تم تسجيل الخروج':'Abgemeldet','المتابعة بجوجل':'Weiter mit Google','العب كضيف':'Als Gast spielen','الكوينز بتتحفظ على أي جهاز لما تسجل دخول':'Deine Münzen folgen dir auf jedes Gerät, wenn du dich anmeldest','تسريحة الشعر':'Frisur','كيرلي':'Lockig','كعكة':'Dutt','سيف':'Saif','كريم':'Karim','جنى':'Jana','مريم':'Mariam','فريدة':'Farida','زياد':'Ziyad','آدم':'Adam','سلمى':'Salma','ياسين':'Yassin','حبيبة':'Habiba','مساعدة':'Hilfe','اسأل عن اللعبة…':'Frag zum Spiel…','أرسل':'Senden','الجديد':'Neuigkeiten','الإشعارات':'Mitteilungen','مفيش إشعارات جديدة 🎉':'Keine neuen Mitteilungen 🎉','بقى أونلاين 🟢':'ist online 🟢','إيه الجديد':'Was ist neu','🔔 الإشعارات':'🔔 Mitteilungen','مساعد اللعبة':'Spielhilfe','يجاوب عن اللعبة بس':'Antwortet nur zum Spiel','رسائل جديدة':'Neue Nachrichten','كاثرين 🤖':'Catherine 🤖','اسألني عن اللعبة أو أي حاجة تانية':'Frag mich zum Spiel oder zu allem anderen','رسالة صوتية':'Sprachnachricht','ابعت لصحابك':'Schick es deinen Freunden','مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)':'Der Host ist nicht erreichbar. Dein Netz blockiert wahrscheinlich die direkte Verbindung zwischen den Geräten. Probiert dasselbe WLAN oder ein anderes Netz (wir versuchen es weiter…)','لسه بيحاول يتصل بصاحب الغرفة…':'Der Host wird weiter gesucht…','الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'Raum nicht gefunden — prüfe den Code und ob der Host noch da ist','تعادل! إعادة التصويت بين المتعادلين بس':'Gleichstand! Neue Abstimmung nur zwischen den Gleichständigen'});
Object.assign(FRM,{"انتهى الوقت!":"Temps écoulé !","اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!":"Choisis un personnage, pose des questions sur celui de ton adversaire et écarte les visages qui ne correspondent pas. Le premier à deviner gagne !","اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!":"Tire des cartes et déplace tes pions sur le plateau. Renvoie les pions adverses à la maison : le premier à amener tous ses pions au château gagne !","الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت":"Glissières : si tu t'arrêtes sur la première case d'une glissière d'une autre couleur, tu glisses jusqu'au bout et tout pion dessus rentre à la maison","بدّل مكان بيدقك مع بيدق لخصم على المسار":"Échange la place de ton pion avec un pion adverse sur le parcours","اختار بيدقًا لخصم على المسار وارجّعه للبيت":"Choisis un pion adverse sur le parcours et renvoie-le à la maison","لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.":"Tomber sur un pion adverse le renvoie à la maison. Tu ne peux pas tomber sur ton propre pion, et les pions dans l'allée et le château sont en sécurité.","استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.":"Utilise les réponses pour écarter les personnages qui ne correspondent pas.","بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار":"Échange ton pion avec un pion adverse, tous deux sur le parcours","اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.":"Pose des questions pour connaître les traits du personnage de ton adversaire.","اضغط على الشخصية اللي تظن إنها شخصية خصمك":"Touche le personnage que tu crois être celui de ton adversaire","أعطِ الموبايل له، وما حدش يبص على الشاشة":"Passe-lui le téléphone, et personne ne regarde l'écran","أول واحد يخمّن شخصية خصمه يكسب اللعبة.":"Le premier à deviner le personnage de son adversaire gagne la partie.","اسأل سؤال عشان تعرف مواصفات شخصية خصمك":"Pose une question pour connaître les traits de ton adversaire","رجّع بيدق لخصم من المسار للبيت":"Renvoyer un pion adverse du parcours à la maison","كلمة الامبوستر كانت:":"Le mot de l'imposteur était :","دور الكمبيوتر":"Au tour de l'ordinateur"});
Object.assign(DEM,{"انتهى الوقت!":"Zeit abgelaufen!","اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!":"Wähle eine Figur, stelle Fragen zur Figur deines Gegners und entferne die Gesichter, die nicht passen. Wer zuerst richtig rät, gewinnt!","اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!":"Ziehe Karten und bewege deine Figuren über das Brett. Schicke gegnerische Figuren nach Hause: Wer zuerst alle Figuren im Schloss hat, gewinnt!","الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت":"Rutschen: Landest du auf dem ersten Feld einer Rutschbahn in einer anderen Farbe, rutschst du bis zum Ende und jede Figur darauf geht nach Hause","بدّل مكان بيدقك مع بيدق لخصم على المسار":"Tausche die Position deiner Figur mit einer gegnerischen Figur auf der Bahn","اختار بيدقًا لخصم على المسار وارجّعه للبيت":"Wähle eine gegnerische Figur auf der Bahn und schicke sie nach Hause","لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.":"Auf einer gegnerischen Figur zu landen schickt sie nach Hause. Auf deiner eigenen Figur kannst du nicht landen, Figuren in der Gasse und im Schloss sind sicher.","استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.":"Nutze die Antworten, um nicht passende Figuren zu entfernen.","بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار":"Tausche deine Figur mit einer gegnerischen Figur, beide auf der Bahn","اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.":"Stelle Fragen, um die Merkmale der Figur deines Gegners zu erfahren.","اضغط على الشخصية اللي تظن إنها شخصية خصمك":"Tippe die Figur an, die du für die deines Gegners hältst","أعطِ الموبايل له، وما حدش يبص على الشاشة":"Gib ihm das Handy und niemand schaut auf den Bildschirm","أول واحد يخمّن شخصية خصمه يكسب اللعبة.":"Wer zuerst die Figur des Gegners errät, gewinnt das Spiel.","اسأل سؤال عشان تعرف مواصفات شخصية خصمك":"Stelle eine Frage, um die Merkmale deines Gegners zu erfahren","رجّع بيدق لخصم من المسار للبيت":"Eine gegnerische Figur von der Bahn nach Hause schicken","كلمة الامبوستر كانت:":"Das Wort des Impostors war:","دور الكمبيوتر":"Der Computer ist dran"});
Object.assign(EN,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"vs Computer: 50 levels per category, a boss every 10 levels","ميديا":"Media","المراحل":"Levels","المرحلة ":"Level ","مرحلة":"Level","زعيم":"Boss","الكمبيوتر":"Computer","عدّت المرحلة! 🎉":"Level cleared! 🎉","جرّب تاني":"Try again","خلصت الـ50 مرحلة! 🏆":"You cleared all 50 levels! 🏆","اللعب مع الأصدقاء":"Play with friends"});
Object.assign(FRM,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"contre l'ordinateur : 50 niveaux par catégorie, un boss tous les 10 niveaux","ميديا":"Médias","المراحل":"Niveaux","المرحلة ":"Niveau ","مرحلة":"Niveau","زعيم":"Boss","الكمبيوتر":"Ordinateur","عدّت المرحلة! 🎉":"Niveau réussi ! 🎉","جرّب تاني":"Réessaie","خلصت الـ50 مرحلة! 🏆":"Tu as fini les 50 niveaux ! 🏆","اللعب مع الأصدقاء":"Jouer entre amis"});
Object.assign(DEM,{"تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل":"gegen den Computer: 50 Level pro Kategorie, ein Boss alle 10 Level","ميديا":"Medien","المراحل":"Level","المرحلة ":"Level ","مرحلة":"Level","زعيم":"Boss","الكمبيوتر":"Computer","عدّت المرحلة! 🎉":"Level geschafft! 🎉","جرّب تاني":"Nochmal","خلصت الـ50 مرحلة! 🏆":"Du hast alle 50 Level geschafft! 🏆","اللعب مع الأصدقاء":"Mit Freunden spielen"});
Object.assign(EN,{"تسجيل الدخول بجوجل":"Sign in with Google","افتح اللعبة في تاب لوحدها":"Open the game in its own tab","رجوع":"Back","كل سنة وأنت طيب!":"Happy New Year!","سنة جديدة وجولات جديدة":"New year, new rounds of Imposter Squad","رأس السنة بعد":"New Year in","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Fireworks, confetti and a gold frame are waiting in the shop","مفعّل ✔ (اضغط عشان تشيله)":"equipped ✔ (tap to remove)","تفعيل":"equip","معاينة":"Preview","رصيدك":"your balance","محل الكوينز":"Coin shop","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Spend your coins on themes and cosmetics. Tap again to unequip.","الثيمات":"Themes","ألوان الاسم":"Name colors","إطارات الصورة":"Avatar frames","ظهور الكروت (Oops)":"Card backs (Oops)","تأثيرات الفوز":"Win effects","إزاي أكسب كوينز؟":"How to earn coins","مكافأة يومية":"Daily gift","تحديات اليوم":"Today challenges","بتتغير كل يوم":"new set every day","خلص":"done"});
Object.assign(FRM,{"تسجيل الدخول بجوجل":"Se connecter avec Google","افتح اللعبة في تاب لوحدها":"Ouvre le jeu dans un onglet","رجوع":"Retour","كل سنة وأنت طيب!":"Bonne année !","سنة جديدة وجولات جديدة":"Nouvelle année, nouvelles parties","رأس السنة بعد":"Nouvel An dans","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Feux d'artifice, confettis et un cadre doré t'attendent dans la boutique","مفعّل ✔ (اضغط عشان تشيله)":"équipé ✔ (touche pour retirer)","تفعيل":"équiper","معاينة":"Aperçu","رصيدك":"ton solde","محل الكوينز":"Boutique de pièces","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Dépense tes pièces en thèmes et cosmétiques. Touche à nouveau pour déséquiper.","الثيمات":"Thèmes","ألوان الاسم":"Couleurs de nom","إطارات الصورة":"Cadres d'avatar","ظهور الكروت (Oops)":"Dos de cartes (Oops)","تأثيرات الفوز":"Effets de victoire","إزاي أكسب كوينز؟":"Comment gagner des pièces ?","مكافأة يومية":"Cadeau du jour","تحديات اليوم":"Défis du jour","بتتغير كل يوم":"nouveaux chaque jour","خلص":"terminé"});
Object.assign(DEM,{"تسجيل الدخول بجوجل":"Mit Google anmelden","افتح اللعبة في تاب لوحدها":"Öffne das Spiel in einem eigenen Tab","رجوع":"Zurück","كل سنة وأنت طيب!":"Frohes neues Jahr!","سنة جديدة وجولات جديدة":"Neues Jahr, neue Runden","رأس السنة بعد":"Neujahr in","ألعاب نارية وكونفيتي وإطار ذهبي مستنيينك في المحل":"Feuerwerk, Konfetti und ein goldener Rahmen warten im Shop","مفعّل ✔ (اضغط عشان تشيله)":"ausgerüstet ✔ (tippen zum Entfernen)","تفعيل":"ausrüsten","معاينة":"Vorschau","رصيدك":"dein Guthaben","محل الكوينز":"Münz-Shop","اصرف كوينزك على ثيمات وحاجات شكلية. اضغط تاني عشان تشيل التفعيل.":"Gib deine Münzen für Themes und Kosmetik aus. Tippe erneut, um zu entfernen.","الثيمات":"Themes","ألوان الاسم":"Namensfarben","إطارات الصورة":"Avatarrahmen","ظهور الكروت (Oops)":"Kartenrücken (Oops)","تأثيرات الفوز":"Gewinneffekte","إزاي أكسب كوينز؟":"Wie verdiene ich Münzen?","مكافأة يومية":"Tägliches Geschenk","تحديات اليوم":"Heutige Herausforderungen","بتتغير كل يوم":"jeden Tag neu","خلص":"fertig"});
Object.assign(EN,{'🪙 تخطي المرحلة':'🪙 Skip level','🪙 تخطي أي مرحلة في خمّن الشخصية أو المليون':'🪙 Skip any level in Guess the Character or Millionaire','غلطة واحدة مسموحة':'one mistake allowed','آخر فرصة':'last chance','السؤال التالي':'Next question','صح ✔':'Correct ✔','غلط ❌ — فاضل غلطة واحدة':'Wrong ❌ — one mistake left','انتهى الوقت! ⏰ — فاضل غلطة واحدة':"Time's up! ⏰ — one mistake left",'غلطتين — خسرت المرحلة ❌':'Two mistakes — level lost ❌','عدّت المرحلة بغلطة واحدة! 🎉':'Level cleared with one mistake! 🎉','العب مع صاحب':'Play with a friend','الليفلات':'Levels','لاعبين على نفس الموبايل أو أونلاين':'Players on this phone or online','50 مرحلة · زعيم كل 10':'50 levels · boss every 10'});
const MAPSEL=()=>LANG4==='fr'?FRM:(LANG4==='de'?DEM:EN);
const TRON=()=>LANG4!=='ar';
let RFR=null,RDE=null;
function rmap(){
  if(LANG4==='fr'){if(!RFR){RFR={};for(const k in EN)RFR[EN[k]]=FRM[k]||EN[k]}return RFR}
  if(LANG4==='de'){if(!RDE){RDE={};for(const k in EN)RDE[EN[k]]=DEM[k]||EN[k]}return RDE}
  return null;
}
function rtr(t){const m=rmap();if(!m)return t;const k=t.trim();if(m[k]!==undefined)return m[k];if(LANG4==='fr'||LANG4==='de'){const F=LANG4==='fr';return t.replace(/Daily gift:/g,F?'Cadeau du jour :':'Tägliches Geschenk:').replace(/Watch an ad and earn/g,F?'Regarde une pub et gagne':'Schau eine Werbung und erhalte').replace(/Bought:/g,F?'Acheté :':'Gekauft:').replace(/Challenge done:/g,F?'Défi terminé :':'Herausforderung geschafft:').replace(/(\d+)\s*days\b/g,(x,n)=>F?n+' jours':n+' Tage').replace(/(\d+)\s*day\b/g,(x,n)=>F?n+' jour':n+' Tag')}return t}
const trRe=new RegExp('(?<![\\u0621-\\u063A\\u0641-\\u0652\\u0671-\\u06D3])('+Object.keys(EN).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\u0621-\\u063A\\u0641-\\u0652\\u0671-\\u06D3])','g');
const trT=t=>TRON()?t.replace(trRe,m=>(MAPSEL()[m]||EN[m])).replace(/،/g,',').replace(/؟/g,'?'):t;
const nmLabel=()=>TRON()?(LANG4==='fr'?'Joueur':LANG4==='de'?'Spieler':'Player'):'لاعب';
const nmOk=v=>{const t=(v===undefined||v===null)?'':String(v).trim();return (t&&t!=='undefined'&&t!=='null')?t:''};
const pn=s=>{const v=nmOk(s)||nmLabel();return '\u0001'+esc(v)+'\u0002'};
const trP=t=>t.split(/(\u0001[^\u0002]*\u0002)/).map(x=>x[0]==='\u0001'?x:trT(x)).join('');
Object.assign(EN,{'تعادل! إعادة التصويت بين المتعادلين بس':'Tie! Re-vote between the tied players only'});
const TRH=h=>{h=TRH0(h);return h.replace(/[\u0001\u0002]/g,'')};
const TRH0=h=>TRON()?('>'+h+'<').replace(/>([^<>]+)</g,(m,t)=>'>'+rtr(trP(t))+'<').replace(/(placeholder|aria-label)=(["'])(.*?)\2/g,(m,a,q,v)=>a+'='+q+trT(v)+q).slice(1,-1).replace(/text-align:right/g,'text-align:left'):h;
function applyDir(){const d=LANG4==='ar'?'rtl':'ltr';document.documentElement.setAttribute('dir',d);document.documentElement.setAttribute('lang',LANG4);document.title=LANG4==='ar'?'Imposter Squad - لعبة الجاسوس أونلاين مجاناً':(LANG4==='fr'?"Imposter Squad - Le jeu de l'imposteur en ligne, gratuit":(LANG4==='de'?'Imposter Squad - Das Spionagespiel kostenlos online':'Imposter Squad - Play the spy game online for free'));if(typeof app!=='undefined')app.setAttribute('dir',d)}
function togTheme(){const d=document.documentElement,c=d.getAttribute('data-theme')||(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');const n=c==='dark'?'light':'dark';d.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}}
function langMenu(){try{var old=document.getElementById('langm');if(old){old.remove();return}}catch(e){}
var d=document.createElement('div');d.id='langm';
d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(8,10,25,.72);display:flex;align-items:center;justify-content:center;padding:18px';
var opts=[['en','English'],['fr','Français'],['de','Deutsch'],['ar','العربية']];
d.innerHTML='<div style="background:#141a2e;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:14px;min-width:240px;max-width:92vw;direction:ltr"><div style="font-weight:800;margin-bottom:10px;text-align:center;color:#fff">Choose language / اختار اللغة</div>'+opts.map(function(o){return '<button class="b" style="width:100%;margin:6px 0" onclick="pickLang(\''+o[0]+'\')">'+o[1]+(LANG4===o[0]?' ✓':'')+'</button>'}).join('')+'</div>';
document.body.appendChild(d)}
function pickLang(l){try{var d=document.getElementById('langm');if(d)d.remove()}catch(e){}setLang(l)}
function setLang(l){LANG4=(l==='ar'||l==='fr'||l==='de'||l==='en')?l:'en';LANG=(LANG4==='ar')?'ar':'en';try{localStorage.setItem('lang',LANG4)}catch(e){}applyDir();toHome()}

const WORDS={"وظائف":["طبيب","مهندس","مدرس","طيار","موسيقي","محامي","شرطي","طباخ"],"حيوانات":["أسد","فيل","قطة","كلب","نمر","زرافة","حصان","دلفين"],"أماكن":["كافيه","فندق","مول","سوبر ماركت","مطار","مستشفى","شاطئ","مدرسة"],"دول":["مصر","السعودية","سوريا","إيطاليا","فرنسا","إسبانيا","الصين","الهند","أمريكا"],"أكل":["كشري","بيتزا","سوشي","نودلز","برجر"]};
const MIX='ميكس',MIN=3;
const S={cat:MIX,players:[],scores:{},oddDiff:false};let G={};
const app=document.getElementById('app'),$=s=>document.querySelector(s);
const toTop=()=>{const sc=document.getElementById('scroll');if(sc)sc.scrollTop=0;window.scrollTo(0,0)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const V=h=>{const up=V.h?'':`<button class='up' onclick='toHome()' aria-label='رجوع للرئيسية'>${TRON()?'←':'→'}</button>`;V.h=0;applyDir();app.innerHTML=TRH(up+h);toTop();coinFloat();myNameTag();try{rexNoteCheck()}catch(e){}try{adSlotSync()}catch(e){}};
const btn=(t,fn,c='')=>`<button class="b ${c}" onclick="${fn}">${t}</button>`;
const coinSkipBtn=fn=>`<button class="b" style="background:#F4C542;color:#3B2F47;border-color:#F4C542;font-weight:800" onclick="${fn}">🪙 تخطي المرحلة · ${COIN_SKIP}</button>`;
const back=(t,fn)=>`<button class="t" onclick="${fn}">${t}</button>`;

const DET='<svg xmlns="http://www.w3.org/2000/svg" viewBox="220 270 700 754"><path d="M230 1024 L250 790 Q262 690 380 668 L644 668 Q762 690 774 790 L794 1024 Z" fill="#C99A5B"/><polygon points="380,668 470,668 512,800 430,880" fill="#A97E45"/><polygon points="644,668 554,668 512,800 594,880" fill="#A97E45"/><polygon points="458,668 566,668 512,790" fill="#F4F4F8"/><polygon points="500,730 524,730 534,820 512,848 490,820" fill="#D8432B"/><rect x="470" y="600" width="84" height="80" fill="#E8B88A"/><ellipse cx="512" cy="520" rx="118" ry="132" fill="#F1C9A0"/><ellipse cx="394" cy="525" rx="16" ry="28" fill="#E8B88A"/><ellipse cx="630" cy="525" rx="16" ry="28" fill="#E8B88A"/><ellipse cx="512" cy="440" rx="228" ry="50" fill="#14182E"/><path d="M384 440 Q384 290 512 284 Q640 290 640 440 Z" fill="#14182E"/><rect x="384" y="388" width="256" height="40" fill="#D8432B"/><path d="M440 492 q30 -22 62 -4 M522 488 q32 -18 62 4" stroke="#3B2A1E" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="470" cy="525" rx="13" ry="16" fill="#1F2A5A"/><ellipse cx="554" cy="525" rx="13" ry="16" fill="#1F2A5A"/><path d="M512 535 q-16 36 4 46" stroke="#D9A57B" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M450 598 q62 -42 124 0 q-30 -16 -62 -6 q-32 -10 -62 6z" fill="#3B2A1E"/><path d="M480 628 q32 14 64 0" stroke="#9B5B43" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M730 800 L842 742" stroke="#C99A5B" stroke-width="96" stroke-linecap="round"/><path d="M836 664 L900 740" stroke="#7A4A28" stroke-width="38" stroke-linecap="round"/><circle cx="872" cy="740" r="42" fill="#F1C9A0"/><circle cx="750" cy="560" r="150" fill="#9AD1FF" fill-opacity=".38"/><circle cx="750" cy="560" r="150" fill="none" stroke="#E8B04A" stroke-width="26"/><path d="M660 500 q30 -60 100 -66" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".75"/></svg>';
function appSet(){
  const cur=k=>k==='sound'||k==='vib'?(CFG[k]?'on':'off'):k==='mus'?(musOn()?'on':'off'):CFG[k];
  const row=(l,k,o)=>`<div class="srow"><b>${l}</b><div class="wrap">${o.map(([v,t])=>`<button class="chip2 ${cur(k)===v?'on':''}" data-k="${k}" data-v="${v}" onclick="cfgSet(this.dataset.k,this.dataset.v)" aria-label="${l}" aria-pressed="${cur(k)===v}">${t}</button>`).join('')}</div></div>`;
  V(`<h1>⚙️ الإعدادات</h1>`+row('الصوت','sound',[['on','شغال'],['off','مقفول']])+row('موسيقى الخلفية','mus',[['on','شغال'],['off','مقفول']])+`<p class="m s" id="musSt" style="margin:-8px 0 10px">${(musOn()&&CFG.sound)?(MUS.started?'🎵 ✓':'🎵 …'):'🎵 ⏸'}</p>`+row('الاهتزاز','vib',[['on','شغال'],['off','مقفول']])+row('الجودة (الدقة)','q',[['high','عالية'],['mid','متوسطة'],['low','منخفضة']])+row('الحركة (الفريمات)','anim',[['full','كاملة · 60'],['lite','خفيفة · 30'],['off','بدون']])+`<p class="m s">الاهتزاز بيشتغل على الموبايلات اللي بتدعمه بس. الجودة المنخفضة والحركة الخفيفة بيوفّروا البطارية ويخلّوا اللعب أسلس على الأجهزة الضعيفة.</p>
  <p class="m">تابعنا</p>
  <div class="soc"><a href="${SOCIAL.tiktok}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#111"/><path transform="translate(3 3) scale(.9)" d="M16.5 3c.3 2.3 1.7 3.8 4 4v3.2c-1.5 0-2.9-.5-4-1.3v6.1c0 3-2.4 5.5-5.5 5.5S5.5 18 5.5 15s2.4-5.5 5.5-5.5c.3 0 .6 0 .9.1v3.3c-.3-.1-.6-.2-.9-.2-1.2 0-2.2 1-2.2 2.3s1 2.3 2.2 2.3 2.3-1 2.3-2.3V3h3.2z" fill="#fff"/></svg>تيك توك</a><a href="${SOCIAL.facebook}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#1877F2"/><path d="M16.6 24v-8h2.7l.4-3.2h-3.1v-2c0-.9.3-1.5 1.600-1.500h1.700V6.400c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.500-4 4.100v2.400H10.800V16h2.700v8z" fill="#fff"/></svg>فيسبوك</a></div>`);
}
function cfgSet(k,v){
  if(k==='mus'){musSet(v==='on');appSet();return}
  if(k==='sound'||k==='vib')CFG[k]=v==='on';else CFG[k]=v;
  cfgSave();applyCfg();
  if(k==='sound'){try{adConfig({sound:CFG.sound?'on':'off'})}catch(e){};try{musSync()}catch(e){}}if(k==='sound'&&CFG.sound)obeep(520);if(k==='vib'&&CFG.vib)vib(60);
  appSet();
}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b){vib(8);obeep(480,.04)}});
const BOTI='<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5V6"/><circle cx="12" cy="2.6" r="1.1" fill="currentColor" stroke="none"/><rect x="4.5" y="7" width="15" height="12" rx="5"/><circle cx="9.3" cy="12.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.2" r="1.15" fill="currentColor" stroke="none"/><path d="M9.5 15.6c.8.7 1.6 1 2.5 1s1.7-.3 2.5-1"/></svg>';
let HB=[],HBT=0;
const HBQ=[['قواعد الامبوستر','Imposter rules'],['النقاط','Scoring'],['الكوينز','Coins'],['الأصحاب','Friends'],['خمّن الشخصية','Guess the Character'],['مين عمل اللعبة؟','Who made the game?']];
function helpBot(){
  V.h=1;HB=[];clearTimeout(HBT);try{HELPBOT&&HELPBOT.reset&&HELPBOT.reset()}catch(e){}
  const en=LANG==='en';
  V(`<div class="hbw"><div class="hbh"><span class="hba">${BOTI}</span><div><b>كاثرين 🤖</b><small>اسألني عن اللعبة أو أي حاجة تانية</small></div></div><div class="hbl" id="chat"></div><button class="hbdn" id="hbdn" onclick="hbDown()" aria-label="رسائل جديدة"><span class="hbdni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span><span class="hbdnl">رسائل جديدة</span></button><div class="hbq" id="hbq">${HBQ.map(q=>`<button class="hbchip" data-q="${esc(q[en?1:0])}">${esc(q[en?1:0])}</button>`).join('')}</div><div class="hbc"><textarea id="hbin" rows="1" maxlength="120" placeholder="اسأل عن اللعبة…"></textarea><button class="hbs hbdict" id="hbv" type="button" onclick="hbVoice()" aria-label="رسالة صوتية" aria-pressed="false"><span class="hbmic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></span><span class="hbbars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button><button class="hbs" onclick="hbSend()" aria-label="أرسل">↑</button></div></div>`+back('رجوع','home()'));
  const l=$('#chat');l.onscroll=hbScr;
  $('#hbq').onclick=e=>{const b=e.target.closest('.hbchip');if(b)hbSend(b.dataset.q)};
  hbMsg(HELPBOT.greet(),0);
  const f=$('#hbin');f.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();hbSend()}};
  f.oninput=()=>{f.style.height='auto';f.style.height=Math.min(96,f.scrollHeight)+'px'};
}
function hbNear(c){return c.scrollHeight-c.scrollTop-c.clientHeight<60}
function hbScr(){const c=$('#chat'),b=$('#hbdn');if(!c||!b)return;if(hbNear(c))b.classList.remove('on','lb');else b.classList.add('on')}
function hbDown(){const c=$('#chat');if(c){c.scrollTo({top:c.scrollHeight,behavior:'smooth'});const b=$('#hbdn');if(b)b.classList.remove('on','lb')}}
function hbTime(){try{return new Date().toLocaleTimeString(LANG==='en'?'en-US':'ar-EG',{hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
const hbLnk=s=>esc(s).replace(/https?:\/\/[^\s]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer" dir="ltr">${u}</a>`);
function hbMsg(t,u,typing){
  const c=$('#chat');if(!c)return;
  const near=hbNear(c);
  const d=document.createElement('div');d.className='hbm'+(u?' u':'');
  d.innerHTML=typing?`<div class="hbb hbsk" role="status" aria-label="${LANG==='en'?'Catherine is thinking...':'كاثرين بتفكر...'}"><span class="skav"></span><span class="skl"></span><span class="skl"></span><span class="skl"></span></div>`:`<div class="hbb">${u?esc(t):hbLnk(t)}</div><small>${hbTime()}</small>`;
  c.appendChild(d);HB.push([t,u]);
  if(near||u)c.scrollTop=c.scrollHeight;else{const b=$('#hbdn');if(b)b.classList.add('on','lb')}
  return d;
}
const REXW='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev';
let HBREC=null;
async function hbVoice(){
  const btn=$('#hbv');
  if(HBREC&&HBREC.state==='recording'){try{HBREC.stop()}catch(e){}return}
  const ar=LANG!=='en';
  if(!navigator.mediaDevices||!window.MediaRecorder){hbMsg(ar?'الرسائل الصوتية مش مدعومة على الجهاز ده.':'Voice notes are not supported on this device.',0);return}
  let st=null;
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){hbMsg(ar?'محتاج إذن المايك عشان أسمعك.':'I need microphone permission to hear you.',0);return}
  try{
    let mt='';
    try{if(MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))mt='audio/webm;codecs=opus';else if(MediaRecorder.isTypeSupported('audio/mp4'))mt='audio/mp4'}catch(e){}
    HBREC=mt?new MediaRecorder(st,{mimeType:mt}):new MediaRecorder(st);
    const parts=[];
    HBREC.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
    HBREC.onstop=async()=>{
      try{st.getTracks().forEach(t=>t.stop())}catch(e){}
      if(btn){btn.classList.remove('rec');btn.setAttribute('aria-pressed','false')}
      const btype=(HBREC&&HBREC.mimeType)||'audio/webm';
      const blob=new Blob(parts,{type:btype});
      const shortMsg=ar?'مقدرتش أسمع حاجة — اتكلم شوية أطول وجرّب تاني.':'I did not catch any audio — talk a bit longer and try again.';
      const offMsg=ar?'الرسائل الصوتية مش شغالة دلوقتي، اكتبلي هنا وأنا أرد.':'Voice is not working right now. Type to me here and I will answer.';
      if(blob.size<1200){hbMsg(shortMsg,0);return}
      const ty=hbMsg('',0,true);
      try{
        const r=await fetch(REXW+'/stt?lang='+(LANG==='en'?'en':'ar'),{method:'POST',headers:{'Content-Type':btype},body:blob});
        let d=null;try{d=await r.json()}catch(e){}
        if(ty)ty.remove();
        if(r.ok&&d&&d.ok&&d.text)hbSend(d.text,1);
        else if((d&&d.unavailable)||!r.ok)hbMsg(offMsg,0);
        else hbMsg(ar?'مقدرتش أفهم الكلام، جرّب تاني؟':'I could not make out the words, try again?',0);
      }catch(e){if(ty)ty.remove();hbMsg(offMsg,0)}
    };
    HBREC.start(1000);
    if(btn){btn.classList.add('rec');btn.setAttribute('aria-pressed','true')}
    setTimeout(()=>{try{if(HBREC&&HBREC.state==='recording')HBREC.stop()}catch(e){}},20000);
  }catch(e){try{st.getTracks().forEach(t=>t.stop())}catch(_){}}
}
let REXAU=null,REXSQ=0;
function rexStop(){try{if(REXAU){REXAU.pause();REXAU.src='';REXAU=null}}catch(e){}try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}}
async function rexSpeak(t){
  const txt=String(t||'').replace(/[*_`#>|]/g,' ').slice(0,320);
  if(!txt)return;
  rexStop();const my=++REXSQ;
  try{
    const r=await fetch(REXW+'/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:txt,lang:LANG==='en'?'en':'ar'})});
    const ct=(r.headers.get('Content-Type')||'');
    if(r.ok&&ct.indexOf('audio')===0){
      const bl=await r.blob();
      if(my!==REXSQ)return;
      const url=URL.createObjectURL(bl);
      const au=new Audio(url);REXAU=au;
      try{if(typeof musDuck==='function')musDuck(true)}catch(e){}
      const vb=document.getElementById('hbv');if(vb)vb.classList.add('spk');
      au.onended=au.onerror=()=>{if(REXAU===au)REXAU=null;try{if(typeof musDuck==='function')musDuck(false)}catch(e){};try{URL.revokeObjectURL(url)}catch(e){};const v2=document.getElementById('hbv');if(v2)v2.classList.remove('spk')};
      try{await au.play();return}catch(e){}
    }
    else if(r.ok&&ct.indexOf('application/json')===0){
      let dj=null;try{dj=await r.json()}catch(e){}
      if(dj&&dj.speak===false){const v0=document.getElementById('hbv');if(v0)v0.classList.remove('spk');return}
    }
  }catch(e){}
  const vb2=document.getElementById('hbv');if(vb2)vb2.classList.remove('spk');
  if(my!==REXSQ)return;
  try{if(window.rexSpeakDevice)window.rexSpeakDevice(txt)}catch(e){}
}
window.rexSpeakDevice=function(t){
  try{
    if(!('speechSynthesis' in window))return;
    var txt=String(t||'').replace(/[*_`#>|]/g,' ').slice(0,300);
    if(!txt)return;
    var ar=/[\u0600-\u06FF]/.test(txt);
    var u=new SpeechSynthesisUtterance(txt);
    u.lang=ar?'ar-EG':'en-US';
    u.rate=1.05;u.pitch=1.15;
    var vs=window.speechSynthesis.getVoices()||[];
    var pick=vs.filter(function(v){return (v.lang||'').toLowerCase().indexOf(ar?'ar':'en')===0});
    if(pick.length)u.voice=pick[0];
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }catch(e){}
};
function hbSend(q,voice){window.HBVOICE=!!voice;dchAdd('ask');
  const f=$('#hbin');q=(q||(f&&f.value)||'').trim();if(!q)return;
  if(f){f.value='';f.style.height='auto'}
  const qb=$('#hbq');if(qb)qb.style.display='none';
  hbMsg(q,1);
  const ty=hbMsg('',0,true);
  clearTimeout(HBT);HBT=setTimeout(()=>{Promise.resolve(HELPBOT.answer(q)).then(a=>{const ms=Math.min(2200,350+String(a).length*14+Math.random()*400);setTimeout(()=>{if(ty)ty.remove();HB.pop();hbMsg(a,0);if(voice)rexSpeak(a);window.HBVOICE=false},ms)})},250+Math.random()*250);
}

/* ===== الإشعارات: جرس + إيه الجديد + أونلاين ===== */
let NW={ev:[],fr:{},cl:null};
try{NW.ev=JSON.parse(localStorage.getItem('nwev')||'[]')}catch(e){NW.ev=[]}
function nwSeen(){try{return +localStorage.getItem('nwseen')||0}catch(e){return 0}}
function nwUnseen(){const v=NW.cl?(+localStorage.getItem('nwv')||0):99;return NW.ev.filter(e=>e.at>nwSeen()).length+(NW.cl&&NW.cl.v>v?NW.cl.items.length:0)}
function nwBadge(){const b=$('#nwbdg');if(!b)return;const n=nwUnseen();b.style.display=n?'flex':'none';b.textContent=n>9?'9+':n}
function nwPush(t,te){NW.ev.push({t,te,at:Date.now()});NW.ev=NW.ev.slice(-20);try{localStorage.setItem('nwev',JSON.stringify(NW.ev))}catch(e){}nwBadge()}
function nwLoad(){fetch('changelog.json?t='+Date.now(),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v){NW.cl=j;nwBadge()}}).catch(()=>{})}
function nwOpen(){
  V.h=1;
  const v=+localStorage.getItem('nwv')||0;
  const clItems=NW.cl&&NW.cl.v>v?NW.cl.items:[];
  const evs=[...NW.ev].reverse();
  const h=clItems.map(i=>`<div class="cm">✨ ${esc(LANG==='en'&&i.en?i.en:i.ar)}</div>`).join('')+evs.map(e=>`<div class="cm">👥 ${esc(LANG==='en'&&e.te?e.te:e.t)}</div>`).join('');
  V(`<h1>🔔 الإشعارات</h1><div class="chat nwlist">${h||'<p class="m">مفيش إشعارات جديدة 🎉</p>'}</div>`+back('رجوع','home()'));
  try{localStorage.setItem('nwseen',String(Date.now()));if(NW.cl)localStorage.setItem('nwv',String(NW.cl.v))}catch(e){}
}
async function nwPoll(){
  const u=fbUser();if(!u||!FBDB||document.hidden)return;
  try{
    const s=await FBDB.collection('friends').doc(u.uid).collection('list').get();
    for(const d of s.docs){
      let on=false;const p=await FBDB.collection('presence').doc(d.id).get();
      if(p.exists)on=(Date.now()-(p.data().last||0))<180000;
      const nm=(p.exists&&p.data().name)||d.data().name||d.id;
      if(NW.fr[d.id]===false&&on)nwPush(nm+' بقى أونلاين 🟢',nm+' is online 🟢');
      NW.fr[d.id]=on;
    }
  }catch(e){}
}
setInterval(()=>{nwPoll()},60000);
nwLoad();
function shareGame(){var u='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';var m=LANG==='en'?'Play Imposter Squad with me \u{1F575}\uFE0F Free, no download: ':'العب معايا Imposter Squad \u{1F575}\uFE0F مجاناً وبدون تحميل: ';window.open('https://wa.me/?text='+encodeURIComponent(m+u),'_blank','noopener')}
function home(){ADGAME=false;try{musDuck(false)}catch(e){}V.h=1;shopApply();V(`<div class="hm">
<div class="hm-top"><button class="chip2 hm-ico" onclick="appSet()" aria-label="الإعدادات">⚙️</button><div class="hm-lang" dir="ltr"><button class="chip2 on" onclick="langMenu()" aria-label="${LANG4==='ar'?'تغيير اللغة':'Change language'}">🌐 ${LANG4==='fr'?'Français':LANG4==='de'?'Deutsch':LANG4==='ar'?'العربية':'English'}</button></div><div class="hm-tools"><button class="chip2 hm-ico" onclick="helpBot()" aria-label="مساعدة">${BOTI}</button><button class="chip2 hm-ico nwbtn" onclick="nwOpen()" aria-label="الجديد">🔔<span class="nwbdg" id="nwbdg" style="display:none"></span></button><button class="chip2 hm-ico" onclick="togTheme()" aria-label="الوضع الداكن">🌓</button>${coinTop()}</div></div>
<div class="hm-herowrap"><button class="hm-hero" onclick="S.mode='imp';cats()"><div class="hm-art">${DET}</div><h1>Imposter Squad</h1><p>العب مع صحابك من أي مكان</p><span class="hm-cta">العب</span></button>${acctChip()}</div>
${nySplash()}${dailyBar()}<button class="b" onclick="coinAd()" style="width:100%;margin-bottom:10px;font-weight:800;background:#2F6FDE;color:#fff;border-color:#2F6FDE">📺 ${LANG==='en'?'Watch an ad and earn '+COIN_AD+' 🪙':'اتفرج على إعلان واكسب '+COIN_AD+' 🪙'}</button><div class="hm-grid"><button class="hm-card c-bomb" onclick="bombOpen()"><div class="em">${BOOMART}</div><h2>القنبلة</h2></button><button class="hm-card c-guess" onclick="guessHome()"><div class="em">${GUESSART}</div><h2>خمّن الشخصية</h2></button><button class="hm-card c-oops" onclick="oopsHome()"><div class="em">${OOPSART}</div><h2 dir="ltr">Oops!</h2></button><button class="hm-card c-mil" onclick="milOpen()"><div class="em">${MILART}</div><h2>المليون</h2></button></div>
<button class="b g" onclick="shareGame()" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px"><span>\u{1F4F2}</span><span>ابعت لصحابك</span></button>
<p class="m hm-intro">لعبة الجاسوس الجماعية للشلة (Imposter Squad) — العب أونلاين أو على نفس الموبايل مجاناً وبدون تحميل، واستمتع بألعاب القنبلة، خمّن الشخصية، والمليون مع أصحابك.</p>
</div>`);nwBadge();setTimeout(()=>prizeClaim('open'),900)}
function cats(){
  const c=[MIX,...Object.keys(WORDS)].map(x=>btn(x,`setCat(this.dataset.c)" data-c="${x}`)).join('');
  V(`<h1>اختار الفئة</h1><div class="wrap">${c}</div>${btn('🌐 أونلاين',"onOpen('imp')")}${back('رجوع','home()')}`);
}
function setCat(c){S.cat=c;players()}

function players(err=''){
  const rows=S.players.map((p,i)=>`<div class="row"><b>${pn(p)}</b><span><button class="t" onclick="nameForm(${i})">تعديل</button><button class="t" onclick="del(${i})">حذف</button></span></div>`).join('');
  V(`<h1>اللاعبين</h1><p class="m">الفئة: ${S.cat}</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${err?`<p class="e">${err}</p>`:''}
  <label class="sw"><input type="checkbox" ${S.oddDiff?'checked':''} onchange="S.oddDiff=this.checked"> الامبوستر ياخد كلمة مختلفة</label>
  <p class="m s">لو مقفول: الامبوستر بيشوف «أنت برّه»</p>
  ${S.players.length>=MIN?btn('العب','start()','bl'):`<p class="m">محتاج ${MIN} لاعبين على الأقل</p>`}${back('تغيير الفئة','cats()')}`);
}
function nameForm(i,err=''){
  V(`<h1>${i<0?'لاعب جديد':'تعديل الاسم'}</h1><input type="text" id="nm" maxlength="20" placeholder="اسم اللاعب" value="${i<0?'':esc(S.players[i])}">${err?`<p class="e">${err}</p>`:''}${btn('حفظ',`saveName(${i})`,'g')}${back('رجوع','goBack()')}`);
  const f=$('#nm');f.focus();f.onkeydown=e=>{if(e.key==='Enter')saveName(i)};
}
function saveName(i){
  const n=$('#nm').value.trim();
  if(!n)return nameForm(i,'اكتب الاسم الأول');
  if(S.players.some((p,j)=>p===n&&j!==i))return nameForm(i,'الاسم ده موجود');
  if(i<0){S.players.push(n);S.scores[n]=S.scores[n]||0}
  else{const o=S.players[i];S.players[i]=n;if(o!==n){S.scores[n]=S.scores[o]||0;delete S.scores[o]}}
  goBack();
}
function del(i){const n=S.players[i];delete S.scores[n];S.players.splice(i,1);goBack()}

function start(){ADGAME=true;
  if(S.players.length<MIN)return players();
  const P=[...S.players],cat=S.cat===MIX?pick(Object.keys(WORDS)):S.cat;
  const pool=shuf(WORDS[cat]),main=pool[0],same=pool.slice(1);
  const other=Object.entries(WORDS).filter(([c])=>c!==cat).flatMap(([,w])=>w);
  const options=shuf([main,...shuf(same).slice(0,4),...shuf(other).slice(0,5)]);
  G={P,odd:rnd(P.length),main,oddWord:S.oddDiff?pick(same):null,cat,options,order:shuf(P),votes:P.map(()=>0)};
  deal(0,false);
}
function deal(c,rev){
  const n=G.P.length,h=`<p class="m">اللاعب ${c+1} من ${n}</p>`;
  if(rev)obeep(700,.06);
  if(!rev)return V(h+`<p>أعطِ الهاتف إلى</p><h1 class="big">${pn(G.P[c])}</h1>`+btn('اعرض كلمتي',`deal(${c},true)`,'bl'));
  const odd=c===G.odd,w=odd?G.oddWord:G.main,imp=odd&&!w;
  V(h+`<h2>${pn(G.P[c])}</h2><div class="card ${imp?'r':''}">${imp?'أنت برّه 🕵️':esc(w)}</div>`+btn('إخفاء والتالي',c+1<n?`deal(${c+1},false)`:'ask(0)','bl'));
}
function ask(s){
  const o=G.order,n=o.length;
  V(`<p class="m">السؤال ${s+1} من ${n}</p><div class="chip" style="background:var(--red)">${pn(o[s])}</div><p class="m">اسأل</p><p style="color:var(--red);font-size:24px">▼</p><div class="chip" style="background:var(--navy)">${pn(o[(s+1)%n])}</div>`+btn('التالي',s+1<n?`ask(${s+1})`:'vote(0)','bl'));
}
function vote(v){
  const cand=G.tie||G.P.map((_,i)=>i);
  const b=cand.map(j=>j===v?'':btn(pn(G.P[j]),`cast(${v},${j})`)).join('');
  V(`${G.tie?'<p class="m">تعادل! إعادة التصويت بين المتعادلين بس</p>':''}<p class="m">التصويت · ${v+1} من ${G.P.length}</p><p>أعطِ الهاتف إلى</p><h1>${pn(G.P[v])}</h1><h2 style="color:var(--red)">شاكك في مين؟</h2><div class="wrap">${b}</div>`);
}
function cast(v,j){obeep(560,.05);G.votes[j]++;v+1<G.P.length?vote(v+1):imp()}
const caught=()=>{const m=Math.max(...G.votes),t=G.votes.map((c,i)=>c===m?i:-1).filter(i=>i>=0);return t.length===1&&t[0]===G.odd};
function imp(){
  const m=Math.max(...G.votes),t=G.votes.map((c,i)=>c===m?i:-1).filter(i=>i>=0);
  if(t.length>1&&!G.revoted){obeep(300,.12);G.revoted=1;G.tie=t;G.votes=G.P.map(()=>0);vote(0);return}
  G.tie=null;
  const c=caught();
  if(c)obeep(880,.3);else obeep(200,.25);
  V(`<p class="m">الامبوستر هو</p><h1 class="big" style="color:var(--red)">${pn(G.P[G.odd])}</h1><b>${c?'اتكشف بالتصويت':'نجا من التصويت'}</b>`+btn('التالي',c?'guess()':'fin(null)','bl'));
}
function guess(){
  V(`<h2>الامبوستر يختار الكلمة</h2><div class="wrap">${G.options.map((w,i)=>btn(esc(w),`fin(G.options[${i}]===G.main)`)).join('')}</div>`);
}
function fin(r){
  dchAdd('imp');
  if(!G.paid){G.paid=1;winReward()}
  const odd=G.P[G.odd],c=caught(),win=!c||r===true;
  if(win)S.scores[odd]=(S.scores[odd]||0)+2;
  else G.P.forEach(p=>{if(p!==odd)S.scores[p]=(S.scores[p]||0)+1});
  const [msg,col]=r===null?['الامبوستر نجا من التصويت','red']:r?['الامبوستر عرف الكلمة ✔','red']:['خطأ ✘ الامبوستر مخمّنش صح','green'];
  if(win)obeep(200,.25);else obeep(880,.3);
  scores(msg,col);
}
function scores(msg,col){
  const rows=[...S.players].sort((a,b)=>(S.scores[b]||0)-(S.scores[a]||0)).map(p=>`<div class="sc"><span>${pn(p)}</span><span>${S.scores[p]||0}</span></div>`).join('');
  V(`<h1 style="color:var(--${col})">${msg}</h1><p>الكلمة: <b>${esc(G.main)}</b> · الفئة: ${G.cat}</p>${G.oddWord?`<p class="m">كلمة الامبوستر كانت: ${esc(G.oddWord)}</p>`:''}<p class="m">النقاط</p>${rows}<div class="wrap">${btn('دور جديد','start()','bl')}${btn('تعديل','players()')}</div>`);
}
/* ===== لعبة القنبلة ===== */
const star=(cx,cy,ro,ri,n,rot=0)=>Array.from({length:n*2},(_,i)=>{const r=i%2?ri:ro,a=Math.PI*i/n+rot;return (cx+r*Math.cos(a)).toFixed(0)+','+(cy+r*Math.sin(a)).toFixed(0)}).join(' ');
const burst=(cx,cy,s)=>`<polygon points='${star(cx,cy,s,s*.62,12)}' fill='#D8432B'/><polygon points='${star(cx,cy,s*.8,s*.5,12,.15)}' fill='#F5A623'/><polygon points='${star(cx,cy,s*.58,s*.36,12,.05)}' fill='#FFE066'/>`;
const PPL=['#2E9E4F','#2F6FDE','#F5A623','#9B59D0','#16B0A5'].map((c,i)=>{const x=50+i*75;return `<g><path d='M${x-22} 290 v-18 q0-24 22-24 q22 0 22 24 v18z' fill='${c}'/><circle cx='${x}' cy='245' r='19' fill='#FFD9B0'/><circle cx='${x-7}' cy='242' r='2.6' fill='#1F2A5A'/><circle cx='${x+7}' cy='242' r='2.6' fill='#1F2A5A'/><ellipse cx='${x}' cy='252' rx='4' ry='5' fill='#1F2A5A'/></g>`}).join('');
const BOOMART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 290'>${burst(200,112,105)}<circle cx='200' cy='124' r='42' fill='#0E1226'/><rect x='186' y='74' width='28' height='20' rx='5' fill='#0E1226'/><path d='M206 76 q20 -28 46 -22' stroke='#E8DCC0' stroke-width='6' fill='none' stroke-linecap='round'/>${PPL}</svg>`;
const BOMBIC=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 220'><circle cx='100' cy='130' r='70' fill='#1F2A5A' stroke='#6B7391' stroke-width='4'/><circle cx='78' cy='108' r='16' fill='#fff' opacity='.2'/><rect x='82' y='50' width='36' height='24' rx='6' fill='#1F2A5A' stroke='#6B7391' stroke-width='4'/><path d='M104 50 q22 -34 52 -28' stroke='#B9A77F' stroke-width='7' fill='none' stroke-linecap='round'/><polygon points='${star(158,22,20,8,6)}' fill='#F5A623'/></svg>`;
const BOOMBIG=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'>${burst(120,120,115)}</svg>`;
const QS={
'أكلات':['اذكر أكلة مصرية','اذكر نوع حلويات','اذكر أكلة بتتعمل بالأرز','اذكر ماركة مشروبات غازية','اذكر نوع جبنة','اذكر أكلة شارع','اذكر خضار ورقي','اذكر فاكهة صيفي','اذكر مطعم وجبات سريعة','اذكر أكلة بتتشوى','اذكر نوع مكرونة','اذكر نوع عصير'],
'أفلام':['اذكر فيلم أكشن','اذكر فيلم كوميدي مصري','اذكر ممثل أمريكي','اذكر فيلم أنيميشن','اذكر فيلم رعب','اذكر فيلم لأحمد حلمي','اذكر فيلم رومانسي','اذكر مسلسل رمضاني','اذكر ممثلة مصرية','اذكر فيلم له أجزاء كتير','اذكر شخصية كرتون','اذكر مخرج مشهور'],
'كرة القدم':['اذكر لاعب في ريال مدريد','اذكر نادي إنجليزي','اذكر لاعب مصري','اذكر دولة فازت بكأس العالم','اذكر ملعب مشهور','اذكر مدرب مشهور','اذكر نادي في الدوري الإسباني','اذكر لاعب برازيلي','اذكر حارس مرمى','اذكر نادي في الدوري المصري','اذكر لاعب في الدوري الإيطالي','اذكر لاعب بيلبس رقم 10']};
const BT=['كرة القدم','أفلام','أكلات','عشوائي'];
const B={types:new Set(['عشوائي'])};let BG={};
const goBack=()=>S.mode==='bomb'?bombSetup():S.mode==='mil'?milSetup():players();
const qpool=()=>B.types.has('عشوائي')?Object.values(QS).flat():[...B.types].flatMap(t=>QS[t]);
function newQ(){const p=qpool().filter(q=>!BG.used.has(q));if(!p.length)BG.used.clear();const q=pick(p.length?p:qpool());BG.used.add(q);return q}
function bombOpen(){S.mode='bomb';bombSetup()}
function bombSetup(){
  const rows=S.players.map((p,i)=>`<div class='row'><b>${pn(p)}</b><span><button class='t' onclick='nameForm(${i})'>تعديل</button><button class='t' onclick='del(${i})'>حذف</button></span></div>`).join('');
  const sel=B.types.has('عشوائي')?'عشوائي (كل الأنواع)':[...B.types].join('، ');
  V(`<button class='b dots' onclick='B.pre=false;bombTypes()'><i>•••</i>اختار أنواع الأسئلة</button><p class='m'>${sel}</p><h1>القنبلة</h1><p class='m'>اللاعبين</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${S.players.length>=2?btn('ابدأ اللعبة','bombPre()','bl'):`<p class='m'>محتاج لاعبين على الأقل</p>`}${back('رجوع','home()')}`);
}
function bombTypes(){
  const c=BT.map(t=>`<button class='chip2 ${B.types.has(t)?'on':''}' data-t='${t}' onclick='togType(this.dataset.t)'>${t}</button>`).join('');
  V(`<h2>اختار أنواع الأسئلة</h2><p class='m'>اختار نوع أو أكتر، أو عشوائي لكل الأنواع</p><div class='wrap'>${c}</div>${btn('تم',B.pre?'bombStart()':'bombSetup()','g')}`);
}
function togType(t){
  if(t==='عشوائي')B.types=new Set(['عشوائي']);
  else{B.types.delete('عشوائي');B.types.has(t)?B.types.delete(t):B.types.add(t);if(!B.types.size)B.types=new Set(['عشوائي'])}
  bombTypes();
}
function bombPre(){B.pre=true;bombTypes()}
function bombStart(){ADGAME=true;
  B.pre=false;clearTimeout(BG.t);
  const P=[...S.players];
  BG={P,cur:rnd(P.length),used:new Set(),over:false,end:Date.now()+(40+rnd(81))*1000};
  BG.q=newQ();BG.t=setTimeout(boom,BG.end-Date.now());
  bombShow();
}
function bombShow(){
  V(`<p class='m'>الدور على</p><h1 class='big'>${pn(BG.P[BG.cur])}</h1><div class='qcard'>${esc(BG.q)}</div><div class='bomb' role='button' tabindex='0' onclick='bombNext()' style='cursor:pointer'>${BOMBIC}</div><p class='m s'>اضغط على القنبلة لتمريرها للي بعدك</p>${btn('صعبة، غيّر السؤال','bombChange()')}`);
}
function bombNext(){if(Date.now()>=BG.end)return boom();BG.cur=(BG.cur+1)%BG.P.length;BG.q=newQ();obeep(600,.05);vib(15);bombShow()}
function bombChange(){if(Date.now()>=BG.end)return boom();BG.q=newQ();bombShow()}
function boom(){
  if(BG.over)return;BG.over=true;dchAdd('bomb');winReward();clearTimeout(BG.t);obeep(120,.5);vib([250,80,250]);
  V(`<div class='boomfig'>${BOOMBIG}</div><h1>القنبلة فرقعت!</h1><h2 style='color:var(--red)'>${pn(BG.P[BG.cur])} خسران</h2><div class='wrap'>${btn('إعادة اللعب','bombStart()','bl')}${btn('خروج','bombExit()')}</div>`);
}
function toHome(){onClose();milStop();clearTimeout(BG.t);clearOT();guessClear();clearTimeout(G.tmr);O=null;S.mode=null;home()}
function bombExit(){clearTimeout(BG.t);S.mode=null;home()}
/* ===== خمّن الشخصية (Guess Who) ===== */
const GWSK=['#F6CBA3','#B97A4B','#6E4026'],GWEY={br:'#6B3E1F',bl:'#2F8DE4',gr:'#3FAE49'},GWHC={blk:'#1E1A1A',brn:'#5A3720',bld:'#F2C94C',red:'#C4552B',gry:'#C9CCD6'};
const GWSH=['#C62F1B','#1560C8','#23902F','#D98A00','#6232D0','#08857B'],GWBG=['#FF7F5C','#19B5F0','#5CC43A','#FFB81F','#A56BFF'],GWHT=['#2F8DE4','#E4503A','#3FAE49','#8B5CF6','#F2A918'];
/* الاسم، النوع، البشرة، لون الشعر، الشكل، نظارة، قبعة، ذقن، شنب، حلق */
const GWR=[
['ليلى','f',1,'brn','long',0,0,0,0,1],['تامر','m',0,'blk','short',1,0,0,1,0],['سارة','f',0,'blk','long',1,0,0,0,0],['منى','f',2,'blk','curly',0,0,0,0,1],
['حسن','m',3,'blk','short',0,0,1,0,0],['روز','f',0,'gry','bun',1,0,0,0,0],['جاك','m',0,'bld','short',0,1,0,0,0],['ليا','f',1,'red','long',0,0,0,0,0],
['رامي','m',1,'brn','short',0,1,0,0,0],['آية','f',2,'blk','bun',0,0,0,0,1],['بيلا','f',0,'red','curly',0,0,0,0,0],['صوفيا','f',0,'bld','long',0,0,0,0,1],
['جون','m',2,'none','bald',1,0,1,1,0],['هدى','f',1,'gry','long',1,0,0,0,0],['ثيو','m',0,'bld','short',1,0,0,0,0],['آني','f',0,'red','long',0,0,0,0,0],
['بول','m',1,'red','short',0,0,1,0,0],['أوليفيا','f',3,'bld','curly',0,0,0,0,1],['كلوي','f',1,'brn','bun',0,0,0,0,0],['نورا','f',2,'brn','short',0,1,0,0,0],
['جيمس','m',0,'blk','short',1,1,0,0,0],['بيل','m',0,'bld','short',0,0,0,1,0],['جوليا','f',2,'gry','curly',0,0,0,0,1],['ناعومي','f',0,'blk','long',0,0,0,0,0],
['ريان','m',0,'none','bald',1,0,0,1,0],['داود','m',3,'blk','curly',0,0,1,0,0],['ميلا','f',1,'bld','short',1,0,0,0,1],['يوسف','m',2,'gry','short',0,1,1,0,0],
['بن','m',2,'none','bald',1,0,0,1,0],['عمر','m',3,'none','bald',0,0,1,0,0],['سيف','m',2,'blk','curly',0,0,0,1,0],['كريم','m',1,'gry','short',0,0,1,0,0],
['جنى','f',2,'red','bun',0,0,0,0,1],['مريم','f',0,'brn','curly',1,0,0,0,0],['فريدة','f',3,'blk','bun',0,1,0,0,0],
['زياد','m',0,'red','short',0,0,0,1,0],['آدم','m',2,'bld','curly',0,0,0,0,0],['سلمى','f',1,'gry','long',0,1,0,0,0],
['ياسين','m',3,'brn','curly',0,0,1,0,0],['حبيبة','f',0,'red','curly',0,0,0,0,1]
].map((r,i)=>({n:r[0],g:r[1],sk:[0,0,1,2][r[2]],ey:['br','bl','gr'][(i*7+(i>>1))%3],hc:r[3],st:r[4],gl:r[5],ht:r[6],bd:r[7],mu:r[8],ea:r[9]})).filter((_,i)=>![3,10,12,15,18,21,22,23,26,28].includes(i));
const gwLen=c=>c.st==='bald'?'bald':(c.st==='long'||c.st==='bun')?'long':'short';
const GWC=[
 {id:'sk',l:'لون البشرة',o:[['0','فاتح'],['1','وسط'],['2','غامق']],f:(c,k)=>String(c.sk)===k},
 {id:'g',l:'الجنس',o:[['m','ولد'],['f','بنت']],f:(c,k)=>c.g===k},
 {id:'ey',l:'لون العين',o:[['br','بني'],['bl','أزرق'],['gr','أخضر']],f:(c,k)=>c.ey===k},
 {id:'ac',l:'إكسسوارات',o:[['gl','نظارة'],['ht','قبعة'],['ea','حلق'],['no','لا يوجد']],f:(c,k)=>k==='no'?!(c.gl||c.ht||c.ea):!!c[k]},
 {id:'hl',l:'طول الشعر',o:[['bald','أصلع'],['short','قصير'],['long','طويل']],f:(c,k)=>gwLen(c)===k},
 {id:'hc',l:'لون الشعر',o:[['blk','أسود'],['brn','بني'],['bld','أشقر'],['red','أحمر'],['gry','رمادي']],f:(c,k)=>c.hc===k},
 {id:'bd',l:'اللحية',o:[['no','لا يوجد'],['mu','شنب'],['bd','لحية']],f:(c,k)=>k==='no'?!(c.bd||c.mu):k==='mu'?(!!c.mu&&!c.bd):!!c.bd},
 {id:'st',l:'تسريحة الشعر',o:[['short','قصير'],['long','طويل'],['curly','كيرلي'],['bun','كعكة']],f:(c,k)=>c.st===k}
];
const GWQ=GWC.flatMap(x=>x.o.map(([k,t])=>[x.id+'.'+k,x.l+': '+t+'؟',c=>x.f(c,k)]));
const GWI=GWQ.map(q=>q[0]);
const GWREDC={};
const gwRed=id=>GWREDC[id]||(GWREDC[id]=new Set(GWQ.filter(b=>b[0]!==id&&(()=>{const a=GWQ[GWI.indexOf(id)][2];return GWR.every(c=>a(c)===b[2](c))||GWR.every(c=>a(c)!==b[2](c))})()).map(b=>b[0])));
const gwUsed=(t,id)=>GW.asked[t].has(id);
const gwAv=i=>{
  const c=GWR[i%GWR.length],sk=GWSK[c.sk],hc=GWHC[c.hc]||'#3B2A22',sh=GWSH[i%6],hat=GWHT[i%5];
  let s=`<rect width='60' height='64' fill='${GWBG[i%5]}'/>`;
  if(c.st==='long')s+=`<path d='M15 30Q13 9 30 9Q47 9 45 30L47 58L13 58Z' fill='${hc}'/>`;
  s+=`<path d='M8 64Q9 48 30 47Q51 48 52 64Z' fill='${sh}'/><rect x='26' y='40' width='8' height='9' fill='${sk}'/><circle cx='17' cy='31' r='3' fill='${sk}'/><circle cx='43' cy='31' r='3' fill='${sk}'/><ellipse cx='30' cy='30' rx='13' ry='15' fill='${sk}'/>`;
  if(c.st==='curly')s+=[[19,17],[25,12],[32,11],[39,14],[43,21],[17,24]].map(p=>`<circle cx='${p[0]}' cy='${p[1]}' r='6.5' fill='${hc}'/>`).join('');
  else if(c.st!=='bald'){
    s+=`<path d='M16.5 29Q15 10 30 10Q45 10 43.5 29Q41 20 30 19Q19 20 16.5 29Z' fill='${hc}'/>`;
    if(c.st==='bun')s+=`<circle cx='30' cy='8' r='5' fill='${hc}'/>`;
  }
  if(c.bd)s+=`<path d='M17 34Q18 51 30 51Q42 51 43 34Q38 43 30 43Q22 43 17 34Z' fill='${hc}'/>`;
  const ec=GWEY[c.ey];s+=`<ellipse cx='24' cy='30' rx='3.2' ry='2.6' fill='#fff'/><ellipse cx='36' cy='30' rx='3.2' ry='2.6' fill='#fff'/><circle cx='24' cy='30' r='2' fill='${ec}'/><circle cx='36' cy='30' r='2' fill='${ec}'/><circle cx='24' cy='30' r='.9' fill='#111'/><circle cx='36' cy='30' r='.9' fill='#111'/><path d='M25 38Q30 42 35 38' stroke='#8A4B3A' stroke-width='1.8' fill='none' stroke-linecap='round'/>`;
  if(c.mu)s+=`<path d='M22 37Q30 33 38 37Q30 40 22 37Z' fill='${hc}'/>`;
  if(c.gl)s+=`<g fill='none' stroke='#1F2A5A' stroke-width='1.4'><circle cx='24' cy='30' r='5'/><circle cx='36' cy='30' r='5'/><path d='M29 30h2'/></g>`;
  if(c.ea)s+=`<circle cx='16' cy='37' r='1.9' fill='#F2C94C'/><circle cx='44' cy='37' r='1.9' fill='#F2C94C'/>`;
  if(c.ht)s+=`<path d='M15 22Q15 7 30 7Q45 7 45 22Z' fill='${hat}'/><rect x='11' y='21' width='38' height='4.5' rx='2.2' fill='${hat}' stroke='#000' stroke-opacity='.18'/>`;
  return `<svg viewBox='0 0 60 64' preserveAspectRatio='xMidYMid slice'>${s}</svg>`;
};
const GUESSART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180'><defs><linearGradient id='gq' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9B6BFF'/><stop offset='1' stop-color='#5B2FD0'/></linearGradient></defs><rect width='300' height='180' rx='22' fill='url(#gq)'/>${[0,1,2,3,4].map(k=>[[9,1,2,3,4],[7,12,16,20,25]][0][k]).map((i,k)=>`<svg x='${22+k*50}' y='24' width='44' height='47' viewBox='0 0 60 64'>${gwAv(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`).join('')}${[5,10,14,18,19].map((i,k)=>`<svg x='${22+k*50}' y='78' width='44' height='47' viewBox='0 0 60 64'>${gwAv(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`).join('')}<text x='150' y='160' font-size='24' font-weight='800' fill='#fff' text-anchor='middle'>?</text></svg>`;

let GW={c:0};
function guessClear(){clearTimeout(GW.c)}
const gwNm=p=>GW.bot?(p===0?'أنت':'الكمبيوتر'):'لاعب '+(p+1);
const gwTile=(i,mini)=>`<button class='gwt' id='gw${mini?'m':''}${i}' ${mini?'':`onclick='gwTap(${i})'`} aria-label='${esc(GWR[i].n)}'><div class='in'><div class='f'>${gwAv(i)}<span>${esc(GWR[i].n)}</span></div><div class='b'>?</div></div></button>`;
const gwGrid=(id,cls)=>`<div class='gwg ${cls||''}' id='${id}'>${GWR.map((_,i)=>gwTile(i,cls==='mini')).join('')}</div>`;

function guessHome(){
  guessClear();GW={c:0};V.h=1;
  const d=i=>`<span class='dc ${['a','b','c'][i[0]]}' style='overflow:hidden;opacity:.55'>${gwAv(i[1])}</span>`;
  V(`<div class='ohd' style='background:radial-gradient(circle at 80% 0,#B99BFF 0,transparent 55%),linear-gradient(160deg,#8B5CF6,#4F2FC4)'>${d([0,3])}${d([1,7])}${d([2,13])}<div style='display:flex;justify-content:flex-end;position:relative'></div><div class='otitle' style='font-size:40px;-webkit-text-stroke:6px #2A1670;direction:rtl'>خمّن الشخصية</div></div>
  <div class='pnl' style='margin-top:-46px;padding:18px 14px;position:relative'>
    <p style='font-size:16px;line-height:1.7;font-weight:800'>اختار شخصية، واسأل أسئلة عن شخصية خصمك، وشيل الوجوه اللي مش مطابقة. أول واحد يخمّن شخصية خصمه يكسب!</p>
    ${stkBadge('gw')}
    <button class='ob gr' onclick='gwHow(0)'><i>▶</i><span><b>كيف تلعب</b></span></button>
    <button class='ob' onclick="friendChoice('gw','gwStart(false)','guessHome()')"><i>${ICP}</i><span><small>العب ضد</small><b>صديق</b></span></button>
    <button class='ob' onclick='gwMode()'><i>${ICR}</i><span><small>العب ضد</small><b>الكمبيوتر</b></span></button>
  </div>
  <button class='b' style='background:#DF8D72;color:#fff;box-shadow:0 4px 0 #B96B52' onclick='toHome()'>رجوع</button>`);
}

/* --- كيف تلعب: 4 شرائح --- */
function gwHow(k){
  const box=(q,a)=>`<div class='gwqb'>${q}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b></div>`;
  const off=idx=>{setTimeout(()=>idx.forEach(i=>{const e=document.getElementById('gwm'+i);e&&e.classList.add('off')}),30)};
  const S=[
    {a:()=>gwGrid('gwmg','mini')+`<p style='font-weight:800;margin-top:6px'>اختار شخصيتك!</p>`,t:'اختار شخصيتك في بداية اللعبة.'},
    {a:()=>gwGrid('gwmg','mini')+box('طول الشعر: أصلع؟',false),t:'اسأل أسئلة عشان تعرف مواصفات شخصية خصمك.'},
    {a:()=>{off(GWR.map((c,i)=>gwLen(c)==='bald'?i:-1).filter(i=>i>=0));return gwGrid('gwmg','mini')+box('طول الشعر: أصلع؟',false)},t:'استعمل الإجابات عشان تشيل الشخصيات اللي مش مطابقة.'},
    {a:()=>`<div class='gwgs'><div><small>خمّنت</small><div class='gwt big'><div class='f'>${gwAv(11)}<span>${GWR[11].n}</span></div></div></div><div><small>خصمك اختار</small><div class='gwt big'><div class='b' style='display:flex;align-items:center;justify-content:center;position:absolute;inset:0;border-radius:10px;background:#3FA9F5'>?</div></div></div></div>`,t:'أول واحد يخمّن شخصية خصمه يكسب اللعبة.'}
  ][k];
  V.h=1;
  V(`<h2>كيف تلعب</h2><div class='pnl' style='padding:12px'><div class='gwhow'>${S.a()}</div><p style='font-weight:800;font-size:18px;line-height:1.6'>${S.t}</p></div><div class='dotsr'>${[0,1,2,3].map(i=>`<i class='${i===k?'on':''}'></i>`).join('')}</div><div class='wrap'>${k>0?`<button class='b' onclick='gwHow(${k-1})'>${TRON()?'←':'→'}</button>`:''}${btn('تمام','guessHome()','g')}${k<3?`<button class='b' onclick='gwHow(${k+1})'>${LANG==='en'?'→':'←'}</button>`:''}</div>`);
}

/* --- الحالة --- */
function gwLevel(){
  V.h=1;
  const o=[['normal','عادي','😊'],['hard','صعب','😠'],['extreme','اكستريم','💀']].map(([k,n,e])=>`<button class='ob' onclick="gwStart(true,'${k}')"><i>${e}</i><span><small>المستوى</small><b>${n}</b></span></button>`).join('');
  V(`<h2>اختار المستوى</h2><div class='pnl'>${o}</div><button class='t' onclick='gwMode()'>رجوع</button>`);
}

/* --- وضع الكمبيوتر: مراحل / كلاسيك --- */
let GWP=1;try{GWP=Math.max(1,Math.min(51,parseInt(localStorage.getItem('gwprog'),10)||1))}catch(e){}
function gwMode(){
  guessClear();V.h=1;
  V(`<h2>اختار الوضع</h2><div class='pnl'>
    <button class='ob' onclick='gwLevels()'><i>🏆</i><span><small>50 مرحلة</small><b>المراحل</b></span></button>
    <button class='ob' onclick='gwLevel()'><i>🎯</i><span><small>عادي · صعب · اكستريم</small><b>كلاسيك</b></span></button>
  </div><button class='t' onclick='guessHome()'>رجوع</button>`);
}
/* إعدادات صعوبة كل مرحلة: كل ما الرقم يزيد الكمبيوتر بيبقى أذكى، والزعيم (10/20/30/40/50) أقوى من اللي قبله بكتير */
function gwCfg(L){
  const boss=L%10===0,H={10:2,20:3,30:5,40:7,50:9};
  if(boss)return{boss:true,pRand:0,pForget:0,noise:.01,mm:true,fast:true,risky:true,head:H[L]};
  return{boss:false,
    pRand:Math.max(0,.75*(1-L/35)),        // بيسأل أسئلة عشوائية
    pForget:Math.max(0,.5*(1-L/25)),       // بينسى يشيل بعض الشخصيات
    noise:Math.max(.01,3*(1-L/45)),        // عشوائية اختيار السؤال
    mm:L>=26,                              // أذكى سؤال دايمًا
    fast:L>=15,                            // بيخمّن فورًا أول ما يتأكد
    risky:L>=30,                           // بيجازف لما يتبقى اتنين
    head:L>=25?Math.floor((L-15)/10):0};    // شخصيات مستبعدة من البداية
}
let GWS=[];
function gwSecret(){const n=Date.now();GWS=GWS.filter(t=>n-t<3000);GWS.push(n);if(GWS.length>=7){GWS=[];try{if(GWP>=51){GWP=parseInt(localStorage.getItem('gwreal'),10)||1;localStorage.removeItem('gwreal')}else{localStorage.setItem('gwreal',String(GWP));GWP=51}localStorage.setItem('gwprog',String(GWP))}catch(e){GWP=GWP>=51?1:51}vib([40,40,40]);gwLevels()}}
function gwLevels(){
  guessClear();V.h=1;
  const t=[...Array(50)].map((_,i)=>{const L=i+1,b=L%10===0,lk=L>GWP,dn=L<GWP;
    return `<button class='lv ${b?'boss':''} ${lk?'lock':dn?'done':'cur'}' ${lk?'disabled':''} onclick='gwLvIntro(${L})' aria-label='المرحلة ${L}'><span>${b?'👑':''}${L}</span><small>${lk?'🔒':dn?'✔':'&nbsp;'}</small></button>`}).join('');
  V(`<h2 onclick='gwSecret()' style='user-select:none;-webkit-tap-highlight-color:transparent'>المراحل</h2><p class='m s'>خلّص المرحلة عشان تفتح اللي بعدها · 👑 زعيم</p><div class='lvg'>${t}</div><button class='t' onclick='gwMode()'>رجوع</button>`);
}
function gwLvIntro(L){
  guessClear();V.h=1;
  const C=gwCfg(L),b=C.boss,k=Math.ceil(L/10),nm=['مبتدئ','متوسط','محترف','خبير','أسطورة'][k-1];
  const perk=C.head?`<p style='font-weight:800'>${b?'الزعيم بيبدأ بميزة':'الكمبيوتر بيبدأ بميزة'}: ${C.head} شخصيات مستبعدة من البداية</p>`:'';
  const bl=b?`<p class='m'>الزعيم ما بيغلطش وبيخمّن أول ما يتأكد</p>`:'';
  V(`<div class='og' style='--oc:${b?'#D8432B':'#2F6FDE'};color:#fff;padding:22px 12px'><h1 class='big'>${b?'👑':'🎯'}</h1><h2>${b?'زعيم المرحلة':'المرحلة'} ${L}</h2><p style='font-size:22px;letter-spacing:3px'>${'★'.repeat(k)+'☆'.repeat(5-k)}</p><p>${nm}</p></div>${perk}${bl}<div class='wrap'>${btn('ابدأ',`gwStart(true,'level',${L})`,'g')}${L===GWP?btn('📺 شاهد إعلان وتخطَّ المرحلة',`gwSkipAd(${L})`)+coinSkipBtn(`gwSkipCoins(${L})`):''}${btn('رجوع','gwLevels()')}</div>`);
}
function gwLvDone(win){
  const L=GW.L;let h;
  if(win){
    const fresh=L+1>GWP;
    if(fresh){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
    h=(L%10===0?'👑 هزمت الزعيم! ':'')+(L===50?'🏆 خلصت كل المراحل!':fresh?'🔓 فتحت المرحلة '+(L+1):'المرحلة '+L+' خلصت ✔');
    const gwC=L%10===0?20:10;coinAdd(gwC);h+=' · +'+gwC+' 🪙';
  }else h='المرحلة '+L+' — حاول تاني';
  return `<p style='font-weight:800;margin-top:6px'>${h}</p>`;
}
function gwSkipAd(L){
  if(L>GWP)return;
  adReward('skip_guess_level',()=>{
    if(L+1>GWP){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
    coinToast('تم تخطي المرحلة '+L+' ✔');
    if(L<50)gwLvIntro(L+1);else gwLevels();
  });
}
function gwSkipCoins(L){
  if(L>GWP)return;
  if(!coinSpend(COIN_SKIP))return;
  if(L+1>GWP){GWP=Math.min(51,L+1);try{localStorage.setItem('gwprog',String(GWP))}catch(e){}}
  coinToast('تم تخطي المرحلة '+L+' ✔');
  if(L<50)gwLvIntro(L+1);else gwLevels();
}
function gwLvBtns(win){
  const L=GW.L;
  return (win?(L<50?btn('المرحلة التالية',`gwLvIntro(${L+1})`,'g'):''):btn('حاول تاني',`gwLvIntro(${L})`,'bl')+(L===GWP?btn('📺 شاهد إعلان وتخطَّ المرحلة',`gwSkipAd(${L})`)+coinSkipBtn(`gwSkipCoins(${L})`):''))+btn('المراحل','gwLevels()');
}
function gwStart(bot,lv,L){ADGAME=true;
  guessClear();
  GW={bot,L:L||0,lv:lv||'normal',hist:[],cat:null,p:[null,null],el:[new Set(),new Set()],asked:[new Set(),new Set()],qa:[null,null],t:0,mode:'pick',pick:null,did:false,conf:null,sheet:false,cand:GWR.map((_,i)=>i),botMsg:null,c:0};
  gwPick(0);
}
function gwPick(p){
  GW.t=p;GW.mode='pick';GW.pick=null;V.h=1;
  V(`<div class='gwb'><div class='gwh'><b>${bot0()?'اختار شخصيتك':esc(gwNm(p))+': اختار شخصيتك'}</b><button class='xb' onclick='guessHome()'>خروج</button></div>${GW.bot||p===0?'':''}<p class='m' style='color:inherit;opacity:.85'>${GW.bot?'':'اللاعب التاني يبعد عينه عن الشاشة'}</p>${gwGrid('gwgrid')}<div class='wrap' id='gwbar'><button class='b g' id='gwok' disabled onclick='gwOk()'>تأكيد</button></div></div>`);
}
const bot0=()=>GW.bot;
function gwOk(){
  if(GW.pick===null)return;
  GW.p[GW.t]=GW.pick;
  if(GW.bot){GW.p[1]=(GW.pick+1+Math.floor(Math.random()*(GWR.length-1)))%GWR.length;GW.t=0;
    if(GW.L){const k=gwCfg(GW.L).head,pool=GWR.map((_,i)=>i).filter(i=>i!==GW.pick).sort(()=>Math.random()-.5).slice(0,k);GW.cand=GWR.map((_,i)=>i).filter(i=>!pool.includes(i))}
    return gwTurnStart(0)}
  if(GW.t===0){V.h=1;GW.mode='hand';V(`<h2>تمام!</h2><p>أعطِ الموبايل للاعب 2</p>${btn('جاهز','gwPick(1)','bl')}`)}
  else gwHand(0);
}
function gwHand(t){
  V.h=1;GW.mode='hand';
  V(`<p class='m'>الدور على</p><h1 class='big'>${esc(gwNm(t))}</h1><p>أعطِ الموبايل له، وما حدش يبص على الشاشة</p>${btn('جاهز',`gwTurnStart(${t})`,'bl')}`);
}
function gwTurnStart(t){GW.t=t;GW.did=false;GW.xq=false;GW.mode='elim';GW.conf=null;GW.sheet=false;gwTurn()}

function gwTurn(){
  V.h=1;const t=GW.t,me=GW.p[t],col=t===0?'#C98A6B':'#6B8FC9';
  V(`<div class='gwb' style='background:${col}'><div class='gwh'><b>${GW.bot?'دورك':'دور '+esc(gwNm(t))}</b><span class='gwme'><span class='gwmf'>${gwAv(me)}</span>${esc(GWR[me].n)}</span><button class='xb' onclick='guessHome()'>خروج</button></div><div id='gwq'></div>${gwGrid('gwgrid')}<div id='gwsheet'></div><div class='wrap' id='gwbar'></div></div>`);
  GW.el[t].forEach(i=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')});
  gwUp();
}
function gwUp(){
  const t=GW.t,q=GW.qa[t],bq=document.getElementById('gwq');if(!bq)return;
  let h='';
  if(GW.botMsg&&GW.botMsg.prev)h+=`<div class='gwqb' style='background:#FFF4D6'>${esc(gwNm(GW.botMsg.f))} سأل: ${esc(GW.botMsg.prev.q)}<b class='${GW.botMsg.prev.a?'y':'n'}'>${GW.botMsg.prev.a?'أيوه ✔':'لا ✘'}</b></div>`;
  if(GW.botMsg)h+=`<div class='gwqb' style='background:#FFF4D6'>${GW.bot?'الكمبيوتر':esc(gwNm(GW.botMsg.f))} سأل: ${esc(GW.botMsg.q)}<b class='${GW.botMsg.a?'y':'n'}'>${GW.botMsg.a?'أيوه ✔':'لا ✘'}</b></div>`;
  if(q)h+=(q.prev?`<div class='gwqb'>${esc(q.prev.q)}<b class='${q.prev.a?'y':'n'}'>${q.prev.a?'أيوه ✔':'لا ✘'}</b></div>`:'')+`<div class='gwqb'>${esc(q.q)}<b class='${q.a?'y':'n'}'>${q.a?'أيوه ✔':'لا ✘'}</b></div>`;
  else if(GW.mode==='guess')h+=`<div class='gwqb'>اضغط على الشخصية اللي تظن إنها شخصية خصمك</div>`;
  else h+=`<div class='gwqb'>اسأل سؤال عشان تعرف مواصفات شخصية خصمك</div>`;
  bq.innerHTML=TRH(h);
  const sh=document.getElementById('gwsheet');
  sh.innerHTML=TRH(GW.sheet?`<div class='gwsh'><div class='wrap'>${GWC.map(x=>`<button class='chip2 ${GW.cat===x.id?'on':''}' data-c='${x.id}' onclick='GW.cat=this.dataset.c;gwUp()'>${x.l}</button>`).join('')}</div>${GW.cat?`<div class='wrap'>${GWC.find(x=>x.id===GW.cat).o.map(([k,t])=>{const id=GW.cat+'.'+k,u=gwUsed(GW.t,id);return `<button class='b ${u?'':'bl'}' ${u?'disabled':''} data-i='${id}' onclick='gwAsk(this.dataset.i)'>${t}</button>`}).join('')}</div>`:''}<button class='t' onclick='GW.sheet=false;gwUp()'>إغلاق</button></div>`:'');
  const bar=document.getElementById('gwbar');
  if(GW.conf!==null)bar.innerHTML=TRH(`<p style='width:100%;font-weight:800'>تخمّن إنها ${esc(GWR[GW.conf].n)}؟</p><button class='b g' onclick='gwGuess()'>تأكيد التخمين</button><button class='b' onclick='GW.conf=null;gwUp()'>إلغاء</button>`);
  else if(GW.sheet)bar.innerHTML='';
  else bar.innerHTML=TRH(`<button class='b bl' ${GW.did?'disabled':''} onclick='GW.sheet=true;GW.cat=null;gwUp()'>اسأل ❓</button><button class='b ${GW.mode==='guess'?'g':''}' onclick='GW.mode=GW.mode===\"guess\"?\"elim\":\"guess\";gwUp()'>خمّن 🎯</button><button class='b' ${GW.did?'':'disabled'} onclick='gwEnd()'>إنهاء الدور ✔</button>${GW.did&&!GW.xq&&GW.mode!=='botturn'?`<button class='b' style='background:#F4C542;color:#3B2F47' onclick='gwBuyQ()'>🪙 سؤال زيادة · ${COIN_ASK}</button>`:''}`);
  document.querySelectorAll('#gwgrid .gwt').forEach(e=>e.classList.toggle('gs',GW.mode==='guess'));
}
function gwBuyQ(){
  if(!GW||GW.mode==='botturn'||GW.mode==='over'||!GW.did||GW.xq)return;
  if(!coinSpend(COIN_ASK))return;
  GW.xq=true;GW.did=false;GW.sheet=true;GW.cat=null;gwUp();
}
function gwAsk(id){
  const t=GW.t,x=GWQ[GWI.indexOf(id)];if(!x||GW.did||gwUsed(t,id))return;
  const a=x[2](GWR[GW.p[1-t]]);
  GW.asked[t].add(id);GW.hist.push([x,a,t]);GW.qa[t]={q:x[1],a,prev:GW.xq?GW.qa[t]:null};GW.did=true;GW.sheet=false;GW.botMsg=null;
  if(GW.mode==='guess')GW.mode='elim';
  gwUp();gwPop(x[1],a);
}
function gwPop(q,a){
  toTop();
  const e=document.querySelector('#gwq .gwqb');
  if(e&&e.animate)e.animate([{transform:'scale(1.07)',filter:'brightness(1.15)'},{transform:'scale(1)',filter:'none'}],{duration:650,easing:'ease-out'});
}
function gwPopOld(q,a){
  const d=document.createElement('div');
  d.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:0;right:0;z-index:50;display:flex;justify-content:center;padding:0 12px;pointer-events:none';
  d.innerHTML=TRH(`<div class='gwqb' style='width:100%;max-width:360px;padding:10px 16px;border-radius:16px;font-size:15px;gap:2px;box-shadow:0 6px 20px rgba(0,0,0,.35)'>${esc(q)}<b class='${a?'y':'n'}' style='font-size:24px'>${a?'أيوه ✔':'لا ✘'}</b></div>`);
  const k=()=>d.remove();d.onclick=k;setTimeout(k,2200);document.body.appendChild(d);
}
function gwTap(i){
  if(GW.mode==='pick'){
    GW.pick=i;document.querySelectorAll('#gwgrid .gwt').forEach((e,k)=>e.classList.toggle('sel',k===i));
    const b=document.getElementById('gwok');if(b)b.disabled=false;return;
  }
  if(GW.mode==='guess'){GW.conf=i;GW.sheet=false;return gwUp()}
  if(GW.mode==='elim'){
    const s=GW.el[GW.t],e=document.getElementById('gw'+i);
    if(s.has(i)){s.delete(i);e.classList.remove('off')}else{s.add(i);e.classList.add('off')}
  }
}
function gwGuess(){
  const t=GW.t,g=GW.conf;
  const ok=g===GW.p[1-t];
  gwOver(ok?t:1-t,g,t);
}
function gwEnd(){
  if(!GW.did)return;
  if(GW.bot){GW.t=1;gwBot()}else{const m=GW.qa[GW.t];GW.botMsg=m?{q:m.q,a:m.a,f:GW.t,prev:m.prev}:null;GW.qa[GW.t]=null;gwHand(1-GW.t)}
}
function gwBot(){
  V.h=1;GW.mode='botturn';
  const cand=GW.cand,keepOff=GWR.map((_,i)=>i).filter(i=>!cand.includes(i));
  V(`<div class='gwb' style='background:#6B8FC9'><div class='gwh'><b>${BOTI} دور الكمبيوتر</b><button class='xb' onclick='guessHome()'>خروج</button></div><div class='gwqb' id='gwbs'></div>${gwGrid('gwgrid')}<div class='wrap' id='gwbar'></div></div>`);
  keepOff.forEach(i=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')});
  const st=h=>{const e=document.getElementById('gwbs');if(e)e.innerHTML=TRH(h)};
  const wait=(f,ms)=>{GW.c=setTimeout(f,ms)};
  const guess=g=>{
    st('الكمبيوتر بيخمّن… 🎯');
    const e=document.getElementById('gw'+g);e&&e.classList.add('sel');
    wait(()=>gwOver(g===GW.p[0]?1:0,g,1),1600);
  };
  st('الكمبيوتر بيفكر… 🤔');
  wait(()=>{
    const lv=GW.lv,tg=GWR[GW.p[0]],C=GW.L?gwCfg(GW.L):null;
    if(cand.length===1)return guess(cand[0]);
    if(C&&C.risky&&cand.length===2&&GW.hist.filter(h=>h[2]===0).length>=4)return guess(cand[Math.floor(Math.random()*2)]);
    let best=null,bs=1e9;const valid=[];
    GWQ.forEach(x=>{
      if(gwUsed(1,x[0]))return;
      const n=cand.filter(i=>x[2](GWR[i])).length;
      if(n===0||n===cand.length)return;
      valid.push(x);
      let sc;
      if(C?C.mm:lv==='extreme')sc=Math.max(n,cand.length-n)+Math.random()*.01;
      else sc=Math.abs(2*n-cand.length)+Math.random()*(C?C.noise:(lv==='hard'?1.2:3));
      if(sc<bs){bs=sc;best=x}
    });
    if(valid.length&&Math.random()<(C?C.pRand:(lv==='normal'?.35:0)))best=valid[Math.floor(Math.random()*valid.length)];
    if(!best)return guess(cand[Math.floor(Math.random()*cand.length)]);
    const step=Math.round(Math.min(330,Math.max(150,3300/Math.max(1,cand.length-0)))),a=best[2](tg),keep0=cand.filter(i=>best[2](GWR[i])===a),out0=cand.filter(i=>!keep0.includes(i)),out=C&&C.pForget?out0.filter(()=>Math.random()>=C.pForget):out0,keep=cand.filter(i=>!out.includes(i));
    GW.asked[1].add(best[0]);
    st(`الكمبيوتر بيسأل:<span>${esc(best[1])}</span><b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b>`);
    wait(()=>{
      st(`${esc(best[1])}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b><span style='font-size:12px;font-weight:500'>الكمبيوتر بيشيل الشخصيات المستبعدة…</span>`);
      out.forEach((i,k)=>setTimeout(()=>{const e=document.getElementById('gw'+i);e&&e.classList.add('off')},500+k*step));
      wait(()=>{
        GW.cand=keep;GW.botMsg={q:best[1],a};
        if(C&&C.fast&&keep.length===1)return guess(keep[0]);
        st(`${esc(best[1])}<b class='${a?'y':'n'}'>${a?'أيوه ✔':'لا ✘'}</b><span style='font-size:12px;font-weight:500'>الكمبيوتر خلّص دوره</span>`);
        const bar=document.getElementById('gwbar');
        if(bar)bar.innerHTML=TRH(`<button class='b g' onclick='gwBotDone()'>دورك</button>`);
      },900+out.length*step);
    },800);
  },1500);
}
function gwBotDone(){GW.qa[0]=null;gwTurnStart(0)}
function gwOver(w,g,gt){
  if(GW.bot&&w===0)dchAdd('gw_win');
  if(!GW.paid){GW.paid=1;if(!GW.bot||w===0)winReward()}
  obeep(880,.3);guessClear();V.h=1;GW.mode='over';const sr=GW.bot&&!GW.L?stkRec('gw',w===0):null,lvr=GW.L?gwLvDone(w===0):'';
  const real=GW.p[1-gt],ok=g===real;
  V(`<div class='og' style='--oc:#8B5CF6;color:#fff;padding:22px 12px'><h1 class='big bn'>🏆</h1><h2>${esc(gwNm(w))} ${GW.bot&&w===0?'كسبت':'كسب'}!</h2><p style='font-size:14px'>${esc(gwNm(gt))} خمّن ${esc(GWR[g].n)} — ${ok?'تخمين صح ✔':'تخمين غلط ✘'}</p>${sr?`<p style='font-weight:800;margin-top:6px'>${stkMsg(sr)}</p>`:''}${lvr}</div><div class='gwgs'><div><small>اللي اتخمّن</small><div class='gwt big'><div class='f'>${gwAv(g)}<span>${esc(GWR[g].n)}</span></div></div></div><div><small>شخصية ${esc(gwNm(1-gt))}</small><div class='gwt big'><div class='f'>${gwAv(real)}<span>${esc(GWR[real].n)}</span></div></div></div></div><div class='wrap'>${GW.L?gwLvBtns(w===0):btn('العب تاني',`gwStart(${GW.bot},'${GW.lv}')`,'bl')+btn('القائمة','toHome()')}</div>`);
}
/* ===== Oops! ===== */
const MILART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180'><defs><linearGradient id='ml1' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4A38B8'/><stop offset='1' stop-color='#1B1250'/></linearGradient></defs><polygon points='50,90 85,34 215,34 250,90 215,146 85,146' fill='url(#ml1)' stroke='#F4C542' stroke-width='7' stroke-linejoin='round'/><text x='150' y='116' font-size='84' font-weight='800' fill='#F4C542' text-anchor='middle' style='font-family:Arial,sans-serif'>$</text></svg>`;
const OOPSART=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 180' direction='ltr' style='direction:ltr'><defs><linearGradient id='oa' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFB547'/><stop offset='1' stop-color='#F2711C'/></linearGradient></defs><rect width='300' height='180' rx='22' fill='url(#oa)'/><g transform='rotate(-10 62 92)'><rect x='30' y='30' width='64' height='92' rx='9' fill='#000' fill-opacity='.2'/><rect x='30' y='26' width='64' height='92' rx='9' fill='#fff'/><text x='62' y='82' font-size='32' font-weight='800' fill='#E4503A' text-anchor='middle'>+12</text></g><g transform='rotate(10 238 92)'><rect x='206' y='34' width='64' height='92' rx='9' fill='#000' fill-opacity='.2'/><rect x='206' y='30' width='64' height='92' rx='9' fill='#fff'/><text x='238' y='86' font-size='30' font-weight='800' fill='#2F8DE4' text-anchor='middle'>-4</text></g><text x='150' y='160' font-size='40' font-weight='800' fill='#fff' stroke='#7A3A0A' stroke-width='6' paint-order='stroke' stroke-linejoin='round' text-anchor='middle'>OOPS!</text></svg>`;

/* --- اللوحة ---
   لوحة مربعة، مسار حلقي من 44 خانة (12 خانة في كل ضلع) والحركة مع عقارب الساعة.
   أضلاع اللوحة: 0 فوق (أزرق) | 1 يمين (أخضر) | 2 تحت (أحمر) | 3 شمال (أصفر).
   لكل لاعب 3 بيادق. تقدّم البيدق p:
     -1      = في البيت
     0..42   = على المسار (0 = خانة الخروج، ونهاية المسار 42 = مدخل ممر القلعة)
     43..45  = ممر القلعة (آمن، 3 خانات)
     46      = القلعة (الوصول لها لازم يكون بالعدد المظبوط)
   الزحاليق: في كل ضلع زحليقتين (خانات 1→4 و7→10). لو وقفت على أول زحليقة لونها مش لونك
   بتنزلق لآخرها وبترجّع أي بيدق عليها للبيت (حتى بيادقك). */
const SC=['#00B8EC','#6CC534','#FD5A4E','#FDB92A'],SN=['الأزرق','الأخضر','الأحمر','الأصفر'];
const NPAWN=3,TR=44,LAST=42,LANE0=43,CAST=46,CS=28;
const ORDER={2:[2,0],3:[2,3,0],4:[2,3,0,1]};
let O=null,OAC=null,OTM=[];
const OFAST=()=>CFG.anim==='off'||!!(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
const D=ms=>OFAST()?Math.round(ms*.35):CFG.anim==='lite'?Math.round(ms*.65):ms;
const mix=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const RR=(x,y,w,h,rx,f,ex='')=>`<rect x='${(x-w/2).toFixed(1)}' y='${(y-h/2).toFixed(1)}' width='${w}' height='${h}' rx='${rx}' fill='${f}' ${ex}/>`;

/* هندسة: نقطة (u,v) في إطار الضلع s. u = ترتيب الخانة على الضلع، v = العمق للداخل */
function pt(s,u,v){let x=(u-5.5)*CS,y=(v-5.5)*CS;for(let k=0;k<s;k++){const t=x;x=-y;y=t}return[170+x,170+y]}
const cellPt=g=>pt(Math.floor(g/11)%4,g%11,0);
const gOf=(q,p)=>(11*O.S[q]+4+p)%TR;
const baseOf=q=>11*O.S[q]+4;
const pOf=(q,g)=>(g-baseOf(q)+TR*2)%TR;
const HSLOT=[[3.55,2.15],[4.45,2.15],[4,2.95]],CSLOT=[[1.6,4.35],[2.4,4.35],[2,5.05]];
function posOf(q,p,i){
  const s=O.S[q];
  if(p<0)return pt(s,HSLOT[i][0],HSLOT[i][1]);
  if(p<=LAST)return cellPt(gOf(q,p));
  if(p<CAST)return pt(s,2,1+(p-LANE0));
  return pt(s,CSLOT[i][0],CSLOT[i][1]);
}

/* --- الكروت --- */
const odeck=()=>{const d=[];[1,2,3,5,7,8,10,11,12].forEach(n=>{for(let k=0;k<4;k++)d.push(n)});for(let k=0;k<3;k++)d.push('b4','s','o');return shuf(d)};
const isNum=c=>typeof c==='number';
const kh=n=>n===1?'خانة واحدة':n===2?'خانتين':n<=10?n+' خانات':n+' خانة';
const cname=c=>isNum(c)?'+'+c:c[0]==='b'?'-'+c[1]:c==='s'?'SWAP':'OOPS!';
const cdesc=c=>isNum(c)?'تقدّم '+kh(c)+' بأي بيدق أو أخرج بيدقًا من البيت':c[0]==='b'?'ارجع '+kh(+c[1])+' للخلف ببيدق على المسار':c==='s'?'بدّل مكان بيدقك مع بيدق لخصم على المسار':'اختار بيدقًا لخصم على المسار وارجّعه للبيت';
const ccol=c=>isNum(c)?'#3FAE49':c[0]==='b'?'#E4503A':c==='s'?'#8B5CF6':'#F28B1F';
const CDK='#3B2F47';
const botP=q=>O.bot&&q>0;
const oname=q=>O.online?O.names[q]:O.bot?(q===0?'أنت':(O.n===2?'الكمبيوتر':'كمبيوتر '+q)):'لاعب '+(q+1);
const otitle=q=>O.online?(q===O.me?'دورك':'دور '+oname(q)):O.bot&&q===0?'دورك':'دور '+oname(q);

function clearOT(){OTM.forEach(clearTimeout);OTM=[]}
function oLater(fn,ms){const me=O;OTM.push(setTimeout(()=>{if(O&&O===me)fn()},ms))}
/* ===== موسيقى الخلفية (WebAudio, بدون ملفات) ===== */
const MUS={on:true,started:false,gain:null,ducked:false,timer:null,step:0,mode:null,el:null,elUrl:null,elT:null};
const ISI=/iP(hone|ad|od)/.test(navigator.userAgent||'')||((navigator.platform||'')==='MacIntel'&&(navigator.maxTouchPoints||0)>1);
let SIL=null;
function silPlay(){
  try{
    if(!ISI)return;
    if(!SIL){
      const sr=8000,n=sr,buf=new ArrayBuffer(44+n*2),dv=new DataView(buf);
      const ws=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i))};
      ws(0,'RIFF');dv.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,n*2,true);
      SIL=document.createElement('audio');
      SIL.setAttribute('playsinline','');SIL.setAttribute('webkit-playsinline','');
      SIL.setAttribute('preload','auto');SIL.loop=true;SIL.volume=.02;
      try{SIL.src=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))}catch(e){}
      SIL.style.cssText='position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none';
      (document.body||document.documentElement).appendChild(SIL);
    }
    const pr=SIL.play();
    if(pr&&pr.catch)pr.catch(function(){});
  }catch(e){}
}
function musOn(){try{const v=localStorage.getItem('mus');return v===null?true:v==='1'}catch(e){return true}}
function musSet(v){try{localStorage.setItem('mus',v?'1':'0')}catch(e){}MUS.on=!!v;if(!MUS.on)musStop();else if(CFG.sound)musKick();musStat()}
function musStop(){
  if(MUS.timer){clearTimeout(MUS.timer);MUS.timer=null}
  if(MUS.elT){clearTimeout(MUS.elT);MUS.elT=null}
  if(MUS.gain&&OAC){try{const t=OAC.currentTime;MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(.0001,t,.35)}catch(e){}}
  if(MUS.el){try{MUS.el.pause()}catch(e){}}
  MUS.started=false;MUS.mode=null;musStat();
}
function musStat(){
  try{
    const el=document.getElementById('musSt');if(!el)return;
    el.textContent=(musOn()&&CFG.sound)?(MUS.started?'🎵 ✓':'🎵 …'):'🎵 ⏸';
  }catch(e){}
}
function musBuild(){
  if(MUS.elUrl)return true;
  try{
    const sr=12000,segN=Math.floor(sr*7.5),n=segN*4;
    const buf=new ArrayBuffer(44+n*2),dv=new DataView(buf);
    const ws=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i))};
    ws(0,'RIFF');dv.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,n*2,true);
    const CH=[[220,277.18,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
    const TWO=Math.PI*2;
    for(let c=0;c<4;c++){
      const f=CH[c],base=c*segN;
      for(let i=0;i<segN;i++){
        const t=i/sr,env=Math.min(1,t/1.8)*Math.min(1,(7.5-t)/1.8);
        let x=(Math.sin(TWO*f[0]*t)*.5+Math.sin(TWO*f[1]*t)*.32+Math.sin(TWO*f[2]*t)*.26)*env*.22;
        if(x>1)x=1;else if(x<-1)x=-1;
        dv.setInt16(44+(base+i)*2,x*32767,true);
      }
    }
    MUS.elUrl=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
    const a=document.createElement('audio');
    a.setAttribute('playsinline','');a.setAttribute('webkit-playsinline','');
    a.setAttribute('preload','auto');a.loop=true;a.src=MUS.elUrl;
    a.style.cssText='position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none';
    (document.body||document.documentElement).appendChild(a);
    MUS.el=a;
    return true;
  }catch(e){return false}
}
function musElPlay(silent){
  try{
    if(!MUS.el&&!musBuild())return false;
    MUS.el.volume=silent?0:(MUS.ducked?.35:.85);
    const pr=MUS.el.play();
    if(pr&&pr.catch)pr.catch(function(){});
    return true;
  }catch(e){return false}
}
function waStart(){
  try{
    if(!OAC||OAC.state!=='running')return false;
    silPlay();
    if(!MUS.gain){MUS.gain=OAC.createGain();MUS.gain.gain.value=.0001;MUS.gain.connect(OAC.destination)}
    if(MUS.el&&!MUS.el.paused){try{MUS.el.pause()}catch(e){}}
    MUS.mode='wa';MUS.started=true;MUS.step=0;musRun();musStat();
    return true;
  }catch(e){return false}
}
function musKick(){
  MUS.on=musOn();
  if(!MUS.on||!CFG.sound){musStat();return}
  try{
    if(!OAC){const AC=window.AudioContext||window.webkitAudioContext;if(AC)OAC=new AC()}
    if(OAC&&OAC.state!=='running'){try{const pr=OAC.resume();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
  }catch(e){}
  if(OAC&&OAC.state==='running'){if(waStart())return}
  if(MUS.mode!=='el'){
    if(musElPlay(true)){
      if(MUS.elT)clearTimeout(MUS.elT);
      MUS.elT=setTimeout(function(){
        try{
          if(OAC&&OAC.state==='running'){if(waStart())return}
          if(MUS.mode!=='wa'&&MUS.el){MUS.el.volume=MUS.ducked?.35:.85;MUS.mode='el';MUS.started=true;musStat()}
        }catch(e){}
      },700);
    }
  }
  setTimeout(function(){try{if(MUS.mode!=='wa'&&OAC&&OAC.state==='running')waStart()}catch(e){}},450);
  musStat();
}
const MUS_CH=[[220,277.18,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
function musRun(){
  if(MUS.mode!=='wa'||!MUS.started||!MUS.gain||!OAC)return;
  const t=OAC.currentTime,dur=7.5,lvl=MUS.ducked?.03:.14;
  try{MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(lvl,t,.8)}catch(e){}
  const ch=MUS_CH[MUS.step%MUS_CH.length];
  ch.forEach((f,i)=>{
    try{
      const o=OAC.createOscillator(),g=OAC.createGain();
      o.type=i===0?'sine':'triangle';o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.2,t+1.8);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(MUS.gain);o.start(t);o.stop(t+dur+.1);
    }catch(e){}
  });
  MUS.step++;MUS.timer=setTimeout(musRun,(dur-.8)*1000);
}
function musDuck(on){
  on=!!on;if(MUS.ducked===on)return;MUS.ducked=on;
  if(MUS.mode==='el'&&MUS.el){try{MUS.el.volume=on?.22:.5}catch(e){}return}
  if(!MUS.started||!MUS.gain||!OAC)return;
  try{const t=OAC.currentTime;MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(on?.005:.028,t,.45)}catch(e){}
}
function musSync(){if(!CFG.sound||!musOn())musStop();else musKick()}
function musTap(){try{musKick()}catch(e){}}
try{['pointerdown','pointerup','touchstart','touchend','click','keydown'].forEach(function(t){try{document.addEventListener(t,musTap,{passive:true})}catch(e){try{document.addEventListener(t,musTap)}catch(e2){}}})}catch(e){}
try{document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){try{musKick()}catch(e){}}})}catch(e){}
setTimeout(function(){try{if(musOn()&&CFG.sound)musBuild()}catch(e){}},1500);
function obeep(f,d=.12){
  if(f<=200&&d>.2)vib(70);else if(f>=880&&d>.15)vib([40,40,40]);
  if(!CFG.sound)return;
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    const tone=(fr,t0,dur,type,vol,to)=>{const o=OAC.createOscillator(),g=OAC.createGain();o.type=type;o.frequency.setValueAtTime(fr,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+dur+.03)};
    const noise=(t0,dur,vol)=>{const n=Math.floor(OAC.sampleRate*dur),bf=OAC.createBuffer(1,n,OAC.sampleRate),da=bf.getChannelData(0);for(let i=0;i<n;i++)da[i]=(Math.random()*2-1)*(1-i/n);const s=OAC.createBufferSource(),fl=OAC.createBiquadFilter(),g=OAC.createGain();s.buffer=bf;fl.type='bandpass';fl.frequency.value=2200;g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(OAC.destination);s.start(t0)};
    if(f<=200){noise(T,.12,.18);tone(260,T,.35,'sawtooth',.06,70);tone(110,T,.3,'sine',.14,45)}      /* ضربة Oops */
    else if(f>=880){[523,659,784,1047].forEach((x,i)=>tone(x,T+i*.11,.28,'triangle',.09))}           /* فوز */
    else if(f===520){noise(T,.09,.12);tone(380,T+.02,.08,'sine',.05,620)}                              /* سحب كارت */
    else if(f===660){tone(660,T,.1,'triangle',.08);tone(880,T+.07,.12,'triangle',.08)}                 /* نزول البيدق */
    else if(f===740){tone(480,T,.12,'sine',.08,900);tone(900,T+.12,.14,'sine',.08,480)}                /* تبديل */
    else tone(f,T,Math.max(.05,Math.min(d,.14)),'sine',.07)                                           /* خطوة / ضغطة */
  }catch(e){}
}

/* --- أيقونات --- */
const ICP=`<svg viewBox='0 0 40 40' width='34' height='34'><circle cx='20' cy='12' r='8' fill='#fff'/><path d='M5 38c0-10 6-15 15-15s15 5 15 15z' fill='#fff'/></svg>`;
const ICR=`<svg viewBox='0 0 40 40' width='34' height='34'><rect x='6' y='13' width='28' height='22' rx='7' fill='#fff'/><circle cx='20' cy='6' r='3' fill='#fff'/><rect x='19' y='7' width='2' height='7' fill='#fff'/><circle cx='14' cy='24' r='3.6' fill='#2F8DE4'/><circle cx='26' cy='24' r='3.6' fill='#2F8DE4'/><rect x='15' y='30' width='10' height='2.5' rx='1.2' fill='#2F8DE4'/><rect x='2' y='20' width='4' height='9' rx='2' fill='#fff'/><rect x='34' y='20' width='4' height='9' rx='2' fill='#fff'/></svg>`;

/* --- الشاشات: البداية / عدد اللاعبين / الشرح / الإعدادات --- */
function oopsHome(){
  clearOT();O=null;V.h=1;
  V(`<div class='ohd'><span class='dc a'>+12</span><span class='dc b'>SWAP</span><span class='dc c'>-4</span><div style='display:flex;justify-content:flex-end;position:relative'><button class='ib' onclick='oopsSet()' aria-label='الإعدادات'>⚙️</button></div><div class='otitle'>OOPS!</div></div>
  <div class='pnl' style='margin-top:-46px;padding:18px 14px;position:relative'>
    <p style='font-size:16px;line-height:1.7;font-weight:800'>اسحب كروت وحرّك بيادقك حول اللوحة. رجّع بيادق الخصوم للبيت، وأول واحد يوصّل كل بيادقه للقلعة يفوز!</p>
    ${stkBadge('oops')}
    <button class='ob gr' onclick='oopsHow()'><i>▶</i><span><b>كيف تلعب</b></span></button>
    <button class='ob' onclick="friendChoice('oops','oopsSetup(false)','oopsHome()')"><i>${ICP}</i><span><small>العب ضد</small><b>صديق</b></span></button>
    <button class='ob' onclick='oopsLevel()'><i>${ICR}</i><span><small>العب ضد</small><b>الكمبيوتر</b></span></button>
  </div>
  <button class='b' style='background:#DF8D72;color:#fff;box-shadow:0 4px 0 #B96B52' onclick='toHome()'>رجوع</button>`);
}
function oopsLevel(){
  V.h=1;
  const o=[['normal','عادي','😊'],['hard','صعب','😠'],['extreme','اكستريم','💀']].map(([k,n,e])=>`<button class='ob' onclick="oopsSetup(true,'${k}')"><i>${e}</i><span><small>المستوى</small><b>${n}</b></span></button>`).join('');
  V(`<h2>اختار المستوى</h2><div class='pnl'>${o}</div><button class='t' onclick='oopsHome()'>رجوع</button>`);
}
function oopsSetup(bot,lv){
  V.h=1;
  const o=[2,3,4].map(n=>`<button class='ob' onclick="oopsStart(${bot},${n},'${lv||''}')"><i>${n}</i><span><small>${bot?'أنت +':'عدد اللاعبين'}</small><b>${bot?(n-1)+' كمبيوتر':n+' لاعبين'}</b></span></button>`).join('');
  V(`<h2>${bot?'كام كمبيوتر ضدك؟':'كام لاعب؟'}</h2><div class='pnl'>${o}</div><button class='t' onclick='oopsHome()'>رجوع</button>`);
}
function oopsHow(){
  const r=(a,b)=>`<div style='background:var(--surf);border-radius:12px;padding:8px 12px;font-size:14px;margin-top:6px'><b>${a}</b> — ${b}</div>`;
  V(`<h2>كيف تلعب</h2><div style='text-align:right;line-height:1.8;font-size:15px;width:100%'>
<p>• لكل لاعب 3 بيادق في «البيت» (القطرة الملونة). تلعبوا بالتناوب مع عقارب الساعة.</p>
<p>• في دورك اسحب كارت، وبعدين اضغط على البيدق المضيء اللي عايز تحرّكه. لو فيه حركة واحدة بس بتتنفذ لوحدها.</p>
<p>• البيدق يلف لفة واحدة حول اللوحة، وبعدها يدخل ممر قلعته الملون (3 خانات آمنة) ثم القلعة. لازم توصل القلعة بالعدد المظبوط.</p>
<p>• لو وقفت على بيدق لخصم بيرجع للبيت. مينفعش تقف على بيدقك، وبيادق الممر والقلعة آمنة.</p>
<p>• الزحاليق: لو وقفت على أول زحليقة لونها مش لونك بتنزلق لآخرها، وأي بيدق عليها بيرجع للبيت (حتى بيدقك).</p>
<p>• لو مفيش حركة ممكنة بالكارت، الدور بيعدّي تلقائي.</p>
<p>• أول واحد يوصّل بيادقه الثلاثة للقلعة يفوز.</p>
<h2 style='margin-top:10px'>الكروت</h2>
${r('+1 +2 +3 +4 +5 +12','تقدّم للأمام، أو أخرج بيدقًا من البيت لخانة الخروج')}
${r('-1 -2','ارجع للخلف ببيدق على المسار (مش من البيت ولا الممر) — ولو عدّى البداية بيرجع للبيت')}
${r('SWAP','بدّل مكان بيدقك مع بيدق لخصم، الاتنين على المسار')}
${r('OOPS!','رجّع بيدق لخصم من المسار للبيت')}
</div>${back('رجوع','oopsHome()')}`);
}
function oopsSet(){
  V(`<h2>الإعدادات</h2>${btn(CFG.sound?'🔊 الصوت: شغال':'🔇 الصوت: مقفول','oSndSet()')}${back('رجوع','oopsHome()')}`);
}
function oSndSet(){CFG.sound=!CFG.sound;cfgSave();obeep(520);oopsSet()}

/* --- الحالة: DRAW -> SELECT -> ANIM -> NEXT -> OVER --- */
function oopsStart(bot,n,lv,onl){ADGAME=true;
  clearOT();
  const S=ORDER[n];
  O={bot,n,lv:bot?(lv||'normal'):'',S,p:S.map(()=>Array(NPAWN).fill(-1)),t:0,deck:odeck(),card:null,mv:[],sel:null,st:'DRAW',msg:'ابدأ بسحب كارت',last:[],dkey:null,cardNew:false,extra:0,paid:false};if(onl){O.online=true;O.me=0;O.names=onl}
  oFrame();oUpdate();
}

/* خطة الهبوط على خانة مسار: بيادق مرتجعة + زحليقة */
function plan(t,i,np){
  const g=gOf(t,np),s=Math.floor(g/11),u=g%11,bumps=[];
  const hit=gg=>O.p.forEach((P,q)=>P.forEach((p,j)=>{if(p>=0&&p<=LAST&&gOf(q,p)===gg&&!(q===t&&j===i))bumps.push([q,j])}));
  hit(g);
  if((u===1||u===7)&&s!==O.S[t]){for(let d=1;d<=3;d++)hit((g+d)%TR);return{np:np+3,bumps,slide:true}}
  return{np,bumps,slide:false};
}

/* الحركات القانونية فقط للكارت المسحوب */
function omoves(t,c){
  const P=O.p[t],m=[];
  const ownAt=(i,np)=>np>=0&&np<CAST&&P.some((x,k)=>k!==i&&x===np);
  if(isNum(c)||c[0]==='b'){
    const n=isNum(c)?c:-(+c[1]);
    P.forEach((p,i)=>{
      if(p===CAST)return;
      if(p<0){
        if(n>0&&P.indexOf(-1)===i&&!ownAt(i,0))m.push(Object.assign({k:'mv',i},plan(t,i,0)));
        return;
      }
      const np=n<0?Math.max(-1,p+n):p+n;
      if(n>0){if(np>CAST||ownAt(i,np))return}
      else{if(p>LAST||ownAt(i,np))return}
      if(np>LAST||np<0)m.push({k:'mv',i,np,bumps:[],slide:false});
      else m.push(Object.assign({k:'mv',i},plan(t,i,np)));
    });
  }else if(c==='s'){
    P.forEach((p,i)=>{
      if(p<0||p>LAST)return;const g1=gOf(t,p);
      O.p.forEach((E,q)=>{if(q===t)return;E.forEach((e,j)=>{
        if(e<0||e>LAST)return;
        const a=pOf(t,gOf(q,e)),b=pOf(q,g1);
        if(a<=LAST&&b<=LAST)m.push({k:'sw',i,q,j,a,b});
      })});
    });
  }else{
    O.p.forEach((E,q)=>{if(q===t)return;E.forEach((e,j)=>{if(e>=0&&e<=LAST)m.push({k:'oo',q,j})})});
  }
  return m;
}

function oDraw(){
  if(!O||O.st!=='DRAW')return;
  if(!O.deck.length)O.deck=odeck();
  if(O.extra===2)O.extra=0;
  O.card=O.deck.pop();O.sel=null;O.last=[];O.cardNew=true;
  O.mv=omoves(O.t,O.card);
  obeep(520);
  const who=oname(O.t),sh=O.bot&&O.t===0?' سحبت ':' سحب ';
  if(!O.mv.length){
    O.st='ANIM';O.msg=who+sh+cname(O.card)+' — لا توجد حركة متاحة بهذا الكارت';
    oUpdate();oLater(oNext,D(1700));return;
  }
  O.st='SELECT';O.msg=who+sh+cname(O.card);
  if(botP(O.t)){oUpdate();oLater(()=>oApply(obot(O.mv)),D(1200))}
  else if(O.mv.length===1){O.msg+=' — حركة واحدة متاحة';oUpdate();oLater(()=>oApply(O.mv[0]),D(1000))}
  else oUpdate();
}
function oBuyCard(){
  if(!O||O.st!=='DRAW'||botP(O.t)||O.card!==null||O.extra!==0)return;
  if(!coinSpend(COIN_CARD))return;
  O.extra=1;obeep(660);oUpdate();
}
function oTapDeck(){if(O&&O.st==='DRAW'&&!botP(O.t)&&(!O.online||O.me===O.t)){if(O.online&&!OL.host)return olSend({t:'odraw'});oDraw()}}

function oNext(){
  if(O.extra===1){O.extra=2;O.card=null;O.mv=[];O.sel=null;O.last=[];O.st='DRAW';O.msg='كارت زيادة! اسحب كارت تاني';oUpdate();return}
  O.t=(O.t+1)%O.S.length;O.card=null;O.mv=[];O.sel=null;O.last=[];O.st='DRAW';
  O.msg='الدور على '+oname(O.t);
  oUpdate();
  if(botP(O.t))oLater(oDraw,D(900));
}

/* --- الحركة (أنيميشن): ننفّذ المنطق فورًا ثم نعرض الحركة خطوة خطوة --- */
const PW=(q,i)=>document.getElementById('pw-'+q+'-'+i);
function oSnap(){
  O.p.forEach((P,q)=>P.forEach((p,i)=>{
    const e=PW(q,i);if(!e)return;const[x,y]=posOf(q,p,i);
    e.style.transitionDuration='0s';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    e.getBoundingClientRect();e.style.transitionDuration='';
  }));
}
function oFront(q,i){const e=PW(q,i);if(e&&e.parentNode){e.parentNode.appendChild(e);e.getBoundingClientRect()}}
function oGo(q,i,p,ms,hop){
  const e=PW(q,i);if(!e)return;const[x,y]=posOf(q,p,i),m=D(ms);
  e.style.transitionDuration=m+'ms';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  if(hop){e.style.setProperty('--hd',m+'ms');e.classList.remove('hop');e.getBoundingClientRect();e.classList.add('hop')}
}
function oFx(q,i,cls){const e=PW(q,i);if(!e)return;e.classList.remove(cls);e.getBoundingClientRect();e.classList.add(cls)}
function oBurst(x,y,c,big){
  const g=document.getElementById('ofx');if(!g||OFAST())return;
  const ns='http://www.w3.org/2000/svg',n=big===2?14:9,R=big===2?36:24,mk=()=>document.createElementNS(ns,'circle');
  const ring=mk();ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r',8);ring.setAttribute('fill','none');ring.setAttribute('stroke',c);ring.setAttribute('stroke-width',3);
  ring.style.transformBox='fill-box';ring.style.transformOrigin='center';g.appendChild(ring);
  ring.animate([{transform:'scale(.4)',opacity:1},{transform:`scale(${big===2?4:3})`,opacity:0}],{duration:500,easing:'ease-out'}).onfinish=()=>ring.remove();
  for(let k=0;k<n;k++){
    const a=Math.PI*2*k/n+Math.random()*.4,e=mk();
    e.setAttribute('cx',x);e.setAttribute('cy',y);e.setAttribute('r',big===2?3.4:2.8);e.setAttribute('fill',k%2?c:'#fff');g.appendChild(e);
    e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*R}px,${Math.sin(a)*R}px) scale(.2)`,opacity:0}],{duration:650,easing:'ease-out'}).onfinish=()=>e.remove();
  }
}
function oSeq(steps,done){
  let k=0;
  const run=()=>{if(k>=steps.length)return done();const[f,ms]=steps[k++];f();oLater(run,D(ms))};
  run();
}

function oApply(mv){
  if(!O||O.st!=='SELECT')return;
  const t=O.t,P=O.p[t];let s='',last=[];const steps=[];
  if(mv.k==='mv'){
    const old=P[mv.i],pre=mv.slide?mv.np-3:mv.np;
    steps.push([()=>oFront(t,mv.i),30]);
    if(old<0)steps.push([()=>oGo(t,mv.i,pre,420,true),460]);
    else{
      const dir=pre>=old?1:-1,n=Math.abs(pre-old),ms=n>6?120:200;
      for(let pp=old+dir;pp!==pre+dir;pp+=dir){const x=pp;steps.push([()=>{oGo(t,mv.i,x,ms,true);obeep(420+x%7*20,.05)},ms+20])}
    }
    if(mv.slide)steps.push([()=>oGo(t,mv.i,mv.np,480,false),560]);
    P[mv.i]=mv.np;last=[[t,mv.i]];
    const bp=mv.bumps.map(([q,j])=>posOf(q,O.p[q][j],j));mv.bumps.forEach(([q,j])=>{O.p[q][j]=-1});
    if(mv.bumps.length){
      steps.push([()=>{mv.bumps.forEach(([q,j])=>{oFront(q,j);oFx(q,j,'shake')});bp.forEach(([x,y])=>oBurst(x,y,'#FF7A2F',1))},320]);
      steps.push([()=>mv.bumps.forEach(([q,j])=>oGo(q,j,-1,520,false)),580]);
    }
    if(mv.bumps.some(b=>b[0]!==t)){s+=' وأرجع بيدقًا للبيت 💥';obeep(200,.25)}else obeep(660);
    if(mv.slide)s+=' ونزل زحليقة 🛝';
    if(mv.np>=CAST){s=' ووصل القلعة 🏰';obeep(880,.2);steps.push([()=>{oFx(t,mv.i,'pop');const pc=posOf(t,CAST,mv.i);oBurst(pc[0],pc[1],'#FFD54A',2)},480])}
    else if(mv.np>=LANE0)s+=' ودخل ممر القلعة';
    else if(mv.np<0)s+=' ورجع للبيت 🏠';
  }else if(mv.k==='sw'){
    steps.push([()=>{oFront(t,mv.i);oFront(mv.q,mv.j)},30]);
    steps.push([()=>{oGo(t,mv.i,mv.a,650,true);oGo(mv.q,mv.j,mv.b,650,true)},720]);
    P[mv.i]=mv.a;O.p[mv.q][mv.j]=mv.b;
    last=[[t,mv.i],[mv.q,mv.j]];s=' وبدّل المكان 🔄';obeep(740);
  }else{
    const bp2=posOf(mv.q,O.p[mv.q][mv.j],mv.j);steps.push([()=>{oFront(mv.q,mv.j);oFx(mv.q,mv.j,'shake');oBurst(bp2[0],bp2[1],'#FF7A2F',1)},320]);
    steps.push([()=>oGo(mv.q,mv.j,-1,520,false),580]);
    O.p[mv.q][mv.j]=-1;last=[[mv.q,mv.j]];s=' وأرجع بيدقًا للبيت 💥';obeep(200,.25);
  }
  O.last=last;O.mv=[];O.sel=null;O.st='ANIM';
  O.msg=oname(t)+': '+cname(O.card)+s;
  oUpdate();
  oSeq(steps,()=>{
    oSnap();oUpdate();
    if(P.every(x=>x===CAST)){O.st='OVER';oLater(()=>oWin(t),500)}
    else oLater(oNext,D(500));
  });
}

/* اختيار البيدق بالضغط عليه (بيشتغل بس في حالة SELECT ودور لاعب بشري) */
function oClick(q,i){
  if(!O||O.st!=='SELECT'||botP(O.t)||(O.online&&O.me!==O.t))return false;
  const t=O.t,c=O.card,m=O.mv;
  if(c==='o')return q!==t&&m.some(x=>x.q===q&&x.j===i);
  if(c==='s'){if(q===t)return m.some(x=>x.i===i);return O.sel!==null&&m.some(x=>x.i===O.sel&&x.q===q&&x.j===i)}
  return q===t&&m.some(x=>x.i===i);
}
function oTap(q,i){
  if(!oClick(q,i))return;if(O.online&&!OL.host)return olSend({t:'otap',q,i});
  const t=O.t,c=O.card,m=O.mv;
  if(c==='o')return oApply(m.find(x=>x.q===q&&x.j===i));
  if(c==='s'){
    if(q===t){O.sel=O.sel===i?null:i;return oUpdate()}
    return oApply(m.find(x=>x.i===O.sel&&x.q===q&&x.j===i));
  }
  oApply(m.find(x=>x.i===i));
}

/* ذكاء الكمبيوتر: يختار من الحركات القانونية فقط بترتيب أولويات */
function oafter(m,t){
  const p=O.p.map(P=>P.slice());
  if(m.k==='mv'){p[t][m.i]=m.np;m.bumps.forEach(([q,j])=>{p[q][j]=-1})}
  else if(m.k==='sw'){p[t][m.i]=m.a;p[m.q][m.j]=m.b}
  else p[m.q][m.j]=-1;
  return p;
}
const opv=x=>x<0?0:x>=CAST?60:x+6;
function oeval(p,t){
  let me=0,opp=0,dg=0,op=0;
  p.forEach((P,q)=>P.forEach(x=>{if(q===t)me+=opv(x);else opp+=opv(x)}));
  const gl=(q,x)=>(11*O.S[q]+4+x)%TR;
  p[t].forEach(x=>{
    if(x<0||x>LAST)return;const g=gl(t,x);let att=0;
    p.forEach((Q,q)=>{if(q===t)return;Q.forEach(y=>{
      if(y<0){if(x===0)att++}
      else if(y<=LAST){const d=(g-gl(q,y)+TR*2)%TR;if(d>=1&&d<=5)att++}
    })});
    dg+=att*opv(x)*.22;
  });
  p.forEach((Q,q)=>{if(q===t)return;Q.forEach(y=>{
    if(y<0||y>LAST)return;const g=gl(q,y);
    p[t].forEach(x=>{if(x<0||x>LAST)return;const d=(g-gl(t,x)+TR*2)%TR;if(d>=1&&d<=5)op+=opv(y)*.08})
  })});
  return me-opp/(p.length-1)-dg+op;
}
function obot(m){
  const t=O.t;
  if(O.lv==='extreme'){let b=m[0],bv=-1e18;m.forEach(x=>{const v=oeval(oafter(x,t),t)+Math.random()*.01;if(v>bv){bv=v;b=x}});return b}
  if(O.lv==='normal'&&Math.random()<.4)return m[Math.floor(Math.random()*m.length)];
  return m.reduce((a,b)=>oscore(b,t)>oscore(a,t)?b:a);
}
function obest(t,c){const m=omoves(t,c);return m.length?Math.max(...m.map(x=>oscore(x,t))):-1e9}
function oscore(x,t){
  const P=O.p[t];
  {
    if(x.k==='mv'){
      const nb=x.bumps.filter(b=>b[0]!==t).length,ob=x.bumps.length-nb;
      let s=P[x.i]<0?300:100+P[x.i];
      if(x.np<P[x.i])s-=250;
      s+=nb*400-ob*400;if(x.slide)s+=30;
      if(x.np>=LANE0)s=1000+x.np;
      return s;
    }
    if(x.k==='sw')return 500+(x.a-P[x.i])+(O.p[x.q][x.j]-x.b);
    return 700+O.p[x.q][x.j];
  }
}

function oWin(t){if(O.online)return olOopsWin(t);
  if(O.bot&&t===0)dchAdd('oops_win');
  if(!O.paid){O.paid=true;if(!O.bot||t===0)winReward()}
  obeep(880,.3);V.h=1;const s=O.S[t],r=O.bot?stkRec('oops',t===0):null;
  V(`<div class='og' style='--oc:${SC[s]};color:${s===3?'#1F2A5A':'#fff'};padding:24px 12px'><h1 class='big bn'>🏆</h1><h2>${esc(oname(t))} ${O.bot&&t===0?'فزت':'فاز'}!</h2><p style='font-size:14px'>${esc(O.msg)}</p>${r?`<p style='font-weight:800;margin-top:6px'>${stkMsg(r)}</p>`:''}</div><div class='wrap'>${btn('العب تاني',`oopsStart(${O.bot},${O.n},'${O.lv}')`,'bl')}${btn('القائمة','oopsHome()')}</div>`);
}

/* --- رسم اللوحة الثابتة (مرة واحدة في اللعبة) --- */
function oStatic(){
  let d=`<defs><linearGradient id='gT' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFFFFF'/><stop offset='1' stop-color='#F1F0F5'/></linearGradient><linearGradient id='gPl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFFFFF'/><stop offset='1' stop-color='#EDEDF2'/></linearGradient><linearGradient id='gIn' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#52465F'/><stop offset='1' stop-color='#3E3449'/></linearGradient><pattern id='gPt' width='16' height='16' patternUnits='userSpaceOnUse'><circle cx='8' cy='8' r='1.3' fill='#fff' fill-opacity='.09'/></pattern><filter id='gSh' x='-40%' y='-40%' width='180%' height='180%'><feDropShadow dx='0' dy='1.5' stdDeviation='1.2' flood-opacity='.45'/></filter>`;
  for(let s=0;s<4;s++){const c=SC[s];d+=`<radialGradient id='pg${s}' cx='.35' cy='.3' r='.85'><stop offset='0' stop-color='${mix(c,'#ffffff',.6)}'/><stop offset='.5' stop-color='${c}'/><stop offset='1' stop-color='${mix(c,'#000000',.38)}'/></radialGradient><linearGradient id='cg${s}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${mix(c,'#ffffff',.32)}'/><stop offset='1' stop-color='${mix(c,'#000000',.1)}'/></linearGradient>`}
  d+='</defs>';
  d+=`<rect x='2' y='2' width='336' height='336' rx='20' fill='url(#gPl)' stroke='#2F2838' stroke-width='3'/><rect x='30' y='30' width='280' height='280' rx='12' fill='url(#gIn)' stroke='#1B1730' stroke-width='3'/><rect x='30' y='30' width='280' height='280' rx='12' fill='url(#gPt)'/>`;
  [0,90,180,270].forEach(a=>{d+=`<polygon points='170,104 155,126 185,126' fill='#000' fill-opacity='.22' transform='rotate(${a} 170 170)'/>`});
  for(let k=0;k<TR;k++){const[x,y]=cellPt(k);d+=RR(x,y+2,26,26,5,'#C9C7D1')+RR(x,y,26,26,5,'url(#gT)','stroke="#D9D7E0" stroke-width=".8"')}
  for(let s=0;s<4;s++)[[1,4],[7,10]].forEach(([a,b])=>{
    const p1=pt(s,a,0),p2=pt(s,b,0);
    d+=`<line x1='${p1[0].toFixed(1)}' y1='${p1[1].toFixed(1)}' x2='${p2[0].toFixed(1)}' y2='${p2[1].toFixed(1)}' stroke='${SC[s]}' stroke-opacity='.5' stroke-width='22' stroke-linecap='round'/><line x1='${p1[0].toFixed(1)}' y1='${p1[1].toFixed(1)}' x2='${p2[0].toFixed(1)}' y2='${p2[1].toFixed(1)}' stroke='#fff' stroke-opacity='.4' stroke-width='6' stroke-linecap='round'/>`;
    for(let u=a;u<b;u++){const[x,y]=pt(s,u,0);d+=`<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${s*90})' opacity='${u===a?1:.6}'><polyline points='-3,-6 3,0 -3,6' fill='none' stroke='${mix(SC[s],'#000000',.15)}' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/></g>`}
    d+=`<circle cx='${p2[0].toFixed(1)}' cy='${p2[1].toFixed(1)}' r='9.5' fill='url(#cg${s})' stroke='#fff' stroke-width='2.5' filter='url(#gSh)'/>`;
  });
  for(let s=0;s<4;s++){
    const act=O.S.includes(s),c=SC[s];
    d+=`<g opacity='${act?1:.3}'>`;
    for(let k=0;k<3;k++){const[x,y]=pt(s,2,1+k);d+=RR(x,y+2,24,24,6,mix(c,'#000000',.32))+RR(x,y,24,24,6,`url(#cg${s})`)}
    const[cx,cy]=pt(s,2,1);
    d+=`<g transform='translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${s*90})'><polyline points='-5,-3 0,3 5,-3' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></g>`;
    const[kx,ky]=pt(s,2,4.6);
    d+=`<circle cx='${kx.toFixed(1)}' cy='${(ky+2).toFixed(1)}' r='30' fill='#000' fill-opacity='.3'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='30' fill='${mix(c,'#000000',.3)}'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='26' fill='url(#cg${s})'/><circle cx='${kx.toFixed(1)}' cy='${ky.toFixed(1)}' r='20' fill='#000' fill-opacity='.14'/><polygon points='${star(kx,ky,17,7,5,-Math.PI/2)}' fill='#fff' filter='url(#gSh)'/>`;
    if(act){
      const[tx,ty]=pt(s,4,2.3),pp=[pt(s,4,.75),pt(s,3.15,1.85),pt(s,4.85,1.85)].map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
      const dk=mix(c,'#000000',.4);
      d+=`<circle cx='${tx.toFixed(1)}' cy='${ty.toFixed(1)}' r='34' fill='${dk}'/><circle cx='${tx.toFixed(1)}' cy='${ty.toFixed(1)}' r='31' fill='url(#cg${s})'/><circle cx='${tx.toFixed(1)}' cy='${(ty+1).toFixed(1)}' r='24' fill='#000' fill-opacity='.2'/>`;
    }
    d+='</g>';
  }
  return d;
}
function pawnEl(q,i){
  const s=O.S[q],c=SC[s];
  return `<g class='pw' id='pw-${q}-${i}' onclick='oTap(${q},${i})'><g class='pin'><circle class='pl' r='17' fill='none' stroke='#FFD54A' stroke-width='3.5' opacity='0'/><circle class='ph' r='16' fill='#fff' fill-opacity='.3' stroke='#1F2A5A' stroke-width='2.5' stroke-dasharray='5 4' opacity='0'/><ellipse cx='0' cy='8.5' rx='9.5' ry='4' fill='#000' fill-opacity='.4'/><circle class='pb' r='10.5' fill='url(#pg${s})' stroke='${mix(c,'#000000',.5)}' stroke-width='1.6'/><ellipse cx='-3.2' cy='-4.2' rx='4.2' ry='2.6' fill='#fff' fill-opacity='.65'/><text y='4' font-size='10' font-weight='800' fill='${s===3?'#4A3000':'#fff'}' text-anchor='middle' pointer-events='none'>${i+1}</text></g></g>`;
}
function deckSvg(clk){
  const c=O.card,st=clk?'stroke="#FFD54A" stroke-width="3.5"':'stroke="#fff" stroke-width="2.5"';
  let g=RR(172,176,48,66,8,'#000','fill-opacity="0.35"')+RR(173,173,48,66,8,'#8F79D8')+RR(171.5,171.5,48,66,8,'#A895EA');
  if(c===null){
    g+=`<g class='dback'>${RR(170,170,48,66,8,(shopEqItem('card')||{v:{bg:'#E9DEFB'}}).v.bg,st)}<text x='170' y='175' font-size='13' font-weight='800' fill='${(shopEqItem('card')||{v:{fg:'#A68FDB'}}).v.fg}' text-anchor='middle' direction='ltr' style='unicode-bidi:bidi-override' transform='rotate(-28 170 170)'>Oops!!</text></g>`;
  }else{
    const nm=cname(c);let ic;
    if(isNum(c)||c[0]==='b')ic=`<text x='170' y='${nm.length>2?180:181}' font-size='${nm.length>2?27:30}' font-weight='800' fill='${CDK}' text-anchor='middle' direction='ltr' style='unicode-bidi:bidi-override'>${nm}</text>`;
    else if(c==='s')ic=`<g transform='translate(170 170)'><path d='M-13 -3A13 13 0 0 1 7 -13' fill='none' stroke='${CDK}' stroke-width='3' stroke-linecap='round'/><polygon points='11,-18 14,-9 4,-10' fill='${CDK}'/><path d='M13 3A13 13 0 0 1 -7 13' fill='none' stroke='${CDK}' stroke-width='3' stroke-linecap='round'/><polygon points='-11,18 -14,9 -4,10' fill='${CDK}'/><circle cx='-13' cy='15' r='5.5' fill='#E4503A'/><circle cx='13' cy='-15' r='5.5' fill='#2F8DE4' transform='translate(0 28)'/></g>`;
    else ic=`<g transform='translate(170 170)'><path d='M-18 -24L-2 -4' stroke='#555' stroke-width='2.5' stroke-dasharray='3 2'/><circle cx='3' cy='3' r='12' fill='#3B3B45'/><circle cx='-1' cy='-2' r='3.2' fill='#fff' fill-opacity='.5'/><polygon points='${star(14,8,13,5.5,7)}' fill='#FFC93C'/><circle cx='15' cy='13' r='5.5' fill='#2F8DE4'/></g>`;
    g+=`<g class='dface'>${RR(170,170,48,66,8,'#EFE6FD',st)}${ic}</g>`;
  }
  return g;
}

/* --- إطار اللعبة (يتبني مرة واحدة، والبيادق عناصر ثابتة بتتحرك بـ CSS) --- */
function oFrame(){
  V.h=1;
  const pawns=O.p.map((P,q)=>P.map((p,i)=>pawnEl(q,i)).join('')).join('');
  V(`<div class='og' id='og'><div class='ogh'><b id='otl'></b><button class='xb' onclick='${O.online?"olLeave()":"oopsHome()"}'>خروج</button></div><svg id='osv' class='osv' viewBox='0 0 340 340' style='width:100%;height:auto;display:block' role='img' aria-label='لوحة Oops!'>${oStatic()}<g id='odeck' class='dk' onclick='oTapDeck()'></g><g id='oghost' pointer-events='none'></g><g id='opawns'>${pawns}</g><g id='ofx' pointer-events='none'></g></svg><p id='omsg' class='omsg'></p><div id='oxb' class='wrap'></div></div>`);
  oSnap();
}
function obg(c){const b=document.body;b.classList.add('oopsbg');b.style.setProperty('--obg',c)}
function obgOff(){const b=document.body;b.classList.remove('oopsbg');b.style.removeProperty('--obg')}
function oUpdate(){
  if(O&&O.online&&OL&&OL.host)olOopsPush();
  const og=document.getElementById('og');if(!og)return;
  const t=O.t,s=O.S[t],bot=botP(t);
  const mine=O.bot&&t===0,oc=mine?'#F89971':SC[s];og.style.setProperty('--oc',oc);og.style.color='#fff';obg(oc);
  document.getElementById('otl').textContent=trT(otitle(t));
  O.p.forEach((P,q)=>P.forEach((p,i)=>{
    const e=PW(q,i);if(!e)return;
    e.classList.toggle('clk',oClick(q,i));
    e.classList.toggle('last',O.last.some(l=>l[0]===q&&l[1]===i));
    e.classList.toggle('sel',O.card==='s'&&O.sel===i&&q===t&&O.st==='SELECT');
  }));
  const gh=document.getElementById('oghost');
  if(gh){let h='';if(O.st==='SELECT'&&!bot&&O.card!=='s'&&O.card!=='o')O.mv.forEach(m=>{if(m.k!=='mv')return;const q=posOf(t,m.np,m.i);h+=`<circle class='gh' cx='${q[0].toFixed(1)}' cy='${q[1].toFixed(1)}' r='11' fill='#FFD54A' fill-opacity='.28' stroke='#FFD54A' stroke-width='2.5' stroke-dasharray='4 3'/>`});gh.innerHTML=h}
  const clk=O.st==='DRAW'&&!bot&&(!O.online||O.me===O.t),key=(clk?1:0)+'|'+O.card+'|'+O.st;
  const dk=document.getElementById('odeck');
  if(dk&&O.dkey!==key){O.dkey=key;dk.innerHTML=TRH(deckSvg(clk));dk.setAttribute('class',clk?'dk clk':'dk')}
  const m=document.getElementById('omsg');if(m)m.textContent=trT(O.st==='DRAW'&&!bot&&O.card===null&&!O.online?'':O.msg);
  const xb=document.getElementById('oxb');
  if(xb){const ok=O.st==='DRAW'&&!bot&&O.card===null&&!O.online;
    xb.innerHTML=ok?TRH(O.extra===0?`<button class='b' style='background:#F4C542;color:#3B2F47' onclick='oBuyCard()'>🪙 كارت زيادة · ${COIN_CARD}</button>`:`<p class='m' style='color:#FFD54A;font-weight:800'>${O.extra===1?'🃏 كارت زيادة مفعّل — هتسحب كارت تاني بعد ده':'🃏 اسحب كارت الزيادة'}</p>`):''}
}
function splash(){
  const d=document.createElement('div');d.id='splash';
  d.innerHTML=`<div class="sp-em">${DET}</div><div class="sp-t">Imposter Squad</div><div class="sp-d"><i></i><i></i><i></i></div>`;
  document.body.appendChild(d);
  let done=0;const k=()=>{if(done)return;done=1;d.classList.add('out');setTimeout(()=>d.remove(),550)};
  d.onclick=k;setTimeout(k,(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)?300:1900);
}
/* ===== أونلاين: Imposter (P2P بـ PeerJS — الهوست هو السيرفر) ===== */
const OLP='issq-',OLC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',OLI={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun2.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}],iceCandidatePoolSize:2}};
const OLR='wss://isq-relay.abdelrahmanyoussef610-d05.workers.dev';
function olShim(peer,send,close){const h={};const s={peer,open:false,on:(e,f)=>{h[e]=f;return s},emit:(e,a)=>{try{h[e]&&h[e](a)}catch(x){}},send,close};return s}
function olRelayHost(o,hostConn){
  let n=0;
  const go=()=>{
    if(OL!==o)return;
    let ws;try{ws=new WebSocket(OLR+'/room/'+o.code+'?role=host')}catch(e){return}
    o.hws=ws;const ch={};
    ws.onmessage=ev=>{
      let m;try{m=JSON.parse(ev.data)}catch(e){return}
      if(!m||!m.id||OL!==o)return;
      if(m.t==='open'){const id=m.id;const sh=olShim(id,x=>{if(ws.readyState===1)ws.send(JSON.stringify({t:'m',id,d:x}))},()=>{sh.open=false;if(ws.readyState===1)ws.send(JSON.stringify({t:'close',id}))});sh.open=true;ch[id]=sh;hostConn(sh)}
      else if(m.t==='m'&&ch[m.id])ch[m.id].emit('data',m.d);
      else if(m.t==='close'&&ch[m.id]){const sh=ch[m.id];delete ch[m.id];sh.open=false;sh.emit('close')}
    };
    ws.onopen=()=>{n=0;clearInterval(o.hk);o.hk=setInterval(()=>{if(ws.readyState===1)ws.send('{"t":"ping"}')},25000)};
    ws.onclose=()=>{clearInterval(o.hk);Object.keys(ch).forEach(k=>{const sh=ch[k];delete ch[k];sh.open=false;sh.emit('close')});if(OL===o&&n<8){n++;setTimeout(go,Math.min(1000*n,5000))}};
    ws.onerror=()=>{};
  };
  go();
}
let OL=null,OLG='imp';
const OLLIM={imp:[3,10],gw:[2,2],oops:[2,4],mil:[2,10]};
const OLGM=[['imp','🕵️ الإمبوستر'],['gw','🎭 خمّن الشخصية'],['oops','🃏 Oops!'],['mil','💰 المليون']];
function friendChoice(g,off,bk){V.h=1;V(`<h2>العب مع صديق</h2><div class='pnl'><button class='ob' onclick="${off}"><i>${ICP}</i><span><small>صديق</small><b>على نفس الجهاز</b></span></button><button class='ob' onclick="onOpen('${g}')"><i>🌐</i><span><small>صديق</small><b>أونلاين</b></span></button></div><button class='t' onclick="${bk}">رجوع</button>`)}
function olPickG(g){const n=((document.getElementById('olname')||{}).value||'').trim().slice(0,14);if(n)try{localStorage.setItem('olname',n)}catch(e){}OLG=g;onOpen()}
const olSaved=()=>{try{return localStorage.getItem('olname')||''}catch(e){return ''}};
function olErr(m){const e=document.getElementById('olerr');if(e)e.textContent=trT(m)}
function olNm(){const n=(($('#olname')||{}).value||'').trim().slice(0,14);if(!n){olErr('اكتب اسمك الأول');return ''}try{localStorage.setItem('olname',n)}catch(e){}return n}
function onClose(){const o=OL;OL=null;if(!o)return;clearTimeout(o.mt);clearInterval(o.mti);clearInterval(o.hk);try{o.conn&&o.conn.close()}catch(e){}try{o.dc&&o.dc.close()}catch(e){}try{o.rws&&o.rws.close()}catch(e){}try{o.hws&&o.hws.close()}catch(e){}try{o.peer&&o.peer.destroy()}catch(e){}}
function onOpen(g){
  if(g)OLG=g;onClose();V.h=1;
  let rc='';try{rc=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)}catch(e){}
  V(`<h1>🌐 أونلاين</h1><p class="m">العب مع صحابك من أي مكان</p>
  <input type="text" id="olname" maxlength="14" placeholder="اسمك" value="${esc(olSaved())}">
  <p class="m">اللعبة</p><div class="wrap">${OLGM.map(([k,t])=>`<button class="chip2 ${OLG===k?'on':''}" onclick="olPickG('${k}')">${t}</button>`).join('')}</div>
  ${btn('إنشاء غرفة','olCreate()','bl')}
  <p class="m">أو انضم لغرفة</p>
  <input type="text" id="olcode" maxlength="5" placeholder="كود الغرفة" value="${esc(rc)}" style="text-transform:uppercase;letter-spacing:4px" dir="ltr">
  ${btn('انضم','olJoin()','g')}
  <p class="e" id="olerr"></p>${back('رجوع','toHome()')}`);
}
function olCreate(){ADGAME=true;
  const n=olNm();if(!n)return;
  if(typeof Peer==='undefined')return olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  olErr('بيتم إنشاء الغرفة…');
  const code=Array.from({length:5},()=>OLC[rnd(OLC.length)]).join(''),peer=new Peer(OLP+code,OLI);
  const o=OL={host:true,code,peer,conns:{},ps:[{id:'host',name:n,score:0,ready:false,gone:false}],cfg:{cat:MIX,diff:false,game:OLG,mn:8,mp:null,md:'ladder'},ph:'lobby',R:null,rid:0,note:''};
  let opened=false;
  peer.on('open',()=>{opened=true;if(OL===o)olHostSend()});
  peer.on('error',e=>{
    if(opened||OL!==o)return;
    try{peer.destroy()}catch(_){}OL=null;
    if(e&&e.type==='unavailable-id')return olCreate();
    olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  });
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  const hostConn=c=>{
    c.on('data',m=>{
      if(OL!==o||!m||typeof m!=='object')return;
      if(o.conns[c.peer]&&o.conns[c.peer]!==c)return;
      if(m.t==='join'){
        if(o.ph!=='lobby'||o.ps.length>=10){try{c.send({t:'err',m:o.ph!=='lobby'?'اللعبة بدأت بالفعل':'الغرفة مليانة'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},400);return}
        if(o.ps.some(p=>p.id===c.peer))return;
        const b=String(m.name||'').trim().slice(0,14)||'لاعب';let nm=b,k=2;while(o.ps.some(p=>p.name===nm))nm=b+' '+(k++);
        o.ps.push({id:c.peer,name:nm,score:0,ready:false,gone:false});o.conns[c.peer]=c;olHostSend();return;
      }
      const i=o.ps.findIndex(p=>p.id===c.peer);if(i>0)olAct(i,m);
    });
    c.on('close',()=>{if(o.conns[c.peer]===c)olHostLeft(c.peer)});c.on('error',()=>{});
  };
  peer.on('connection',hostConn);
  olRelayHost(o,hostConn);
}
function olJoin(){ADGAME=true;
  const n=olNm();if(!n)return;
  const code=(($('#olcode')||{}).value||'').trim().toUpperCase();
  if(code.length!==5)return olErr('اكتب كود الغرفة (5 حروف)');
  if(typeof Peer==='undefined')return olErr('مش قادر يتصل بالسيرفر — اتأكد من النت');
  olErr('بيتم الاتصال…');
  const peer=new Peer('isqj-'+Math.random().toString(36).slice(2,10),OLI),o=OL={host:false,code,peer,conn:null,v:null};
  const opent=setTimeout(()=>{if(OL===o&&!peer.open)fail('السيرفر بطيء — جرّب تاني')},15000);
  let joined=false,to=0;
  const fail=m=>{if(OL===o){onClose();olErr(m)}};
  const att=(c,k)=>{
    c.on('open',()=>{try{c.send({t:'join',name:n})}catch(e){}});
    c.on('data',m=>{
      if(OL!==o||!m)return;
      if(o.win&&o.win!==c)return;
      if(m.t==='v'&&m.v){if(!joined){joined=true;o.win=c;o.conn=c;clearTimeout(to);const l=c===o.dc?o.rc:o.dc;try{l&&l.close()}catch(e){}}olRender(m.v)}
      else if(m.t==='err'){clearTimeout(to);fail(m.m)}
    });
    c.on('close',()=>{
      if(OL!==o)return;
      if(joined){if(o.win===c){clearTimeout(to);olLost()}return}
      if(k==='d'&&!(o.rc&&o.rc.open)){clearTimeout(to);fail('الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها')}
    });
    c.on('error',()=>{});
  };
  const startRelay=()=>{
    if(joined||OL!==o||o.rws)return;
    let ws;try{ws=new WebSocket(OLR+'/room/'+code+'?role=join&id='+encodeURIComponent(peer.id))}catch(e){return}
    o.rws=ws;const h={};
    const sh=o.rc={open:false,on:(e,f)=>{h[e]=f;return sh},emit:(e,a)=>{try{h[e]&&h[e](a)}catch(x){}},send:x=>{if(ws.readyState===1)ws.send(JSON.stringify(x))},close:()=>{try{ws.close()}catch(e){}}};
    att(sh,'r');
    ws.onopen=()=>{sh.open=true;sh.emit('open')};
    ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}sh.emit('data',m)};
    ws.onclose=()=>{sh.open=false;sh.emit('close')};
    ws.onerror=()=>{};
  };
  peer.on('open',()=>{
    clearTimeout(opent);
    if(OL!==o)return;
    const c=peer.connect(OLP+code,{reliable:true});o.conn=c;o.dc=c;
    to=setTimeout(()=>{if(joined||OL!==o)return;olErr('مش قادر يوصل لصاحب الغرفة. غالبًا الشبكة بتمنع الاتصال المباشر بين الجهازين. جرّبوا نفس الواي فاي أو شبكة تانية (لسه بنحاول…)')},7000);
    setTimeout(()=>{if(OL===o&&!joined)olErr('لسه بيحاول يتصل بصاحب الغرفة…')},3500);
    setTimeout(startRelay,3000);
    att(c,'d');
  });
  peer.on('error',e=>{if(joined||OL!==o)return;clearTimeout(to);fail(e&&e.type==='peer-unavailable'?'الغرفة مش موجودة — اتأكد من الكود وإن صاحب الغرفة لسه فيها':'مش قادر يتصل بالسيرفر — اتأكد من النت')});
}
function olLost(){onClose();if(O&&O.online){clearOT();O=null;obgOff()}V.h=1;V(`<h1>انقطع الاتصال</h1>${btn('رجوع','toHome()','bl')}`)}
function olLeave(){toHome()}
function olSend(m){if(!OL)return;if(OL.host)olAct(0,m);else if(OL.conn&&OL.conn.open){try{OL.conn.send(m)}catch(e){}}}
function olShow(x){if(!OL||!OL.v)return;OL.show=!!x;olRender(OL.v)}
function olCopy(){
  const u=location.origin+location.pathname+'?room='+OL.code;
  try{navigator.clipboard.writeText(u).then(()=>coinToast('تم نسخ الرابط ✔'),()=>prompt('الرابط',u))}catch(e){prompt('الرابط',u)}
}

/* --- منطق الهوست --- */
function olHostSend(){
  const o=OL;if(!o||!o.host)return;
  if(o.cfg.game==='oops'&&o.ph==='oplay'){olOopsPush();return}
  o.ps.forEach((p,i)=>{
    if(i===0)olRender(olView(0));
    else{const c=o.conns[p.id];if(c&&c.open){try{c.send({t:'v',v:olView(i)})}catch(e){}}}
  });
}
function olView(i){
  const o=OL,R=o.R,v={ph:o.ph,me:i,cfg:o.cfg,note:o.note,ps:o.ps.map((p,j)=>({n:p.name,s:p.score,r:!!p.ready,g:!!p.gone,v:!!(R&&R.votes[j]!==undefined)}))};
  v.game=o.cfg.game;
  if(o.ph==='lobby')return v;
  if(o.cfg.game!=='imp'&&o.G){
    const G=o.G;v.rid=o.rid;
    if(['gpick','gplay','gover'].includes(o.ph)){
      v.mine=G.pk[i]===null?null:G.pk[i];v.picked=G.pk[i]!==null;v.turn=G.turn;v.hist=G.hist.slice(-2);v.used=[...G.asked[i]];
      if(o.ph==='gover')v.over=G.over;
    }else if(['mq','mrev','mend'].includes(o.ph)){
      v.r=G.r;v.R=G.R;v.sc=G.sc;v.okc=G.ok;
      if(o.ph!=='mend'){const q=G.q;v.q=q.q;v.flag=q.flag||null;v.emoji=q.emoji||null;v.opts=G.opts.map(x=>x.t);v.prize=G.prize;v.left=Math.max(0,G.end-Date.now());v.tot=G.tot;v.my=G.ans[i]?G.ans[i].c:null;v.na=Object.keys(G.ans).length}
      if(o.ph==='mrev'){v.okIdx=G.okIdx;v.res=G.res}
    }
    return v;
  }
  if(!R||o.ph==='lobby')return v;
  v.rid=R.id;v.cat=R.cat;
  if(o.ph==='word'||o.ph==='ask'||o.ph==='vote'){const odd=i===R.odd,w=odd?R.oddWord:R.main;v.word=w;v.imp=odd&&!w}
  if(o.ph==='ask')v.order=R.order;
  if(o.ph==='vote'){v.my=R.votes[i];if(R.tied)v.tied=R.tied}
  if(o.ph==='guess'){v.odd=R.odd;if(i===R.odd)v.opts=R.options}
  if(o.ph==='final'){v.odd=R.odd;v.main=R.main;v.oddWord=R.oddWord;v.msg=R.msg;v.win=R.win;v.col=R.win?'red':'green'}
  return v;
}
function olNew(){
  const o=OL,P=o.ps,cat=o.cfg.cat===MIX?pick(Object.keys(WORDS)):o.cfg.cat;
  const pool=shuf(WORDS[cat]),main=pool[0],same=pool.slice(1);
  const other=Object.entries(WORDS).filter(([c])=>c!==cat).flatMap(([,w])=>w);
  const options=shuf([main,...shuf(same).slice(0,4),...shuf(other).slice(0,5)]);
  o.rid++;o.note='';
  o.R={id:o.rid,cat,main,odd:rnd(P.length),oddWord:o.cfg.diff?pick(same):null,options,order:shuf(P.map((_,i)=>i)),votes:{},caught:false,msg:'',win:false};
  P.forEach(p=>{p.ready=false});o.ph='word';
}
function olToLobby(note){const o=OL;clearTimeout(o.mt);o.G=null;if(O&&O.online){clearOT();O=null;obgOff()}o.ps=o.ps.filter(p=>!p.gone);o.ps.forEach(p=>{p.ready=false});o.R=null;o.ph='lobby';o.note=note||''}
function olFinish(r){
  const o=OL,R=o.R,odd=R.odd,win=!R.caught||r===true;
  if(win)o.ps[odd].score+=2;else o.ps.forEach((p,i)=>{if(i!==odd&&!p.gone)p.score++});
  R.win=win;R.msg=r===null?'الامبوستر نجا من التصويت':r?'الامبوستر عرف الكلمة ✔':'خطأ ✘ الامبوستر مخمّنش صح';
  o.ph='final';
}
function olCheck(){
  const o=OL,R=o.R;if(!R||!['word','ask','vote','guess'].includes(o.ph))return;
  const act=o.ps.map((p,i)=>i).filter(i=>!o.ps[i].gone);
  if(act.length<3)return olToLobby('عدد اللاعبين قلّ عن 3 — الجولة اتلغت');
  if(o.ph==='word'&&act.every(i=>o.ps[i].ready))o.ph='ask';
  if(o.ph==='vote'&&act.every(i=>R.votes[i]!==undefined)){
    const c=o.ps.map(()=>0);Object.values(R.votes).forEach(j=>{if(c[j]!==undefined)c[j]++});
    const m=Math.max(...c),t=c.map((x,i)=>x===m?i:-1).filter(i=>i>=0);
    if(t.length>1&&!R.revoted){R.revoted=1;R.tied=t;R.votes={}}
    else{R.tied=null;R.caught=t.length===1&&t[0]===R.odd;
    if(R.caught)o.ph='guess';else olFinish(null)}
  }
}
function olHostLeft(id){
  const o=OL;if(!o||!o.host)return;
  const i=o.ps.findIndex(p=>p.id===id);if(i<1)return;
  delete o.conns[id];
  if(o.ph==='lobby')o.ps.splice(i,1);
  else if(o.cfg.game==='imp'){
    o.ps[i].gone=true;
    if(o.R&&o.R.odd===i&&o.ph!=='final')olToLobby('الامبوستر خرج من الغرفة — الجولة اتلغت');else olCheck();
  }else if(o.cfg.game==='mil'&&o.ph!=='mend'){
    o.ps[i].gone=true;
    if(o.ps.filter(p=>!p.gone).length<2)olToLobby('عدد اللاعبين قلّ عن 2 — اللعبة اتلغت');else olMilCheck();
  }else{o.ps[i].gone=true;olToLobby('لاعب خرج — اللعبة اتلغت')}
  olHostSend();
}
function olAct(i,m){
  const o=OL;if(!o||!o.host||!m||typeof m!=='object')return;
  const R=o.R,p=o.ps[i];if(!p)return;
  switch(m.t){
    case 'cfg':if(i||o.ph!=='lobby')break;
      if(typeof m.cat==='string'&&(m.cat===MIX||WORDS[m.cat]))o.cfg.cat=m.cat;
      if(typeof m.diff==='boolean')o.cfg.diff=m.diff;
      if(typeof m.game==='string'&&OLLIM[m.game])o.cfg.game=m.game;
      if([5,8,10].includes(m.mn))o.cfg.mn=m.mn;
      if(Array.isArray(m.mp)){const ids=m.mp.filter(x=>typeof x==='string'&&MP.some(p=>p.id===x));if(ids.length)o.cfg.mp=ids}
      if(['ladder','1','2','3'].includes(m.md))o.cfg.md=m.md;break;
    case 'start':if(!i&&o.ph==='lobby')olStartGame();break;
    case 'gpick':if(o.ph==='gpick'&&i<2&&Number.isInteger(m.c)&&m.c>=0&&m.c<GWR.length&&o.G.pk[i]===null){o.G.pk[i]=m.c;if(o.G.pk[0]!==null&&o.G.pk[1]!==null){o.ph='gplay';o.G.turn=rnd(2)}}break;
    case 'gask':if(o.ph==='gplay'&&i===o.G.turn&&typeof m.id==='string'){const G=o.G,k=GWI.indexOf(m.id);if(k<0||G.asked[i].has(m.id))break;const a=!!GWQ[k][2](GWR[G.pk[1-i]]);G.asked[i].add(m.id);G.hist.push({f:i,q:GWQ[k][1],a});G.turn=1-i}break;
    case 'ggs':if(o.ph==='gplay'&&i===o.G.turn&&Number.isInteger(m.g)&&m.g>=0&&m.g<GWR.length){const G=o.G,ok=m.g===G.pk[1-i];G.over={w:ok?i:1-i,g:m.g,gt:i,real:[G.pk[0],G.pk[1]]};o.ph='gover'}break;
    case 'mans':if(o.ph==='mq'&&!p.gone&&!o.G.ans[i]&&Number.isInteger(m.c)&&o.G.opts[m.c]){o.G.ans[i]={c:m.c,at:Date.now()};olMilCheck()}break;
    case 'mnext':if(!i&&o.ph==='mrev'){const G=o.G;if(G.r+1>=G.R)o.ph='mend';else{G.r++;olMilQ()}}break;
    case 'otap':if(o.ph==='oplay'&&O&&O.online&&i===O.t&&Number.isInteger(m.q)&&Number.isInteger(m.i)){const me=O.me;O.me=i;try{oTap(m.q,m.i)}finally{O.me=me}}break;
    case 'odraw':if(o.ph==='oplay'&&O&&O.online&&i===O.t){const me=O.me;O.me=i;try{oTapDeck()}finally{O.me=me}}break;
    case 'ready':if(o.ph==='word')p.ready=true;break;
    case 'tovote':if(!i&&o.ph==='ask')o.ph='vote';break;
    case 'vote':if(o.ph==='vote'&&R.votes[i]===undefined&&Number.isInteger(m.to)&&m.to!==i&&o.ps[m.to]&&!o.ps[m.to].gone&&(!R.tied||R.tied.includes(m.to)))R.votes[i]=m.to;break;
    case 'guess':if(o.ph==='guess'&&i===R.odd&&Number.isInteger(m.w)&&R.options[m.w]!==undefined)olFinish(R.options[m.w]===R.main);break;
    case 'again':if(!i&&(['final','gover','mend'].includes(o.ph)||(o.ph==='oplay'&&O&&O.ov!=null))){olToLobby();olStartGame()}break;
    case 'lobby':if(!i&&o.ph!=='lobby')olToLobby();break;
  }
  olCheck();olHostSend();
}

function olMpTog(id){const o=OL;if(!o||!o.host)return;const cur=o.cfg.mp&&o.cfg.mp.length?o.cfg.mp.slice():MP.map(p=>p.id),i=cur.indexOf(id);if(i>=0){if(cur.length>1)cur.splice(i,1);else return}else cur.push(id);olSend({t:'cfg',mp:cur})}
/* --- بدء الألعاب الأونلاين + محرك المليون --- */
function olStartGame(){
  const o=OL,n=o.ps.length,g=o.cfg.game,L=OLLIM[g];
  if(!L||n<L[0]||n>L[1])return false;
  if(g==='imp')olNew();
  else if(g==='gw'){o.rid++;o.note='';o.G={pk:[null,null],turn:0,hist:[],asked:[new Set(),new Set()],over:null};o.ph='gpick'}
  else if(g==='oops'){o.rid++;o.note='';o.ph='oplay';o.G=null;oopsStart(false,n,'',o.ps.map(p=>p.name))}
  else if(g==='mil')olMilNew();
  return true;
}
function olMilNew(){
  const o=OL,R=o.cfg.mn||8,sel=o.cfg.mp&&o.cfg.mp.length?o.cfg.mp:MP.map(p=>p.id),pool=MP.filter(p=>sel.includes(p.id)).flatMap(p=>p.questions.map(q=>Object.assign({},q,{d:q.d||2}))),used=new Set(),plan=[];
  const take=lv=>{for(let k=0;k<2;k++){for(const L of [lv,lv-1,lv+1,lv-2,lv+2]){const c=pool.filter(q=>q.d===L&&!used.has(q));if(c.length){const q=pick(c);used.add(q);return q}}used.clear()}return pick(pool)};
  const lev=r=>{if(o.cfg.md&&o.cfg.md!=='ladder')return +o.cfg.md;const t=R<2?0:r/(R-1);return t<.34?1:t<.67?2:3};
  for(let r=0;r<R;r++)plan.push(take(lev(r)))
  o.rid++;o.note='';o.G={plan,r:0,R,sc:o.ps.map(()=>0),ok:o.ps.map(()=>0),ans:{}};olMilQ();
}
function olMilQ(){
  const o=OL,G=o.G,q=G.plan[G.r],R=G.R,t=R<2?0:G.r/(R-1);
  G.q=q;G.opts=shuf(q.a.map((x,k)=>({t:x,ok:k===q.c})));G.ans={};G.res=null;
  G.sec=25;G.prize=MPRIZE[R<2?14:Math.round(G.r*14/(R-1))];
  G.tot=G.sec*1000;G.end=Date.now()+G.tot;o.ph='mq';
  clearTimeout(o.mt);const rid=o.rid,r=G.r;
  o.mt=setTimeout(()=>{if(OL===o&&o.rid===rid&&o.G&&o.G.r===r&&o.ph==='mq'){olMilReveal();olHostSend()}},G.tot+400);
}
function olMilReveal(){
  const o=OL,G=o.G;if(!G||o.ph!=='mq')return;clearTimeout(o.mt);
  G.res=o.ps.map((p,i)=>{const a=G.ans[i];if(!a)return{c:-1,ok:false,pts:0};const ok=G.opts[a.c].ok;let pts=0;if(ok){pts=Math.round(G.prize*(.6+.4*Math.max(0,G.end-a.at)/G.tot));G.sc[i]+=pts;G.ok[i]++}return{c:a.c,ok,pts}});
  G.okIdx=G.opts.findIndex(x=>x.ok);o.ph='mrev';
}
function olMilCheck(){
  const o=OL;if(!o||o.ph!=='mq')return;
  if(o.ps.every((p,i)=>p.gone||o.G.ans[i]))olMilReveal();
}
/* --- Oops أونلاين: الهوست بيشغّل المحرك والباقي بيشوفوا لقطات --- */
function olOopsPush(){
  const o=OL;if(!o||!o.host||o.cfg.game!=='oops'||o.ph!=='oplay'||!O||!O.online)return;
  const s={n:O.n,S:O.S,names:O.names,p:O.p,t:O.t,card:O.card===undefined?null:O.card,st:O.st,msg:O.msg||'',last:O.last||[],mv:O.mv||[],sel:O.sel===undefined?null:O.sel,ov:O.ov===undefined?null:O.ov};
  o.ps.forEach((p,i)=>{if(!i)return;const c=o.conns[p.id];if(c&&c.open){try{c.send({t:'v',v:{game:'oops',ph:'oplay',me:i,rid:o.rid,o:s}})}catch(e){}}});
}
function olOopsRender(v){
  const s=v.o;
  if(!O||!O.online||O.rid!==v.rid){
    clearOT();O={online:true,me:v.me,bot:false,n:s.n,S:s.S,p:s.p.map(P=>P.slice()),names:s.names,rid:v.rid,t:s.t,deck:[],card:null,mv:[],sel:null,st:'DRAW',msg:'',last:[],dkey:null,extra:0};
    oFrame();
  }
  const old=O.p.map(P=>P.slice());
  Object.assign(O,{p:s.p,t:s.t,card:s.card,st:s.st,msg:s.msg,last:s.last,mv:s.mv,sel:s.sel,ov:s.ov});
  O.p.forEach((P,q)=>P.forEach((x,i)=>{if(x!==old[q][i])oGo(q,i,x,400,true)}));
  oUpdate();
  if(s.ov!==null&&s.ov!==undefined&&!O.shown){O.shown=1;olOopsShow(s.ov)}
}
function olOopsWin(t){O.ov=t;olOopsPush();olOopsShow(t)}
function olOopsShow(t){
  if(OL.paidO!==O.rid){OL.paidO=O.rid;if(t===O.me){dchAdd('online');winReward()}}
  obeep(880,.3);V.h=1;const s=O.S[t],me=t===O.me;
  V(`<div class='og' style='--oc:${SC[s]};color:${s===3?'#1F2A5A':'#fff'};padding:24px 12px'><h1 class='big bn'>🏆</h1><h2>${pn(oname(t))} ${me?'فزت':'فاز'}!</h2></div><div class='wrap'>${OL.host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}</div>${back('خروج','olLeave()')}`);
}
/* --- خمّن الشخصية أونلاين --- */
const olGwTile=i=>`<button class='gwt ${OL.el.has(i)?'off':''} ${OL.gmode==='guess'?'gs':''}' id='gwo${i}' onclick='olGwTap(${i})' aria-label='${esc(GWR[i].n)}'><div class='in'><div class='f'>${gwAv(i)}<span>${esc(GWR[i].n)}</span></div><div class='b'>?</div></div></button>`;
const olGwRe=()=>{if(OL&&OL.v)olGwRender(OL.v)};
function olGwTap(i){
  const o=OL,v=o&&o.v;if(!v)return;
  if(v.ph==='gpick'){o.gs=i;document.querySelectorAll('#gwgrid .gwt').forEach((e,k)=>e.classList.toggle('sel',k===i));const b=document.getElementById('gwok');if(b)b.disabled=false;return}
  if(v.ph!=='gplay')return;
  if(o.gmode==='guess'&&v.turn===v.me){o.gconf=i;o.gsh=false;return olGwRender(v)}
  const e=document.getElementById('gwo'+i);
  if(o.el.has(i)){o.el.delete(i);e&&e.classList.remove('off')}else{o.el.add(i);e&&e.classList.add('off')}
}
function olGwPick(){if(OL&&OL.gs!==null&&OL.gs!==undefined)olSend({t:'gpick',c:OL.gs})}
function olGwGuess(){if(OL&&OL.gconf!==null){const g=OL.gconf;OL.gconf=null;olSend({t:'ggs',g})}}
function olGwRender(v){
  const o=OL;
  if(o.gkey!==v.rid){o.gkey=v.rid;o.el=new Set();o.gs=null;o.gsh=false;o.gcat=null;o.gmode=null;o.gconf=null}
  V.h=1;const opp=v.ps[1-v.me].n,host=v.me===0;
  if(v.ph==='gpick'){
    if(v.picked)return V(`<h2>تمام!</h2><div class='gwt big'><div class='f'>${gwAv(v.mine)}<span>${esc(GWR[v.mine].n)}</span></div></div><p class='m'>مستني ${pn(opp)} يختار شخصيته…</p>${back('خروج','olLeave()')}`);
    return V(`<div class='gwb' style='background:#8B5CF6'><div class='gwh'><b>اختار شخصيتك</b><button class='xb' onclick='olLeave()'>خروج</button></div><div class='gwg' id='gwgrid'>${GWR.map((_,i)=>olGwTile(i)).join('')}</div><div class='wrap'><button class='b g' id='gwok' ${o.gs===null?'disabled':''} onclick='olGwPick()'>تأكيد</button></div></div>`);
  }
  if(v.ph==='gover'){
    const w=v.over.w,me=w===v.me,ok=v.over.g===v.over.real[1-v.over.gt];
    if(o.paidG!==v.rid){o.paidG=v.rid;if(me){dchAdd('online');winReward()}}
    obeep(880,.3);
    return V(`<div class='og' style='--oc:#8B5CF6;color:#fff;padding:22px 12px'><h1 class='big bn'>🏆</h1><h2>${pn(v.ps[w].n)} ${me?'كسبت':'كسب'}!</h2><p style='font-size:14px'>${pn(v.ps[v.over.gt].n)} خمّن ${esc(GWR[v.over.g].n)} — ${ok?'تخمين صح ✔':'تخمين غلط ✘'}</p></div><div class='gwgs'>${v.over.real.map((c,k)=>`<div><small>شخصية ${pn(v.ps[k].n)}</small><div class='gwt big'><div class='f'>${gwAv(c)}<span>${esc(GWR[c].n)}</span></div></div></div>`).join('')}</div><div class='wrap'>${host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}</div>${back('خروج','olLeave()')}`);
  }
  const my=v.turn===v.me;
  if(!my){o.gsh=false;o.gmode=null;o.gconf=null}
  const h=v.hist.map(x=>`<div class='gwqb' style='background:#FFF4D6'>${pn(v.ps[x.f].n)} سأل: ${esc(x.q)}<b class='${x.a?'y':'n'}'>${x.a?'أيوه ✔':'لا ✘'}</b></div>`).join('')||`<div class='gwqb'>${my?'اسأل سؤال عشان تعرف مواصفات شخصية خصمك':'مستني '+pn(opp)+'…'}</div>`;
  let sheet='';
  if(my&&o.gsh)sheet=`<div class='gwsh'><div class='wrap'>${GWC.map(x=>`<button class='chip2 ${o.gcat===x.id?'on':''}' data-c='${x.id}' onclick='OL.gcat=this.dataset.c;olGwRe()'>${x.l}</button>`).join('')}</div>${o.gcat?`<div class='wrap'>${GWC.find(x=>x.id===o.gcat).o.map(([k,t])=>{const id=o.gcat+'.'+k,u=v.used.includes(id);return `<button class='b ${u?'':'bl'}' ${u?'disabled':''} data-i='${id}' onclick='olSend({t:"gask",id:this.dataset.i})'>${t}</button>`}).join('')}</div>`:''}<button class='t' onclick='OL.gsh=false;olGwRe()'>إغلاق</button></div>`;
  let bar='';
  if(o.gconf!==null)bar=`<p style='width:100%;font-weight:800'>تخمّن إنها ${esc(GWR[o.gconf].n)}؟</p><button class='b g' onclick='olGwGuess()'>تأكيد التخمين</button><button class='b' onclick='OL.gconf=null;olGwRe()'>إلغاء</button>`;
  else if(my&&!o.gsh)bar=`<button class='b bl' onclick='OL.gsh=true;OL.gcat=null;olGwRe()'>اسأل ❓</button><button class='b ${o.gmode==='guess'?'g':''}' onclick='OL.gmode=OL.gmode==="guess"?null:"guess";olGwRe()'>خمّن 🎯</button>`;
  else if(!my)bar=`<p style='width:100%;font-weight:800'>مستني ${pn(opp)}…</p>`;
  V(`<div class='gwb' style='background:${my?'#C98A6B':'#6B8FC9'}'><div class='gwh'><b>${my?'دورك':'دور '+pn(opp)}</b><span class='gwme'><span class='gwmf'>${gwAv(v.mine)}</span>${esc(GWR[v.mine].n)}</span><button class='xb' onclick='olLeave()'>خروج</button></div>${h}<div class='gwg' id='gwgrid'>${GWR.map((_,i)=>olGwTile(i)).join('')}</div>${sheet}<div class='wrap'>${bar}</div></div>`);
}
/* --- المليون أونلاين --- */
function olMilRender(v){
  const o=OL;V.h=1;const host=v.me===0,act=v.ps.filter(p=>!p.g).length;
  if(v.ph==='mend'){
    const top=Math.max(...v.sc),rows=v.ps.map((p,j)=>({p,j})).sort((a,b)=>v.sc[b.j]-v.sc[a.j]),med=['🥇','🥈','🥉'];
    if(top>0&&v.sc[v.me]===top&&o.paidM!==v.rid){o.paidM=v.rid;dchAdd('online');winReward();msnd('win')}
    const lb=rows.map(({p,j},k)=>`<div class='mlb ${v.sc[j]===top&&top>0?'w':''}'><span class='mrk'>${med[k]||k+1}</span><b>${pn(p.n)}</b><small>${v.okc[j]}/${v.R} ✔</small><em>💰 ${mfmt(v.sc[j])}</em></div>`).join('');
    return V(`<div class='mtro'>${top>0?'🏆':'😅'}</div><div class='mlbs'>${lb}</div>${host?btn('العب تاني',"olSend({t:'again'})",'bl')+btn('رجوع للوبي',"olSend({t:'lobby'})"):'<p class="m">مستني الهوست</p>'}${back('خروج','olLeave()')}`);
  }
  const vis=v.flag&&FLAGS[v.flag]?`<div class='mfl'><svg viewBox='0 0 90 60'>${FLAGS[v.flag]}</svg></div>`:v.emoji?`<div class='mem'>${esc(v.emoji)}</div>`:'';
  const rev=v.ph==='mrev',ans=v.my!==null&&v.my!==undefined;
  const opts=v.opts.map((t,k)=>{
    let c='',st='';
    if(rev)c=k===v.okIdx?'ok':(v.res[v.me].c===k?'no':'dim');
    else if(ans){if(k===v.my)st="box-shadow:inset 0 0 0 3px var(--blue)";else c='dim'}
    return `<button class='mo ${c}' style='${st}' ${rev||ans?'disabled':''} onclick='olSend({t:"mans",c:${k}})'><b>${'أبجد'[k]}</b><span>${esc(t)}</span></button>`;
  }).join('');
  let ex='';
  if(rev){
    const me=v.res[v.me],last=v.r+1>=v.R;
    if(o.msk!==v.rid+'|'+v.r){o.msk=v.rid+'|'+v.r;msnd(me.ok?'ok':'bad')}
    ex=`<p class='mfb ${me.ok?'good':'bad'}'>${me.ok?'إجابة صحيحة! 🎉 +'+mfmt(me.pts):me.c<0?'انتهى الوقت! ⏰':'إجابة غلط ❌'}</p><div class='mlbs'>${v.ps.map((p,j)=>p.g?'':`<div class='mlb'><span class='mrk'>${v.res[j].ok?'✔':v.res[j].c<0?'⏰':'❌'}</span><b>${pn(p.n)}</b><em>+${mfmt(v.res[j].pts)}</em><small>💰 ${mfmt(v.sc[j])}</small></div>`).join('')}</div>${host?btn(last?'النتيجة النهائية':'التالي',"olSend({t:'mnext'})",'bl'):'<p class="m">مستني الهوست</p>'}`;
  }else ex=ans?`<p class='m'>مستني الباقي… ${v.na}/${act}</p>`:'';
  V(`<div class='mhd'><span class='mpill'>${v.r+1}/${v.R}</span><span class='mpill'>💰 ${mfmt(v.prize)}</span><span class='mpill'>${v.na}/${act} جاوبوا</span></div>${rev?'':`<div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${Math.ceil(v.left/1000)}</b></div>`}<div class='mq'>${vis}<p>${esc(v.q)}</p></div><div class='mopts'>${opts}</div><div class='mnx'>${ex}</div>${back('خروج','olLeave()')}`);
  if(!rev){
    o.mend=Date.now()+v.left;o.mtot=v.tot;
    const tick=()=>{const l=o.mend-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn'),tm=document.getElementById('mtm');if(!bi||OL!==o){clearInterval(o.mti);return}bi.style.width=Math.max(0,l/o.mtot*100)+'%';const s=Math.max(0,Math.ceil(l/1000));tn.textContent=s;if(s<=5&&s>0)tm.classList.add('hot')};
    tick();o.mti=setInterval(tick,150);
  }
}

/* --- الواجهة --- */
const olRows=v=>v.ps.map((p,i)=>`<div class="row"><b>${pn(p.n)}</b><span>${i===0?'👑':''}${i===v.me?' (أنت)':''}</span></div>`).join('');
const olWord=v=>OL.show?`<div class="card ${v.imp?'r':''}">${v.imp?'أنت برّه 🕵️':esc(v.word)}</div>${btn('إخفاء','olShow(0)')}`:btn('اعرض كلمتي','olShow(1)','bl');
function olRender(v){
  if(!OL)return;
  clearInterval(OL.mti);
  if(v.game!=='oops'&&O&&O.online){clearOT();O=null;obgOff()}
  OL.v=v;const key=v.ph+'|'+(v.rid||0);if(OL.key!==key){OL.key=key;OL.show=false}
  if(v.ph!=='lobby'){if(v.game==='oops')return olOopsRender(v);if(v.game==='gw')return olGwRender(v);if(v.game==='mil')return olMilRender(v)}
  V.h=1;
  const hd=`<p class="m">🌐 غرفة <b dir="ltr">${esc(OL.code)}</b> · ${v.ps.filter(p=>!p.g).length} لاعبين</p>`;
  const exit=back('خروج','olLeave()'),host=v.me===0,cancel=host?back('إلغاء الجولة',"olSend({t:'lobby'})"):'';
  const act=v.ps.filter(p=>!p.g).length;
  let b='';
  if(v.ph==='lobby'){
    const cats=[MIX,...Object.keys(WORDS)],g=v.cfg.game||'imp',lim=OLLIM[g],okn=v.ps.length>=lim[0]&&v.ps.length<=lim[1];
    b=`<h1>${esc(OL.code)}</h1><p class="m">شارك الكود مع صحابك</p>${btn('📋 نسخ الرابط','olCopy()')}${v.note?`<p class="e">${v.note}</p>`:''}${olRows(v)}`;
    if(host){
      b+=`<p class="m">اللعبة</p><div class="wrap">${OLGM.map(([k,t])=>`<button class="chip2 ${g===k?'on':''}" data-g="${k}" onclick="olSend({t:'cfg',game:this.dataset.g})">${t}</button>`).join('')}</div>`;
      if(g==='imp')b+=`<div class="wrap">${cats.map(x=>`<button class="chip2 ${v.cfg.cat===x?'on':''}" data-c="${x}" onclick="olSend({t:'cfg',cat:this.dataset.c})">${x}</button>`).join('')}</div>
      <label class="sw"><input type="checkbox" ${v.cfg.diff?'checked':''} onchange="olSend({t:'cfg',diff:this.checked})"> الامبوستر ياخد كلمة مختلفة</label>
      <p class="m s">لو مقفول: الامبوستر بيشوف «أنت برّه»</p>`;
      if(g==='mil'){
        const omp=v.cfg.mp&&v.cfg.mp.length?v.cfg.mp:MP.map(p=>p.id),omd=v.cfg.md||'ladder';
        b+=`<p class="m">المواضيع</p><div class="wrap">${MP.map(p=>`<button class="chip2 ${omp.includes(p.id)?'on':''}" data-p="${esc(p.id)}" onclick="olMpTog(this.dataset.p)">${esc(p.icon)} ${esc(p.title)} <small dir="ltr">(${p.questions.length})</small></button>`).join('')}</div>`;
        b+=`<p class="m">الصعوبة</p><div class="wrap">${[['ladder','📈 متدرج (من عادي لاكستريم)'],['1','🟢 عادي'],['2','🟡 صعب'],['3','🔴 اكستريم']].map(([k,t])=>`<button class="chip2 ${omd===k?'on':''}" onclick="olSend({t:'cfg',md:'${k}'})">${t}</button>`).join('')}</div>`;
        b+=`<p class="m">عدد الأسئلة</p><div class="wrap">${[5,8,10].map(n=>`<button class="chip2 ${v.cfg.mn===n?'on':''}" onclick="olSend({t:'cfg',mn:${n}})">${n}</button>`).join('')}</div>`;
      }
      b+=okn?btn('ابدأ',"olSend({t:'start'})",'bl'):`<p class="m">محتاج ${lim[0]===lim[1]?lim[0]:lim[0]+'–'+lim[1]} لاعبين</p>`;
    }else{
      b+=`<p class="m">اللعبة: ${OLGM.find(x=>x[0]===g)[1]}</p>`;
      if(g==='imp')b+=`<p class="m">الفئة: ${v.cfg.cat}</p>${v.cfg.diff?'<p class="m">الامبوستر ياخد كلمة مختلفة</p>':''}`;
      if(g==='mil'){const omp=v.cfg.mp&&v.cfg.mp.length?v.cfg.mp:MP.map(p=>p.id);b+=`<p class="m">المواضيع: ${esc(MP.filter(p=>omp.includes(p.id)).map(p=>p.title).join('، '))}</p><p class="m">الصعوبة: ${{ladder:'📈 متدرج','1':'🟢 عادي','2':'🟡 صعب','3':'🔴 اكستريم'}[v.cfg.md||'ladder']}</p>`}
      b+=`<p class="m">مستني الهوست</p>`;
    }
  }else if(v.ph==='word'){
    const me=v.ps[v.me];
    b=`<p class="m">الفئة: ${v.cat}</p>${olWord(v)}${me.r?'<p class="m">مستني الباقي…</p>':btn('جاهز ✔',"olSend({t:'ready'})",'g')}${v.ps.map(p=>`<div class="row"><b>${pn(p.n)}</b><span>${p.g?'❌':p.r?'✔':'…'}</span></div>`).join('')}${cancel}`;
  }else if(v.ph==='ask'){
    const n=v.order.length;
    b=`<p class="m">الفئة: ${v.cat}</p>${olWord(v)}<h2>اسألوا بعض</h2>${v.order.map((a,k)=>`<div class="row"><b>${pn(v.ps[a].n)}</b><span>يسأل ⬅</span><b>${pn(v.ps[v.order[(k+1)%n]].n)}</b></div>`).join('')}${host?btn('ابدأ التصويت',"olSend({t:'tovote'})",'bl'):'<p class="m">مستني الهوست يبدأ التصويت</p>'}${cancel}`;
  }else if(v.ph==='vote'){
    const nv=v.ps.filter(p=>p.v).length;
    const cand=v.tied||v.ps.map((p,j)=>j);
    b=v.my===undefined?`${v.tied?'<p class="m">تعادل! إعادة التصويت بين المتعادلين بس</p>':''}<h2 style="color:var(--red)">شاكك في مين؟</h2><div class="wrap">${cand.map(j=>j===v.me||v.ps[j].g?'':btn(pn(v.ps[j].n),`olSend({t:'vote',to:${j}})`)).join('')}</div>`:`<h2>اتصوّت ✔ — مستني الباقي</h2><p class="m">${nv}/${act}</p>`;
    b+=cancel;
  }else if(v.ph==='guess'){
    b=`<p class="m">الامبوستر هو</p><h1 class="big" style="color:var(--red)">${pn(v.ps[v.odd].n)}</h1><b>اتكشف بالتصويت</b>`;
    b+=v.opts?`<h2>الامبوستر يختار الكلمة</h2><div class="wrap">${v.opts.map((w,k)=>btn(esc(w),`olSend({t:'guess',w:${k}})`)).join('')}</div>`:`<p class="m">مستني ${pn(v.ps[v.odd].n)} يختار الكلمة</p>`;
    b+=cancel;
  }else if(v.ph==='final'){
    if(OL.paid!==v.rid){OL.paid=v.rid;if((v.me===v.odd)===v.win){dchAdd('online');winReward()}}
    const rows=[...v.ps].sort((a,c)=>c.s-a.s).map(p=>`<div class="sc"><span>${pn(p.n)}</span><span>${p.s}</span></div>`).join('');
    b=`<h1 style="color:var(--${v.col})">${v.msg}</h1><p>الكلمة: <b>${esc(v.main)}</b> · الفئة: ${v.cat}</p>${v.oddWord?`<p class="m">كلمة الامبوستر كانت: ${esc(v.oddWord)}</p>`:''}<p class="m">الامبوستر كان: ${pn(v.ps[v.odd].n)}</p><p class="m">النقاط</p>${rows}${host?`<div class="wrap">${btn('دور جديد',"olSend({t:'again'})",'bl')}${btn('رجوع للوبي',"olSend({t:'lobby'})")}</div>`:'<p class="m">مستني الهوست</p>'}`;
  }
  V(hd+b+exit);
}

/* ===== هدية أول 30 لاعب: 100 كوين (عداد مشترك على Firestore) ===== */
const GIFT_KEY='gift10',GIFT_MAX=30,GIFT_COINS=100;
async function giftCheck(){
  try{
    if(localStorage.getItem(GIFT_KEY))return;
    await fbReady();
    const ref=FBDB.collection('meta').doc('gift10');
    const won=await FBDB.runTransaction(async t=>{
      const d=await t.get(ref);const n=d.exists?(parseInt(d.data().n,10)||0):0;
      if(n>=GIFT_MAX)return false;
      t.set(ref,{n:n+1});return true;
    });
    localStorage.setItem(GIFT_KEY,won?'won':'late');
    if(won){coinAdd(GIFT_COINS);setTimeout(()=>coinToast('🎉 مبروك! خدت 100 كوين هدية لأول 30 لاعب'),2600)}
  }catch(e){}
}
setTimeout(giftCheck,3000);
applyDir();applyCfg();(authPick()?home():welcome());splash();setTimeout(coinFloat,2500);setTimeout(fbMaybe,1200);
try{if(new URLSearchParams(location.search).get('room'))onOpen()}catch(e){}

/* يرجّع خلفية الصفحة العادية لما نخرج من Oops */
['home','oopsHome','guessHome','bombOpen','toHome'].forEach(n=>{try{const f=window[n];if(typeof f==='function')window[n]=function(){obgOff();return f.apply(this,arguments)}}catch(e){}});

/* ===== من سيربح المليون (Party Quiz) ===== */
const MIL_BUILTIN=[{"id":"general","title":"ثقافة عامة","icon":"🧠","questions":[{"q":"ما هو أكبر كوكب في المجموعة الشمسية؟","a":["الأرض","المريخ","المشتري","زحل"],"c":2,"d":1},{"q":"ما هو أسرع حيوان بري؟","a":["الأسد","الفهد","الحصان","النمر"],"c":1,"d":1},{"q":"ما هي عاصمة المملكة العربية السعودية؟","a":["جدة","مكة","الرياض","الدمام"],"c":2,"d":1},{"q":"ما هو الكوكب الأقرب إلى الشمس؟","a":["الزهرة","عطارد","الأرض","المريخ"],"c":1,"d":1},{"q":"ما هي عاصمة أستراليا؟","a":["سيدني","ملبورن","كانبرا","بيرث"],"c":2,"d":2},{"q":"ما هو الرمز الكيميائي للذهب؟","a":["Ag","Fe","Au","Gd"],"c":2,"d":2},{"q":"من رسم لوحة الموناليزا؟","a":["ميكلانجلو","ليوناردو دا فينشي","فان جوخ","بيكاسو"],"c":1,"d":1},{"q":"ما هو أكبر محيط في العالم؟","a":["الأطلسي","الهندي","المتجمد الشمالي","الهادئ"],"c":3,"d":1},{"q":"كم عدد عظام جسم الإنسان البالغ تقريبًا؟","a":["106","206","306","406"],"c":1,"d":2},{"q":"من مؤسس شركة مايكروسوفت؟","a":["ستيف جوبز","بيل غيتس","مارك زوكربيرغ","إيلون ماسك"],"c":1,"d":1},{"q":"ما هي أصغر دولة في العالم مساحةً؟","a":["موناكو","مالطا","الفاتيكان","سان مارينو"],"c":2,"d":2},{"q":"في أي عام سقط جدار برلين؟","a":["1979","1985","1989","1991"],"c":2,"d":2},{"q":"ما اسم أعمق نقطة معروفة في المحيطات؟","a":["خندق ماريانا","خندق بورتوريكو","خندق جاوة","خندق تونغا"],"c":0,"d":2},{"q":"ما هي أطول سلسلة جبال على اليابسة؟","a":["الهيمالايا","جبال الأنديز","جبال روكي","جبال الألب"],"c":1,"d":3},{"q":"كم عدد الكواكب في المجموعة الشمسية؟","a":["7","8","9","10"],"c":1,"d":1},{"q":"ما هي عاصمة إيطاليا؟","a":["باريس","مدريد","روما","برلين"],"c":2,"d":1},{"q":"كم عدد ألوان قوس قزح؟","a":["5","6","7","8"],"c":2,"d":1},{"q":"ما هي أكبر قارة في العالم؟","a":["أفريقيا","آسيا","أوروبا","أمريكا الشمالية"],"c":1,"d":1},{"q":"ما هو أكبر حيوان في العالم؟","a":["الفيل","القرش الأبيض","الحوت الأزرق","الزرافة"],"c":2,"d":1},{"q":"من مخترع المصباح الكهربائي؟","a":["نيوتن","إديسون","أينشتاين","تسلا"],"c":1,"d":2},{"q":"ما الغاز الذي تمتصه النباتات في عملية البناء الضوئي؟","a":["الأكسجين","النيتروجين","ثاني أكسيد الكربون","الهيدروجين"],"c":2,"d":2},{"q":"ما هو أكبر عضو في جسم الإنسان؟","a":["الكبد","الجلد","الرئة","القلب"],"c":1,"d":2},{"q":"في أي عام بدأت الحرب العالمية الثانية؟","a":["1914","1939","1945","1929"],"c":1,"d":2},{"q":"في أي عام افتُتحت قناة السويس للملاحة؟","a":["1799","1869","1914","1956"],"c":1,"d":3},{"q":"من مؤلف كتاب «الأيام»؟","a":["نجيب محفوظ","طه حسين","توفيق الحكيم","العقاد"],"c":1,"d":2},{"q":"ما هو الغاز الأكثر وجودًا في الغلاف الجوي للأرض؟","a":["الأكسجين","النيتروجين","ثاني أكسيد الكربون","الأرجون"],"c":1,"d":2},{"q":"كم عدد أيام السنة الكبيسة؟","a":["365","366","364","367"],"c":1,"d":1},{"q":"ما هي العملة الرسمية في اليابان؟","a":["اليوان","الين","الوون","الروبية"],"c":1,"d":1},{"q":"ما هو أكبر كوكب غازي في المجموعة الشمسية؟","a":["زحل","المشتري","نبتون","أورانوس"],"c":1,"d":1},{"q":"من كتب مسرحية «روميو وجولييت»؟","a":["شكسبير","ديكنز","تولستوي","هوجو"],"c":0,"d":1},{"q":"ما هو العنصر الكيميائي الذي رمزه O؟","a":["الذهب","الأكسجين","الفضة","الحديد"],"c":1,"d":1},{"q":"كم عدد أضلاع الشكل السداسي؟","a":["5","6","7","8"],"c":1,"d":1},{"q":"ما هو أطول نهر في العالم؟","a":["النيل","الأمازون","المسيسيبي","اليانغتسي"],"c":0,"d":2},{"q":"من اخترع الهاتف؟","a":["أديسون","جراهام بيل","ماركوني","تسلا"],"c":1,"d":2},{"q":"ما هي عاصمة إسبانيا؟","a":["برشلونة","مدريد","إشبيلية","بلنسية"],"c":1,"d":1},{"q":"ما هو الحيوان الذي يُلقب بسفينة الصحراء؟","a":["الحصان","الجمل","الحمار","الفيل"],"c":1,"d":1},{"q":"ما هو الكوكب المعروف بالكوكب الأحمر؟","a":["الزهرة","المريخ","عطارد","المشتري"],"c":1,"d":1},{"q":"ما هي أكبر دولة في العالم من حيث عدد السكان؟","a":["الصين","الهند","الولايات المتحدة","إندونيسيا"],"c":1,"d":2},{"q":"من رسم لوحة «ليلة النجوم»؟","a":["فان جوخ","بيكاسو","مونيه","دالي"],"c":0,"d":2},{"q":"ما هو الغاز الذي نتنفسه للبقاء أحياء؟","a":["النيتروجين","الأكسجين","الهيدروجين","الهيليوم"],"c":1,"d":1}]},{"id":"football","title":"كورة","icon":"⚽","questions":[{"q":"أي منتخب فاز بكأس العالم 2022؟","a":["فرنسا","الأرجنتين","البرازيل","كرواتيا"],"c":1,"d":1},{"q":"من اللاعب المصري الملقب بـ «الفرعون المصري»؟","a":["محمد صلاح","محمد أبوتريكة","محمود تريزيغيه","مروان محسن"],"c":0,"d":1},{"q":"أي نادٍ يلعب على ملعب «سانتياغو برنابيو»؟","a":["برشلونة","أتلتيكو مدريد","ريال مدريد","إشبيلية"],"c":2,"d":1},{"q":"أي نادٍ يلعب على ملعب «كامب نو»؟","a":["برشلونة","فالنسيا","ريال مدريد","بيتيس"],"c":0,"d":1},{"q":"أي دولة استضافت كأس العالم 2018؟","a":["قطر","البرازيل","روسيا","ألمانيا"],"c":2,"d":1},{"q":"أي منتخب فاز بكأس العالم أكثر مرة؟","a":["ألمانيا","إيطاليا","الأرجنتين","البرازيل"],"c":3,"d":1},{"q":"من الهداف التاريخي لكأس العالم برصيد 16 هدفًا؟","a":["رونالدو الظاهرة","ميروسلاف كلوزه","جيرد مولر","ليونيل ميسي"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 2014؟","a":["ألمانيا","الأرجنتين","هولندا","إسبانيا"],"c":0,"d":2},{"q":"في أي عام فازت فرنسا بكأس العالم لأول مرة؟","a":["1994","1998","2002","2006"],"c":1,"d":2},{"q":"أي نادٍ فاز بأكبر عدد من ألقاب دوري أبطال أوروبا؟","a":["ميلان","ليفربول","بايرن ميونخ","ريال مدريد"],"c":3,"d":2},{"q":"من أول لاعب أفريقي فاز بالكرة الذهبية؟","a":["ديدييه دروغبا","صامويل إيتو","جورج وياه","روجيه ميلا"],"c":2,"d":3},{"q":"أي دولة استضافت كأس العالم 2010؟","a":["جنوب أفريقيا","المغرب","مصر","نيجيريا"],"c":0,"d":1},{"q":"أي منتخب فاز بكأس أمم أفريقيا أكثر عدد من المرات؟","a":["الكاميرون","غانا","نيجيريا","مصر"],"c":3,"d":1},{"q":"من اللاعب الذي فاز بالكرة الذهبية 5 مرات وهو برتغالي؟","a":["لويس فيغو","كريستيانو رونالدو","روي كوستا","بيبي"],"c":1,"d":2},{"q":"من سجّل هدف «يد الله» عام 1986؟","a":["بيليه","كرويف","مارادونا","زيدان"],"c":2,"d":2},{"q":"كم مرة فاز ميسي بجائزة الكرة الذهبية حتى عام 2023؟","a":["6","7","8","9"],"c":2,"d":3},{"q":"من الهداف التاريخي لدوري أبطال أوروبا؟","a":["ليونيل ميسي","كريستيانو رونالدو","روبرت ليفاندوفسكي","راؤول"],"c":1,"d":2},{"q":"من اللاعب الوحيد الذي فاز بكأس العالم 3 مرات؟","a":["مارادونا","بيليه","كافو","زيدان"],"c":1,"d":2},{"q":"أي نادٍ يُلقّب بـ «الشياطين الحمر»؟","a":["ليفربول","مانشستر يونايتد","أرسنال","روما"],"c":1,"d":2},{"q":"من أكثر لاعب تسجيلًا للأهداف في كأس العالم 2022؟","a":["ميسي","مبابي","جيرو","ألفاريز"],"c":1,"d":2},{"q":"أي نادٍ يلعب على ملعب «أولد ترافورد»؟","a":["مانشستر يونايتد","تشيلسي","مانشستر سيتي","إيفرتون"],"c":0,"d":2},{"q":"في أي دولة يقع نادي «يوفنتوس»؟","a":["إسبانيا","فرنسا","إيطاليا","ألمانيا"],"c":2,"d":1}]},{"id":"flags","title":"أعلام الدول","icon":"🚩","questions":[{"q":"خمّن الدولة من العلم","a":["اليابان","كوريا الجنوبية","سويسرا","بنغلاديش"],"c":0,"d":1,"flag":"jp"},{"q":"خمّن الدولة من العلم","a":["فرنسا","هولندا","إيطاليا","روسيا"],"c":0,"d":1,"flag":"fr"},{"q":"خمّن الدولة من العلم","a":["إيطاليا","المكسيك","أيرلندا","هنغاريا"],"c":0,"d":1,"flag":"it"},{"q":"خمّن الدولة من العلم","a":["ألمانيا","بلجيكا","النمسا","هولندا"],"c":0,"d":1,"flag":"de"},{"q":"خمّن الدولة من العلم","a":["مصر","سوريا","العراق","اليمن"],"c":0,"d":1,"flag":"eg"},{"q":"خمّن الدولة من العلم","a":["البرازيل","الأرجنتين","كولومبيا","البرتغال"],"c":0,"d":1,"flag":"br"},{"q":"خمّن الدولة من العلم","a":["تركيا","تونس","باكستان","ماليزيا"],"c":0,"d":1,"flag":"tr"},{"q":"خمّن الدولة من العلم","a":["المكسيك","إيطاليا","أيرلندا","بولندا"],"c":0,"d":2,"flag":"mx"},{"q":"خمّن الدولة من العلم","a":["فنلندا","السويد","النرويج","الدنمارك"],"c":0,"d":2,"flag":"fi"},{"q":"خمّن الدولة من العلم","a":["سويسرا","الدنمارك","النمسا","كندا"],"c":0,"d":2,"flag":"ch"},{"q":"خمّن الدولة من العلم","a":["السويد","فنلندا","أوكرانيا","النرويج"],"c":0,"d":2,"flag":"se"},{"q":"خمّن الدولة من العلم","a":["هولندا","فرنسا","لوكسمبورغ","روسيا"],"c":0,"d":2,"flag":"nl"},{"q":"خمّن الدولة من العلم","a":["أيرلندا","إيطاليا","ساحل العاج","المكسيك"],"c":0,"d":2,"flag":"ie"},{"q":"خمّن الدولة من العلم","a":["فلسطين","الأردن","السودان","الكويت"],"c":0,"d":1,"flag":"ps"},{"q":"خمّن الدولة من العلم","a":["الأرجنتين","أوروغواي","هندوراس","اليونان"],"c":0,"d":2,"flag":"ar"},{"q":"خمّن الدولة من العلم","a":["الإمارات","الكويت","الأردن","فلسطين"],"c":0,"d":2,"flag":"ae"},{"q":"خمّن الدولة من العلم","a":["الكويت","الإمارات","السودان","الأردن"],"c":0,"d":2,"flag":"kw"},{"q":"خمّن الدولة من العلم","a":["بولندا","إندونيسيا","موناكو","النمسا"],"c":0,"d":2,"flag":"pl"},{"q":"خمّن الدولة من العلم","a":["بنغلاديش","اليابان","بالاو","كوريا الجنوبية"],"c":0,"d":3,"flag":"bd"},{"q":"خمّن الدولة من العلم","a":["كوريا الجنوبية","اليابان","الصين","تايوان"],"c":0,"d":2,"flag":"kr"},{"q":"خمّن الدولة من العلم","a":["أذربيجان","باكستان","ماليزيا","تركيا"],"c":0,"d":3,"flag":"az"},{"q":"خمّن الدولة من العلم","a":["باكستان","أذربيجان","ماليزيا","الجزائر"],"c":0,"d":3,"flag":"pk"},{"q":"خمّن الدولة من العلم","a":["ماليزيا","الولايات المتحدة","ليبيريا","أذربيجان"],"c":0,"d":3,"flag":"my"},{"q":"خمّن الدولة من العلم","a":["المغرب","تونس","فيتنام","الجزائر"],"c":0,"d":1,"flag":"ma"},{"q":"خمّن الدولة من العلم","a":["كوريا الجنوبية","اليابان","سويسرا","بنغلاديش"],"c":1,"d":1,"flag":"jp"},{"q":"خمّن الدولة من العلم","a":["أذربيجان","باكستان","ماليزيا","تركيا"],"c":2,"d":3,"flag":"my"}]},{"id":"movies","title":"أفلام وكرتون","icon":"🎬","questions":[{"q":"في فيلم «فروزن»، ما اسم الأميرة التي تُجمّد كل شيء بسحرها؟","a":["آنا","إلسا","أورورا","ياسمين"],"c":1,"d":1},{"q":"أي فيلم يحكي عن سفينة غرقت عام 1912؟","a":["بوسيدون","تيتانيك","أفاتار","كابتن فيليبس"],"c":1,"d":1},{"q":"من مخرج فيلمي «تيتانيك» و«أفاتار»؟","a":["ستيفن سبيلبرغ","جيمس كاميرون","كريستوفر نولان","ريدلي سكوت"],"c":1,"d":2},{"q":"من الممثل الذي لعب دور «جاك سبارو» في «قراصنة الكاريبي»؟","a":["براد بيت","جوني ديب","ويل سميث","توم هانكس"],"c":1,"d":1},{"q":"كم عدد أفلام «سيد الخواتم» الأصلية؟","a":["2","3","4","5"],"c":1,"d":2},{"q":"أي استوديو أنتج «توي ستوري»؟","a":["ديزني","دريم ووركس","بيكسار","وارنر"],"c":2,"d":2},{"q":"من مخرج فيلم «Inception»؟","a":["كريستوفر نولان","مارتن سكورسيزي","ديفيد فينشر","كوينتن تارانتينو"],"c":0,"d":2},{"q":"من المخرج الفائز بأوسكار أفضل مخرج عن فيلم «Parasite»؟","a":["بونغ جون هو","هاياو ميازاكي","جون وو","كريستوفر نولان"],"c":0,"d":3},{"q":"كم جائزة أوسكار فاز بها فيلم «تيتانيك»؟","a":["7","9","11","13"],"c":2,"d":3},{"q":"من هو البطل الخارق الذي يطلق خيوطًا من يديه ويتسلق المباني؟","a":["باتمان","سبايدرمان","سوبرمان","آيرون مان"],"c":1,"d":1},{"q":"ما اسم الساحر الصغير صاحب الندبة على جبينه؟","a":["هاري بوتر","رون ويزلي","نيفل","دراكو"],"c":0,"d":1},{"q":"من الممثل الذي لعب دور «آيرون مان» في أفلام مارفل؟","a":["كريس إيفانز","روبرت داوني جونيور","كريس هيمسورث","مارك روفالو"],"c":1,"d":2},{"q":"كم عدد أفلام سلسلة «هاري بوتر»؟","a":["6","7","8","10"],"c":2,"d":2},{"q":"أي فيلم أنيميشن يدور حول لعبة تتحرك عندما لا يراها أحد؟","a":["توي ستوري","سيارات","شريك","إيس إيج"],"c":0,"d":1},{"q":"في أي فيلم تظهر شخصية «وودي»؟","a":["توي ستوري","شريك","البحث عن نيمو","ماداغاسكار"],"c":0,"d":1},{"q":"من هو بطل سلسلة أفلام «المهمة المستحيلة»؟","a":["بروس ويليس","توم كروز","جوني ديب","ويل سميث"],"c":1,"d":1},{"q":"ما اسم السمكة المفقودة في فيلم «البحث عن نيمو»؟","a":["نيمو","دوري","مارلين","بق الفراش"],"c":0,"d":1},{"q":"في أي فيلم يظهر العالم «باندورا»؟","a":["أفاتار","ستار وورز","إنترستيلر","الماتريكس"],"c":0,"d":2},{"q":"من أدى دور «الجوكر» في فيلم 2019؟","a":["هيث ليدجر","خواكين فينيكس","جاريد ليتو","جاك نيكلسون"],"c":1,"d":2},{"q":"ما اسم الفيلم الذي تدور أحداثه حول لعبة «الحبار» الكورية؟","a":["Squid Game","Money Heist","Alice in Borderland","Dark"],"c":0,"d":2},{"q":"في فيلم «الفيل الأزرق» من بطل العمل؟","a":["كريم عبد العزيز","أحمد حلمي","محمد هنيدي","أحمد السقا"],"c":0,"d":2},{"q":"ما اسم الأسد الصغير في فيلم «الأسد الملك»؟","a":["سيمبا","موفاسا","سكار","نالا"],"c":0,"d":1}]},{"id":"geography","title":"جغرافيا","icon":"🌍","questions":[{"q":"ما هي أكبر دولة في العالم مساحةً؟","a":["كندا","الصين","أمريكا","روسيا"],"c":3,"d":1},{"q":"في أي قارة تقع البرازيل؟","a":["أفريقيا","أمريكا الجنوبية","آسيا","أوروبا"],"c":1,"d":1},{"q":"ما هي أكبر صحراء حارة في العالم؟","a":["صحراء جوبي","الصحراء الكبرى","صحراء كالاهاري","صحراء النفود"],"c":1,"d":1},{"q":"ما هي عاصمة كندا؟","a":["تورنتو","أوتاوا","مونتريال","فانكوفر"],"c":1,"d":2},{"q":"ما هي عاصمة تركيا؟","a":["إسطنبول","إزمير","أنقرة","بورصة"],"c":2,"d":2},{"q":"ما هو أعلى جبل في العالم؟","a":["كي 2","إيفرست","كليمنجارو","مون بلان"],"c":1,"d":1},{"q":"ما هي أكبر جزيرة في العالم؟","a":["مدغشقر","غرينلاند","بورنيو","جزيرة العرب"],"c":1,"d":2},{"q":"ما هي عاصمة المغرب؟","a":["الدار البيضاء","مراكش","الرباط","فاس"],"c":2,"d":2},{"q":"أي نهر يمر في مدينة باريس؟","a":["التايمز","السين","الراين","الدانوب"],"c":1,"d":2},{"q":"ما هي عاصمة نيجيريا؟","a":["لاغوس","أبوجا","كانو","أكرا"],"c":1,"d":3},{"q":"ما هي عاصمة البرازيل؟","a":["ريو دي جانيرو","ساو باولو","برازيليا","سلفادور"],"c":2,"d":2},{"q":"ما هي عاصمة اليابان؟","a":["سيول","بكين","طوكيو","بانكوك"],"c":2,"d":1},{"q":"ما هو البحر الواقع بين مصر والسعودية؟","a":["المتوسط","الأحمر","الأسود","العربي"],"c":1,"d":1},{"q":"ما هي عاصمة الأرجنتين؟","a":["ليما","بوينس آيرس","سانتياغو","مونتفيديو"],"c":1,"d":2},{"q":"ما هي أكبر دولة عربية مساحةً؟","a":["السعودية","السودان","الجزائر","ليبيا"],"c":2,"d":2},{"q":"ما هو أطول نهر في أوروبا؟","a":["الدانوب","الراين","الفولغا","السين"],"c":2,"d":3},{"q":"ما هي عاصمة فرنسا؟","a":["ليون","باريس","مارسيليا","نيس"],"c":1,"d":1},{"q":"في أي قارة تقع مصر؟","a":["آسيا","أفريقيا","أوروبا","أستراليا"],"c":1,"d":1},{"q":"ما هو أصغر محيط في العالم؟","a":["الهندي","المتجمد الشمالي","الأطلسي","الهادئ"],"c":1,"d":2},{"q":"ما هي عاصمة ألمانيا؟","a":["ميونخ","برلين","هامبورغ","فرانكفورت"],"c":1,"d":1},{"q":"أي دولة عربية تقع في أقصى غرب أفريقيا العربيّة؟","a":["المغرب","تونس","الجزائر","ليبيا"],"c":0,"d":2},{"q":"ما هي عاصمة السعودية؟","a":["جدة","الرياض","الدمام","مكة"],"c":1,"d":1},{"q":"ما هو البحر الذي يفصل مصر عن السعودية؟","a":["البحر الأحمر","البحر المتوسط","بحر العرب","الخليج العربي"],"c":0,"d":2},{"q":"في أي دولة يقع برج إيفل؟","a":["إيطاليا","فرنسا","بلجيكا","سويسرا"],"c":1,"d":1},{"q":"ما هي أكبر جزيرة في البحر المتوسط؟","a":["صقلية","قبرص","كريت","سردينيا"],"c":0,"d":3}]}];
const MPRIZE=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
let MP=MIL_BUILTIN.slice();
const MC={sel:new Set(MIL_BUILTIN.map(p=>p.id)),diff:'ladder',n:5};
let MQ={t:0,scr:''};
const fstar=(cx,cy,R,r,n,rot=-Math.PI/2)=>Array.from({length:n*2},(_,i)=>{const rr=i%2?r:R,a=rot+Math.PI*i/n;return (cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1)}).join(' ');
const fbands=(dir,cols)=>cols.map((c,i)=>dir==='h'?`<rect y='${i*60/cols.length}' width='90' height='${60/cols.length+.3}' fill='${c}'/>`:`<rect x='${i*90/cols.length}' width='${90/cols.length+.3}' height='60' fill='${c}'/>`).join('');
const ftri=(cx,cy,rot,pat)=>`<g transform='rotate(${rot} ${cx} ${cy})' fill='#000'>${pat.map((s,i)=>{const y=cy-4.6+i*4.6;return s?`<rect x='${cx-7}' y='${y-1.1}' width='14' height='2.2'/>`:`<rect x='${cx-7}' y='${y-1.1}' width='6' height='2.2'/><rect x='${cx+1}' y='${y-1.1}' width='6' height='2.2'/>`}).join('')}</g>`;
const FLAGS={
jp:`<rect width='90' height='60' fill='#fff'/><circle cx='45' cy='30' r='18' fill='#BC002D'/>`,
fr:fbands('v',['#0055A4','#fff','#EF4135']),
it:fbands('v',['#009246','#fff','#CE2B37']),
de:fbands('h',['#000','#DD0000','#FFCE00']),
eg:fbands('h',['#CE1126','#fff','#000'])+`<circle cx='45' cy='30' r='4.2' fill='#C09300'/><rect x='42.5' y='33' width='5' height='3' fill='#C09300'/>`,
br:`<rect width='90' height='60' fill='#009C3B'/><polygon points='45,6 82,30 45,54 8,30' fill='#FFDF00'/><circle cx='45' cy='30' r='12.5' fill='#002776'/><path d='M33 31Q45 24 57 33' stroke='#fff' stroke-width='2' fill='none'/>`,
tr:`<rect width='90' height='60' fill='#E30A17'/><circle cx='34' cy='30' r='14' fill='#fff'/><circle cx='38.5' cy='30' r='11.2' fill='#E30A17'/><polygon points='${fstar(52,30,7,2.8,5)}' fill='#fff'/>`,
mx:fbands('v',['#006847','#fff','#CE1126'])+`<circle cx='45' cy='30' r='7' fill='#8B5A2B'/><circle cx='45' cy='30' r='4.8' fill='#5E8C3A'/>`,
fi:`<rect width='90' height='60' fill='#fff'/><rect x='25' width='12' height='60' fill='#003580'/><rect y='24' width='90' height='12' fill='#003580'/>`,
ch:`<rect width='90' height='60' fill='#DA291C'/><rect x='40' y='14' width='10' height='32' fill='#fff'/><rect x='29' y='25' width='32' height='10' fill='#fff'/>`,
se:`<rect width='90' height='60' fill='#006AA7'/><rect x='25' width='12' height='60' fill='#FECC00'/><rect y='24' width='90' height='12' fill='#FECC00'/>`,
nl:fbands('h',['#AE1C28','#fff','#21468B']),
ie:fbands('v',['#169B62','#fff','#FF883E']),
ps:fbands('h',['#000','#fff','#007A3D'])+`<polygon points='0,0 32,30 0,60' fill='#CE1126'/>`,
ar:`<rect width='90' height='60' fill='#74ACDF'/><rect y='20' width='90' height='20' fill='#fff'/><circle cx='45' cy='30' r='6' fill='#F6B40E'/>`,
ae:`<rect width='90' height='60' fill='#fff'/><rect x='22' width='68' height='20' fill='#00732F'/><rect x='22' y='40' width='68' height='20' fill='#000'/><rect width='22' height='60' fill='#FF0000'/>`,
kw:fbands('h',['#007A3D','#fff','#CE1126'])+`<polygon points='0,0 22,16 22,44 0,60' fill='#000'/>`,
pl:`<rect width='90' height='60' fill='#fff'/><rect y='30' width='90' height='30' fill='#DC143C'/>`,
bd:`<rect width='90' height='60' fill='#006A4E'/><circle cx='40' cy='30' r='18' fill='#F42A41'/>`,
kr:`<rect width='90' height='60' fill='#fff'/><circle cx='45' cy='30' r='12' fill='#0047A0'/><path d='M33 30a12 12 0 0 1 24 0z' fill='#CD2E3A'/><circle cx='39' cy='30' r='6' fill='#CD2E3A'/><circle cx='51' cy='30' r='6' fill='#0047A0'/>`+ftri(17,12,-34,[1,1,1])+ftri(73,12,34,[0,1,0])+ftri(17,48,34,[1,0,1])+ftri(73,48,-34,[0,0,0]),
az:fbands('h',['#00B5E2','#EF3340','#509E2F'])+`<circle cx='42' cy='30' r='8' fill='#fff'/><circle cx='44.5' cy='30' r='6.6' fill='#EF3340'/><polygon points='${fstar(53,30,4.5,2,8)}' fill='#fff'/>`,
pk:`<rect width='90' height='60' fill='#01411C'/><rect width='22' height='60' fill='#fff'/><circle cx='58' cy='30' r='15' fill='#fff'/><circle cx='63.5' cy='26' r='12.5' fill='#01411C'/><polygon points='${fstar(68,25,5.5,2.2,5,-Math.PI/2+.3)}' fill='#fff'/>`,
my:Array.from({length:14},(_,i)=>`<rect y='${(i*60/14).toFixed(2)}' width='90' height='${(60/14+.2).toFixed(2)}' fill='${i%2?'#fff':'#CC0001'}'/>`).join('')+`<rect width='45' height='34.3' fill='#010066'/><circle cx='17' cy='17' r='9' fill='#FFCC00'/><circle cx='20' cy='17' r='7.4' fill='#010066'/><polygon points='${fstar(31,17,7,3,14)}' fill='#FFCC00'/>`,
ma:`<rect width='90' height='60' fill='#C1272D'/><polygon points='${Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*4*Math.PI/5;return (45+15*Math.cos(a)).toFixed(1)+','+(31+15*Math.sin(a)).toFixed(1)}).join(' ')}' fill='none' stroke='#006233' stroke-width='2'/>`
};
const mfmt=n=>Number(n).toLocaleString('en-US');
const mvalid=q=>q&&typeof q.q==='string'&&Array.isArray(q.a)&&q.a.length>=2&&q.a.length<=4&&q.a.every(x=>typeof x==='string')&&Number.isInteger(q.c)&&q.c>=0&&q.c<q.a.length;
function milLoad(){
  fetch('packs.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{
    if(!j||!Array.isArray(j.packs))return;
    j.packs.forEach(p=>{
      if(!p||!p.id||!Array.isArray(p.questions))return;
      const qs=p.questions.filter(mvalid).map(q=>({q:q.q,a:q.a.slice(),c:q.c,d:[1,2,3].includes(q.d)?q.d:2,flag:FLAGS[q.flag]?q.flag:undefined,emoji:typeof q.emoji==='string'?q.emoji.slice(0,8):undefined}));
      if(!qs.length)return;
      const np={id:String(p.id),title:String(p.title||p.id),icon:String(p.icon||'❓').slice(0,8),questions:qs},i=MP.findIndex(x=>x.id===np.id);
      if(i>=0)MP[i]=np;else{MP.push(np);MC.sel.add(np.id)}
    });
    if(S.mode==='mil'&&MQ.scr==='setup')milSetup();
  }).catch(()=>{});
}
function milStop(){clearInterval(MQ.t);MQ.t=0;MQ.lock=true}
function milOpen(){S.mode='mil';try{MP=MIL_BUILTIN.slice()}catch(e){}milChooser()}
function milChooser(){
  milStop();S.mode='mil';
  V(`<div class='og' style='--oc:#F4C542;color:#3B2F47;padding:22px 12px'><h1 class='big'>💰</h1><h2>من سيربح المليون</h2><p style='font-weight:800;margin:6px 0 0'>جاوب صح، اجمع أكتر، واوصل للمليون!</p></div>
  <div class='pnl'>
    <button class='ob' onclick='milSetup()'><i>👥</i><span><small>لاعبين على نفس الموبايل أو أونلاين</small><b>العب مع صاحب</b></span></button>
    <button class='ob' onclick='mlLadderHome()'><i>🏆</i><span><small>50 مرحلة · زعيم كل 10</small><b>الليفلات</b></span></button>
  </div>`);
}
function milSetup(){
  milStop();S.mode='mil';MQ.scr='setup';
  const pc=MP.map(p=>`<button class='chip2 ${MC.sel.has(p.id)?'on':''}' data-p='${esc(p.id)}' onclick='milTogPack(this.dataset.p)'>${esc(p.icon)} ${esc(p.title)} <small dir="ltr">(${p.questions.length})</small></button>`).join('');
  const dc=[['ladder','📈 متدرج (من عادي لاكستريم)'],['1','🟢 عادي'],['2','🟡 صعب'],['3','🔴 اكستريم']].map(([k,t])=>`<button class='chip2 ${MC.diff===k?'on':''}' onclick="MC.diff='${k}';milSetup()">${t}</button>`).join('');
  const nc=[5,8,10].map(n=>`<button class='chip2 ${MC.n===n?'on':''}' onclick='MC.n=${n};milSetup()'>${n}</button>`).join('');
  const rows=S.players.map((p,i)=>`<div class='row'><b>${pn(p)}</b><span><button class='t' onclick='nameForm(${i})'>تعديل</button><button class='t' onclick='del(${i})'>حذف</button></span></div>`).join('');
  V(`<h1>من سيربح المليون</h1><p class='m'>جاوب صح، اجمع أكتر، واوصل للمليون!</p><p class='m'>المواضيع</p><div class='wrap'>${pc}</div><p class='m'>الصعوبة</p><div class='wrap'>${dc}</div><p class='m'>عدد الأسئلة لكل لاعب</p><div class='wrap'>${nc}</div><p class='m'>اللاعبين</p>${rows}${btn('+ لاعب جديد','nameForm(-1)','g')}${S.players.length>=1?btn('ابدأ اللعبة','milStart()','bl'):`<p class='m'>أضف لاعب واحد على الأقل</p>`}${btn('🌐 أونلاين',"onOpen('mil')")}${back('رجوع','milChooser()')}`);
}
function milTogPack(id){if(MC.sel.has(id)){if(MC.sel.size>1)MC.sel.delete(id)}else MC.sel.add(id);milSetup()}
function milLevel(r,R){if(MC.diff!=='ladder')return +MC.diff;const t=R<2?0:r/(R-1);return t<.34?1:t<.67?2:3}
function milStart(){ADGAME=true;try{musDuck(true)}catch(e){}
  milStop();
  const P=[...S.players],R=MC.n,pool=MP.filter(p=>MC.sel.has(p.id)).flatMap(p=>p.questions.map(q=>Object.assign({},q,{d:q.d||2})));
  if(!pool.length||!P.length)return milSetup();
  const used=new Set(),plan=[];
  const take=lv=>{
    for(let k=0;k<2;k++){
      for(const L of [lv,lv-1,lv+1,lv-2,lv+2]){
        const c=pool.filter(q=>q.d===L&&!used.has(q));
        if(c.length){const q=pick(c);used.add(q);return q}
      }
      used.clear();
    }
    return pick(pool);
  };
  for(let r=0;r<R;r++){const lv=milLevel(r,R);plan.push(P.map(()=>take(lv)))}
  MQ={t:0,scr:'play',P,R,plan,i:0,sc:Object.fromEntries(P.map(p=>[p,0])),ok:Object.fromEntries(P.map(p=>[p,0]))};
  milPass();
}
function milInfo(){
  const N=MQ.P.length,r=Math.floor(MQ.i/N),p=MQ.i%N,R=MQ.R;
  const t=MC.diff==='ladder'?(R<2?0:r/(R-1)):(milLevel(r,R)-1)/2;
  const prize=MPRIZE[R<2?14:Math.round(r*14/(R-1))];
  return{r,p,name:MQ.P[p],q:MQ.plan[r][p],sec:25,prize,lv:milLevel(r,R)};
}
function milPass(){
  MQ.scr='pass';const I=milInfo(),lv=['','🟢','🟡','🔴'][I.lv];
  V(`<p class='m'>${lv} ${I.r+1}/${MQ.R} · 💰 ${mfmt(I.prize)} · ⏱ ${I.sec}s</p><p>أعطِ الهاتف إلى</p><h1 class='big'>${pn(I.name)}</h1>${btn('جاهز','milQ()','bl')}`);
}
function milQ(){
  const I=milInfo(),q=I.q;MQ.scr='q';MQ.cur=I;
  MQ.opts=shuf(q.a.map((t,k)=>({t,ok:k===q.c})));MQ.lock=false;MQ.last=99;
  const vis=q.flag?`<div class='mfl'><svg viewBox='0 0 90 60' role='img' aria-label='علم دولة'>${FLAGS[q.flag]}</svg></div>`:q.emoji?`<div class='mem'>${esc(q.emoji)}</div>`:'';
  V(`<div class='mhd'><span class='mpill'>${pn(I.name)}</span><span class='mpill'>💰 ${mfmt(I.prize)}</span></div><div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${I.sec}</b></div><div class='mq'>${vis}<p>${esc(q.q)}</p></div><div class='mopts'>${MQ.opts.map((o,i)=>`<button class='mo' id='mo${i}' onclick='milAns(${i})'><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div id='mnx' class='mnx'></div>`);
  MQ.end=Date.now()+I.sec*1000;MQ.tot=I.sec*1000;
  MQ.t=setInterval(milTick,100);
}
function milTick(){
  const left=MQ.end-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn'),tm=document.getElementById('mtm');
  if(!bi||MQ.scr!=='q'){clearInterval(MQ.t);return}
  bi.style.width=Math.max(0,left/MQ.tot*100)+'%';
  const s=Math.max(0,Math.ceil(left/1000));tn.textContent=s;
  if(s<=5&&s>0){tm.classList.add('hot');if(s!==MQ.last){MQ.last=s;msnd('tick',5-s)}}
  if(left<=0){clearInterval(MQ.t);milReveal(-1,0)}
}
function milAns(i){
  if(MQ.lock||MQ.scr!=='q')return;
  clearInterval(MQ.t);milReveal(i,Math.max(0,MQ.end-Date.now())/MQ.tot);
}
function milReveal(i,frac){
  if(MQ.scr!=='q')return;
  MQ.lock=true;MQ.scr='rev';
  const I=MQ.cur,ok=i>=0&&MQ.opts[i].ok;
  document.getElementById('mtm')&&document.getElementById('mtm').classList.remove('hot');
  MQ.opts.forEach((o,k)=>{const b=document.getElementById('mo'+k);if(!b)return;b.disabled=true;if(o.ok)b.classList.add('ok');else if(k===i)b.classList.add('no');else b.classList.add('dim')});
  let msg;
  if(ok){const pts=Math.round(I.prize*(.6+.4*frac));MQ.sc[I.name]+=pts;MQ.ok[I.name]++;msg=`<p class='mfb good'>إجابة صحيحة! 🎉 +${mfmt(pts)}</p>`;msnd('ok');vib(40)}
  else{msg=`<p class='mfb bad'>${i<0?'انتهى الوقت! ⏰':'إجابة غلط ❌'}</p>`;msnd(i<0?'time':'bad');vib([120,60,120])}
  const last=MQ.i+1>=MQ.P.length*MQ.R;
  const nx=document.getElementById('mnx');
  if(nx)nx.innerHTML=msg+btn(last?'النتيجة النهائية':'التالي',last?'milEnd()':'milNext()','bl');
}
function milNext(){MQ.i++;milPass()}
function milEnd(){try{musDuck(false)}catch(e){}
  milStop();const first=MQ.scr!=='end';MQ.scr='end';
  const rows=[...MQ.P].sort((a,b)=>MQ.sc[b]-MQ.sc[a]),top=MQ.sc[rows[0]],winners=rows.filter(p=>MQ.sc[p]===top);
  const med=['🥇','🥈','🥉'];let rk=0,prev=null;
  const lb=rows.map((p,i)=>{if(MQ.sc[p]!==prev){rk=i;prev=MQ.sc[p]}return `<div class='mlb ${MQ.sc[p]===top&&top>0?'w':''}'><span class='mrk'>${med[rk]||rk+1}</span><b>${pn(p)}</b><small>${MQ.ok[p]}/${MQ.R} ✔</small><em>💰 ${mfmt(MQ.sc[p])}</em></div>`}).join('');
  const head=top>0?`<div class='mtro'>🏆</div><h2>${winners.map(pn).join(' + ')} ${winners.length>1?'فازوا!':'فاز!'}</h2>`:`<div class='mtro'>😅</div><h2>محدش جاوب صح المرة دي</h2>`;
  V(`${head}<div class='mlbs'>${lb}</div>${btn('العب تاني','milStart()','bl')}${btn('تغيير الإعدادات','milSetup()')}${back('القائمة','toHome()')}`);
  if(top>0){if(first)dchAdd('mil_win');if(first)winReward();msnd('win');vib([60,40,60,40,150]);milConfetti()}
}
function milConfetti(){
  const c=document.createElement('div');c.className='mconf';c.setAttribute('aria-hidden','true');
  const n=document.documentElement.classList.contains('a-lite')?18:48,cols=['#F4C542','#FD5A4E','#00B8EC','#6CC534','#A56BFF','#fff'];
  for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`left:${rnd(100)}%;background:${cols[i%cols.length]};animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(2.4+Math.random()*1.6).toFixed(2)}s;transform:rotate(${rnd(360)}deg)`;c.appendChild(s)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),5200);
}
function msnd(kind,x){
  if(!CFG.sound)return;
  try{
    OAC=OAC||new(window.AudioContext||window.webkitAudioContext)();if(OAC.state==='suspended')OAC.resume();
    const T=OAC.currentTime;
    const tone=(fr,t0,dur,type,vol,to)=>{const o=OAC.createOscillator(),g=OAC.createGain();o.type=type;o.frequency.setValueAtTime(fr,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(OAC.destination);o.start(t0);o.stop(t0+dur+.03)};
    if(kind==='tick'){tone(880+(x||0)*70,T,.09,'square',.045);tone(440+(x||0)*35,T,.12,'sine',.06)}
    else if(kind==='ok'){[660,880,1320].forEach((f,i)=>tone(f,T+i*.09,.22,'triangle',.09))}
    else if(kind==='bad'){tone(240,T,.4,'sawtooth',.07,90);tone(170,T+.14,.4,'square',.045,70)}
    else if(kind==='time'){tone(320,T,.6,'sawtooth',.07,110);tone(160,T+.05,.6,'square',.04,60)}
    else if(kind==='win'){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,T+i*.12,.32,'triangle',.09));tone(262,T,.9,'sine',.05)}
  }catch(e){}
}
milLoad();

/* ===== إعلان: اخفي المساحة لو مفيش إعلان ===== */
function adChk(){try{
  var s=document.getElementById('ad-slot-bottom');if(!s)return;
  var i=s.querySelector('ins.adsbygoogle');if(!i)return;
  if(i.getAttribute('data-ad-status')==='unfilled'){
    ADS.hid=true;
    if(!ADS.retryT)ADS.retryT=setTimeout(function(){ADS.retryT=null;ADS.hid=false;adFill();adSlotSync()},180000);
  }else{ADS.hid=false;if(ADS.retryT){clearTimeout(ADS.retryT);ADS.retryT=null}}
  adSlotSync();
}catch(e){}}
setTimeout(adChk,3000);setInterval(adChk,3000);
/* ===== ترحيب كاثرين أول مرة ===== */
function rexHelloDone(){try{var d=document.getElementById('rexhello');if(d)d.remove()}catch(e){}}
function rexHello(){
  try{
    var en=(typeof LANG!=='undefined'&&LANG==='en');
    if(localStorage.getItem('isq_rexhello')==='1')return;
    var ar=["أهلاً! أنا كاثرين، مساعدة اللعبة.","اللعبة بتتلعب بموبايل واحد بيعدي بينكم: كل واحد يشوف دوره في السر، وبعدين تسألوا بعض أسئلة وتصوّتوا مين الجاسوس.","ولو صحابك مش جانبك، فيه لعب أونلاين: اعمل روم وابعت الكود ليهم.","دوس Play ونبدأ."];
    var eng=["Hey! I'm Catherine, the game's assistant.","You all play on one phone that gets passed around. Everyone sees their role in secret, then you ask each other questions and vote for the impostor.","And if your friends aren't next to you, there's online mode: create a room and send them the code.","Hit Play and let's go."];
    var txt='<div dir="rtl">'+ar.join('<br>')+'</div><div dir="ltr" style="margin-top:10px;opacity:.92">'+eng.join('<br>')+'</div>';
    var d=document.createElement('div');d.className='rxn';d.id='rexhello';
    d.innerHTML='<div class="rxnb"><div class="rxnt">'+txt+'</div><button class="b" style="margin-top:10px" onclick="rexHelloDone()">'+'تمام / Got it'+'</button></div>';
    document.body.appendChild(d);
    localStorage.setItem('isq_rexhello','1');
  }catch(e){}
}
setTimeout(rexHello,1500);

/* extra Millionaire questions for the vs-computer ladder */
const MIL_EXTRA={"football": [{"q": "كم عدد لاعبي فريق كرة القدم داخل الملعب؟", "a": ["9", "10", "11", "12"], "c": 2, "d": 1}, {"q": "أي دولة فازت بكأس العالم 2018؟", "a": ["ألمانيا", "كرواتيا", "فرنسا", "البرازيل"], "c": 2, "d": 1}, {"q": "من فاز بالكرة الذهبية 2023؟", "a": ["ميسي", "هالاند", "مبابي", "بنزيمة"], "c": 0, "d": 2}, {"q": "أي نادٍ مصري يُلقب بـ«القلعة الحمراء»؟", "a": ["الزمالك", "الأهلي", "الإسماعيلي", "المصري"], "c": 1, "d": 1}, {"q": "كم مرة فازت البرازيل بكأس العالم؟", "a": ["3", "4", "5", "6"], "c": 2, "d": 2}, {"q": "من هو الهداف التاريخي لكأس العالم؟", "a": ["بيليه", "رونالدو نازاريو", "ميسي", "كلوزه"], "c": 3, "d": 3}, {"q": "أي منتخب يُلقب بـ«الطواحين»؟", "a": ["ألمانيا", "هولندا", "بلجيكا", "الدنمارك"], "c": 1, "d": 2}, {"q": "أي نادٍ يلعب على ملعب «أولد ترافورد»؟", "a": ["ليفربول", "مانشستر سيتي", "مانشستر يونايتد", "تشيلسي"], "c": 2, "d": 1}, {"q": "كم دقيقة مدة الشوط الواحد في كرة القدم؟", "a": ["30", "40", "45", "50"], "c": 2, "d": 1}, {"q": "من حصل على جائزة أفضل لاعب في كأس العالم 2022؟", "a": ["مبابي", "ميسي", "مودريتش", "جيرو"], "c": 1, "d": 1}, {"q": "أي منتخب فاز بكأس أمم أفريقيا 2023 (التي أُقيمت 2024)؟", "a": ["نيجيريا", "كوت ديفوار", "مصر", "السنغال"], "c": 1, "d": 3}, {"q": "من هو الحارس المصري الملقب بـ«السد العالي»؟", "a": ["أحمد شوبير", "محمد الشناوي", "عصام الحضري", "نادر السيد"], "c": 2, "d": 1}, {"q": "أي نادٍ إسباني يُلقب بـ«البلوغرانا»؟", "a": ["ريال مدريد", "برشلونة", "إشبيلية", "فالنسيا"], "c": 1, "d": 1}, {"q": "كم عدد الأشواط في مباراة كرة القدم؟", "a": ["1", "2", "3", "4"], "c": 1, "d": 1}, {"q": "من فاز بدوري أبطال أوروبا 2024؟", "a": ["دورتموند", "ريال مدريد", "مانشستر سيتي", "بايرن ميونخ"], "c": 1, "d": 2}, {"q": "أي دولة تستضيف كأس العالم 2026 مع كندا والمكسيك؟", "a": ["الولايات المتحدة", "البرازيل", "إسبانيا", "المغرب"], "c": 0, "d": 2}, {"q": "من هو اللاعب الملقب بـ«البرغوث»؟", "a": ["مارادونا", "نيمار", "ميسي", "رونالدينيو"], "c": 2, "d": 1}, {"q": "أي منتخب فاز بكأس العالم 2010؟", "a": ["إسبانيا", "هولندا", "ألمانيا", "إيطاليا"], "c": 0, "d": 2}, {"q": "من درّب مصر في التأهل لكأس العالم 2018؟", "a": ["حسام البدري", "هيكتور كوبر", "حسام حسن", "كارتيرون"], "c": 1, "d": 2}, {"q": "ما اسم ملعب نادي ليفربول؟", "a": ["أنفيلد", "الاتحاد", "الإمارات", "ستامفورد بريدج"], "c": 0, "d": 1}, {"q": "أي منتخب يُلقب بـ«الساموراي الأزرق»؟", "a": ["كوريا الجنوبية", "اليابان", "الصين", "أستراليا"], "c": 1, "d": 2}, {"q": "من هو الهداف التاريخي للدوري الإنجليزي الممتاز؟", "a": ["شيرر", "روني", "صلاح", "أجويرو"], "c": 0, "d": 3}, {"q": "أي نادٍ فاز بالدوري المصري أكثر من غيره؟", "a": ["الزمالك", "الأهلي", "الإسماعيلي", "المصري"], "c": 1, "d": 1}, {"q": "كم مرة فازت الأرجنتين بكأس العالم؟", "a": ["1", "2", "3", "4"], "c": 2, "d": 2}, {"q": "من سجل «هدف القرن» في مونديال 1986؟", "a": ["بيليه", "مارادونا", "زيكو", "ماتيوس"], "c": 1, "d": 2}, {"q": "أي نادٍ ألماني يُلقب بـ«البافاري»؟", "a": ["دورتموند", "بايرن ميونخ", "شالكه", "ليفركوزن"], "c": 1, "d": 1}, {"q": "من هو اللاعب الحاصل على أكبر عدد من الكرات الذهبية؟", "a": ["رونالدو", "ميسي", "كريستيانو رونالدو", "بلاتيني"], "c": 1, "d": 2}, {"q": "كم بطاقة صفراء تؤدي إلى الطرد في المباراة الواحدة؟", "a": ["1", "2", "3", "4"], "c": 1, "d": 1}, {"q": "من هو حارس الأرجنتين في نهائي 2022؟", "a": ["إميليانو مارتينيز", "أوتاميندي", "مولينا", "ديباول"], "c": 0, "d": 3}, {"q": "أي بلد استضاف كأس العالم 2022؟", "a": ["الإمارات", "السعودية", "قطر", "الكويت"], "c": 2, "d": 1}], "media": [{"q": "في أي فيلم تظهر شخصية «سيمبا»؟", "a": ["البحث عن نيمو", "الأسد الملك", "علاء الدين", "طرزان"], "c": 1, "d": 1}, {"q": "من بطل سلسلة أفلام «المهمة المستحيلة»؟", "a": ["توم كروز", "براد بيت", "ليوناردو دي كابريو", "مات ديمون"], "c": 0, "d": 1}, {"q": "ما اسم القرصان في سلسلة «قراصنة الكاريبي»؟", "a": ["باربوسا", "جاك سبارو", "ديفي جونز", "ويل تيرنر"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن أختين إحداهما لها قوى الجليد؟", "a": ["موانا", "إنكانتو", "فروزن", "رابونزل"], "c": 2, "d": 1}, {"q": "من أدى شخصية «الجوكر» في فيلم 2019؟", "a": ["هيث ليدجر", "جاريد ليتو", "خواكين فينيكس", "جاك نيكلسون"], "c": 2, "d": 2}, {"q": "ما اسم الفيلم الذي تتحول فيه دمية خشبية إلى ولد؟", "a": ["بينوكيو", "أليس في بلاد العجائب", "بيتر بان", "شريك"], "c": 0, "d": 1}, {"q": "أي مسلسل يدور حول أصدقاء ومقهى «سنترال بيرك»؟", "a": ["ساينفلد", "فريندز", "ذا أوفيس", "لوست"], "c": 1, "d": 1}, {"q": "من مخرج فيلم «تيتانيك»؟", "a": ["ستيفن سبيلبرغ", "كريستوفر نولان", "جيمس كاميرون", "ريدلي سكوت"], "c": 2, "d": 2}, {"q": "ما اسم المدينة التي يحميها «باتمان»؟", "a": ["متروبوليس", "جوثام", "ستار سيتي", "سنترال سيتي"], "c": 1, "d": 1}, {"q": "ما اسم مدرسة السحر في سلسلة «هاري بوتر»؟", "a": ["هوجورتس", "درسترانج", "بوتباتون", "إلفن"], "c": 0, "d": 1}, {"q": "أي فيلم عن سمكة مهرّجة مفقودة؟", "a": ["حياة حشرة", "البحث عن نيمو", "سيارات", "الوحوش"], "c": 1, "d": 1}, {"q": "من يقول «أنا ملك العالم» في فيلم تيتانيك؟", "a": ["جاك", "كاليد", "روز", "بروك"], "c": 0, "d": 2}, {"q": "في أي فيلم اجتمع «الرجل الحديدي» و«كابتن أمريكا» لأول مرة؟", "a": ["المنتقمون", "الحرب الأهلية", "الرجل الحديدي 3", "ثور"], "c": 0, "d": 2}, {"q": "من أدى شخصية «جاك سبارو»؟", "a": ["أورلاندو بلوم", "جوني ديب", "جيفري راش", "أنطونيو بانديراس"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن المشاعر داخل رأس طفلة؟", "a": ["كوكو", "إنسايد أوت", "زوتوبيا", "أب"], "c": 1, "d": 1}, {"q": "أي فيلم كرتوني عن أرنبة شرطية في مدينة حيوانات؟", "a": ["زوتوبيا", "سنغ", "مادغاسكار", "أيس إيج"], "c": 0, "d": 1}, {"q": "من مخرج سلسلة «سيد الخواتم»؟", "a": ["بيتر جاكسون", "كريستوفر نولان", "جورج لوكاس", "جيمس كاميرون"], "c": 0, "d": 2}, {"q": "أي مسلسل عن عائلة مافيا في نيوجيرسي؟", "a": ["بريكنغ باد", "ذا سوبرانوس", "لوست", "ديكستر"], "c": 1, "d": 3}, {"q": "من هو رب الأسرة في «ذا سيمبسونز»؟", "a": ["بارت", "هومر", "ليزا", "مارج"], "c": 1, "d": 1}, {"q": "أي فيلم أنمي ياباني فاز بأوسكار 2003؟", "a": ["المخطوفة", "الأميرة مونونوكي", "جاري توتورو", "نوسيكا"], "c": 0, "d": 3}, {"q": "من بطل سلسلة أفلام «جون ويك»؟", "a": ["ليام نيسون", "كيانو ريفز", "جيسون ستاثام", "دواين جونسون"], "c": 1, "d": 1}, {"q": "ما اسم الكرتون الذي بطله قط وفأر؟", "a": ["توم وجيري", "باغز باني", "ميكي ماوس", "بينك بانثر"], "c": 0, "d": 1}, {"q": "من أدى شخصية «نئو» في فيلم «ماتريكس»؟", "a": ["لورنس فيشبورن", "هوغو ويفينغ", "كيانو ريفز", "توم هانكس"], "c": 2, "d": 2}, {"q": "أي مسلسل يدور في مكتب ورق في مدينة سكرانتون؟", "a": ["باركس آند ريك", "ذا أوفيس", "بروكلين ناين-ناين", "سكرابز"], "c": 1, "d": 3}, {"q": "أي فيلم كرتوني عن فتاة صينية تتنكر كمحاربة؟", "a": ["مولان", "موانا", "بوكاهونتاس", "ياسمين"], "c": 0, "d": 1}, {"q": "من لعب دور «فورست غامب»؟", "a": ["تيم روبنز", "توم هانكس", "مورغان فريمان", "روبن ويليامز"], "c": 1, "d": 2}, {"q": "من هو الشرير في فيلم «الأسد الملك»؟", "a": ["أورسولا", "سكار", "جارفار", "هاديس"], "c": 1, "d": 1}, {"q": "من أدى شخصية «هانيبال ليكتر» في «صمت الحملان»؟", "a": ["أنتوني هوبكنز", "برايان كرانستون", "مادس ميكلسن", "جاك نيكلسون"], "c": 0, "d": 3}, {"q": "أي فيلم كرتوني عن عائلة من الوحوش؟", "a": ["شركة المرعبين", "الوحوش", "كوكو", "أب"], "c": 0, "d": 2}, {"q": "ما اسم المسلسل عن معلمة كيمياء تتحول لتاجر مخدرات؟", "a": ["بريكنغ باد", "ناركوس", "أوزارك", "لوست"], "c": 0, "d": 2}], "general": [{"q": "ما هي عاصمة أستراليا؟", "a": ["سيدني", "ملبورن", "كانبيرا", "بيرث"], "c": 2, "d": 1}, {"q": "كم عدد قارات العالم؟", "a": ["5", "6", "7", "8"], "c": 2, "d": 1}, {"q": "ما هو أكبر محيط في العالم؟", "a": ["الأطلسي", "الهندي", "الهادي", "المتجمد الشمالي"], "c": 2, "d": 1}, {"q": "من كتب رواية «مئة عام من العزلة»؟", "a": ["غابرييل غارسيا ماركيز", "بابلو نيرودا", "خورخي بورخيس", "إيزابيل الليندي"], "c": 0, "d": 3}, {"q": "ما هو العنصر الكيميائي الذي رمزه O؟", "a": ["الذهب", "الأكسجين", "الفضة", "الحديد"], "c": 1, "d": 1}, {"q": "كم عدد أضلاع المثلث؟", "a": ["2", "3", "4", "5"], "c": 1, "d": 1}, {"q": "ما هي أطول سلسلة جبال في العالم؟", "a": ["الهيمالايا", "الأنديز", "الألب", "روكي"], "c": 1, "d": 2}, {"q": "في أي سنة هبط الإنسان على القمر أول مرة؟", "a": ["1965", "1969", "1972", "1959"], "c": 1, "d": 2}, {"q": "ما هو أسرع حيوان بري؟", "a": ["الأسد", "الفهد", "الحصان", "الغزال"], "c": 1, "d": 1}, {"q": "كم عدد أيام شهر فبراير في السنة الكبيسة؟", "a": ["28", "29", "30", "31"], "c": 1, "d": 1}, {"q": "ما هي عملة اليابان؟", "a": ["اليوان", "الين", "الوون", "الدولار"], "c": 1, "d": 2}, {"q": "من اخترع المصباح الكهربائي التجاري؟", "a": ["نيكولا تسلا", "توماس إديسون", "جراهام بيل", "ألبرت أينشتاين"], "c": 1, "d": 2}, {"q": "ما هو أكبر كوكب في المجموعة الشمسية؟", "a": ["زحل", "المشتري", "نبتون", "الأرض"], "c": 1, "d": 1}, {"q": "ما هي اللغة الأكثر تحدثًا كلغة أم في العالم؟", "a": ["الإنجليزية", "الصينية الماندرين", "الإسبانية", "الهندية"], "c": 1, "d": 2}]};
/* أعلام إضافية لأسئلة المليون (سكربت المنشور) */
Object.assign(FLAGS,{
ru:fbands('h',['#fff','#0039A6','#D52B1E']),
bg:fbands('h',['#fff','#00966E','#D62612']),
hu:fbands('h',['#CE2939','#fff','#436F4D']),
lt:fbands('h',['#FDB913','#006A44','#C1272D']),
ee:fbands('h',['#0072CE','#000','#fff']),
at:fbands('h',['#ED2939','#fff','#ED2939']),
am:fbands('h',['#D90012','#0033A0','#F2A800']),
co:`<rect width='90' height='30' fill='#FCD116'/><rect y='30' width='90' height='15' fill='#003893'/><rect y='45' width='90' height='15' fill='#CE1126'/>`,
ye:fbands('h',['#CE1126','#fff','#000']),
sd:fbands('h',['#D21034','#fff','#000'])+`<polygon points='0,0 30,30 0,60' fill='#007229'/>`,
lu:fbands('h',['#ED2939','#fff','#00A1DE']),
bo:fbands('h',['#D52B1E','#F9E300','#007934']),
gh:fbands('h',['#CE1126','#FCD116','#006B3F'])+`<polygon points='${fstar(45,30,10,4,5)}' fill='#000'/>`,
bf:fbands('h',['#EF2B2D','#009E49'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#FCD116'/>`,
id:fbands('h',['#CE1126','#fff']),
ua:fbands('h',['#0057B7','#FFD700']),
cr:`<rect width='90' height='10' fill='#002B7F'/><rect y='10' width='90' height='10' fill='#fff'/><rect y='20' width='90' height='20' fill='#CE1126'/><rect y='40' width='90' height='10' fill='#fff'/><rect y='50' width='90' height='10' fill='#002B7F'/>`,
th:`<rect width='90' height='10' fill='#A51931'/><rect y='10' width='90' height='10' fill='#F4F5F8'/><rect y='20' width='90' height='20' fill='#2D2A4A'/><rect y='40' width='90' height='10' fill='#F4F5F8'/><rect y='50' width='90' height='10' fill='#A51931'/>`,
mm:fbands('h',['#FECB00','#34B233','#EA2839'])+`<polygon points='${fstar(45,30,13,5.2,5)}' fill='#fff'/>`,
sg:`<rect width='90' height='30' fill='#EE2536'/><rect y='30' width='90' height='30' fill='#fff'/><circle cx='24' cy='15' r='9.5' fill='#fff'/><circle cx='27.5' cy='15' r='8.2' fill='#EE2536'/>`+Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return `<polygon points='${fstar(38+Math.cos(a)*6.5,15+Math.sin(a)*6.5,2.2,0.9,5)}' fill='#fff'/>`}).join(''),
sl:fbands('h',['#1EB53A','#fff','#0072C6']),
ga:fbands('h',['#009E60','#FCD116','#3A75C4']),
ro:fbands('v',['#002B7F','#FCD116','#CE1126']),
ng:fbands('v',['#008751','#fff','#008751']),
pe:fbands('v',['#D91023','#fff','#D91023']),
ci:fbands('v',['#F77F00','#fff','#009E60']),
gn:fbands('v',['#CE1126','#FCD116','#009460']),
ml:fbands('v',['#14B53A','#FCD116','#CE1126']),
sn:fbands('v',['#00853F','#FDEF42','#E31B23'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#00853F'/>`,
cm:fbands('v',['#007A5E','#CE1126','#FCD116'])+`<polygon points='${fstar(45,30,9,3.6,5)}' fill='#FCD116'/>`,
mt:fbands('v',['#fff','#CF142B']),
be:fbands('v',['#000','#FDDA24','#EF3340']),
dk:`<rect width='90' height='60' fill='#C8102E'/><rect x='25' width='10' height='60' fill='#fff'/><rect y='25' width='90' height='10' fill='#fff'/>`,
no:`<rect width='90' height='60' fill='#BA0C2F'/><rect x='22' width='16' height='60' fill='#fff'/><rect y='22' width='90' height='16' fill='#fff'/><rect x='26' width='8' height='60' fill='#00205B'/><rect y='26' width='90' height='8' fill='#00205B'/>`,
is:`<rect width='90' height='60' fill='#02529C'/><rect x='22' width='16' height='60' fill='#fff'/><rect y='22' width='90' height='16' fill='#fff'/><rect x='26' width='8' height='60' fill='#DC1E35'/><rect y='26' width='90' height='8' fill='#DC1E35'/>`,
ge:`<rect width='90' height='60' fill='#fff'/><rect x='39' width='12' height='60' fill='#FF0000'/><rect y='24' width='90' height='12' fill='#FF0000'/>`,
gr:Array.from({length:9},(_,i)=>`<rect y='${(i*60/9).toFixed(2)}' width='90' height='${(60/9+0.2).toFixed(2)}' fill='${i%2?'#fff':'#0D5EAF'}'/>`).join('')+`<rect width='33.3' height='33.3' fill='#0D5EAF'/><rect x='13.3' width='6.7' height='33.3' fill='#fff'/><rect y='13.3' width='33.3' height='6.7' fill='#fff'/>`,
cz:`<rect width='90' height='30' fill='#fff'/><rect y='30' width='90' height='30' fill='#D7141A'/><polygon points='0,0 45,30 0,60' fill='#11457E'/>`,
cl:`<rect width='90' height='30' fill='#fff'/><rect y='30' width='90' height='30' fill='#D52B1E'/><rect width='30' height='30' fill='#0039A6'/><polygon points='${fstar(15,15,7.5,3,5)}' fill='#fff'/>`,
cu:Array.from({length:5},(_,i)=>`<rect y='${i*12}' width='90' height='12.2' fill='${i%2?'#fff':'#002A8F'}'/>`).join('')+`<polygon points='0,0 34,30 0,60' fill='#CF142B'/><polygon points='${fstar(11,30,6.5,2.6,5)}' fill='#fff'/>`,
pa:`<rect width='45' height='30' fill='#fff'/><rect x='45' width='45' height='30' fill='#D21034'/><rect y='30' width='45' height='30' fill='#005293'/><rect x='45' y='30' width='45' height='30' fill='#fff'/><polygon points='${fstar(22.5,15,7,2.8,5)}' fill='#005293'/><polygon points='${fstar(67.5,45,7,2.8,5)}' fill='#D21034'/>`,
jm:`<rect width='90' height='60' fill='#009B3A'/><polygon points='0,0 90,0 45,30' fill='#000'/><polygon points='0,60 90,60 45,30' fill='#000'/><line x1='0' y1='0' x2='90' y2='60' stroke='#FED100' stroke-width='8'/><line x1='0' y1='60' x2='90' y2='0' stroke='#FED100' stroke-width='8'/>`,
vn:`<rect width='90' height='60' fill='#DA251D'/><polygon points='${fstar(45,30,13,5.2,5)}' fill='#FFCD00'/>`,
cn:`<rect width='90' height='60' fill='#DE2910'/><polygon points='${fstar(20,18,10,4,5)}' fill='#FFDE00'/>`+[[34,7],[40,14],[40,23],[34,30]].map(p=>`<polygon points='${fstar(p[0],p[1],3.4,1.4,5)}' fill='#FFDE00'/>`).join(''),
tn:`<rect width='90' height='60' fill='#E70013'/><circle cx='45' cy='30' r='15' fill='#fff'/><circle cx='43' cy='30' r='10' fill='#E70013'/><circle cx='46.5' cy='30' r='8.6' fill='#fff'/><polygon points='${fstar(55,30,5,2,5)}' fill='#E70013'/>`,
dz:`<rect width='45' height='60' fill='#006233'/><rect x='45' width='45' height='60' fill='#fff'/><circle cx='53' cy='30' r='10' fill='#D21034'/><circle cx='56.5' cy='30' r='8.6' fill='#fff'/><polygon points='${fstar(65,30,5,2,5)}' fill='#D21034'/>`,
qa:`<rect width='90' height='60' fill='#8A1538'/><rect width='30' height='60' fill='#fff'/>`+Array.from({length:9},(_,i)=>`<polygon points='30,${(i*60/9).toFixed(2)} 40,${(i*60/9+60/18).toFixed(2)} 30,${((i+1)*60/9).toFixed(2)}' fill='#fff'/>`).join(''),
bh:`<rect width='90' height='60' fill='#CE1126'/><rect width='30' height='60' fill='#fff'/>`+Array.from({length:5},(_,i)=>`<polygon points='30,${i*12} 40,${i*12+6} 30,${i*12+12}' fill='#fff'/>`).join(''),
mv:`<rect width='90' height='60' fill='#D21034'/><rect x='14' y='15' width='62' height='30' fill='#007E3A'/><circle cx='42' cy='30' r='9' fill='#fff'/><circle cx='46' cy='30' r='8' fill='#007E3A'/>`,
tz:`<rect width='90' height='60' fill='#1EB53A'/><polygon points='0,60 90,0 90,60' fill='#00A3DD'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='17' width='130' height='26' fill='#FCD116'/><rect x='-20' y='21' width='130' height='18' fill='#000'/></g>`,
et:fbands('h',['#078930','#FCDD09','#DA121A'])+`<circle cx='45' cy='30' r='14' fill='#0F47AF'/><polygon points='${fstar(45,30,8,3.2,5)}' fill='#FCDD09'/>`,
so:`<rect width='90' height='60' fill='#4189DD'/><polygon points='${fstar(45,30,13,5.2,5)}' fill='#fff'/>`,
ne:fbands('h',['#E05206','#fff','#0DB02B'])+`<circle cx='45' cy='30' r='7' fill='#E05206'/>`,
bj:`<rect width='90' height='60' fill='#FCD116'/><rect y='30' width='90' height='30' fill='#E8112D'/><rect width='30' height='60' fill='#008751'/>`,
gm:`<rect width='90' height='60' fill='#CE1126'/><rect y='19' width='90' height='3' fill='#fff'/><rect y='22' width='90' height='16' fill='#0C1C8C'/><rect y='38' width='90' height='3' fill='#fff'/><rect y='41' width='90' height='19' fill='#3A7728'/>`,
lr:Array.from({length:11},(_,i)=>`<rect y='${(i*60/11).toFixed(2)}' width='90' height='${(60/11+0.2).toFixed(2)}' fill='${i%2?'#fff':'#BF0A30'}'/>`).join('')+`<rect width='38' height='27.3' fill='#002868'/><polygon points='${fstar(19,13.6,8,3.2,5)}' fill='#fff'/>`,
mg:`<rect width='90' height='60' fill='#FC3D32'/><rect y='30' width='90' height='30' fill='#007E3A'/><rect width='30' height='60' fill='#fff'/>`,
mu:`<rect width='90' height='15' fill='#EA2839'/><rect y='15' width='90' height='15' fill='#1A206D'/><rect y='30' width='90' height='15' fill='#FFD500'/><rect y='45' width='90' height='15' fill='#00A551'/>`,
bw:`<rect width='90' height='60' fill='#6C9BD2'/><rect y='20' width='90' height='20' fill='#fff'/><rect y='23' width='90' height='14' fill='#000'/>`,
lv:`<rect width='90' height='60' fill='#9E3039'/><rect y='24' width='90' height='12' fill='#fff'/>`,
hn:`<rect width='90' height='60' fill='#0073CF'/><rect y='20' width='90' height='20' fill='#fff'/>`+[[45,25],[34,30],[56,30],[38,36],[52,36]].map(p=>`<polygon points='${fstar(p[0],p[1],3.2,1.3,5)}' fill='#0073CF'/>`).join(''),
jo:fbands('h',['#000','#fff','#007A3D'])+`<polygon points='0,0 32,30 0,60' fill='#CE1126'/><polygon points='${fstar(10,30,4.5,2,7)}' fill='#fff'/>`,
ly:fbands('h',['#E70013','#000','#239E46'])+`<circle cx='44' cy='30' r='9' fill='#fff'/><circle cx='47' cy='30' r='7.6' fill='#000'/><polygon points='${fstar(55,30,4.5,1.8,5)}' fill='#fff'/>`,
mr:`<rect width='90' height='60' fill='#00A95C'/><rect width='90' height='9' fill='#D01C1F'/><rect y='51' width='90' height='9' fill='#D01C1F'/><circle cx='45' cy='34' r='8.5' fill='#FFD100'/><circle cx='45' cy='30.5' r='7' fill='#00A95C'/><polygon points='${fstar(45,22,3.6,1.5,5)}' fill='#FFD100'/>`,
sy:fbands('h',['#CE1126','#fff','#000'])+`<polygon points='${fstar(34,30,4.5,1.8,5)}' fill='#007A3D'/><polygon points='${fstar(56,30,4.5,1.8,5)}' fill='#007A3D'/>`,
ve:fbands('h',['#FFCC00','#00247D','#CF142B'])+Array.from({length:8},(_,i)=>{const a=Math.PI*(1.11+0.11*i);return `<polygon points='${fstar(45+Math.cos(a)*15,42+Math.sin(a)*15,2.6,1.1,5)}' fill='#fff'/>`}).join(''),
rw:`<rect width='90' height='60' fill='#00A1DE'/><rect y='30' width='90' height='15' fill='#FAD201'/><rect y='45' width='90' height='15' fill='#20603D'/><circle cx='70' cy='15' r='6' fill='#E5BE01'/>`+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1='${(70+Math.cos(a)*7).toFixed(1)}' y1='${(15+Math.sin(a)*7).toFixed(1)}' x2='${(70+Math.cos(a)*10).toFixed(1)}' y2='${(15+Math.sin(a)*10).toFixed(1)}' stroke='#E5BE01' stroke-width='1.3'/>`}).join(''),
cd:`<rect width='90' height='60' fill='#007FFF'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='16' width='130' height='28' fill='#F7D618'/><rect x='-20' y='20' width='130' height='20' fill='#CE1021'/></g><polygon points='${fstar(16,14,9,3.6,5)}' fill='#F7D618'/>`,
cg:`<rect width='90' height='60' fill='#009543'/><polygon points='0,60 90,0 90,60' fill='#DC241F'/><g transform='rotate(-33.69 45 30)'><rect x='-20' y='23' width='130' height='14' fill='#FBDE4A'/></g>`,
tg:Array.from({length:5},(_,i)=>`<rect y='${i*12}' width='90' height='12.2' fill='${i%2?'#FFCE00':'#006A4E'}'/>`).join('')+`<rect width='34' height='36' fill='#D21034'/><polygon points='${fstar(17,18,7,2.8,5)}' fill='#fff'/>`,
cf:`<rect width='90' height='15' fill='#003082'/><rect y='15' width='90' height='15' fill='#fff'/><rect y='30' width='90' height='15' fill='#289728'/><rect y='45' width='90' height='15' fill='#FFCE00'/><rect x='33' width='18' height='60' fill='#D21034'/><polygon points='${fstar(12,12,6,2.4,5)}' fill='#FFCE00'/>`,
gw:`<rect width='90' height='60' fill='#FCD116'/><rect y='30' width='90' height='30' fill='#009E49'/><rect width='30' height='60' fill='#CE1126'/><polygon points='${fstar(15,30,8,3.2,5)}' fill='#000'/>`,
st:`<rect width='90' height='20' fill='#12AD2B'/><rect y='20' width='90' height='20' fill='#FFCE00'/><rect y='40' width='90' height='20' fill='#12AD2B'/><rect width='22' height='60' fill='#D21034'/><polygon points='${fstar(40,30,4,1.6,5)}' fill='#000'/><polygon points='${fstar(52,30,4,1.6,5)}' fill='#000'/>`,
km:`<rect width='90' height='15' fill='#FFC61E'/><rect y='15' width='90' height='15' fill='#fff'/><rect y='30' width='90' height='15' fill='#CE1126'/><rect y='45' width='90' height='15' fill='#3A75C4'/><polygon points='0,0 46,30 0,60' fill='#3D8E33'/><circle cx='15' cy='30' r='7' fill='#fff'/><circle cx='18.2' cy='30' r='5.9' fill='#3D8E33'/>`+Array.from({length:4},(_,i)=>`<polygon points='${fstar(28,19+i*6,2.4,1,5)}' fill='#fff'/>`).join(''),
dj:`<rect width='90' height='30' fill='#6AB2E7'/><rect y='30' width='90' height='30' fill='#12AD2B'/><polygon points='0,0 44,30 0,60' fill='#fff'/><polygon points='${fstar(15,30,7,3,5)}' fill='#D7141A'/>`
});

/* أسئلة إضافية لمليونير اللعبة (سكربت المنشور) */
/* تُضاف لمفاتيح MIL_EXTRA الموجودة بدل ما تستبدلها */
(function(){var Q={"general":[{"q":"ما هي عاصمة مصر؟","a":["الإسكندرية","القاهرة","الجيزة","طنطا"],"c":1,"d":1},{"q":"ما هو الفيتامين الذي يصنعه الجسم بمساعدة أشعة الشمس؟","a":["فيتامين أ","فيتامين سي","فيتامين د","فيتامين ب12"],"c":2,"d":1},{"q":"ما هو أصلب معدن طبيعي؟","a":["الحديد","الكوارتز","الألماس","الذهب"],"c":2,"d":1},{"q":"كم عدد الغرف في قلب الإنسان؟","a":["2","4","3","5"],"c":1,"d":1},{"q":"أي كوكب يُعرف بحلقاته الواضحة حوله؟","a":["المشتري","نبتون","زحل","أورانوس"],"c":2,"d":1},{"q":"ما هو أطول برج في العالم؟","a":["برج إيفل","برج شنغهاي","برج خليفة","أبراج الكويت"],"c":2,"d":1},{"q":"من صاحب نظرية النسبية؟","a":["نيوتن","جاليليو","داروين","أينشتاين"],"c":3,"d":1},{"q":"ما هي أطول سورة في القرآن الكريم؟","a":["آل عمران","البقرة","النساء","الكهف"],"c":1,"d":1},{"q":"كم عدد سور القرآن الكريم؟","a":["112","116","114","120"],"c":2,"d":1},{"q":"كم عدد حروف اللغة العربية؟","a":["26","28","29","30"],"c":1,"d":1},{"q":"ما هي العملة الرسمية في مصر؟","a":["الريال","الجنيه المصري","الدينار","الدرهم"],"c":1,"d":1},{"q":"ما هو الحيوان الذي ينام واقفًا؟","a":["القط","الكلب","الحصان","الأسد"],"c":2,"d":1},{"q":"كم عدد أذرع الأخطبوط؟","a":["6","10","12","8"],"c":3,"d":1},{"q":"ما هو أكبر حيوان بري؟","a":["وحيد القرن","الفيل الأفريقي","الزرافة","الجاموس"],"c":1,"d":1},{"q":"ما هي المادة الأساسية في صناعة الزجاج؟","a":["الطين","الحجر الجيري","الرمل","الملح"],"c":2,"d":1},{"q":"ما هو أصغر كوكب في المجموعة الشمسية؟","a":["المريخ","الزهرة","الأرض","عطارد"],"c":3,"d":1},{"q":"ما هي العملة الموحدة لمعظم دول الاتحاد الأوروبي؟","a":["الدولار","اليورو","الجنيه الإسترليني","الفرنك"],"c":1,"d":1},{"q":"ما هو الرمز الكيميائي للماء؟","a":["CO2","O2","H2O","NaCl"],"c":2,"d":1},{"q":"كم عدد أضلاع الشكل الثماني؟","a":["6","8","10","12"],"c":1,"d":1},{"q":"ما هي نتيجة 7 × 8؟","a":["54","56","58","64"],"c":1,"d":1},{"q":"كم مجموع زوايا المثلث بالدرجات؟","a":["90","180","270","360"],"c":1,"d":1},{"q":"كم عدد درجات الدائرة الكاملة؟","a":["180","270","360","400"],"c":2,"d":1},{"q":"من مؤسس شركة أبل؟","a":["بيل جيتس","مارك زوكربيرغ","ستيف جوبز","إيلون ماسك"],"c":2,"d":1},{"q":"من مؤسس فيسبوك؟","a":["إيلون ماسك","مارك زوكربيرغ","جاك دورسي","بيل جيتس"],"c":1,"d":1},{"q":"ما هو الحيوان الذي يُلقب بملك الغابة؟","a":["النمر","الفيل","الأسد","الذئب"],"c":2,"d":1},{"q":"ما هو الغاز الذي يُستخدم في البالونات ليجعلها تطير؟","a":["الهيدروجين","الهيليوم","الأكسجين","النيتروجين"],"c":1,"d":1},{"q":"ما هو أطول عظم في جسم الإنسان؟","a":["عظم الساق","عظم العضد","عظم الفخذ","عظم الترقوة"],"c":2,"d":2},{"q":"كم عدد أسنان الإنسان البالغ؟","a":["28","30","36","32"],"c":3,"d":2},{"q":"ما هو العضو الذي يفرز الأنسولين؟","a":["الكبد","البنكرياس","الكلية","الطحال"],"c":1,"d":2},{"q":"ما هو المعدن السائل في درجة حرارة الغرفة؟","a":["الرصاص","الزئبق","الألومنيوم","القصدير"],"c":1,"d":2},{"q":"ما هو الرمز الكيميائي للحديد؟","a":["Fe","F","Ir","Hd"],"c":0,"d":2},{"q":"كم يستغرق ضوء الشمس للوصول إلى الأرض؟","a":["8 ثوان","8 ساعات","8 دقائق","80 دقيقة"],"c":2,"d":2},{"q":"من أول إنسان صعد إلى الفضاء؟","a":["نيل أرمسترونج","يوري غاغارين","جون جلين","بز ألدرين"],"c":1,"d":2},{"q":"من اكتشف البنسلين؟","a":["لويس باستور","ألكسندر فلمنغ","روبرت كوخ","إدوارد جينر"],"c":1,"d":2},{"q":"من مؤلف رواية «الحرافيش»؟","a":["يوسف إدريس","إحسان عبد القدوس","نجيب محفوظ","توفيق الحكيم"],"c":2,"d":2},{"q":"ما هو أكبر مسجد في العالم؟","a":["المسجد النبوي","المسجد الأزرق","المسجد الحرام","مسجد الحسن الثاني"],"c":2,"d":2},{"q":"ما هي أكبر دولة عربية من حيث عدد السكان؟","a":["السعودية","الجزائر","العراق","مصر"],"c":3,"d":2},{"q":"ما هو الطائر الأسرع في العالم؟","a":["النسر","الشاهين","السنونو","البومة"],"c":1,"d":2},{"q":"كم عدد عيون العنكبوت؟","a":["4","8","6","2"],"c":1,"d":2},{"q":"ما هو الجهاز الذي يقيس قوة الزلازل؟","a":["البارومتر","مقياس ريشتر","الترمومتر","الهيجرومتر"],"c":1,"d":2},{"q":"ما هي وحدة قياس القوة؟","a":["الجول","الواط","النيوتن","الأمبير"],"c":2,"d":2},{"q":"ما هي وحدة قياس شدة التيار الكهربائي؟","a":["الأمبير","الفولت","الواط","الأوم"],"c":0,"d":2},{"q":"ما هو المعدن المستخدم في صناعة الأسلاك الكهربائية؟","a":["الحديد","النحاس","الرصاص","الزنك"],"c":1,"d":2},{"q":"من اخترع الطائرة؟","a":["توماس إديسون","الأخوان رايت","جراهام بيل","هنري فورد"],"c":1,"d":2},{"q":"من أول من وصل إلى القارة الأمريكية من الأوروبيين؟","a":["ماجلان","كريستوفر كولومبوس","فاسكو دا جاما","ماركو بولو"],"c":1,"d":2},{"q":"من قاد أول رحلة طافت حول الأرض بحرًا؟","a":["كولومبوس","فاسكو دا جاما","ماجلان","الكابتن كوك"],"c":2,"d":2},{"q":"في أي عام بدأت الحرب العالمية الأولى؟","a":["1912","1914","1918","1920"],"c":1,"d":2},{"q":"في أي عام انتهت الحرب العالمية الثانية؟","a":["1939","1943","1945","1949"],"c":2,"d":2},{"q":"في أي عام تأممت مصر قناة السويس؟","a":["1948","1956","1967","1973"],"c":1,"d":2},{"q":"في أي مدينة يقع مقر الأمم المتحدة؟","a":["جنيف","نيويورك","باريس","فيينا"],"c":1,"d":2},{"q":"ما هو الرمز الكيميائي لملح الطعام؟","a":["NaCl","KCl","CaCO3","H2SO4"],"c":0,"d":2},{"q":"ما هو العضو الذي ينقي الدم من السموم؟","a":["الكلية","الكبد","الطحال","البنكرياس"],"c":1,"d":2},{"q":"أي من هذه الأعداد عدد أولي؟","a":["15","21","17","27"],"c":2,"d":2},{"q":"من صاحب نظرية التطور؟","a":["مندل","داروين","باستور","لامارك"],"c":1,"d":2},{"q":"ما هو أكبر كوكب في المجموعة الشمسية بعد المشتري؟","a":["زحل","نبتون","أورانوس","الأرض"],"c":0,"d":2},{"q":"ما هو المعدن الأكثر استخدامًا في بطاريات الهواتف القابلة للشحن؟","a":["الحديد","الليثيوم","النحاس","الزنك"],"c":1,"d":2},{"q":"في أي مدينة يقع هرم خوفو؟","a":["الأقصر","الجيزة","أسوان","سقارة"],"c":1,"d":2},{"q":"في أي مدينة يقع السد العالي؟","a":["الأقصر","أسوان","قنا","إدفو"],"c":1,"d":2},{"q":"ما هو أكبر إنجاز طبي ارتبط باسم ألكسندر فلمنغ؟","a":["لقاح شلل الأطفال","اكتشاف البنسلين","أول عملية قلب مفتوح","اكتشاف فيتامين سي"],"c":1,"d":2},{"q":"ما هو أصغر عظم في جسم الإنسان؟","a":["عظمة الركاب","عظمة الترقوة","عظمة الكعبرة","عظمة السلامية"],"c":0,"d":3},{"q":"ما هو العنصر الأكثر وفرة في القشرة الأرضية؟","a":["السيليكون","الحديد","الأكسجين","الألومنيوم"],"c":2,"d":3},{"q":"ما هو الكوكب الأكثر حرارة في المجموعة الشمسية؟","a":["عطارد","الزهرة","المريخ","المشتري"],"c":1,"d":3},{"q":"في أي مدينة يقع المسجد الأزرق؟","a":["القاهرة","إسطنبول","دلهي","سمرقند"],"c":1,"d":3},{"q":"من رسم سقف كنيسة سيستينا؟","a":["ليوناردو دا فينشي","مايكل أنجلو","رافائيل","بوتيتشيلي"],"c":1,"d":3},{"q":"في أي عام فاز نجيب محفوظ بجائزة نوبل في الأدب؟","a":["1978","1988","1994","2002"],"c":1,"d":3},{"q":"من نقل كتاب «كليلة ودمنة» إلى العربية؟","a":["الجاحظ","ابن خلدون","ابن المقفع","الأصمعي"],"c":2,"d":3},{"q":"ما هو أعمق بحيرة في العالم؟","a":["بحيرة فيكتوريا","بحيرة بايكال","بحيرة سوبيريور","البحر الميت"],"c":1,"d":3},{"q":"ما هو أكبر زاحف في العالم؟","a":["الأناكوندا","التنين الكومودو","تمساح المياه المالحة","السلحفاة العملاقة"],"c":2,"d":3},{"q":"أي حيوان لديه أطول فترة حمل؟","a":["الحوت","الفيل","الزرافة","وحيد القرن"],"c":1,"d":3},{"q":"كم عدد قلوب الأخطبوط؟","a":["1","2","3","4"],"c":2,"d":3},{"q":"أي كوكب يمتلك أكبر عدد من الأقمار؟","a":["المشتري","زحل","أورانوس","نبتون"],"c":1,"d":3},{"q":"ما هو أقرب نجم إلى الأرض؟","a":["الشمس","بروكسيما سنتوري","سيريوس","نجم القطب"],"c":0,"d":3},{"q":"ما هي أكبر صحراء في العالم إذا حسبنا الصحاري الباردة أيضًا؟","a":["الصحراء الكبرى","القارة القطبية الجنوبية","صحراء جوبي","صحراء كالاهاري"],"c":1,"d":3},{"q":"في أي قارة تقع صحراء أتاكاما؟","a":["أفريقيا","آسيا","أمريكا الجنوبية","أستراليا"],"c":2,"d":3},{"q":"من أول رئيس لمصر بعد ثورة 1952؟","a":["جمال عبد الناصر","محمد نجيب","أنور السادات","حسني مبارك"],"c":1,"d":3},{"q":"كم عدد الدول الأعضاء في جامعة الدول العربية؟","a":["18","20","22","24"],"c":2,"d":3},{"q":"ما هو أكبر بركان نشط في العالم؟","a":["إتنا","فيزوف","مونا لوا","كراكاتوا"],"c":2,"d":3},{"q":"أي دولة تمتلك أكبر عدد من البراكين النشطة؟","a":["اليابان","إندونيسيا","إيطاليا","أيسلندا"],"c":1,"d":3},{"q":"كم عدد اللغات الرسمية في الأمم المتحدة؟","a":["4","5","6","8"],"c":2,"d":3},{"q":"ما هي فصيلة الدم التي تُعد المانح العام؟","a":["A موجب","AB موجب","B سالب","O سالب"],"c":3,"d":3},{"q":"ما هو الاسم القديم لمدينة إسطنبول؟","a":["بيزنطة","أثينا","أنطاكية","الإسكندرية"],"c":0,"d":3},{"q":"ما هي أقدم جامعة ما زالت تعمل في العالم؟","a":["جامعة القرويين","جامعة الأزهر","جامعة بولونيا","جامعة أكسفورد"],"c":0,"d":3}],"football":[{"q":"ما معنى «هاتريك» في كرة القدم؟","a":["3 أهداف في مباراة واحدة","هدفان في المباراة","3 تمريرات حاسمة","3 بطاقات صفراء"],"c":0,"d":1},{"q":"ماذا تعني البطاقة الحمراء في كرة القدم؟","a":["إنذار للاعب","طرد اللاعب من المباراة","تبديل اللاعب","احتساب هدف"],"c":1,"d":1},{"q":"ما هي البطولة القارية للأندية في أوروبا؟","a":["كأس العالم للأندية","دوري أبطال أوروبا","الدوري الأوروبي","كأس السوبر الأوروبي"],"c":1,"d":1},{"q":"ما هي البطولة القارية للأندية في أفريقيا؟","a":["دوري أبطال أفريقيا","كأس الكونفدرالية","كأس الأمم الأفريقية","الدوري الأفريقي"],"c":0,"d":1},{"q":"ما هي جائزة «الكرة الذهبية»؟","a":["جائزة أفضل لاعب","جائزة أفضل مدرب","جائزة أفضل حارس","جائزة أفضل هدف"],"c":0,"d":1},{"q":"من الجهة التي تنظم كأس العالم لكرة القدم؟","a":["الفيفا","الاتحاد الأوروبي","اللجنة الأولمبية","الاتحاد الأفريقي"],"c":0,"d":1},{"q":"كل كم سنة تُقام كأس العالم لكرة القدم؟","a":["سنتان","3 سنوات","4 سنوات","5 سنوات"],"c":2,"d":1},{"q":"ما هي البطولة الأوروبية للمنتخبات؟","a":["كوبا أمريكا","اليورو","كأس آسيا","كأس القارات"],"c":1,"d":1},{"q":"أي منتخب يُلقب بـ«الفراعنة»؟","a":["المغرب","تونس","مصر","الجزائر"],"c":2,"d":1},{"q":"أي منتخب يُلقب بـ«نسور قرطاج»؟","a":["تونس","مصر","المغرب","ليبيا"],"c":0,"d":1},{"q":"أي منتخب يُلقب بـ«أسود الأطلس»؟","a":["الجزائر","المغرب","السنغال","الكاميرون"],"c":1,"d":1},{"q":"من اللاعب المصري الذي لعب لنادي ليفربول؟","a":["محمد صلاح","محمد أبو تريكة","أحمد حسن","عمرو زكي"],"c":0,"d":1},{"q":"في أي مدينة يلعب نادي ريال مدريد؟","a":["برشلونة","مدريد","إشبيلية","فالنسيا"],"c":1,"d":1},{"q":"في أي دولة يلعب نادي بايرن ميونخ؟","a":["النمسا","سويسرا","ألمانيا","هولندا"],"c":2,"d":1},{"q":"في أي دولة يلعب نادي باريس سان جيرمان؟","a":["بلجيكا","فرنسا","إيطاليا","البرتغال"],"c":1,"d":1},{"q":"من هو زين الدين زيدان؟","a":["لاعب ومدرب فرنسي","لاعب برازيلي","حارس إيطالي","مدرب ألماني"],"c":0,"d":1},{"q":"من اللاعب النرويجي الذي يلعب لمانشستر سيتي؟","a":["إيرلينج هالاند","مارتن أوديغارد","ألكسندر إيزاك","راسموس هويلوند"],"c":0,"d":1},{"q":"ما معنى «أوفسايد» في كرة القدم؟","a":["التسلل","التمرير","العرضية","الركلة الركنية"],"c":0,"d":1},{"q":"أي قارة تُمثلها بطولة كوبا أمريكا؟","a":["أوروبا","أمريكا الجنوبية","أفريقيا","آسيا"],"c":1,"d":1},{"q":"ما اسم بطولة المنتخبات في قارة آسيا؟","a":["كأس آسيا","كأس الخليج","كأس أوقيانوسيا","كأس آسيا للأندية"],"c":0,"d":1},{"q":"كم يبعد نقطة الجزاء عن المرمى؟","a":["9 أمتار","10 أمتار","11 مترًا","12 مترًا"],"c":2,"d":2},{"q":"كم عدد أشواط الوقت الإضافي في كرة القدم؟","a":["شوط واحد","شوطان","ثلاثة أشواط","أربعة أشواط"],"c":1,"d":2},{"q":"ما معنى أن يخرج الفريق بـ«شباك نظيفة»؟","a":["لم يستقبل أي هدف","لم يسجل أي هدف","تعادل سلبي","فاز بثلاثية"],"c":0,"d":2},{"q":"أي بطولة تُعد أقدم مسابقة كرة قدم في العالم؟","a":["كأس الاتحاد الإنجليزي","دوري أبطال أوروبا","كأس العالم","الدوري الإسباني"],"c":0,"d":2},{"q":"ما اسم الملعب الذي يلعب عليه ناديا ميلان وإنتر؟","a":["سان سيرو","الملعب الأولمبي","ديلي أليانز","ملعب مارادونا"],"c":0,"d":2},{"q":"في أي دولة يلعب نادي أياكس؟","a":["بلجيكا","هولندا","ألمانيا","الدنمارك"],"c":1,"d":2},{"q":"في أي دولة يلعب نادي بنفيكا؟","a":["إسبانيا","البرتغال","البرازيل","إيطاليا"],"c":1,"d":2},{"q":"في أي دولة يلعب نادي غلطة سراي؟","a":["اليونان","تركيا","مصر","قبرص"],"c":1,"d":2},{"q":"أي نادٍ يُلقب بـ«البلوز»؟","a":["تشيلسي","مانشستر سيتي","إيفرتون","توتنهام"],"c":0,"d":2},{"q":"أي نادٍ يُلقب بـ«الريدز»؟","a":["مانشستر يونايتد","ليفربول","أرسنال","نيوكاسل"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الأسود غير المروضة»؟","a":["نيجيريا","الكاميرون","غانا","السنغال"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الديوك»؟","a":["إيطاليا","فرنسا","بلجيكا","إنجلترا"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«السامبا»؟","a":["الأرجنتين","البرازيل","أوروغواي","كولومبيا"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«الأزوري»؟","a":["إسبانيا","إيطاليا","ألمانيا","البرتغال"],"c":1,"d":2},{"q":"أي منتخب يُلقب بـ«لا روخا»؟","a":["إسبانيا","المكسيك","تشيلي","البرتغال"],"c":0,"d":2},{"q":"أي منتخب يُلقب بـ«الصقور الخضر»؟","a":["الإمارات","السعودية","قطر","الكويت"],"c":1,"d":2},{"q":"من اللاعب المصري الملقب بـ«ميدو»؟","a":["أحمد حسام","عمرو زكي","محمد بركات","حسام غالي"],"c":0,"d":2},{"q":"من اللاعب البرازيلي الملقب بـ«الظاهرة»؟","a":["رونالدينيو","رونالدو","ريفالدو","روماريو"],"c":1,"d":2},{"q":"من اللاعب الفرنسي الذي انتقل إلى ريال مدريد عام 2024؟","a":["أنطوان جريزمان","كيليان مبابي","عثمان ديمبيلي","أوليفيه جيرو"],"c":1,"d":2},{"q":"من اللاعب البرازيلي الذي لعب لبرشلونة ثم لباريس سان جيرمان؟","a":["نيمار","فينيسيوس جونيور","رودريغو","فيليبي كوتينيو"],"c":0,"d":2},{"q":"أي نادٍ فاز بالدوري الإنجليزي الممتاز موسم 2023-2024؟","a":["أرسنال","ليفربول","مانشستر سيتي","تشيلسي"],"c":2,"d":2},{"q":"أي نادٍ فاز بالدوري الإسباني موسم 2023-2024؟","a":["برشلونة","ريال مدريد","أتلتيكو مدريد","جيرونا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس أوروبا (يورو) 2024؟","a":["إنجلترا","إسبانيا","فرنسا","ألمانيا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 2014؟","a":["جنوب أفريقيا","البرازيل","روسيا","ألمانيا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 1994؟","a":["المكسيك","الولايات المتحدة","إيطاليا","فرنسا"],"c":1,"d":2},{"q":"أي دولة استضافت كأس العالم 1998؟","a":["إيطاليا","فرنسا","بلجيكا","إسبانيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 2006؟","a":["فرنسا","إيطاليا","البرازيل","ألمانيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 2002؟","a":["ألمانيا","البرازيل","الأرجنتين","تركيا"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس العالم 1986؟","a":["ألمانيا","الأرجنتين","إيطاليا","البرازيل"],"c":1,"d":2},{"q":"كم عدد أندية الدوري الإنجليزي الممتاز؟","a":["18","20","22","24"],"c":1,"d":2},{"q":"أي نادٍ سعودي يُلقب بـ«الزعيم»؟","a":["النصر","الهلال","الاتحاد","الأهلي"],"c":1,"d":2},{"q":"أي نادٍ مصري يُلقب بـ«القلعة البيضاء»؟","a":["الأهلي","الزمالك","الإسماعيلي","المصري"],"c":1,"d":2},{"q":"كم عدد المنتخبات التي شاركت في كأس العالم 2022؟","a":["24","32","36","48"],"c":1,"d":2},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2010؟","a":["غانا","مصر","الجزائر","نيجيريا"],"c":1,"d":2},{"q":"من هو أكثر لاعب مشاركة مع المنتخب المصري؟","a":["أحمد حسن","حسام حسن","وائل جمعة","عصام الحضري"],"c":0,"d":2},{"q":"من اللاعب المصري الملقب بـ«الساحر»؟","a":["محمد أبو تريكة","محمد بركات","أحمد حسن","حسام غالي"],"c":0,"d":2},{"q":"أي نادٍ يُلقب بـ«الميرينغي»؟","a":["برشلونة","ريال مدريد","أتلتيكو مدريد","إشبيلية"],"c":1,"d":3},{"q":"أي نادٍ يُلقب بـ«البيانكونيري»؟","a":["ميلان","إنتر","يوفنتوس","روما"],"c":2,"d":3},{"q":"أي منتخب يُلقب بـ«المانشافت»؟","a":["النمسا","ألمانيا","سويسرا","هولندا"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2018؟","a":["كريستيانو رونالدو","لوكا مودريتش","أنطوان جريزمان","محمد صلاح"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2022؟","a":["ليونيل ميسي","كريم بنزيمة","كيليان مبابي","إيرلينج هالاند"],"c":1,"d":3},{"q":"أي لاعب فاز بالكرة الذهبية عام 2024؟","a":["فينيسيوس جونيور","رودري","جود بيلينغهام","إيرلينج هالاند"],"c":1,"d":3},{"q":"أي منتخب فاز بكوبا أمريكا 2024؟","a":["البرازيل","الأرجنتين","كولومبيا","أوروغواي"],"c":1,"d":3},{"q":"أي منتخب فاز بيورو 2020 التي أُقيمت عام 2021؟","a":["إنجلترا","إيطاليا","إسبانيا","الدنمارك"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2021 التي أُقيمت عام 2022؟","a":["مصر","السنغال","الجزائر","الكاميرون"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس أمم أفريقيا 2019؟","a":["السنغال","الجزائر","نيجيريا","تونس"],"c":1,"d":3},{"q":"أي دولتين استضافتا كأس العالم 2002؟","a":["اليابان وكوريا الجنوبية","الصين واليابان","ألمانيا وفرنسا","كوريا الشمالية واليابان"],"c":0,"d":3},{"q":"أي منتخب فاز بأول كأس عالم عام 1930؟","a":["البرازيل","أوروغواي","الأرجنتين","إيطاليا"],"c":1,"d":3},{"q":"أي منتخب فاز بأول كأس أوروبا للمنتخبات عام 1960؟","a":["ألمانيا","الاتحاد السوفيتي","إيطاليا","إسبانيا"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 1966؟","a":["ألمانيا","إنجلترا","البرازيل","البرتغال"],"c":1,"d":3},{"q":"أي منتخب فاز بكأس العالم 1990؟","a":["الأرجنتين","ألمانيا الغربية","إيطاليا","البرازيل"],"c":1,"d":3},{"q":"أي نادٍ فاز بدوري أبطال أفريقيا عام 2024؟","a":["الزمالك","الأهلي","الترجي","الوداد"],"c":1,"d":3},{"q":"أي نادٍ مصري يُلقب بـ«الدراويش»؟","a":["الإسماعيلي","المصري","الاتحاد السكندري","إنبي"],"c":0,"d":3},{"q":"من طُرد في نهائي كأس العالم 2006؟","a":["زين الدين زيدان","فابيو كانافارو","تيري هنري","أندريا بيرلو"],"c":0,"d":3},{"q":"من اللاعب الملقب بـ«الملك» في كرة القدم؟","a":["بيليه","مارادونا","يوهان كرويف","فرانتس بكنباور"],"c":0,"d":3},{"q":"أي منتخب فاز بكأس العالم 1950؟","a":["البرازيل","أوروغواي","إيطاليا","السويد"],"c":1,"d":3},{"q":"أي منتخب أفريقي وصل إلى نصف نهائي كأس العالم 2022؟","a":["السنغال","المغرب","غانا","الكاميرون"],"c":1,"d":3}],"flags":[{"q":"خمّن الدولة من العلم","a":["روسيا","أوكرانيا","بولندا","التشيك"],"c":0,"d":1,"flag":"ru"},{"q":"خمّن الدولة من العلم","a":["ليتوانيا","بلغاريا","إستونيا","ألمانيا"],"c":1,"d":2,"flag":"bg"},{"q":"خمّن الدولة من العلم","a":["بولندا","إندونيسيا","هنغاريا","النمسا"],"c":2,"d":1,"flag":"hu"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","رومانيا","الغابون","ليتوانيا"],"c":3,"d":2,"flag":"lt"},{"q":"خمّن الدولة من العلم","a":["إستونيا","بوتسوانا","الأرجنتين","غامبيا"],"c":0,"d":2,"flag":"ee"},{"q":"خمّن الدولة من العلم","a":["لاتفيا","النمسا","بيرو","بولندا"],"c":1,"d":1,"flag":"at"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","ليتوانيا","أرمينيا","رومانيا"],"c":2,"d":2,"flag":"am"},{"q":"خمّن الدولة من العلم","a":["فنزويلا","بيرو","بوليفيا","كولومبيا"],"c":3,"d":1,"flag":"co"},{"q":"خمّن الدولة من العلم","a":["اليمن","ليبيا","لبنان","الأردن"],"c":0,"d":1,"flag":"ye"},{"q":"خمّن الدولة من العلم","a":["الإمارات","السودان","الكويت","فلسطين"],"c":1,"d":1,"flag":"sd"},{"q":"خمّن الدولة من العلم","a":["النمسا","المجر","لوكسمبورغ","بلغاريا"],"c":2,"d":2,"flag":"lu"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","فنزويلا","بيرو","بوليفيا"],"c":3,"d":2,"flag":"bo"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","الكاميرون","مالي"],"c":0,"d":1,"flag":"gh"},{"q":"خمّن الدولة من العلم","a":["النيجر","بوركينا فاسو","السنغال","غينيا"],"c":1,"d":2,"flag":"bf"},{"q":"خمّن الدولة من العلم","a":["بولندا","سنغافورة","إندونيسيا","تايلاند"],"c":2,"d":2,"flag":"id"},{"q":"خمّن الدولة من العلم","a":["السويد","فنلندا","إستونيا","أوكرانيا"],"c":3,"d":1,"flag":"ua"},{"q":"خمّن الدولة من العلم","a":["كوستاريكا","تايلاند","هولندا","كوريا الشمالية"],"c":0,"d":2,"flag":"cr"},{"q":"خمّن الدولة من العلم","a":["كوستاريكا","تايلاند","هولندا","لوكسمبورغ"],"c":1,"d":1,"flag":"th"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","ميانمار","الكاميرون"],"c":2,"d":2,"flag":"mm"},{"q":"خمّن الدولة من العلم","a":["إندونيسيا","ماليزيا","تايلاند","سنغافورة"],"c":3,"d":2,"flag":"sg"},{"q":"خمّن الدولة من العلم","a":["سيراليون","بوتسوانا","إستونيا","الغابون"],"c":0,"d":2,"flag":"sl"},{"q":"خمّن الدولة من العلم","a":["ليتوانيا","الغابون","الكونغو","سيراليون"],"c":1,"d":2,"flag":"ga"},{"q":"خمّن الدولة من العلم","a":["بلجيكا","إيطاليا","رومانيا","أيرلندا"],"c":2,"d":1,"flag":"ro"},{"q":"خمّن الدولة من العلم","a":["بيرو","النمسا","إيطاليا","نيجيريا"],"c":3,"d":1,"flag":"ng"},{"q":"خمّن الدولة من العلم","a":["بيرو","بولندا","إندونيسيا","مالطا"],"c":0,"d":1,"flag":"pe"},{"q":"خمّن الدولة من العلم","a":["أيرلندا","ساحل العاج","إيطاليا","الهند"],"c":1,"d":3,"flag":"ci"},{"q":"خمّن الدولة من العلم","a":["مالي","السنغال","غينيا","الكاميرون"],"c":2,"d":2,"flag":"gn"},{"q":"خمّن الدولة من العلم","a":["غينيا","السنغال","بوركينا فاسو","مالي"],"c":3,"d":2,"flag":"ml"},{"q":"خمّن الدولة من العلم","a":["السنغال","مالي","الكاميرون","غانا"],"c":0,"d":2,"flag":"sn"},{"q":"خمّن الدولة من العلم","a":["السنغال","الكاميرون","مالي","غينيا"],"c":1,"d":2,"flag":"cm"},{"q":"خمّن الدولة من العلم","a":["بيرو","إندونيسيا","مالطا","بولندا"],"c":2,"d":2,"flag":"mt"},{"q":"خمّن الدولة من العلم","a":["ألمانيا","رومانيا","إيطاليا","بلجيكا"],"c":3,"d":1,"flag":"be"},{"q":"خمّن الدولة من العلم","a":["الدنمارك","النرويج","السويد","فنلندا"],"c":0,"d":1,"flag":"dk"},{"q":"خمّن الدولة من العلم","a":["الدنمارك","النرويج","آيسلندا","السويد"],"c":1,"d":2,"flag":"no"},{"q":"خمّن الدولة من العلم","a":["النرويج","الدنمارك","آيسلندا","فنلندا"],"c":2,"d":2,"flag":"is"},{"q":"خمّن الدولة من العلم","a":["سويسرا","الدنمارك","اليونان","جورجيا"],"c":3,"d":2,"flag":"ge"},{"q":"خمّن الدولة من العلم","a":["اليونان","الأرجنتين","أوروغواي","فنلندا"],"c":0,"d":1,"flag":"gr"},{"q":"خمّن الدولة من العلم","a":["الفلبين","التشيك","كوبا","سلوفاكيا"],"c":1,"d":2,"flag":"cz"},{"q":"خمّن الدولة من العلم","a":["كوبا","بورتوريكو","تشيلي","بنما"],"c":2,"d":2,"flag":"cl"},{"q":"خمّن الدولة من العلم","a":["تشيلي","بورتوريكو","بنما","كوبا"],"c":3,"d":2,"flag":"cu"},{"q":"خمّن الدولة من العلم","a":["بنما","كوبا","تشيلي","الدومينيكان"],"c":0,"d":3,"flag":"pa"},{"q":"خمّن الدولة من العلم","a":["جنوب أفريقيا","جامايكا","تنزانيا","الكونغو"],"c":1,"d":3,"flag":"jm"},{"q":"خمّن الدولة من العلم","a":["الصين","تركيا","فيتنام","تونس"],"c":2,"d":1,"flag":"vn"},{"q":"خمّن الدولة من العلم","a":["فيتنام","تركيا","المغرب","الصين"],"c":3,"d":1,"flag":"cn"},{"q":"خمّن الدولة من العلم","a":["تونس","تركيا","الجزائر","سنغافورة"],"c":0,"d":2,"flag":"tn"},{"q":"خمّن الدولة من العلم","a":["تونس","الجزائر","باكستان","تركيا"],"c":1,"d":2,"flag":"dz"},{"q":"خمّن الدولة من العلم","a":["البحرين","الإمارات","قطر","الكويت"],"c":2,"d":3,"flag":"qa"},{"q":"خمّن الدولة من العلم","a":["قطر","عُمان","الأردن","البحرين"],"c":3,"d":3,"flag":"bh"},{"q":"خمّن الدولة من العلم","a":["المالديف","بنغلاديش","باكستان","سنغافورة"],"c":0,"d":3,"flag":"mv"},{"q":"خمّن الدولة من العلم","a":["جامايكا","تنزانيا","الكونغو","ناميبيا"],"c":1,"d":3,"flag":"tz"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","إثيوبيا","الكاميرون"],"c":2,"d":3,"flag":"et"},{"q":"خمّن الدولة من العلم","a":["فيتنام","تركيا","المالديف","الصومال"],"c":3,"d":2,"flag":"so"},{"q":"خمّن الدولة من العلم","a":["النيجر","الهند","أيرلندا","ساحل العاج"],"c":0,"d":3,"flag":"ne"},{"q":"خمّن الدولة من العلم","a":["إثيوبيا","بنين","مالي","غينيا"],"c":1,"d":3,"flag":"bj"},{"q":"خمّن الدولة من العلم","a":["بوتسوانا","سيراليون","غامبيا","الغابون"],"c":2,"d":3,"flag":"gm"},{"q":"خمّن الدولة من العلم","a":["الولايات المتحدة","ماليزيا","بورتوريكو","ليبيريا"],"c":3,"d":3,"flag":"lr"},{"q":"خمّن الدولة من العلم","a":["مدغشقر","فرنسا","إيطاليا","أيرلندا"],"c":0,"d":2,"flag":"mg"},{"q":"خمّن الدولة من العلم","a":["بوتسوانا","موريشيوس","غامبيا","الغابون"],"c":1,"d":3,"flag":"mu"},{"q":"خمّن الدولة من العلم","a":["إستونيا","الأرجنتين","بوتسوانا","الصومال"],"c":2,"d":3,"flag":"bw"},{"q":"خمّن الدولة من العلم","a":["النمسا","بيرو","المجر","لاتفيا"],"c":3,"d":3,"flag":"lv"},{"q":"خمّن الدولة من العلم","a":["هندوراس","السلفادور","نيكاراغوا","كوستاريكا"],"c":0,"d":3,"flag":"hn"},{"q":"خمّن الدولة من العلم","a":["فلسطين","الأردن","الإمارات","الكويت"],"c":1,"d":2,"flag":"jo"},{"q":"خمّن الدولة من العلم","a":["السعودية","موريتانيا","ليبيا","العراق"],"c":2,"d":2,"flag":"ly"},{"q":"خمّن الدولة من العلم","a":["السنغال","غانا","الكاميرون","موريتانيا"],"c":3,"d":3,"flag":"mr"},{"q":"خمّن الدولة من العلم","a":["سوريا","اليمن","مصر","لبنان"],"c":0,"d":3,"flag":"sy"},{"q":"خمّن الدولة من العلم","a":["كولومبيا","فنزويلا","الإكوادور","بوليفيا"],"c":1,"d":2,"flag":"ve"},{"q":"خمّن الدولة من العلم","a":["إثيوبيا","بوتسوانا","رواندا","الغابون"],"c":2,"d":3,"flag":"rw"},{"q":"خمّن الدولة من العلم","a":["تنزانيا","ناميبيا","الكونغو","الكونغو الديمقراطية"],"c":3,"d":3,"flag":"cd"},{"q":"خمّن الدولة من العلم","a":["الكونغو","مالي","السنغال","غينيا"],"c":0,"d":3,"flag":"cg"},{"q":"خمّن الدولة من العلم","a":["غانا","توغو","بوليفيا","ليتوانيا"],"c":1,"d":3,"flag":"tg"},{"q":"خمّن الدولة من العلم","a":["الكاميرون","الكونغو","أفريقيا الوسطى","تشاد"],"c":2,"d":3,"flag":"cf"},{"q":"خمّن الدولة من العلم","a":["غانا","السنغال","مالي","غينيا بيساو"],"c":3,"d":3,"flag":"gw"},{"q":"خمّن الدولة من العلم","a":["ساو تومي وبرينسيبي","غانا","بنين","توغو"],"c":0,"d":3,"flag":"st"},{"q":"خمّن الدولة من العلم","a":["مدغشقر","جزر القمر","موريشيوس","المالديف"],"c":1,"d":3,"flag":"km"},{"q":"خمّن الدولة من العلم","a":["الصومال","إثيوبيا","جيبوتي","إريتريا"],"c":2,"d":3,"flag":"dj"}],"movies":[{"q":"من أدى دور «جاك» في فيلم تايتانيك؟","a":["ليوناردو دي كابريو","براد بيت","توم كروز","جوني ديب"],"c":0,"d":1},{"q":"أي فيلم كرتوني بطله فأر يعمل طباخًا في باريس؟","a":["راتاتوي","سيارات","شريك","كوكو"],"c":0,"d":1},{"q":"أي فيلم كرتوني يدور حول سيارة سباق؟","a":["سيارات","راتاتوي","وول-إي","كوكو"],"c":0,"d":1},{"q":"أي فيلم كرتوني بطله وحش أخضر يعيش في مستنقع؟","a":["شريك","ماداغاسكار","إيس إيج","شركة المرعبين"],"c":0,"d":1},{"q":"من هو القط الذي يظهر في سلسلة أفلام «شريك»؟","a":["القط ذو الحذاء","توم","سيلفستر","غارفيلد"],"c":0,"d":1},{"q":"أي فيلم عن طفل يُترك وحده في المنزل؟","a":["وحيد في المنزل","عائلة آدامز","جومانجي","الطفل الزعيم"],"c":0,"d":1},{"q":"أي فيلم عن فتاة تسقط في حفرة أرنب وتدخل عالمًا عجيبًا؟","a":["أليس في بلاد العجائب","سندريلا","الجميلة والوحش","مولان"],"c":0,"d":1},{"q":"من أدى دور «هاري بوتر» في الأفلام؟","a":["دانيال رادكليف","روبرت باتينسون","إيليا وود","توم فيلتون"],"c":0,"d":1},{"q":"من أدت دور «هيرميون» في أفلام هاري بوتر؟","a":["إيما واتسون","إيما ستون","كيرا نايتلي","ناتالي بورتمان"],"c":0,"d":1},{"q":"من مؤلفة سلسلة «هاري بوتر»؟","a":["ج.ك. رولينغ","أجاثا كريستي","ستيفن كينغ","سوزان كولينز"],"c":0,"d":1},{"q":"ما اسم الشرير في سلسلة هاري بوتر؟","a":["فولدمورت","سارومان","سكار","الجوكر"],"c":0,"d":1},{"q":"من أدت دور «روز» في فيلم تايتانيك؟","a":["كيت وينسلت","نيكول كيدمان","جوليا روبرتس","ساندرا بولوك"],"c":0,"d":1},{"q":"أي فيلم عن حديقة للديناصورات تنقلب إلى كارثة؟","a":["الحديقة الجوراسية","كينغ كونغ","جودزيلا","الأرض الوسطى"],"c":0,"d":1},{"q":"من أدى دور «إنديانا جونز»؟","a":["هاريسون فورد","ميل جيبسون","بروس ويليس","سيلفستر ستالون"],"c":0,"d":1},{"q":"من أدى دور «تيرميناتور»؟","a":["أرنولد شوارزنيجر","جان كلود فاندام","دواين جونسون","فين ديزل"],"c":0,"d":1},{"q":"من أدى دور «روكي» في السلسلة الشهيرة؟","a":["سيلفستر ستالون","بروس ويليس","ميل جيبسون","كيانو ريفز"],"c":0,"d":1},{"q":"من أدت دور «الأرملة السوداء» في أفلام مارفل؟","a":["سكارليت جوهانسون","بري لارسون","زوي سالدانا","آن هاثاواي"],"c":0,"d":1},{"q":"من أدى دور «ثور» في أفلام مارفل؟","a":["كريس هيمسورث","كريس إيفانز","كريس برات","توم هيدلستون"],"c":0,"d":1},{"q":"من أدى دور «كابتن أمريكا»؟","a":["كريس إيفانز","سيباستيان ستان","بول رود","مارك روفالو"],"c":0,"d":1},{"q":"من أدى دور «بلاك بانثر» في أفلام مارفل؟","a":["تشادويك بوزمان","مايكل بي جوردن","أنتوني ماكي","دون شيدل"],"c":0,"d":1},{"q":"من أدى دور «سبايدرمان» في أفلام مارفل الحديثة؟","a":["توم هولاند","أندرو غارفيلد","توبي ماغواير","جيك جيلنهال"],"c":0,"d":1},{"q":"أي فيلم عن سجين يهرب من السجن بعد سنوات طويلة؟","a":["الخلاص من شاوشانك","الوجه المخلوع","الهروب الكبير","ليون"],"c":0,"d":1},{"q":"أي فيلم ديزني عن أميرة تفقد حذاءها؟","a":["سندريلا","سنو وايت","الجميلة والوحش","الجميلة النائمة"],"c":0,"d":1},{"q":"أي فيلم ديزني عن أميرة تعيش مع سبعة أقزام؟","a":["سنو وايت","سندريلا","رابونزل","الجميلة النائمة"],"c":0,"d":1},{"q":"أي أنمي عن نينجا شاب يحلم بأن يصبح هوكاجي؟","a":["ناروتو","ون بيس","ديث نوت","هجوم العمالقة"],"c":0,"d":1},{"q":"أي أنمي عن لاعب كرة قدم صغير؟","a":["كابتن ماجد","سلام دانك","ناروتو","بليتش"],"c":0,"d":1},{"q":"من مخرج فيلم «الحديقة الجوراسية»؟","a":["ستيفن سبيلبرغ","جيمس كاميرون","ريدلي سكوت","مايكل بي"],"c":0,"d":2},{"q":"أي فيلم عن ملاكم يكافح للفوز باللقب العالمي؟","a":["روكي","إعصار","علي","الرجل الحديدي"],"c":0,"d":2},{"q":"أي فيلم عن لعبة فيديو يجد بطلها نفسه داخلها؟","a":["جومانجي","بيكسلز","ريدي بلاير ون","الأرض الوسطى"],"c":0,"d":2},{"q":"من أدى صوت «وودي» في النسخة الإنجليزية من توي ستوري؟","a":["توم هانكس","تيم ألين","روبن ويليامز","بيل هادر"],"c":0,"d":2},{"q":"ما اسم راعي البقر الآخر الذي يظهر في توي ستوري؟","a":["باز لايتير","ريكس","سلينكي","هاملت"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن عائلة من الأبطال الخارقين؟","a":["المدهشون","ميجا مايند","زوتوبيا","راتاتوي"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن رجل آلي صغير ينظف كوكب الأرض؟","a":["وول-إي","بيج هيرو 6","روبوتس","العملاق الحديدي"],"c":0,"d":2},{"q":"أي مسلسل يدور حول صراع على عرش من حديد؟","a":["صراع العروش","ذا ويتشر","الفايكنج","روم"],"c":0,"d":2},{"q":"أي فيلم عن سباقات سيارات غير قانونية؟","a":["سريع وغاضب","تورك","نيد فور سبيد","درايف"],"c":0,"d":2},{"q":"أي فيلم عن كائن فضائي يحاول العودة إلى بيته؟","a":["إي تي","كوزموس","المريخي","إنترستيلر"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن فتاة تنتقل إلى عالم الأرواح في المكسيك؟","a":["كوكو","إنسايد أوت","مولان","برافو"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن صبي يصادق تنينًا؟","a":["كيف تروض تنينك","بيت الوحوش","ماداغاسكار","فرديناند"],"c":0,"d":2},{"q":"من أدى دور «الجوكر» في فيلم «فارس الظلام» عام 2008؟","a":["هيث ليدجر","جاريد ليتو","خواكين فينيكس","جاك نيكلسون"],"c":0,"d":2},{"q":"من أدى دور «دكتور سترينج» في أفلام مارفل؟","a":["بينيديكت كامبرباتش","توم هيدلستون","روبرت داوني جونيور","تشيوتيل إيجيوفور"],"c":0,"d":2},{"q":"ما اسم الأب في فيلم «الأسد الملك»؟","a":["موفاسا","سكار","رافيكي","زازو"],"c":0,"d":2},{"q":"أي فيلم ديزني عن أميرة في برج عالٍ بشعر طويل جدًا؟","a":["رابونزل","مولان","إلسا","تيانا"],"c":0,"d":2},{"q":"أي فيلم ديزني عن شاب يجد مصباحًا سحريًا؟","a":["علاء الدين","مولان","الجميلة والوحش","رابونزل"],"c":0,"d":2},{"q":"أي أنمي عن قرصان يبحث عن كنز أعظم؟","a":["ون بيس","ناروتو","بليتش","دراغون بول"],"c":0,"d":2},{"q":"من الممثل المصري الملقب بـ«الزعيم»؟","a":["عادل إمام","محمد هنيدي","أحمد زكي","نور الشريف"],"c":0,"d":2},{"q":"من بطل سلسلة أفلام «اللمبي»؟","a":["محمد سعد","محمد هنيدي","أحمد حلمي","أحمد آدم"],"c":0,"d":2},{"q":"من مخرج فيلم «الخلاص من شاوشانك»؟","a":["فرانك دارابونت","مارتن سكورسيزي","ديفيد فينشر","ستيفن سبيلبرغ"],"c":0,"d":3},{"q":"من مخرج فيلم «الأب الروحي» (The Godfather)؟","a":["فرانسيس فورد كوبولا","مارتن سكورسيزي","برايان دي بالما","سيدني لوميت"],"c":0,"d":3},{"q":"من أدى دور «مايكل كورليوني» في «الأب الروحي»؟","a":["آل باتشينو","روبرت دي نيرو","مارلون براندو","جو بيشي"],"c":0,"d":3},{"q":"من أدى دور دون فيتو كورليوني في «الأب الروحي»؟","a":["مارلون براندو","آل باتشينو","روبرت دوفال","جيمس كان"],"c":0,"d":3},{"q":"من أدى دور «جيمس بوند» في فيلم «كازينو رويال» عام 2006؟","a":["دانيال كريج","بيرس بروسنان","شون كونري","روجر مور"],"c":0,"d":3},{"q":"من أدت صوت «إلسا» في النسخة الإنجليزية من فروزن؟","a":["إيدينا مينزيل","ديمي لوفاتو","تايلور سويفت","سيلينا غوميز"],"c":0,"d":3},{"q":"من أدى دور «باتمان» في ثلاثية كريستوفر نولان؟","a":["كريستيان بيل","بن أفليك","مايكل كيتون","روبرت باتينسون"],"c":0,"d":3},{"q":"من أدى دور «سوبرمان» في أفلام 2013 وما بعدها؟","a":["هنري كافيل","براندون روث","كريستوفر ريف","تايلر هوكلين"],"c":0,"d":3},{"q":"من أدى دور «سبايدرمان» في أفلام 2002؟","a":["توبي ماغواير","أندرو غارفيلد","توم هولاند","جيك جيلنهال"],"c":0,"d":3},{"q":"من أدى دور «دومينيك توريتو» في سلسلة سريع وغاضب؟","a":["فين ديزل","بول ووكر","دواين جونسون","جيسون ستاثام"],"c":0,"d":3},{"q":"من مخرج فيلم «إنترستيلر»؟","a":["كريستوفر نولان","دينيس فيلنوف","ريدلي سكوت","جيمس كاميرون"],"c":0,"d":3},{"q":"من مخرج فيلم «الكثيب» (Dune)؟","a":["دينيس فيلنوف","كريستوفر نولان","ج.ج. أبرامز","بيتر جاكسون"],"c":0,"d":3},{"q":"من مؤلف «سيد الخواتم»؟","a":["تولكين","سي.إس. لويس","جورج مارتن","فيليب بولمان"],"c":0,"d":3},{"q":"من مؤلف سلسلة «صراع العروش»؟","a":["جورج آر. آر. مارتن","تولكين","سي.إس. لويس","ستيفن كينغ"],"c":0,"d":3},{"q":"من أدى دور «شيرلوك هولمز» في أفلام 2009؟","a":["روبرت داوني جونيور","جود لو","مارك سترونج","راسل كرو"],"c":0,"d":3},{"q":"من أدى دور «شيلدون كوبر» في مسلسل «نظرية الانفجار العظيم»؟","a":["جيم بارسونز","جوني غاليكي","كالاي كوكو","سايمون هيلبرغ"],"c":0,"d":3},{"q":"من أدى دور «الرجل النملة» في أفلام مارفل؟","a":["بول رود","كريس برات","مارك روفالو","جيريمي رينر"],"c":0,"d":3},{"q":"أي فيلم عن طفل يستطيع رؤية الموتى؟","a":["الحاسة السادسة","الشبح","إنسايدوس","الأخرس"],"c":0,"d":3},{"q":"من مخرج فيلم «الحاسة السادسة»؟","a":["م. نايت شيامالان","جوردان بيل","جيمس وان","ديفيد فينشر"],"c":0,"d":3},{"q":"أي فيلم ديزني عن أميرة نائمة لعام 1959؟","a":["الجميلة النائمة","سندريلا","سنو وايت","رابونزل"],"c":0,"d":3},{"q":"من بطل فيلم «كيرة والجن»؟","a":["كريم عبد العزيز","أحمد عز","محمد هنيدي","أمير كرارة"],"c":0,"d":3},{"q":"من بطل فيلم «عسل أسود»؟","a":["أحمد حلمي","محمد هنيدي","أحمد عز","مصطفى شعبان"],"c":0,"d":3},{"q":"أي أنمي يدور حول فريق كرة سلة في المدرسة الثانوية؟","a":["سلام دانك","كابتن ماجد","ناروتو","ون بيس"],"c":0,"d":3},{"q":"من أدى شخصية «البروفيسور» في مسلسل «لا كاسا دي بابيل»؟","a":["ألفارو مورتي","أورسولا كوربيرو","بيدرو ألونسو","ميجيل هيران"],"c":0,"d":3},{"q":"من أدى دور «هالك» في أفلام المنتقمين؟","a":["مارك روفالو","إريك بانا","إدوارد نورتون","لو فيريغنو"],"c":0,"d":3},{"q":"من أدى دور «لوكي» في أفلام مارفل؟","a":["توم هيدلستون","توم هولاند","كريس هيمسورث","إدريس إلبا"],"c":0,"d":2},{"q":"أي فيلم كرتوني عن عجوز يطير ببيته بالبالونات؟","a":["فوق","موانا","كوكو","راتاتوي"],"c":0,"d":1},{"q":"من أدت صوت «موانا» في النسخة الإنجليزية؟","a":["أولي كرافالو","إيدينا مينزيل","زيندايا","سيلينا غوميز"],"c":0,"d":3},{"q":"أي فيلم كرتوني عن ولد يعيش في الأدغال مع الحيوانات؟","a":["كتاب الأدغال","طرزان","الأسد الملك","ماداغاسكار"],"c":0,"d":1},{"q":"من أدى دور «بريان أوكونر» في سلسلة سريع وغاضب؟","a":["بول ووكر","فين ديزل","تايريز جيبسون","لوداكريس"],"c":0,"d":3},{"q":"من أدى دور «سبايدرمان» في فيلم «ذا أميزينج سبايدرمان»؟","a":["أندرو غارفيلد","توبي ماغواير","توم هولاند","تشارلي كوز"],"c":0,"d":3},{"q":"في أي فيلم يلعب ليوناردو دي كابريو دور محقق يزور جزيرة للمرضى النفسيين؟","a":["جزيرة شاتر","إنسبشن","ذا ريفينانت","الطيار"],"c":0,"d":3},{"q":"أي مسلسل كرتوني عن عائلة صفراء تعيش في مدينة سبرينغفيلد؟","a":["ذا سيمبسونز","فاميلي غاي","ساوث بارك","بوبي هيل"],"c":0,"d":1}],"geography":[{"q":"ما هي عاصمة اليونان؟","a":["سالونيك","أثينا","باتراس","هيراكليون"],"c":1,"d":1},{"q":"ما هي عاصمة بلجيكا؟","a":["بروج","أنتويرب","بروكسل","غنت"],"c":2,"d":1},{"q":"ما هي عاصمة النمسا؟","a":["فيينا","سالزبورغ","غراتس","لينتس"],"c":0,"d":1},{"q":"ما هي عاصمة السويد؟","a":["غوتنبرغ","مالمو","ستوكهولم","أوبسالا"],"c":2,"d":1},{"q":"ما هي عاصمة الدنمارك؟","a":["كوبنهاغن","آرهوس","أودنسه","آلبورغ"],"c":0,"d":1},{"q":"ما هي عاصمة روسيا؟","a":["سانت بطرسبرغ","موسكو","قازان","نوفوسيبيرسك"],"c":1,"d":1},{"q":"ما هي عاصمة الصين؟","a":["شنغهاي","هونغ كونغ","بكين","غوانغجو"],"c":2,"d":1},{"q":"ما هي عاصمة كوريا الجنوبية؟","a":["بوسان","سيول","إنتشون","دايغو"],"c":1,"d":1},{"q":"ما هي عاصمة إيران؟","a":["أصفهان","شيراز","طهران","تبريز"],"c":2,"d":1},{"q":"ما هي عاصمة العراق؟","a":["البصرة","بغداد","الموصل","أربيل"],"c":1,"d":1},{"q":"ما هي عاصمة سوريا؟","a":["حلب","دمشق","حمص","اللاذقية"],"c":1,"d":1},{"q":"ما هي عاصمة لبنان؟","a":["بيروت","طرابلس","صيدا","صور"],"c":0,"d":1},{"q":"ما هي عاصمة الأردن؟","a":["إربد","الزرقاء","عمّان","العقبة"],"c":2,"d":1},{"q":"ما هي عاصمة السودان؟","a":["الخرطوم","بورتسودان","كسلا","الأبيض"],"c":0,"d":1},{"q":"ما هي عاصمة ليبيا؟","a":["بنغازي","طرابلس","مصراتة","سبها"],"c":1,"d":1},{"q":"ما هي عاصمة تونس؟","a":["صفاقس","سوسة","تونس","بنزرت"],"c":2,"d":1},{"q":"ما هي عاصمة الجزائر؟","a":["وهران","الجزائر","قسنطينة","عنابة"],"c":1,"d":1},{"q":"ما هي عاصمة الولايات المتحدة الأمريكية؟","a":["نيويورك","لوس أنجلوس","واشنطن","شيكاغو"],"c":2,"d":1},{"q":"ما هي عاصمة الإمارات العربية المتحدة؟","a":["دبي","أبوظبي","الشارقة","عجمان"],"c":1,"d":1},{"q":"ما هي عاصمة قطر؟","a":["الدوحة","الوكرة","الخور","الشمال"],"c":0,"d":1},{"q":"ما هي عاصمة الكويت؟","a":["الأحمدي","حولي","الكويت","الجهراء"],"c":2,"d":1},{"q":"أي نهر يمر في مدينة القاهرة؟","a":["النيل","الفرات","دجلة","الأردن"],"c":0,"d":1},{"q":"ما هو البحر الذي يفصل بين أوروبا وأفريقيا؟","a":["البحر الأسود","البحر المتوسط","البحر الأحمر","بحر قزوين"],"c":1,"d":1},{"q":"ما هي أصغر قارة في العالم من حيث المساحة؟","a":["أوروبا","أنتاركتيكا","أستراليا","أمريكا الجنوبية"],"c":2,"d":1},{"q":"ما هي أكبر قارة في العالم من حيث عدد السكان؟","a":["أفريقيا","آسيا","أوروبا","أمريكا الشمالية"],"c":1,"d":1},{"q":"ما هي أكبر دولة في أمريكا الجنوبية؟","a":["الأرجنتين","البرازيل","بيرو","كولومبيا"],"c":1,"d":1},{"q":"أي دولة تحدّ مصر من الغرب؟","a":["السودان","ليبيا","تشاد","النيجر"],"c":1,"d":1},{"q":"أي دولة تحدّ مصر من الجنوب؟","a":["السودان","إثيوبيا","ليبيا","الصومال"],"c":0,"d":1},{"q":"ما هو الممر المائي الذي يربط البحر المتوسط بالبحر الأحمر؟","a":["مضيق هرمز","قناة السويس","مضيق جبل طارق","قناة بنما"],"c":1,"d":1},{"q":"في أي دولة تقع مدينة البتراء؟","a":["سوريا","لبنان","الأردن","العراق"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة الأقصر؟","a":["السودان","مصر","العراق","اليمن"],"c":1,"d":1},{"q":"في أي دولة تقع مدينة إسطنبول؟","a":["اليونان","بلغاريا","تركيا","جورجيا"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة قرطاج الأثرية؟","a":["تونس","ليبيا","الجزائر","المغرب"],"c":0,"d":1},{"q":"في أي دولة يقع جبل فوجي؟","a":["الصين","اليابان","كوريا الجنوبية","تايلاند"],"c":1,"d":1},{"q":"في أي قارة يقع نهر الأمازون؟","a":["أفريقيا","آسيا","أمريكا الجنوبية","أوروبا"],"c":2,"d":1},{"q":"في أي دولة تقع مدينة البصرة؟","a":["إيران","العراق","الكويت","السعودية"],"c":1,"d":1},{"q":"ما هي عاصمة البرتغال؟","a":["بورتو","لشبونة","فارو","براغا"],"c":1,"d":2},{"q":"ما هي عاصمة سويسرا؟","a":["زيوريخ","جنيف","برن","بازل"],"c":2,"d":2},{"q":"ما هي عاصمة النرويج؟","a":["أوسلو","بيرغن","تروندهايم","ستافانغر"],"c":0,"d":2},{"q":"ما هي عاصمة فنلندا؟","a":["تامبيري","هلسنكي","توركو","إسبو"],"c":1,"d":2},{"q":"ما هي عاصمة بولندا؟","a":["كراكوف","وارسو","غدانسك","لودز"],"c":1,"d":2},{"q":"ما هي عاصمة أوكرانيا؟","a":["خاركيف","أوديسا","كييف","لفيف"],"c":2,"d":2},{"q":"ما هي عاصمة الهند؟","a":["مومباي","نيودلهي","كولكاتا","تشيناي"],"c":1,"d":2},{"q":"ما هي عاصمة تايلاند؟","a":["بانكوك","شيانغ ماي","بوكيت","باتايا"],"c":0,"d":2},{"q":"ما هي عاصمة ماليزيا؟","a":["بينانغ","كوالالمبور","جوهور","إيبوه"],"c":1,"d":2},{"q":"ما هي عاصمة أفغانستان؟","a":["كابل","قندهار","هرات","مزار شريف"],"c":0,"d":2},{"q":"ما هي عاصمة اليمن؟","a":["عدن","صنعاء","تعز","الحديدة"],"c":1,"d":2},{"q":"ما هي عاصمة الصومال؟","a":["هرجيسا","مقديشو","بوصاصو","كيسمايو"],"c":1,"d":2},{"q":"ما هي عاصمة إثيوبيا؟","a":["أديس أبابا","ديري داوا","غوندر","مقلي"],"c":0,"d":2},{"q":"ما هي عاصمة كينيا؟","a":["مومباسا","نيروبي","كيسومو","ناكوغا"],"c":1,"d":2},{"q":"ما هي عاصمة البحرين؟","a":["المحرق","المنامة","الرفاع","سترة"],"c":1,"d":2},{"q":"ما هي عاصمة عُمان؟","a":["صلالة","مسقط","صحار","نزوى"],"c":1,"d":2},{"q":"ما هي عاصمة كوبا؟","a":["هافانا","سانتياغو دي كوبا","غوانتانامو","ترينيداد"],"c":0,"d":2},{"q":"ما هي عاصمة تشيلي؟","a":["فالبارايسو","سانتياغو","كونسيبسيون","أنتوفاغاستا"],"c":1,"d":2},{"q":"ما هي عاصمة المكسيك؟","a":["غوادالاخارا","مونتيري","مكسيكو سيتي","بويبلا"],"c":2,"d":2},{"q":"ما هو أعلى جبل في أفريقيا؟","a":["جبل كينيا","كليمنجارو","جبل توبقال","جبل رأس داشن"],"c":1,"d":2},{"q":"ما هي أكبر بحيرة في أفريقيا؟","a":["بحيرة تشاد","بحيرة فيكتوريا","بحيرة تنجانيقا","بحيرة ناصر"],"c":1,"d":2},{"q":"ما هو البحر الواقع بين السعودية وإيران؟","a":["البحر الأحمر","الخليج العربي","بحر العرب","بحر عمان"],"c":1,"d":2},{"q":"ما هي أخفض نقطة على سطح الأرض؟","a":["البحر الميت","خندق ماريانا","منخفض القطارة","وادي الموت"],"c":0,"d":2},{"q":"ما هي أكبر صحراء رملية متصلة في العالم؟","a":["الصحراء الكبرى","الربع الخالي","صحراء النفود","صحراء كالاهاري"],"c":1,"d":2},{"q":"ما هي الصحراء التي تمتد بين الصين ومنغوليا؟","a":["صحراء جوبي","صحراء ثار","صحراء كاراكوم","صحراء كيزيل كوم"],"c":0,"d":2},{"q":"في أي محيط تقع جزر المالديف؟","a":["المحيط الأطلسي","المحيط الهندي","المحيط الهادي","المحيط المتجمد الجنوبي"],"c":1,"d":2},{"q":"في أي محيط تقع جزر هاواي؟","a":["المحيط الهادي","المحيط الأطلسي","المحيط الهندي","المحيط المتجمد الشمالي"],"c":0,"d":2},{"q":"ما هي الدولة الأكثر سكانًا في قارة أفريقيا؟","a":["مصر","نيجيريا","إثيوبيا","جنوب أفريقيا"],"c":1,"d":2},{"q":"ما هي الدولة العربية التي تقع في قارتين؟","a":["مصر","المغرب","اليمن","السودان"],"c":0,"d":2},{"q":"أي جزء من مصر يقع في قارة آسيا؟","a":["الدلتا","سيناء","الصعيد","الواحات"],"c":1,"d":2},{"q":"ما هو المضيق الذي يفصل أفريقيا عن أوروبا؟","a":["مضيق البوسفور","مضيق جبل طارق","مضيق هرمز","مضيق باب المندب"],"c":1,"d":2},{"q":"أي دولة تضم أكبر عدد من المسلمين في العالم؟","a":["السعودية","إندونيسيا","باكستان","مصر"],"c":1,"d":2},{"q":"ما هي أكبر مدينة في إندونيسيا؟","a":["سورابايا","جاكرتا","باندونغ","ميدان"],"c":1,"d":2},{"q":"أي نهر يمر في مدينة لندن؟","a":["السين","التايمز","الراين","الدانوب"],"c":1,"d":2},{"q":"في أي محيط تقع جزيرة مدغشقر؟","a":["المحيط الأطلسي","المحيط الهندي","المحيط الهادي","المحيط المتجمد الجنوبي"],"c":1,"d":2},{"q":"ما هي الدولة التي يقع فيها مضيق البوسفور؟","a":["اليونان","تركيا","بلغاريا","رومانيا"],"c":1,"d":2},{"q":"ما هي أكبر جزيرة في أوروبا؟","a":["صقلية","بريطانيا العظمى","أيسلندا","سردينيا"],"c":1,"d":3},{"q":"ما هي أكبر بحيرة في العالم من حيث المساحة؟","a":["بحيرة سوبيريور","بحر قزوين","بحيرة فيكتوريا","بحيرة بايكال"],"c":1,"d":3},{"q":"ما هي الدولة الواقعة في أقصى شمال قارة أفريقيا؟","a":["مصر","تونس","المغرب","ليبيا"],"c":1,"d":3},{"q":"في أي محيط تقع جزر الكناري؟","a":["المحيط الهندي","المحيط الأطلسي","المحيط الهادي","البحر المتوسط"],"c":1,"d":3},{"q":"أي نهر يمر في مدينة روما؟","a":["التيبر","السين","الدانوب","الراين"],"c":0,"d":3},{"q":"ما هو أطول نهر في قارة آسيا؟","a":["اليانغتسي","الجانج","الميكونغ","السند"],"c":0,"d":3},{"q":"ما هي أكبر جزيرة في البحر الكاريبي؟","a":["هايتي","كوبا","جامايكا","بورتوريكو"],"c":1,"d":3},{"q":"ما هو أعلى شلال في العالم؟","a":["شلالات نياغرا","شلالات آنجل","شلالات فيكتوريا","شلالات إجوازو"],"c":1,"d":3},{"q":"ما هو المضيق الذي يربط البحر الأحمر بخليج عدن؟","a":["مضيق هرمز","مضيق باب المندب","مضيق جبل طارق","مضيق ملقا"],"c":1,"d":3},{"q":"ما هي عاصمة موريتانيا؟","a":["نواكشوط","نواذيبو","روصو","كيفة"],"c":0,"d":3},{"q":"ما هي عاصمة بيرو؟","a":["كيتو","ليما","بوغوتا","لا باز"],"c":1,"d":3},{"q":"ما هي عاصمة كولومبيا؟","a":["كاراكاس","بوغوتا","ميديلين","كيورو"],"c":1,"d":3},{"q":"ما هي عاصمة فنزويلا؟","a":["كاراكاس","ماراكايبو","فالنسيا","غوايانا"],"c":0,"d":3},{"q":"ما هي عاصمة غانا؟","a":["لاغوس","أكرا","أبيدجان","لومي"],"c":1,"d":3},{"q":"ما هي عاصمة السنغال؟","a":["بانجول","داكار","باماكو","كوناكري"],"c":1,"d":3},{"q":"ما هي عاصمة نيوزيلندا؟","a":["أوكلاند","ويلينغتون","كرايستشيرش","هاميلتون"],"c":1,"d":3},{"q":"ما هي عاصمة باكستان؟","a":["كراتشي","إسلام آباد","لاهور","بيشاور"],"c":1,"d":3},{"q":"ما هي عاصمة فيتنام؟","a":["هانوي","هو تشي منه","دا نانغ","هوي"],"c":0,"d":3},{"q":"ما هي العاصمة الرسمية لهولندا؟","a":["لاهاي","أمستردام","روتردام","أوتريخت"],"c":1,"d":3},{"q":"ما هي أكبر إمارة في الإمارات من حيث المساحة؟","a":["دبي","أبوظبي","الشارقة","رأس الخيمة"],"c":1,"d":3},{"q":"أي دولة تمتلك أطول ساحل في العالم؟","a":["روسيا","كندا","أستراليا","إندونيسيا"],"c":1,"d":3},{"q":"في أي دولة تقع مدينة تدمر الأثرية؟","a":["العراق","سوريا","الأردن","لبنان"],"c":1,"d":3},{"q":"ما هي المدينة الأثرية الملقبة بـ«المدينة الوردية»؟","a":["البتراء","تدمر","بعلبك","قرطاج"],"c":0,"d":3},{"q":"في أي دولة تقع صحراء النفود الكبير؟","a":["الجزائر","السعودية","ليبيا","مصر"],"c":1,"d":3}]};Object.keys(Q).forEach(function(k){MIL_EXTRA[k]=(MIL_EXTRA[k]||[]).concat(Q[k])})})();

(function(){try{Object.keys(MIL_EXTRA).forEach(function(k){var p=(MIL_BUILTIN||[]).find(function(x){return x.id===(k==='media'?'movies':k)});if(p&&MIL_EXTRA[k]&&MIL_EXTRA[k].length)p.questions=p.questions.concat(MIL_EXTRA[k])})}catch(e){}})();
/* ===== Millionaire vs-computer ladder: 3 categories x 50 levels, boss every 10 ===== */
const ML_CATS=[['football','⚽','كورة'],['movies','🎬','ميديا'],['general','🧠','ثقافة عامة'],['flags','🚩','أعلام الدول']];
let ML={cat:'football',lv:1,q:null,opts:[],lock:true,t:0,end:0,tot:0};
function mlProg(){try{return JSON.parse(localStorage.getItem('isq_mil_lv')||'{}')}catch(e){return {}}}
function mlSaveP(p){try{localStorage.setItem('isq_mil_lv',JSON.stringify(p))}catch(e){}}
function mlBeaten(cat){const p=mlProg();return Math.min(50,+p[cat]||0)}
function mlBoss(lv){return lv%10===0}
function mlDiff(lv){return lv<=10?1:lv<=30?2:3}
function mlBank(cat){const p=(MIL_BUILTIN||[]).find(x=>x.id===cat);return p?p.questions:[]}
function mlLadderHome(){
  milStop();S.mode='mil';
  const p=mlProg(),cat=ML.cat||'football';
  const tabs=ML_CATS.map(function(c){const k=c[0];return `<button class='chip2 ${cat===k?'on':''}' onclick="ML.cat='${k}';mlLadderHome()">${c[1]} ${c[2]} <small dir="ltr">${Math.min(50,+p[k]||0)}/50</small></button>`}).join('');
  const beaten=mlBeaten(cat);
  let tiles='';
  for(let lv=1;lv<=50;lv++){const boss=mlBoss(lv),open=lv<=beaten+1;
    tiles+=`<button class='mlv ${boss?'boss':''} ${open?'':'lk'}' ${open?`onclick="mlStart('${cat}',${lv})"`:'disabled'}>${boss?'👑':''}${lv}</button>`}
  V(`<h1>من سيربح المليون</h1><p class='m'>تحدي الكمبيوتر: 50 مرحلة في كل تصنيف، وزعيم كل 10 مراحل</p><div class='wrap'>${tabs}</div><div class='mlgrid'>${tiles}</div>${btn('اللعب مع الأصدقاء','milSetup()')}${back('رجوع','milChooser()')}`);
}
const ML_N=8; /* 8 questions per level, one mistake allowed */
function mlPickQs(cat,lv){
  const bank=mlBank(cat)||[],d=mlDiff(lv);
  const dq=q=>([1,2,3].includes(q.d)?q.d:2);
  const exact=shuf(bank.filter(function(q){return dq(q)===d})),other=shuf(bank.filter(function(q){return dq(q)!==d}));
  const out=exact.slice(0,ML_N);let i=0;
  while(out.length<ML_N&&i<other.length)out.push(other[i++]);
  while(out.length<ML_N&&bank.length)out.push(bank[rnd(bank.length)]);
  return shuf(out);
}
function mlStart(cat,lv){
  const qs=mlPickQs(cat,lv);if(!qs.length)return;
  ML={cat:cat,lv:lv,qs:qs,qi:0,wrong:0,q:qs[0],opts:[],lock:false,t:0,end:0,tot:0};
  mlShow();
}
function mlShow(){
  const q=ML.qs[ML.qi],lv=ML.lv,boss=mlBoss(lv),sec=boss?15:20;
  ML.q=q;ML.opts=shuf(q.a.map(function(t,k){return {t:t,ok:k===q.c}}));
  ML.lock=false;
  const vis=q.flag&&FLAGS[q.flag]?`<div class='mfl'><svg viewBox='0 0 90 60' role='img' aria-label='علم دولة'>${FLAGS[q.flag]}</svg></div>`:q.emoji?`<div class='mem'>${esc(q.emoji)}</div>`:'';
  const life=ML.wrong?`<div style='text-align:center;font-weight:800;margin:2px 0 8px;color:#FF8A80'>💔 آخر فرصة</div>`:`<div style='text-align:center;font-weight:800;margin:2px 0 8px;color:#8AE39A'>❤️ غلطة واحدة مسموحة</div>`;
  V(`<div class='mhd'><span class='mpill'>${boss?'👑 زعيم':'مرحلة'} ${lv}/50 · 📝 ${ML.qi+1}/${ML_N}</span><span class='mpill'>🖥️ الكمبيوتر</span></div><div class='mtm' id='mtm'><div class='mbar'><i id='mbi'></i></div><b id='mtn'>${sec}</b></div>${life}<div class='mq'>${vis}<p>${esc(q.q)}</p></div><div class='mopts'>${ML.opts.map(function(o,i){return `<button class='mo' id='mo${i}' onclick='mlAns(${i})'><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`}).join('')}</div><div id='msk' style='margin-top:12px;text-align:center'>${lv>mlBeaten(ML.cat)?coinSkipBtn('mlSkip()'):''}</div><div id='mnx' class='mnx'></div>`);
  ML.end=Date.now()+sec*1000;ML.tot=sec*1000;
  if(ML.t)clearInterval(ML.t);
  ML.t=setInterval(mlTick,100);
}
function mlSkip(){
  if(ML.lock)return;
  const cat=ML.cat,lv=ML.lv;
  if(lv<=mlBeaten(cat))return;
  if(!coinSpend(COIN_SKIP))return;
  ML.lock=true;clearInterval(ML.t);
  const p=mlProg();if(lv>(+p[cat]||0)){p[cat]=lv;mlSaveP(p)}
  coinToast('تم تخطي المرحلة '+lv+' ✔');
  if(lv<50)mlStart(cat,lv+1);else mlLadderHome();
}
function mlTick(){
  const left=ML.end-Date.now(),bi=document.getElementById('mbi'),tn=document.getElementById('mtn');
  if(!bi||ML.lock){clearInterval(ML.t);return}
  bi.style.width=Math.max(0,left/ML.tot*100)+'%';
  const s=Math.max(0,Math.ceil(left/1000));tn.textContent=s;
  if(left<=0){clearInterval(ML.t);mlAns(-1)}
}
function mlAns(i){
  if(ML.lock)return;
  clearInterval(ML.t);ML.lock=true;
  const ok=i>=0&&ML.opts[i].ok;
  ML.opts.forEach(function(o,k){const b=document.getElementById('mo'+k);if(!b)return;b.disabled=true;
    if(o.ok)b.classList.add('ok');else if(k===i)b.classList.add('no');else b.classList.add('dim')});
  const nx=document.getElementById('mnx'),cat=ML.cat,lv=ML.lv,last=ML.qi>=ML_N-1;
  if(!ok)ML.wrong++;
  if(ML.wrong>=2){
    msnd(i<0?'time':'bad');vib([120,60,120]);
    if(nx)nx.innerHTML=`<p class='mfb bad'>${trT('غلطتين — خسرت المرحلة ❌')}</p>`+btn(trT('جرّب تاني'),'mlStart(\''+cat+'\','+lv+')','bl')+btn(trT('المراحل'),'mlLadderHome()');
    return;
  }
  if(ok){msnd('ok');vib(40)}else{msnd(i<0?'time':'bad');vib([120,60,120])}
  if(last){
    const p=mlProg();if(lv>(+p[cat]||0)){p[cat]=lv;mlSaveP(p)}
    const nxt=lv<50?lv+1:0;
    if(nx)nx.innerHTML=`<p class='mfb good'>${trT(ML.wrong?'عدّت المرحلة بغلطة واحدة! 🎉':'عدّت المرحلة! 🎉')}</p>`+(nxt?btn(trT('المرحلة '+nxt),'mlStart(\''+cat+'\','+nxt+')','bl'):`<p class='mfb good'>${trT('خلصت الـ50 مرحلة! 🏆')}</p>`)+btn(trT('المراحل'),'mlLadderHome()');
    return;
  }
  if(nx)nx.innerHTML=`<p class='mfb ${ok?'good':'bad'}'>${trT(ok?'صح ✔':(i<0?'انتهى الوقت! ⏰ — فاضل غلطة واحدة':'غلط ❌ — فاضل غلطة واحدة'))}</p>`+btn(trT('السؤال التالي'),'mlNext()','bl');
}
function mlNext(){if(ML.qi<ML_N-1){ML.qi++;mlShow()}}
