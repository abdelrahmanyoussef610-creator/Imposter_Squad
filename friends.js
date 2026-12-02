/* ===== الأصحاب: إضافة بالاسم + أونلاين + دعوة للعب (Firebase) ===== */
(function(){
const HRE=/^[a-z0-9_]{3,16}$/;
let FR={h:'',me:'',list:[],timer:0,invUnsub:null,hb:0,busy:false};
const now=()=>Date.now();
const U=()=>{try{return fbUser()}catch(e){return null}};
function db(){return FBDB}
async function frInit(){
  const u=U();if(!u)return false;
  await fbReady();
  if(FR.me!==u.uid){
    FR.me=u.uid;FR.h='';
    try{const s=await db().collection('profiles').doc(u.uid).get();FR.h=(s.exists&&s.data().handle)||''}catch(e){}
  }
  return true;
}
function frBeat(){
  const u=U();if(!u||!FR.h||!FBDB||document.hidden)return;
  try{db().collection('presence').doc(u.uid).set({last:now(),name:FR.h})}catch(e){}
}
function frListen(){
  const u=U();if(!u||!FR.h||FR.invUnsub)return;
  FR.invUnsub=db().collection('invites').where('to','==',u.uid).onSnapshot(async snap=>{
    for(const ch of snap.docChanges()){
      if(ch.type!=='added')continue;
      const d=ch.doc.data();
      if(now()-(d.at||0)>10*60*1000){ch.doc.ref.delete().catch(()=>{});continue}
      let ok=false;try{ok=(await db().collection('friends').doc(u.uid).collection('list').doc(d.from).get()).exists}catch(e){}
      if(!ok){ch.doc.ref.delete().catch(()=>{});continue}
      frInviteToast(d,ch.doc.ref);
    }
  },()=>{});
}
function frInviteToast(d,ref){
  const el=document.createElement('div');
  el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);background:#3B2F47;color:#FFD54A;font-weight:800;padding:12px 16px;border-radius:18px;z-index:120;text-align:center;max-width:90vw;direction:rtl';
  el.innerHTML=esc(d.name||'صاحبك')+' عزمك تلعب! <br><button class="chip2 on" id="frj">انضم</button> <button class="chip2" id="frx">لا</button>';
  document.body.appendChild(el);
  const close=()=>{try{el.remove()}catch(e){}ref.delete().catch(()=>{})};
  el.querySelector('#frx').onclick=close;
  el.querySelector('#frj').onclick=()=>{el.remove();ref.delete().catch(()=>{});
    OLG=d.game||OLG;onOpen();
    const n=document.getElementById('olname'),c=document.getElementById('olcode');
    if(n&&!n.value)n.value=FR.h;if(c)c.value=d.code;olJoin()};
  setTimeout(()=>{try{el.remove()}catch(e){}},60000);
}
function dot(on){return `<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${on?'#3DDC84':'#777'};margin-inline-end:8px"></span>`}
async function frScreen(msg){
  V.h=1;
  const u=U();
  if(!u){
    V(`<h1>👥 الأصحاب</h1><p class="m">اختار اسم مستخدم، وضيف صحابك بأسمائهم وشوف مين أونلاين وإلعب معاهم</p>${btn('ابدأ كضيف','frGuest()','bl')}${btn('تسجيل الدخول بجوجل',"fbSignIn().then(()=>frScreen())",'g')}<p class="e" id="frerr">${esc(msg||'')}</p>${back('رجوع','toHome()')}`);return;
  }
  V(`<h1>👥 الأصحاب</h1><p class="m">...</p>`);
  const ok=await frInit();if(!ok)return;
  if(!FR.h){
    V(`<h1>👥 الأصحاب</h1><p class="m">اختار اسم مستخدم لك (حروف إنجليزي وأرقام، من 3 لـ 16)</p><input type="text" id="frme" maxlength="16" placeholder="username" dir="ltr" style="text-transform:lowercase">${btn('حفظ','frSetName()','bl')}<p class="e" id="frerr">${esc(msg||'')}</p>${back('رجوع','toHome()')}`);return;
  }
  frBeat();frListen();
  V(`<h1>👥 الأصحاب</h1><p class="m">اسمك: <b dir="ltr">${esc(FR.h)}</b></p>
  <input type="text" id="fradd" maxlength="16" placeholder="اكتب اسم صاحبك" dir="ltr" style="text-transform:lowercase">${btn('إضافة صديق','frAdd()','g')}
  <p class="e" id="frerr">${esc(msg||'')}</p><div id="frlist" class="pnl"></div>${back('رجوع','frLeave()')}`);
  frRefresh();clearInterval(FR.timer);FR.timer=setInterval(()=>{if(document.getElementById('frlist'))frRefresh();else clearInterval(FR.timer)},15000);
}
function frLeave(){clearInterval(FR.timer);toHome()}
async function frRefresh(){
  const u=U();if(!u)return;
  try{
    const s=await db().collection('friends').doc(u.uid).collection('list').get();
    const items=await Promise.all(s.docs.map(async d=>{
      let on=false,name=d.data().name||d.id;
      try{const p=await db().collection('presence').doc(d.id).get();if(p.exists){on=now()-(p.data().last||0)<75000;name=p.data().name||name}}catch(e){}
      return {id:d.id,name,on};
    }));
    items.sort((a,b)=>(b.on-a.on)||a.name.localeCompare(b.name));
    const el=document.getElementById('frlist');if(!el)return;
    el.innerHTML=items.length?items.map(f=>`<div class="ob" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span dir="ltr">${dot(f.on)}${esc(f.name)}<small style="opacity:.7"> ${f.on?'أونلاين':'أوفلاين'}</small></span><span>${f.on?`<button class="chip2 on" onclick="frInvite('${f.id}','${esc(f.name)}')">العب معاه</button> `:''}<button class="chip2" onclick="frDel('${f.id}')">✕</button></span></div>`).join(''):'<p class="m">لسه مفيش أصحاب. اكتب اسم صاحبك فوق.</p>';
  }catch(e){}
}
async function frGuest(){try{await fbReady();await FBAUTH.signInAnonymously();try{localStorage.setItem('fbw','1')}catch(e){}}catch(e){return frScreen('مش قادر أبدأ دلوقتي، جرّب تاني')}frScreen()}
async function frSetName(){
  const h=((document.getElementById('frme')||{}).value||'').trim().toLowerCase(),u=U();
  if(!u)return;
  if(!HRE.test(h))return frScreen('الاسم لازم حروف إنجليزي صغيرة وأرقام و _ من 3 لـ 16');
  try{
    const ref=db().collection('handles').doc(h);
    const ex=await ref.get();
    if(ex.exists)return frScreen('الاسم ده مأخوذ، جرّب غيره');
    await ref.set({uid:u.uid,name:h});
    await db().collection('profiles').doc(u.uid).set({handle:h});
    FR.h=h;frBeat();
  }catch(e){return frScreen('مش قادر أحفظ الاسم دلوقتي، جرّب تاني')}
  frScreen();
}
async function frAdd(){
  const h=((document.getElementById('fradd')||{}).value||'').trim().toLowerCase(),u=U();
  if(!u||!HRE.test(h))return frScreen('اكتب اسم صح (حروف إنجليزي وأرقام)');
  if(h===FR.h)return frScreen('ده اسمك انت 😄');
  try{
    const s=await db().collection('handles').doc(h).get();
    if(!s.exists)return frScreen('مفيش حد بالاسم ده');
    await db().collection('friends').doc(u.uid).collection('list').doc(s.data().uid).set({name:h,at:now()});
  }catch(e){return frScreen('مش قادر أضيفه دلوقتي')}
  frScreen('تمت الإضافة ✔');
}
async function frDel(id){const u=U();if(!u)return;try{await db().collection('friends').doc(u.uid).collection('list').doc(id).delete()}catch(e){}frRefresh()}
async function frInvite(id,name){
  const u=U();if(!u)return;
  try{
    OLG=OLG||'imp';onOpen();
    const n=document.getElementById('olname');if(n)n.value=FR.h;
    olCreate();
    for(let i=0;i<40&&!(OL&&OL.code&&OL.peer&&OL.peer.open);i++)await new Promise(r=>setTimeout(r,250));
    if(!(OL&&OL.peer&&OL.peer.open))return;
    await db().collection('invites').add({from:u.uid,to:id,name:FR.h,code:OL.code,game:OLG,at:now()});
    coinToast('اتبعتله الدعوة ✔');
  }catch(e){coinToast('مش قادر أبعت الدعوة')}
}
window.frScreen=frScreen;window.frGuest=frGuest;window.frSetName=frSetName;window.frAdd=frAdd;window.frDel=frDel;window.frInvite=frInvite;window.frLeave=frLeave;

/* زر الأصحاب في الرئيسية */
/* دارك مود بس */
try{localStorage.setItem('theme','dark')}catch(e){}
document.documentElement.setAttribute('data-theme','dark');
window.togTheme=function(){document.documentElement.setAttribute('data-theme','dark')};
try{new MutationObserver(()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}catch(e){}
const _home=window.home;
window.home=function(){
  _home.apply(this,arguments);
  try{
    const tg=document.querySelector('button[onclick="togTheme()"]');
    const b=document.createElement('button');b.id='frbtn';b.className='chip2 hm-ico';b.setAttribute('aria-label','الأصحاب');b.textContent='👥';b.onclick=()=>frScreen();
    if(tg){tg.replaceWith(b)}else{const t=document.querySelector('.hm-tools');if(t&&!document.getElementById('frbtn'))t.insertBefore(b,t.firstChild)}
  }catch(e){}
};
setInterval(frBeat,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)frBeat()});
/* بعد تسجيل الدخول: ابدأ الحضور والدعوات */
setInterval(async()=>{if(U()&&!FR.h){try{if(await frInit()&&FR.h){frBeat();frListen()}}catch(e){}}else if(U()&&FR.h&&!FR.invUnsub)frListen()},5000);
if(document.querySelector(".hm"))window.home();
})();
