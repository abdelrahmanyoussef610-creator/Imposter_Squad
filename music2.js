/* music player v2 - real track, seamless loop, silent when the app is left */
(function(){
  'use strict';
  var SRC='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/music-v1.mp3',el=null,ducked=false,pageHidden=false,started=false;
  function on(){try{var v=localStorage.getItem('mus');return v===null?true:v==='1'}catch(e){return true}}
  function want(){try{return on()&&(!window.CFG||CFG.sound!==false)&&!pageHidden}catch(e){return !pageHidden}}
  function vol(){var b=(typeof window.MUSV==='number')?window.MUSV:0.8;var m=(typeof window.MUSMUTE==='number')?window.MUSMUTE:1;return Math.max(0,Math.min(1,(ducked?0.32:1)*b*m))}
  function stat(){try{var s=document.getElementById('musSt');if(!s)return;s.textContent=want()?(started?'🎵 ✓':'🎵 …'):'🎵 ⏸'}catch(e){}}
  function ensure(){
    if(el)return el;
    try{
      el=document.createElement('audio');
      el.setAttribute('playsinline','');el.setAttribute('webkit-playsinline','');
      el.preload='auto';el.loop=true;el.volume=vol();el.src=SRC;
      el.style.cssText='position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none';
      el.addEventListener('playing',function(){started=true;try{MUS.started=true}catch(e){}stat()});
      el.addEventListener('pause',function(){started=false;try{MUS.started=false}catch(e){}stat()});
      (document.body||document.documentElement).appendChild(el);
    }catch(e){el=null}
    return el;
  }
  function play(){
    if(!want()){stat();return}
    var a=ensure();if(!a)return;
    try{a.volume=vol();if(a.paused){var p=a.play();if(p&&p.catch)p.catch(function(){})}}catch(e){}
    stat();
  }
  function pause(){try{if(el&&!el.paused)el.pause()}catch(e){}started=false;try{MUS.started=false}catch(e){}stat()}
  try{if(typeof window.musStop==='function')window.musStop()}catch(e){}
  window.musStop=pause;
  window.musKick=play;
  window.musTap=play;
  window.musPlay=play;
  window.musPause=pause;
  window.musStat=stat;
  window.musOn=on;
  window.musSync=function(){if(want())play();else pause()};
  window.musDuck=function(v){ducked=!!v;try{if(el)el.volume=vol()}catch(e){}};
  window.musSet=function(v){try{localStorage.setItem('mus',v?'1':'0')}catch(e){};if(want())play();else pause();stat()};
  try{document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){pageHidden=true;pause()}else{pageHidden=false;play()}})}catch(e){}
  try{window.addEventListener('pagehide',function(){pageHidden=true;pause()})}catch(e){}
  try{window.addEventListener('blur',function(){if(document.visibilityState==='hidden'){pageHidden=true;pause()}})}catch(e){}
  try{window.addEventListener('focus',function(){if(document.visibilityState!=='hidden'){pageHidden=false;play()}})}catch(e){}
  try{['pointerdown','touchstart','click','keydown'].forEach(function(t){document.addEventListener(t,function(){if(!started)play()},{passive:true})})}catch(e){}
  stat();
})();
