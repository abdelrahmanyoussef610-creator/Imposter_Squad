:root{color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#12172B;color:#E8EAF6}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}

:root{--bg:#EEF0F7;--ink:#1F2A5A;--mute:#6B7391;--surf:#fff;--line:#D5D9EA;--red:#D8432B;--green:#2E9E4F;--blue:#2F6FDE;--navy:#1F2A5A;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#12172B;--ink:#E8EAF6;--mute:#98A0C4;--surf:#1B2240;--line:#2D3562;--navy:#2A3566;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#12172B;--ink:#E8EAF6;--mute:#98A0C4;--surf:#1B2240;--line:#2D3562;--navy:#2A3566;color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0;height:100%;overflow:hidden}
#scroll{height:100%;height:100dvh;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
body{background:var(--bg);color:var(--ink);font-family:'Cairo',system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;font-weight:500;min-height:100vh}
#app{max-width:440px;margin:0 auto;padding-block:24px 40px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
h1{font-size:28px;font-weight:800;margin:0}
h2{font-size:22px;font-weight:800;margin:0}
p{margin:0}
.m{color:var(--mute);font-size:14px}.s{font-size:12px}
.e{color:var(--red);font-size:14px}
.big{font-size:38px}
.b{font:inherit;font-weight:800;font-size:17px;border:0;border-radius:14px;padding:12px 28px;background:var(--surf);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line);cursor:pointer}
.b.g{background:var(--green);color:#fff;box-shadow:none}
.b.bl{background:var(--blue);color:#fff;box-shadow:none}
.b:active{transform:scale(.97)}
.t{font:inherit;font-size:15px;background:none;border:0;color:var(--blue);padding:6px 10px;cursor:pointer}
:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.wrap{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.row{display:flex;justify-content:space-between;align-items:center;width:100%;max-width:340px;background:var(--surf);border-radius:12px;padding:6px 16px;font-size:18px}
.card{width:100%;border-radius:18px;padding:36px 16px;font-size:36px;font-weight:800;color:#fff;background:var(--navy)}
.card.r{background:var(--red)}
.chip{border-radius:26px;padding:8px 26px;font-size:28px;font-weight:800;color:#fff}
input[type=text]{font:inherit;font-size:18px;text-align:center;width:100%;max-width:320px;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--surf);color:var(--ink)}
.home{border:2px solid var(--red);border-radius:20px;padding:30px 40px;cursor:pointer;background:none;color:inherit;font:inherit}
.home .em{width:200px;margin:0 auto 6px}.em svg{width:100%;height:auto;display:block}
.sw{display:flex;gap:8px;align-items:center;font-size:15px}
.sc{display:flex;gap:30px;justify-content:space-between;width:100%;max-width:260px;font-size:20px;font-weight:800}
.sc span:last-child{color:var(--red)}
.games{display:flex;flex-direction:column;gap:16px;align-items:center;width:100%}
.games .home{width:100%;max-width:340px;padding:22px 16px}
.games .em{width:210px;margin:0 auto 6px}
.dots{display:flex;flex-direction:column;align-items:center;line-height:1;padding:10px 26px;gap:4px;font-size:16px}
.dots i{font-style:normal;font-size:26px;letter-spacing:4px;color:var(--mute)}
.chip2{font:inherit;font-weight:800;font-size:18px;border-radius:24px;padding:10px 24px;background:var(--surf);color:var(--ink);border:2px solid var(--line);cursor:pointer}
.chip2.on{background:var(--blue);border-color:var(--blue);color:#fff}
.up{align-self:flex-start;font:inherit;font-size:26px;line-height:1;width:46px;height:46px;border-radius:50%;border:2px solid var(--line);background:var(--surf);color:var(--ink);cursor:pointer}
.qcard{width:100%;border-radius:18px;padding:34px 16px;font-size:28px;font-weight:800;background:var(--navy);color:#fff}
.bomb{width:150px}.bomb svg,.boomfig svg{width:100%;height:auto;display:block}.boomfig{width:210px}
@media (prefers-reduced-motion:no-preference){.bomb{animation:tick 1s steps(2,end) infinite}}
@keyframes tick{50%{transform:scale(1.06) rotate(-3deg)}}

.ohd{position:relative;overflow:hidden;width:100%;border-radius:24px;padding:14px 14px 70px;background:radial-gradient(circle at 80% 0,#FFC15E 0,transparent 55%),linear-gradient(160deg,#F7A12B,#EF6A1C);color:#fff;box-shadow:inset 0 -6px 0 rgba(0,0,0,.12)}
.otitle{direction:ltr;unicode-bidi:isolate;text-align:center;position:relative;font-size:54px;font-weight:800;letter-spacing:2px;color:#fff;-webkit-text-stroke:7px #7A3A0A;paint-order:stroke fill;text-shadow:0 4px 0 rgba(60,30,0,.35);line-height:1.1}
.ohd .dc{position:absolute;width:62px;height:88px;border-radius:11px;background:#fff;opacity:.3;font-weight:800;font-size:20px;color:#EF6A1C;display:flex;align-items:center;justify-content:center}
.ohd .dc.a{left:-6px;top:22px;transform:rotate(-16deg)}.ohd .dc.b{right:54px;top:-30px;transform:rotate(14deg)}.ohd .dc.c{left:62px;bottom:-34px;transform:rotate(10deg)}
@media (prefers-reduced-motion:no-preference){.ohd .dc{animation:ofl 4s ease-in-out infinite}.ohd .dc.b{animation-delay:-1.3s}.ohd .dc.c{animation-delay:-2.4s}}
@keyframes ofl{50%{translate:0 -6px}}
.ib{font:inherit;font-size:20px;width:42px;height:42px;border-radius:50%;border:0;background:#fff;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.pnl{width:100%;background:var(--surf);border-radius:22px;padding:14px 12px;display:flex;flex-direction:column;gap:10px;align-items:center;box-shadow:0 2px 0 var(--line)}
.ob{font:inherit;width:100%;max-width:340px;display:flex;align-items:center;gap:14px;border:0;border-radius:18px;padding:12px 18px;background:linear-gradient(180deg,#3C93F0,#2468C8);color:#fff;cursor:pointer;box-shadow:0 5px 0 #1A4E9B;text-align:start}
.ob.gr{background:linear-gradient(180deg,#7C8EA6,#5C6E86);width:auto;padding:8px 22px;box-shadow:0 4px 0 #43536A}
.ob i{font-style:normal;font-size:30px;font-weight:800;width:40px;text-align:center;display:flex;justify-content:center}
.ob span{display:flex;flex-direction:column;line-height:1.15}.ob small{font-size:13px;font-weight:800;color:#BFE3FF}.ob b{font-size:24px;font-weight:800}.ob.gr b{font-size:17px}
.ob:active{transform:translateY(3px);box-shadow:0 2px 0 #1A4E9B}
.og{width:100%;border-radius:26px;padding:12px 10px;background-color:var(--oc,#2F8DE4);background-image:linear-gradient(180deg,rgba(255,255,255,.32),rgba(255,255,255,0) 55%);transition:background-color .4s;box-shadow:inset 0 -6px 0 rgba(0,0,0,.14)}
.ogh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;padding:0 4px}
.ogh b{font-size:24px;font-weight:800;text-shadow:0 2px 0 rgba(0,0,0,.22)}
.xb{font:inherit;font-weight:800;font-size:13px;border:0;border-radius:999px;padding:8px 16px;background:#fff;color:#1F2A5A;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.2)}
.oc{border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800}
.omsg{margin:8px 0 2px;min-height:22px;text-align:center;font-size:15px;font-weight:800;text-shadow:0 1px 0 rgba(0,0,0,.2)}
.games .g2{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:100%;max-width:400px}.games .g2 .home{display:flex;flex-direction:column;justify-content:center;width:auto;max-width:none;padding:12px 4px;min-width:0;border-radius:16px}.games .g2 .em{width:100%}.games .g2 h1{font-size:14px;line-height:1.3}.qcard.gq{background:linear-gradient(160deg,#8B5CF6,#4F2FC4);font-size:34px;padding:42px 12px}
.games>.home:first-child .em{width:170px}
.gwb{width:100%;border-radius:22px;padding:10px;color:#fff;display:flex;flex-direction:column;gap:8px;box-shadow:inset 0 -5px 0 rgba(0,0,0,.14)}
.gwh{display:flex;justify-content:space-between;align-items:center;gap:8px}.gwh b{font-size:20px;font-weight:800;text-shadow:0 2px 0 rgba(0,0,0,.2)}
.gwme{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;background:rgba(0,0,0,.22);border-radius:999px;padding:2px 10px 2px 3px}.gwmf{width:26px;height:28px;border-radius:50%;overflow:hidden;display:block;background:#fff}.gwmf svg{width:100%;height:100%;display:block}
.gwg{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;perspective:900px}
.gwg.mini{width:210px;gap:3px;margin:0 auto}.gwg.mini .gwt{pointer-events:none}.gwg.mini .f span{font-size:6px}
.gwt{position:relative;aspect-ratio:.82;border:0;padding:0;background:none;cursor:pointer;border-radius:9px;font:inherit;display:block}
.gwt .in{position:absolute;inset:0}
.gwt .f,.gwt .b{position:absolute;inset:0;border-radius:9px;overflow:hidden}
.gwt .f svg{width:100%;height:100%;display:block}
.gwt .f span{position:absolute;left:0;right:0;bottom:0;background:rgba(31,42,90,.9);color:#fff;font-size:10px;font-weight:800;line-height:1.5;padding:0 1px;white-space:nowrap;overflow:hidden}
.gwt .b{background:#5B4636;display:none;align-items:center;justify-content:center;color:rgba(255,255,255,.3);font-size:22px;font-weight:800}
.gwt.off .f{display:none}
.gwt.off .b{display:flex}
.gwt.sel .f{outline:4px solid #FFD54A;outline-offset:-4px}
.gwg .gwt.gs:not(.off) .f{outline:2px dashed rgba(255,255,255,.9);outline-offset:-3px}
.gwt.big{width:118px;aspect-ratio:.82}.gwt.big .f span{font-size:13px}
.gwqb{background:#fff;color:#1F2A5A;border-radius:12px;padding:8px 10px;font-weight:800;font-size:14px;display:flex;flex-direction:column;gap:2px;align-items:center}
.gwqb b.y{color:#2E9E4F;font-size:16px}.gwqb b.n{color:#D8432B;font-size:16px}
.gwsh{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:rgba(255,255,255,.92);border-radius:14px;padding:8px}
.gwsh .chip2{font-size:13px;padding:6px 12px}
.gwgs{display:flex;gap:16px;justify-content:center;align-items:flex-start;width:100%}.gwgs>div{display:flex;flex-direction:column;align-items:center;gap:4px}.gwgs small{font-weight:800;font-size:13px;color:var(--mute)}
.gwhow{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;border-radius:14px;background:#D98E73;min-height:260px;justify-content:center;width:100%;color:#fff}
.dotsr{display:flex;gap:8px}.dotsr i{width:14px;height:14px;border-radius:50%;background:var(--line)}.dotsr i.on{background:#19B0F0}
.b:disabled{opacity:.4;cursor:default}
.osv{filter:drop-shadow(0 6px 8px rgba(0,0,0,.28))}
.pw{transition-property:transform;transition-duration:.22s;transition-timing-function:cubic-bezier(.4,0,.2,1);pointer-events:none}
.pw.clk{pointer-events:auto;cursor:pointer}
.pw.clk .ph,.pw.last .pl{opacity:1}
.pw.sel .pb{stroke:#FFD54A;stroke-width:3}
.pin{transform-box:fill-box;transform-origin:center bottom}
.ph,.dback,.dface{transform-box:fill-box;transform-origin:center}
.pw.hop .pin{animation:ohop var(--hd,.2s) ease-out}
@keyframes ohop{45%{transform:translateY(-9px) scale(1.15)}}
.pw.pop .pin{animation:opop .5s ease-out}
@keyframes opop{40%{transform:scale(1.5)}}
.pw.shake .pin{animation:oshk .3s linear}
@keyframes oshk{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
.dk.clk{cursor:pointer}.pw.clk .ph{stroke:#FFD54A;stroke-width:3.5;fill:#FFD54A;fill-opacity:.35}.gh{transform-box:fill-box;transform-origin:center}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .t{color:#7FA8FF}:root:not([data-theme="light"]) input[type=checkbox]{accent-color:#2F6FDE}}
:root[data-theme="dark"] .t{color:#7FA8FF}:root[data-theme="dark"] input[type=checkbox]{accent-color:#2F6FDE}@media (prefers-reduced-motion:no-preference){.gh{animation:ogp 1s ease-in-out infinite}}@keyframes ogp{50%{transform:scale(1.2);fill-opacity:.5}}
.dface{animation:oflip .35s ease-out}
@keyframes oflip{from{transform:scaleX(0)}}
.qcard.in{animation:oin .35s ease-out}
@keyframes oin{from{transform:scale(.85);opacity:0}}
.big.bn{display:inline-block}
@media (prefers-reduced-motion:no-preference){
  .pw.clk .ph{animation:ospin 6s linear infinite}
  .dk.clk .dback{animation:odp 1.2s ease-in-out infinite}
  .big.bn{animation:obn 1s ease-in-out infinite}
}
@keyframes ospin{to{transform:rotate(360deg)}}
@keyframes odp{50%{transform:scale(1.07)}}
@keyframes obn{50%{transform:translateY(-8px) rotate(6deg)}}
@media (prefers-reduced-motion:reduce){.pw{transition-duration:.01s!important}.pw .pin,.dface,.qcard.in{animation:none!important}}

#splash{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:var(--bg);color:var(--ink);transition:opacity .5s ease,transform .5s ease;cursor:pointer}
#splash.out{opacity:0;transform:scale(1.06);pointer-events:none}
#splash .sp-em{width:190px}#splash .sp-em svg{width:100%;height:auto;display:block}
#splash .sp-t{font-size:34px;font-weight:800;direction:ltr}
#splash .sp-d{display:flex;gap:8px;margin-top:6px}#splash .sp-d i{width:10px;height:10px;border-radius:50%;background:var(--red)}
@media (prefers-reduced-motion:no-preference){
#splash .sp-em{animation:spIn .8s cubic-bezier(.2,1.4,.4,1) both}
#splash .sp-t{animation:spUp .6s .35s ease-out both}
#splash .sp-d i{animation:spDot 1s ease-in-out infinite}#splash .sp-d i:nth-child(2){animation-delay:.15s}#splash .sp-d i:nth-child(3){animation-delay:.3s}
.games>.home,.games .g2 .home{animation:hin .55s cubic-bezier(.2,1.2,.4,1) both}
.games>.home:first-child{animation-delay:.05s}.games .g2 .home:nth-child(1){animation-delay:.15s}.games .g2 .home:nth-child(2){animation-delay:.25s}.games .g2 .home:nth-child(3){animation-delay:.35s}
}
@keyframes spIn{from{transform:scale(.2) rotate(-14deg);opacity:0}to{transform:none;opacity:1}}
@keyframes spUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
@keyframes spDot{50%{transform:translateY(-8px);opacity:.5}}
@keyframes hin{from{transform:translateY(26px) scale(.94);opacity:0}to{transform:none;opacity:1}}
.soc{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;width:100%}
.soc a{display:flex;align-items:center;gap:8px;text-decoration:none;font-weight:800;font-size:16px;padding:8px 18px 8px 10px;border-radius:26px;background:var(--surf);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line)}
.soc svg{width:30px;height:30px;display:block;flex:none}
.stk{background:var(--surf);border-radius:999px;padding:6px 16px;font-size:14px;font-weight:800;box-shadow:inset 0 0 0 2px var(--line);color:var(--ink)}.stk b{color:var(--red)}
.srow{width:100%;background:var(--surf);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 0 var(--line)}
html.q-low *,html.q-low *::before,html.q-low *::after{box-shadow:none!important;text-shadow:none!important;filter:none!important}
html.q-low [filter]{filter:none!important}
html.q-mid *{text-shadow:none!important}html.q-mid .osv,html.q-mid [filter]{filter:none!important}
html.a-off *,html.a-off *::before,html.a-off *::after{animation:none!important;transition-duration:.01s!important}
html.a-lite .ohd .dc,html.a-lite .bomb,html.a-lite .big.bn,html.a-lite .pw.clk .ph,html.a-lite .dk.clk .dback,html.a-lite .gh,html.a-lite .games .home,html.a-lite #splash *{animation:none!important}
.lang{direction:ltr;width:100%;display:flex;align-items:center;gap:8px}.lang::after{content:'';width:52px;flex:none}.lang .lg{flex:1;min-width:0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.lang .chip2{font-size:14px;padding:6px 16px}
.lvg{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%;max-width:360px}
.lv{font:inherit;font-weight:800;font-size:18px;aspect-ratio:1;border-radius:14px;border:2px solid var(--line);background:var(--surf);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;padding:0}
.lv small{font-size:12px;font-weight:500}
.lv.done{background:var(--green);border-color:var(--green);color:#fff}
.lv.cur{background:var(--blue);border-color:var(--blue);color:#fff;box-shadow:0 0 0 3px rgba(47,111,222,.3)}
.lv.boss{border-color:var(--red)}
.lv.boss.lock,.lv.boss.cur{background:rgba(216,67,43,.14);color:var(--red);box-shadow:none}
.lv.boss.cur{box-shadow:0 0 0 3px rgba(216,67,43,.3)}
.lv.lock{opacity:.5;cursor:not-allowed}

/* ===== Oops: خلفية بلون دور اللاعب زي الفيديو ===== */
body{transition:background-color .4s}
body.oopsbg{background:var(--obg)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 45%)!important;box-shadow:inset 0 0 70px rgba(255,255,255,.35)}
body.oopsbg footer,body.oopsbg footer a{color:rgba(255,255,255,.85)!important}
.og{background:none!important;box-shadow:none!important;padding:6px 2px}
.ogh{position:relative;justify-content:center;min-height:52px;margin-bottom:14px}
.ogh b{font-size:34px;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.22)}
.ogh .xb{position:absolute;inset-inline-end:0;top:0;width:52px;height:52px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;background:#fff;color:#2b2b35;box-shadow:0 2px 0 rgba(0,0,0,.2)}
.omsg{color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.25);font-weight:800}

.games .g2 .home:nth-child(4){animation-delay:.45s}
/* ===== من سيربح المليون ===== */
.mhd{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;width:100%}
.mpill{background:var(--surf);box-shadow:inset 0 0 0 2px var(--line);border-radius:999px;padding:4px 14px;font-weight:800;font-size:15px}
.mtm{display:flex;align-items:center;gap:10px;width:100%}.mbar{flex:1;height:12px;border-radius:8px;background:var(--line);overflow:hidden}.mbar i{display:block;height:100%;width:100%;background:var(--blue);transition:width .1s linear}
#mtn{font-size:26px;font-weight:800;min-width:36px}
.mtm.hot .mbar i{background:var(--red)}.mtm.hot #mtn{color:var(--red);animation:mpulse .5s ease-in-out infinite}
@keyframes mpulse{50%{transform:scale(1.35)}}
.mq{width:100%;background:var(--navy);color:#fff;border-radius:18px;padding:16px 14px;font-size:20px;font-weight:800;line-height:1.6;display:flex;flex-direction:column;gap:10px;align-items:center;box-shadow:inset 0 0 0 2px rgba(244,197,66,.55)}
.mfl{width:200px;max-width:70%;border-radius:8px;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.3),0 0 0 3px #fff}.mfl svg{display:block;width:100%;height:auto}
.mem{font-size:58px;line-height:1}
.mopts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.mo{font:inherit;font-weight:800;font-size:16px;display:flex;align-items:center;gap:8px;padding:10px 10px;border:0;border-radius:14px;background:var(--surf);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line);cursor:pointer;text-align:start;min-height:56px}
.mo b{flex:none;width:26px;height:26px;border-radius:50%;background:#F4C542;color:#3B2D00;display:flex;align-items:center;justify-content:center;font-size:14px}
.mo span{flex:1;min-width:0;overflow-wrap:anywhere}
.mo:active{transform:scale(.97)}
.mo:disabled{cursor:default}.mo.ok{background:var(--green);color:#fff;box-shadow:none}.mo.no{background:var(--red);color:#fff;box-shadow:none;animation:mshake .4s}.mo.dim{opacity:.45}
@keyframes mshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.mnx{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;min-height:10px}
.mfb{font-size:20px;font-weight:800}.mfb.good{color:var(--green)}.mfb.bad{color:var(--red)}
.mtro{font-size:72px;line-height:1;animation:mpop .6s cubic-bezier(.2,1.4,.4,1) both}@keyframes mpop{0%{transform:scale(.2) rotate(-20deg)}100%{transform:scale(1) rotate(0)}}
.mlbs{display:flex;flex-direction:column;gap:6px;width:100%}
.mlb{display:flex;align-items:center;gap:8px;background:var(--surf);border-radius:14px;padding:8px 12px;font-size:17px;box-shadow:inset 0 0 0 2px var(--line)}
.mlb.w{box-shadow:inset 0 0 0 3px #F4C542;background:linear-gradient(90deg,rgba(244,197,66,.22),transparent)}
.mlb .mrk{font-size:24px;width:34px;flex:none}.mlb b{flex:1;text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mlb small{color:var(--mute);font-weight:800}.mlb em{font-style:normal;font-weight:800;color:#C99A12}
.mconf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:50}
.mconf i{position:absolute;top:-16px;width:9px;height:14px;border-radius:2px;animation:mfall linear forwards}
@keyframes mfall{to{top:105%;margin-left:40px}}
@media (prefers-reduced-motion:reduce){.mconf,.mtro,.mo.no,.mtm.hot #mtn{animation:none!important}}
html.a-lite .mconf i,html.a-lite .mtro,html.a-lite .mtm.hot #mtn{animation-duration:1.8s}

.lang.hc::after{display:none}.lang.hc #coinb{flex:none;min-width:64px;justify-content:center}


/* ===== الرئيسية (تصميم جديد) ===== */
.hm{display:flex;flex-direction:column;gap:14px;width:100%}
.hm-top{display:flex;align-items:center;gap:8px;width:100%}
.hm-top .hm-ico{flex:none;width:42px;height:42px;padding:0;display:flex;align-items:center;justify-content:center;font-size:17px;border-radius:14px}
.hm-lang{flex:1;min-width:0;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.hm-lang .chip2{font-size:13px;padding:7px 13px;border-radius:999px}
.hm-tools{flex:none;display:flex;align-items:center;gap:6px}
.hm-tools #coinb{font-size:13px;padding:8px 11px;border-radius:999px;min-width:0;justify-content:center;gap:4px}
.hm-hero{position:relative;overflow:hidden;width:100%;border:0;border-radius:26px;padding:16px 16px 20px;cursor:pointer;font:inherit;color:#fff;text-align:center;background:radial-gradient(120% 90% at 50% -10%,#4A2F9E 0%,#241A54 45%,#161A38 100%);box-shadow:0 10px 28px rgba(16,12,50,.38),inset 0 0 0 2px rgba(255,255,255,.09)}
.hm-hero::before{content:'';position:absolute;left:-20%;right:-20%;top:-45%;height:75%;background:radial-gradient(closest-side,rgba(244,197,66,.20),transparent);pointer-events:none}
.hm-hero .hm-art{position:relative;width:156px;margin:0 auto -2px;filter:drop-shadow(0 12px 18px rgba(0,0,0,.38))}
.hm-hero .hm-art svg{width:100%;height:auto;display:block}
.hm-hero h1{position:relative;font-size:30px;letter-spacing:.3px;margin:2px 0 0;text-shadow:0 3px 0 rgba(0,0,0,.25)}
.hm-hero p{position:relative;margin:5px 0 12px;font-size:13px;font-weight:700;color:#C9C4EE}
.hm-cta{position:relative;display:inline-block;background:#F4C542;color:#3B2F47;font-weight:800;font-size:16px;padding:9px 34px;border-radius:999px;box-shadow:0 4px 0 #B98D18}
.hm-hero:active .hm-cta{transform:translateY(2px);box-shadow:0 2px 0 #B98D18}
.hm-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;width:100%}
.hm-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:0;border-radius:20px;padding:12px 6px 14px;min-height:128px;cursor:pointer;font:inherit;color:var(--ink);background:linear-gradient(180deg,rgba(139,92,246,.16),rgba(139,92,246,.03));box-shadow:inset 0 0 0 2px rgba(139,92,246,.42),0 4px 12px rgba(0,0,0,.10)}
.hm-card .em{width:100%;height:84px;display:flex;align-items:center;justify-content:center}
.hm-card .em svg{width:auto;height:100%;max-width:100%;display:block}
.hm-card h2{font-size:15px;font-weight:800;margin:0;line-height:1.3}
.hm-card.c-bomb{background:linear-gradient(180deg,rgba(242,116,58,.17),rgba(242,116,58,.03));box-shadow:inset 0 0 0 2px rgba(242,116,58,.45),0 4px 12px rgba(0,0,0,.10)}
.hm-card.c-guess{background:linear-gradient(180deg,rgba(139,92,246,.18),rgba(139,92,246,.03));box-shadow:inset 0 0 0 2px rgba(139,92,246,.45),0 4px 12px rgba(0,0,0,.10)}
.hm-card.c-oops{background:linear-gradient(180deg,rgba(247,161,43,.18),rgba(247,161,43,.03));box-shadow:inset 0 0 0 2px rgba(247,161,43,.45),0 4px 12px rgba(0,0,0,.10)}
.hm-card.c-mil{background:linear-gradient(180deg,rgba(244,197,66,.18),rgba(244,197,66,.03));box-shadow:inset 0 0 0 2px rgba(244,197,66,.45),0 4px 12px rgba(0,0,0,.10)}
.hm-card:active{transform:scale(.975)}
@media (prefers-reduced-motion:no-preference){.hm-hero{animation:hin .5s cubic-bezier(.2,1.2,.4,1) both}.hm-card{animation:hin .5s cubic-bezier(.2,1.2,.4,1) both}.hm-card:nth-child(1){animation-delay:.08s}.hm-card:nth-child(2){animation-delay:.16s}.hm-card:nth-child(3){animation-delay:.24s}.hm-card:nth-child(4){animation-delay:.32s}}
@media (max-width:360px){.hm-hero .hm-art{width:132px}.hm-hero h1{font-size:26px}.hm-card{min-height:116px}.hm-card .em{height:74px}}
html{background:var(--bg)}

/* حساب جوجل على الرئيسية */
.hm-herowrap{position:relative;width:100%}
.hm-intro{max-width:340px;margin:16px auto 4px;text-align:center;line-height:1.7;font-size:12.5px;color:#98a2b8}
.hm-acct{position:absolute;top:10px;inset-inline-start:10px;z-index:3;display:flex;align-items:center;gap:6px;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:13px;color:#fff;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28);backdrop-filter:blur(6px);border-radius:999px;padding:5px 12px 5px 8px}
.hm-acct b{font-weight:800}
.hm-acct svg{width:18px;height:18px;display:block;background:#fff;border-radius:50%;padding:2px}
.hm-acct.on{padding:3px;width:40px;height:40px;justify-content:center}
.hm-acct.on img{width:34px;height:34px;border-radius:50%;display:block;object-fit:cover}
.hm-acct:active{transform:scale(.96)}

/* شاشة الاختيار (جوجل أو ضيف) */
.hm-welcome{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;padding:14px 2px 6px}
.hmw-lang{display:flex;gap:6px;justify-content:center;align-items:center;margin-bottom:2px}
.hmw-lang .chip2{padding:6px 14px;font-size:12.5px}
.hmw-art{width:168px;margin-bottom:2px;filter:drop-shadow(0 12px 20px rgba(0,0,0,.4))}
.hmw-art svg{width:100%;height:auto;display:block}
.hm-welcome h1{font-size:30px;letter-spacing:.3px}
.hm-welcome p{margin:0}
.hmw-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:320px;border:0;border-radius:16px;padding:14px 18px;background:#fff;color:#1F2A5A;font:inherit;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.28);margin-top:4px}
.hmw-g svg{width:22px;height:22px;display:block}
.hmw-guest{width:100%;max-width:320px;border-radius:16px;padding:13px 18px;background:transparent;color:var(--ink);font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--line)}
.hmw-g:active,.hmw-guest:active{transform:scale(.98)}
/* help bot + notifications */
.chat{width:100%;max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:6px 2px;box-sizing:border-box}
.cm{align-self:flex-start;max-width:88%;background:var(--surf);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:10px 13px;font-weight:700;font-size:15px;line-height:1.6;text-align:start}
.cm.u{align-self:flex-end;background:var(--navy);color:#fff}
.chatin{display:flex;gap:8px;width:100%;align-items:center}.chatin input{flex:1;min-width:0}.chatin .b{width:auto;padding:12px 16px}
.nwbtn{position:relative}
.nwbdg{position:absolute;top:-4px;inset-inline-end:-4px;min-width:18px;height:18px;border-radius:9px;background:#E53935;color:#fff;font-size:11px;font-weight:800;align-items:center;justify-content:center;padding:0 4px;box-sizing:border-box}

/* help bot chat (restyled) */
.hbw{width:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;position:relative;height:min(72dvh,600px);background:var(--surf);border:1px solid var(--line);border-radius:22px;overflow:hidden;box-sizing:border-box}
.hbh{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);text-align:start}
.hbh b{display:block;font-size:16px}.hbh small{display:block;font-size:12px;color:var(--mute);font-weight:700}
.hba{width:38px;height:38px;border-radius:50%;background:var(--navy);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}
.hbl{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px 8px;display:flex;flex-direction:column;gap:10px;scroll-behavior:auto}
.hbm{display:flex;flex-direction:column;align-items:flex-start;max-width:86%;align-self:flex-start;animation:hbin .18s ease-out}
.hbm.u{align-items:flex-end;align-self:flex-end}
.hbb{padding:10px 14px;border-radius:20px;background:var(--bg);color:var(--ink);font-weight:700;font-size:15px;line-height:1.65;text-align:start;word-break:break-word;border-end-start-radius:6px}
.hbm.u .hbb{background:var(--navy);color:#fff;border-end-start-radius:20px;border-end-end-radius:6px}
.hbm small{margin:3px 8px 0;font-size:11px;color:var(--mute);font-weight:700}
.hbdots{display:inline-flex;gap:4px;padding:4px 2px}.hbdots i{width:7px;height:7px;border-radius:50%;background:var(--mute);animation:hbd 1s infinite ease-in-out}.hbdots i:nth-child(2){animation-delay:.15s}.hbdots i:nth-child(3){animation-delay:.3s}
@keyframes hbd{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
@keyframes hbin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.hbq{display:flex;flex-wrap:wrap;gap:6px;padding:4px 12px 8px;justify-content:flex-start}
.hbchip{font:inherit;font-weight:800;font-size:13px;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}
.hbc{display:flex;align-items:flex-end;gap:8px;margin:0 10px 10px;padding:8px 8px 8px 14px;padding-inline:14px 8px;background:var(--bg);border:1px solid var(--line);border-radius:22px}
.hbc textarea{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-weight:700;font-size:16px;resize:none;max-height:96px;padding:8px 0;line-height:1.4;text-align:start}
.hbs{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--ink);color:var(--bg);font-size:19px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.hbdn{position:absolute;inset-inline:0;margin-inline:auto;bottom:64px;width:max-content;height:38px;max-width:38px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:999px;border:0;background:var(--surf);color:var(--ink);box-shadow:0 8px 22px rgba(0,0,0,.42);cursor:pointer;overflow:hidden;opacity:0;visibility:hidden;transform:translateY(6px);pointer-events:none;transition:opacity .18s ease,transform .18s ease,max-width .18s ease,visibility .18s ease}
.hbdn.on{opacity:1;visibility:visible;transform:none;pointer-events:auto}
.hbdn.lb{max-width:210px;padding-inline-end:14px}
.hbdn .hbdni{flex:none;width:38px;height:38px;display:flex;align-items:center;justify-content:center}
.hbdn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.hbdn .hbdnl{display:none;white-space:nowrap;font-weight:800;font-size:13px;padding-inline-start:2px}
.hbdn.lb .hbdnl{display:inline}
@media (prefers-reduced-motion: reduce){.hbdn{transition:none;transform:none}}
.hbl{scrollbar-width:thin;scrollbar-color:var(--line) transparent}
/* bot icon (SVG) */
.bi{width:1.15em;height:1.15em;vertical-align:-.22em;flex:none}
.hba .bi{width:22px;height:22px;vertical-align:0}
.hm-ico .bi{width:20px;height:20px;vertical-align:0}
.hbb a{color:#8FB0FF;text-decoration:underline;word-break:break-all}
.dchc{width:100%;background:var(--surf);border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin-bottom:10px}
.dchh{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800;font-size:14px;margin-bottom:6px}
.dchh small{font-weight:600;font-size:11px;color:var(--mute)}
.dchr{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:4px 0;border-top:1px dashed var(--line)}
.dchh+.dchr{border-top:0}
.dchn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dchp{font-weight:800;color:#B8860B;white-space:nowrap}
.nc{color:var(--nc,inherit);font-weight:800}
.nc[data-fr]{box-shadow:0 0 0 2px var(--fr);border-radius:999px;padding:0 7px;display:inline-block}
.hm-acct.on{box-shadow:0 0 0 3px var(--fr,transparent)}
.nmchip{max-width:104px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--nc,inherit)}
.hm-top{flex-wrap:wrap}
.hm-lang{flex:0 0 auto}
.nmchip{max-width:76px;font-size:12px;padding:6px 10px}
.winfx{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}
.winfx i{position:absolute;top:-30px;left:var(--x);display:block}
.winfx-confetti i{width:9px;height:14px;background:var(--c);border-radius:2px;animation:wfFall var(--d) linear forwards}
.winfx-stars i{color:#FFD75E;font-size:var(--s);text-shadow:0 0 8px rgba(255,215,94,.8);animation:wfFall var(--d) linear forwards}
.winfx-thunder{display:flex;align-items:center;justify-content:center}
.winfx-thunder b{font-size:110px;animation:wfBolt 1.1s ease-out forwards}
@keyframes wfFall{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(115vh) rotate(540deg);opacity:.15}}
@keyframes wfBolt{0%{opacity:0;transform:scale(.4)}25%{opacity:1;transform:scale(1.25)}60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.6)}}
@media (prefers-reduced-motion:reduce){.winfx{display:none}}
/* ===== tidy home top bar ===== */
.hm-top{display:flex;align-items:center;gap:8px;width:100%;flex-wrap:wrap}
.hm-top .chip2{height:42px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 13px;font-size:14px;font-weight:800;line-height:1;transition:transform .12s ease,filter .12s ease,box-shadow .12s ease}
.hm-top .hm-ico{flex:0 0 auto;width:42px;min-width:42px;padding:0;font-size:17px}
.hm-top .hm-ico .bi{width:19px;height:19px}
.hm-top .nwbtn{position:relative}
.hm-top .chip2:hover{filter:brightness(1.07)}
.hm-top .chip2:active{transform:scale(.94)}
.hm-lang{flex:0 0 auto}
.hm-lang .chip2{height:42px;border-radius:14px;padding:0 14px;font-size:13px}
.hm-tools{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.hm-tools #coinb{height:42px;border-radius:14px;padding:0 12px;font-size:14px;gap:5px}
@media (max-width:430px){
 .hm-top{gap:6px}
 .hm-top .chip2{height:38px;font-size:13px;padding:0 10px}
 .hm-top .hm-ico{width:38px;min-width:38px;font-size:16px}
 .hm-top .hm-ico .bi{width:17px;height:17px}
 .hm-lang .chip2{height:38px;padding:0 11px;font-size:12px}
 .hm-tools{gap:6px}
 .hm-tools #coinb{height:38px;padding:0 10px;font-size:13px}
}

/* Rex voice bars: idle still, animating while recording or while Rex speaks */
.hbdict{position:relative;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:var(--mute);flex:0 0 auto}
.hbdict .hbmic{display:flex;align-items:center;justify-content:center}
.hbdict svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.hbbars{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;align-items:center;justify-content:center;gap:2px;height:18px;pointer-events:none;color:currentColor}
.hbdict.rec .hbbars,.hbdict.spk .hbbars{display:flex}
.hbdict.rec .hbmic,.hbdict.spk .hbmic{visibility:hidden}
.hbdict.rec{background:#8b2b3a;color:#fff}
.hbdict.spk{color:var(--ink)}
.hbbars i{display:block;width:2.5px;height:100%;border-radius:100px;background:currentColor;transform-origin:center;transform:scaleY(.08);transition:transform .06s ease-out}
.hbdict.rec .hbbars i,.hbdict.spk .hbbars i{animation:hbbar 1.1s ease-in-out infinite}
.hbdict.rec .hbbars i:nth-child(1),.hbdict.spk .hbbars i:nth-child(1){animation-delay:-.5s}
.hbdict.rec .hbbars i:nth-child(2),.hbdict.spk .hbbars i:nth-child(2){animation-delay:-.2s}
.hbdict.rec .hbbars i:nth-child(3),.hbdict.spk .hbbars i:nth-child(3){animation-delay:-.7s}
.hbdict.rec .hbbars i:nth-child(4),.hbdict.spk .hbbars i:nth-child(4){animation-delay:-.35s}
.hbdict.rec .hbbars i:nth-child(5),.hbdict.spk .hbbars i:nth-child(5){animation-delay:-.9s}
@keyframes hbbar{0%{transform:scaleY(.25)}50%{transform:scaleY(1)}100%{transform:scaleY(.5)}}
@media (prefers-reduced-motion: reduce){.hbbars i{animation:none!important;transition:none;transform:scaleY(.5)}}

/* Rex thinking bubble: article-skeleton shimmer */
.hbb.hbsk{position:relative;display:block;width:calc(var(--sk,72px) * 1.6);height:calc(var(--sk,72px) * .58);padding:9px 12px;overflow:hidden;color:#9fb0e0}
.hbsk>*{position:absolute;background-image:linear-gradient(90deg,color-mix(in srgb,currentColor 18%,transparent),color-mix(in srgb,currentColor 42%,transparent),color-mix(in srgb,currentColor 18%,transparent));background-size:300% 100%;background-repeat:no-repeat;animation:hbskshine 1.6s linear infinite}
.hbsk .skav{left:10%;top:24%;width:18%;aspect-ratio:1;border-radius:50%}
.hbsk .skl{left:36%;height:9%;border-radius:100px}
.hbsk .skl:nth-of-type(2){top:22%;width:40%}
.hbsk .skl:nth-of-type(3){top:46%;width:54%;animation-delay:.08s}
.hbsk .skl:nth-of-type(4){top:70%;width:38%;animation-delay:.16s}
@keyframes hbskshine{from{background-position:100% 0}to{background-position:0 0}}
@media (prefers-reduced-motion: reduce){.hbsk>*{animation:none;background-position:0 0}}

/* Rex note */
.rxn{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(6,10,24,.62);backdrop-filter:blur(3px)}
.rxnb{width:min(86vw,340px);background:var(--surf);color:var(--ink);border:1px solid var(--line);border-radius:22px;padding:22px 18px 16px;box-shadow:0 18px 50px rgba(0,0,0,.5);text-align:center}
.rxnt{font-weight:800;font-size:19px;line-height:1.5;margin-bottom:16px;word-break:break-word}

/* مساحة الإعلان: متسيبش مستطيل أبيض لو مفيش إعلان */
#ad-slot-bottom{background:transparent}
#ad-slot-bottom ins.adsbygoogle[data-ad-status="unfilled"]{display:none!important}
#ad-slot-bottom:has(ins.adsbygoogle[data-ad-status="unfilled"]){min-height:0!important;padding:0!important;margin:0!important}

/* قائمة الإشعارات: من غير قص */
.nwlist{max-height:none;overflow:visible;padding-bottom:10px}

/* ===== New Year pack (theme, splash, fireworks) ===== */
html[data-ny="1"] body{background:radial-gradient(1200px 600px at 50% -10%,#2A1050,#12071F 60%,#0B0512) fixed}
.ny-sky{position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.9;
 background-image:
  radial-gradient(2px 2px at 15% 25%,rgba(255,224,130,.95),transparent 60%),
  radial-gradient(2px 2px at 70% 15%,rgba(255,255,255,.9),transparent 60%),
  radial-gradient(2px 2px at 40% 60%,rgba(255,214,102,.9),transparent 60%),
  radial-gradient(2px 2px at 85% 70%,rgba(255,255,255,.85),transparent 60%),
  radial-gradient(2px 2px at 25% 85%,rgba(255,224,130,.85),transparent 60%),
  radial-gradient(2px 2px at 60% 45%,rgba(255,255,255,.7),transparent 60%);
 animation:nyTwinkle 4s ease-in-out infinite alternate}
@keyframes nyTwinkle{from{opacity:.35;transform:scale(1)}to{opacity:.95;transform:scale(1.02)}}
.ny-splash{margin:10px 0 12px;border-radius:16px;padding:14px 12px;text-align:center;color:#FFF6DA;font-weight:900;
 background:linear-gradient(135deg,#3A1D64,#1A0E2E 60%,#3A2A0C);border:1px solid rgba(244,197,66,.55);box-shadow:0 8px 28px rgba(0,0,0,.35)}
.ny-splash b{display:block;font-size:19px;letter-spacing:.3px}
.ny-splash small{display:block;margin-top:4px;font-weight:700;opacity:.9;font-size:12px}
.winfx-fireworks i{width:6px;height:6px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:wfBurst var(--d) ease-out forwards}
@keyframes wfBurst{0%{transform:translate(0,0) scale(.4);opacity:1}70%{opacity:1}100%{transform:translate(var(--tx),var(--ty)) scale(1.1);opacity:0}}
@media (prefers-reduced-motion:reduce){.ny-sky{animation:none}.winfx-fireworks{display:none}}

/* Millionaire vs-computer ladder */
.mlgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
.mlv{position:relative;aspect-ratio:1/1;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:#1b2340;color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center}
.mlv.boss{border-color:#E8B04A;background:#2a1f10;color:#F4C542}
.mlv.lk{opacity:.45;color:#8b93a7}
