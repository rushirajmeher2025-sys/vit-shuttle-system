(()=>{const host=document.querySelector('#planner');const root=host.attachShadow({mode:'open'});root.innerHTML="<style>:host{--paper:#fff;--ink:#202020;--sub:#616161;--rule:#ddd;--soft:#f4f4f4;--accent:#444;--land:#ededed;--road:#fff;--block:#d6d6d6;--park:#dedede;--pond:#ccc;--tree:#ccc;--shade:0 2px 3px #121b2310,0 14px 42px #121b2315}\n*{box-sizing:border-box}:host{display:block;margin:0;background:var(--paper);font:550 15px/1.45 Manrope,Arial,sans-serif;color:var(--ink)}button,input{font:inherit;color:inherit}button{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:none;border:0;min-height:44px;min-width:44px;padding:0;cursor:pointer;font-weight:750;transition:transform .14s,background .16s;border-radius:12px}button:hover{background:var(--soft)}button:active{transform:scale(.97);filter:brightness(.92)}:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.ico{width:21px;height:21px;flex:none}header,.brand,.row,.line,.mode,.step{display:flex;align-items:center}header{height:78px;padding:0 4vw;gap:18px;position:relative;z-index:2;border-bottom:1px solid var(--rule)}.brand{font-size:25px;letter-spacing:-1.3px;font-weight:800;gap:11px}.brand svg{width:40px}.campus{border-left:1px solid var(--rule);padding:5px 20px;color:var(--sub);font-size:14px}.spacer{flex:1}.pass{padding:0 16px;border:1px solid var(--rule);border-radius:30px;font-size:14px}\nmain{height:calc(100dvh - 144px);position:relative;background:var(--land);overflow:hidden}#map{position:absolute;inset:0 0 0 420px;overflow:hidden}#city{width:100%;height:100%;touch-action:none;cursor:grab;display:block}#city:active{cursor:grabbing}.legend,.zoom{position:absolute;right:22px}.legend{bottom:14px;font-size:11px;color:var(--sub);background:var(--paper);padding:3px 7px;border-radius:5px}.zoom{bottom:52px;display:grid;background:var(--paper);box-shadow:var(--shade);border-radius:15px}.zoom button+button{border-top:1px solid var(--rule)}\n#sheet,dialog{background:var(--paper);border:1px solid var(--rule);border-radius:26px;box-shadow:var(--shade);width:405px;max-height:calc(100% - 48px);padding:27px;overflow:auto;scrollbar-width:thin;color:var(--ink)}#sheet{position:absolute;left:3vw;top:50%;transform:translateY(-50%)}dialog{width:min(420px,94vw);max-height:88dvh}dialog::backdrop{background:#0c18265c}dialog[open],.enter{animation:appear .2s ease-out}@keyframes appear{from{opacity:.4;translate:0 9px}}\nh1,h2,p{margin:0}h1{font-size:28px;letter-spacing:-1.1px;line-height:1.2}h2{font-size:19px;letter-spacing:-.6px}.row{justify-content:space-between;gap:10px}small,.muted{color:var(--sub);font-size:13px;font-weight:550}.eyebrow{font-weight:800;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--sub)}\n.selector{margin:22px 0;display:grid;background:var(--soft);border-radius:16px;padding:0 15px;box-shadow:inset 0 1px 3px #0000000c}.line{gap:13px;justify-content:start;text-align:left;width:100%;min-height:56px;font-weight:700}.line+.line{border-top:1px solid var(--rule);border-radius:0}.dot{width:13px;height:13px;border:3px solid var(--ink);border-radius:50%;margin:0 4px;position:relative}.dot:after{content:'';position:absolute;height:34px;top:12px;left:3px;border-left:1px dashed var(--sub)}.pin{color:var(--accent);display:flex}.selector small{margin-left:auto}.mode{gap:10px;margin:14px 0}.mode button{flex:1;border:1px solid var(--rule);padding:10px 12px;justify-content:flex-start;line-height:1.3;text-align:left}.mode button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:var(--wash,var(--soft))}.mode small,.item small{display:block;font-size:12px;margin-top:3px}.big{font-size:34px;font-weight:800;letter-spacing:-1.6px}.time{font-variant-numeric:tabular-nums;font-weight:800}.time small{display:block;text-align:right}.badge{background:var(--ink);color:var(--paper);display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:9px;font-size:15px;font-weight:800}.steps{display:flex;align-items:center;gap:9px;margin:16px 0 8px}.steps i{flex:1;border-top:2px dotted var(--sub)}.step{font-size:13px;gap:5px;font-weight:750}.primary{background:var(--accent);color:white;width:100%;min-height:54px;margin-top:20px;border-radius:15px;box-shadow:inset 0 1px #ffffff38,inset 0 -2px #0002,0 4px 9px #0001}.primary:hover{background:var(--accent);filter:brightness(.94)}.item{display:flex;justify-content:start;gap:14px;width:100%;border-bottom:1px solid var(--rule);border-radius:0;padding:16px 4px;text-align:left}.item .ico:last-child{margin-left:auto}.search{width:100%;border:none;background:var(--soft);padding:14px;border-radius:14px;margin:14px 0}#toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);padding:12px 20px;border-radius:16px;color:var(--paper);background:var(--ink);width:max-content;max-width:92vw;pointer-events:none}#toast:empty{display:none}.gap{margin:18px 0}.stamp{text-align:center;padding:25px 0;border-block:2px dashed var(--rule);margin:22px 0}.stamp strong{display:block;font-size:40px}\n@media(max-width:800px){header{height:60px;padding:0 14px;gap:7px}.brand{font-size:21px;gap:7px}.brand svg{width:33px}.campus{display:none}.pass{padding:0 11px;font-size:13px;min-height:39px}main{height:auto;overflow:visible}#map{position:relative;inset:auto;height:clamp(268px,36dvh,460px)}#sheet{position:relative;left:0;top:auto;transform:none;margin-top:-18px;width:100%;border:0;border-radius:26px 26px 0 0;max-height:none;padding:21px max(18px,5vw) calc(24px + env(safe-area-inset-bottom));min-height:calc(64dvh - 110px)}.selector{margin:13px 0}.line{min-height:47px}.dot:after{height:25px}.zoom{right:10px;bottom:33px}.zoom button{min-height:39px;min-width:39px}.legend{left:11px;top:9px;bottom:auto;right:auto;font-size:10px}.mode{margin:12px 0}.mode button{padding:9px;gap:6px}.big{font-size:29px}h1{font-size:24px}.primary{margin-top:16px}.steps{margin:12px 0 7px}.step{font-size:12px}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n:host{--ink:#19293a;--sub:#526275;--accent:#bd421b;--rule:#dce1e5;--soft:#f3f5f7;--wash:#fff3ec;--land:#eeeae1;--block:#dbd6cc;--park:#cbdfbd;--tree:#aacba3;--pond:#accfdc}\n:host(.dark){color-scheme:dark;--ink:#f6f5f1;--paper:#19232f;--sub:#bdcad6;--accent:#ff966b;--soft:#101a26;--wash:#402d2a;--rule:#394653;--land:#253342;--block:#304254;--road:#455465;--tree:#35534a;--park:#2c493e;--pond:#173042}\n:host(.dark) .primary{color:#251805}\n:host(.dark) .brand svg path{stroke:#251805}\n#map{left:0}\n.mode button[aria-pressed=true] .ico{color:var(--accent)}\n#city .draw{animation:trace .55s ease-out backwards}\n@keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}\n@media(max-width:800px){.zoom{bottom:auto;top:14px}.zoom button{min-width:35px;min-height:34px}.step .ico{width:17px}.steps{gap:6px}}\n@media(max-width:360px){.mode button{font-size:13px}.mode small{font-size:11px}.step{font-size:11px}.steps{gap:3px}.step .ico{width:15px}}\n@media(prefers-reduced-motion:reduce){#city .draw{animation:none}}\nmain{min-height:480px} @media(max-width:800px){main{min-height:0}#sheet{padding-bottom:14px;min-height:0}#map{height:clamp(225px,38dvh,370px)}} #toast{bottom:96px;z-index:200}dialog{margin:auto}.line{font-size:14px} .routeLink{width:100%;margin-top:6px;font-size:14px;color:var(--accent)}</style><main>\n<section id=\"map\" aria-label=\"Illustrative campus map\">\n<svg id=\"city\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 600\" role=\"img\" aria-label=\"Campus route from Men's Hostels to SJT\"></svg>\n<div class=\"zoom\"><button data-do=\"plus\" aria-label=\"Zoom in\"></button><button data-do=\"minus\" aria-label=\"Zoom out\"></button><button data-do=\"locate\" aria-label=\"Fit route\"></button></div>\n<small class=\"legend\">VIT Vellore \u00b7 Demo map</small>\n</section>\n<aside id=\"sheet\"></aside>\n</main>\n<dialog><div id=\"panel\"></div></dialog><div role=\"status\" id=\"toast\"></div>\n";
const icons={"arrow-left": "\n<svg\n  class=\"lucide lucide-arrow-left\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m12 19-7-7 7-7\" />\n  <path d=\"M19 12H5\" />\n", "arrow-right": "\n<svg\n  class=\"lucide lucide-arrow-right\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 12h14\" />\n  <path d=\"m12 5 7 7-7 7\" />\n", "bell": "\n<svg\n  class=\"lucide lucide-bell\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" />\n  <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />\n", "bookmark": "\n<svg\n  class=\"lucide lucide-bookmark\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />\n", "bus": "\n<svg\n  class=\"lucide lucide-bus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M8 6v6\" />\n  <path d=\"M15 6v6\" />\n  <path d=\"M2 12h19.6\" />\n  <path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\" />\n  <circle cx=\"7\" cy=\"18\" r=\"2\" />\n  <path d=\"M9 18h5\" />\n  <circle cx=\"16\" cy=\"18\" r=\"2\" />\n", "check": "\n<svg\n  class=\"lucide lucide-check\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20 6 9 17l-5-5\" />\n", "chevron-right": "\n<svg\n  class=\"lucide lucide-chevron-right\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m9 18 6-6-6-6\" />\n", "clock": "\n<svg\n  class=\"lucide lucide-clock\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 6v6l4 2\" />\n", "footprints": "\n<svg\n  class=\"lucide lucide-footprints\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" />\n  <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" />\n  <path d=\"M16 17h4\" />\n  <path d=\"M4 13h4\" />\n", "locate": "\n<svg\n  class=\"lucide lucide-locate\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\" />\n  <line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\" />\n  <line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\" />\n  <line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\" />\n  <circle cx=\"12\" cy=\"12\" r=\"7\" />\n", "map-pin": "\n<svg\n  class=\"lucide lucide-map-pin\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" />\n  <circle cx=\"12\" cy=\"10\" r=\"3\" />\n", "minus": "\n<svg\n  class=\"lucide lucide-minus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 12h14\" />\n", "moon": "\n<svg\n  class=\"lucide lucide-moon\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />\n", "navigation": "\n<svg\n  class=\"lucide lucide-navigation\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" />\n", "plus": "\n<svg\n  class=\"lucide lucide-plus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 12h14\" />\n  <path d=\"M12 5v14\" />\n", "rotate-ccw": "\n<svg\n  class=\"lucide lucide-rotate-ccw\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" />\n  <path d=\"M3 3v5h5\" />\n", "route": "\n<svg\n  class=\"lucide lucide-route\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\" />\n  <circle cx=\"18\" cy=\"19\" r=\"3\" />\n  <circle cx=\"6\" cy=\"5\" r=\"3\" />\n", "search": "\n<svg\n  class=\"lucide lucide-search\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m21 21-4.34-4.34\" />\n  <circle cx=\"11\" cy=\"11\" r=\"8\" />\n", "sun": "\n<svg\n  class=\"lucide lucide-sun\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"4\" />\n  <path d=\"M12 2v2\" />\n  <path d=\"M12 20v2\" />\n  <path d=\"m4.93 4.93 1.41 1.41\" />\n  <path d=\"m17.66 17.66 1.41 1.41\" />\n  <path d=\"M2 12h2\" />\n  <path d=\"M20 12h2\" />\n  <path d=\"m6.34 17.66-1.41 1.41\" />\n  <path d=\"m19.07 4.93-1.41 1.41\" />\n", "ticket": "\n<svg\n  class=\"lucide lucide-ticket\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\" />\n  <path d=\"M13 5v2\" />\n  <path d=\"M13 17v2\" />\n  <path d=\"M13 11v2\" />\n", "users": "\n<svg\n  class=\"lucide lucide-users\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" />\n  <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" />\n  <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" />\n  <circle cx=\"9\" cy=\"7\" r=\"4\" />\n", "x": "\n<svg\n  class=\"lucide lucide-x\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M18 6 6 18\" />\n  <path d=\"m6 6 12 12\" />\n"}

function syncTrip(id,from,to){
 const text='Bus '+id+' · '+from+' → '+to
 document.querySelectorAll('[data-trip]').forEach(n=>n.textContent=text)
 const query=new URLSearchParams({route:id,from:start,to:end})
 document.querySelectorAll('a[href*="map.html"]').forEach(n=>n.href='map.html?'+query)
 if(typeof currentShuttleSPA!=='undefined')currentShuttleSPA=String(id)
}
function openFleet(){
 if(typeof switchTab==='function') switchTab('map')
 else location.href='map.html?'+new URLSearchParams({route:trip().id,from:start,to:end})
}
let vip=false
const reflect=()=>host.classList.toggle('dark',document.documentElement.classList.contains('dark'))
reflect()
new MutationObserver(reflect).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
const $=s=>root.querySelector(s)
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k].split('<svg')[1].split('>').slice(1).join('>')+'</svg>'
const stops=[["Men’s Hostels",125,448],["Main Gate",290,470],["Library",290,307],["SJT",478,172],["Tech Tower",478,307],["Food Court",125,307],["Main Building",478,470],["Ladies’ Hostels",125,172],["PRP",290,172]]
const lines=[[0,5,2,8,3,4,6,1],[7,8,3,4,2,5,0,1,6]]
let start=0,end=3,walk=false,phase=0,remind=false,scale=1,dx=0,dy=0,map=$('#city'),timer
const geo=[[12.97381,79.164065],[12.968634,79.156367],[12.968807,79.15694],[12.971847,79.163585],[12.9705,79.1592],[12.969718,79.158588],[12.9698,79.1578],[12.968256,79.159605],[12.972287,79.16609]]
const strings={'I boarded':['ஏறிவிட்டேன்','सवार हो गया'],'I arrived':['வந்துவிட்டேன்','पहुँच गया'],"Faster": ["விரைவு", "तेज़"], "Same ETA": ["ஒரே நேரம்", "समान समय"], "Done": ["முடிந்தது", "हो गया"], "No matching stops": ["நிறுத்தம் இல்லை", "कोई स्टॉप नहीं मिला"], "Student": ["மாணவர்", "छात्र"], "Faculty": ["ஆசிரியர்", "शिक्षक"], "Driver": ["ஓட்டுநர்", "चालक"], "Arrival": ["வருகை", "आगमन"], "Simulated journey": ["மாதிரிப் பயணம்", "नमूना यात्रा"], "Remind me at arrival": ["வந்ததும் நினைவூட்டு", "पहुँचने पर याद दिलाएँ"], "Preview only. Not valid for boarding.": ["முன்னோட்டம் மட்டும். பயணத்திற்கு செல்லாது.", "केवल पूर्वावलोकन। यात्रा के लिए मान्य नहीं।"], "Walking directions to": ["நடை வழி", "पैदल मार्ग"], "Unsave": ["நீக்கு", "हटाएँ"], "Clear trips and classes": ["பயணங்கள் மற்றும் வகுப்புகளை நீக்கு", "यात्राएँ और कक्षाएँ हटाएँ"], "Clear saved preferences and trips": ["விருப்பங்களையும் பயணங்களையும் நீக்கு", "प्राथमिकताएँ और यात्राएँ हटाएँ"], "Keep Wayline open for reminders": ["நினைவூட்ட Wayline திறந்திருக்க வேண்டும்", "सूचना के लिए Wayline खुला रखें"], "Background reminder active": ["பின்னணி நினைவூட்டல் இயங்குகிறது", "पृष्ठभूमि सूचना चालू"], "Camera": ["கேமரா", "कैमरा"], "Sign out": ["வெளியேறு", "लॉग आउट"], "Driver shift": ["ஓட்டுநர் பணி", "चालक की पाली"], "Check demo code": ["பயணக் குறியீட்டைச் சரிபார்", "बोर्डिंग कोड जाँचें"], "Test once": ["சரிபார்த்துப் பயன்படுத்து", "जाँचकर उपयोग करें"], "Check payment / show QR": ["பணம் சரிபார் / QR காட்டு", "भुगतान जाँचें / QR दिखाएँ"], "Open UPI payment": ["UPI கட்டணம்", "UPI भुगतान खोलें"], "Pay ₹20 via UPI": ["UPI மூலம் ₹20 செலுத்து", "UPI से ₹20 दें"], "Preview only · No boarding authorization": ["முன்னோட்டம் மட்டும் · பயணத்திற்கு செல்லாது", "केवल पूर्वावलोकन · यात्रा मान्य नहीं"], "Remove order from device": ["ஆர்டரை நீக்கு", "ऑर्डर हटाएँ"], "On": ["இயக்கம்", "चालू"], "Off": ["நிறுத்தம்", "बंद"], "Validate pass": ["பயணச் சீட்டைச் சரிபார்", "पास जाँचें"], "End shift": ["பணியை முடி", "पाली समाप्त करें"], "Start GPS sharing": ["GPS பகிர்வைத் தொடங்கு", "GPS साझा करें"], "Confirm arrival": ["வருகையை உறுதிசெய்", "आगमन की पुष्टि करें"],
'Plan your trip':['பயணத் திட்டம்','यात्रा की योजना'],'From':['இருந்து','से'],'To':['வரை','तक'],'Walk':['நடை','पैदल'],'Bus':['பேருந்து','बस'],'View journey':['பயணம் பார்க்க','यात्रा देखें'],'Start walking':['நடக்கத் தொடங்கு','पैदल चलें'],'Home':['முகப்பு','होम'],'Trips':['பயணங்கள்','यात्राएँ'],'Pass':['பாஸ்','पास'],'Profile':['சுயவிவரம்','प्रोफ़ाइल'],'Language':['மொழி','भाषा'],'Saved stops':['சேமித்த இடங்கள்','सहेजे गए स्टॉप'],'Recent trips':['சமீபப் பயணங்கள்','हाल की यात्राएँ'],'Class timetable':['வகுப்பு அட்டவணை','समय सारणी'],'Use nearest stop':['அருகிலுள்ள நிறுத்தம்','निकटतम स्टॉप'],'Reminders':['நினைவூட்டல்கள்','रिमाइंडर'],'Fleet map':['பேருந்து வரைபடம்','बस मानचित्र'],'Save destination':['இடத்தை சேமி','गंतव्य सहेजें'],'Sign in':['உள்நுழை','साइन इन'],'Free':['இலவசம்','मुफ़्त'],'Simulate boarding':['ஏறும் மாதிரி','बस में चढ़ें'],'Simulate arrival':['வருகை மாதிரி','गंतव्य पर पहुँचें'],'Plan another trip':['அடுத்த பயணம்','नई यात्रा'],'Remind me before arrival':['வருகை நினைவூட்டல்','आगमन का रिमाइंडर'],'Reminder on':['நினைவூட்டல் செயலில்','रिमाइंडर चालू'],'Leaving from':['புறப்படும் இடம்','प्रस्थान'],'Going to':['சேரும் இடம்','गंतव्य'],'Security':['பாதுகாப்பு','सुरक्षा'],'Add class':['வகுப்பு சேர்','कक्षा जोड़ें'],'Settings':['அமைப்புகள்','सेटिंग्स']}
const defaults={lang:0,saved:[],history:[],classes:[],gps:false,alerts:false}
let prefs=defaults,token='',account='',uid='',fleet=[],driver,watch,ready=false,lastAlert='',pending=false
const t=k=>strings[k]?.[prefs.lang-1]||k
let baseline={},profileMeta={}, syncing=false, canSync=false, dirty={}, previous={}
const cacheKey=()=>uid?'wayline.v2.'+uid:'wayline.v2'
function packed(){
 return {language:prefs.lang,pickup:prefs.gps,alerts:prefs.alerts,
  saved:prefs.saved.map(String),history:prefs.history.map(h=>h.join(':')),
  classes:prefs.classes.map(([d,time,i])=>[d||7,+time.slice(0,2)*60+Number(time.slice(3)),i].join(':')),
  simulations:prefs.simulations||[]}
}
function unpack(data){
 if('language' in data)prefs.lang=data.language
 if('pickup' in data)prefs.gps=data.pickup
 if('alerts' in data)prefs.alerts=data.alerts
 if(data.saved)prefs.saved=data.saved.map(Number)
 if(data.history)prefs.history=data.history.map(h=>{const [a,b,w]=h.split(':');return [+a,+b,w==='true']})
 if(data.classes)prefs.classes=data.classes.map(c=>{
   const [d,m,i]=c.split(':').map(Number)
   return [d%7,[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':'),i]
 })
 if(data.simulations)prefs.simulations=data.simulations
}
function readLocal(){
 prefs={...defaults,saved:[],history:[],classes:[],simulations:[]};dirty={}
 try{const data=JSON.parse(localStorage.getItem(cacheKey())||'{}');Object.assign(prefs,data);dirty=data.pendingSync||{};baseline=data.baseline||{}}
 catch{}
 previous=packed()
}
function cachePrefs(){
 try{localStorage.setItem(cacheKey(),JSON.stringify({...prefs,baseline,pendingSync:dirty}))}catch{notify('Storage unavailable')}
}
function persist(){
 const data=packed()
 if(canSync)for(const key of Object.keys(data))if(JSON.stringify(data[key])!==JSON.stringify(previous[key]))dirty[key]=data[key]
 previous=data;cachePrefs();syncStudent()
}
function switchStudent(user){
 profileMeta=user?.user_metadata||{}
 canSync=account==='student'&&!!user?.identities?.some(i=>i.provider==='google')
 readLocal()
 phase=0;remind=false;vip=false;walk=false
 if(!params.has('route')){start=0;end=3;suggest()}
 render()
 if(canSync)setTimeout(()=>syncStudent(true),0)
}
async function syncStudent(initial=false){
 if(!canSync||syncing||!uid||!navigator.onLine)return
 const owner=uid,sent={...dirty}
 syncing=true
 try{
  const {data,error}=await client.rpc('wayline_merge',{expected_id:owner,changes:sent,baseline})
  if(error||!data)throw Error()
  if(owner!==uid)return
  for(const k of Object.keys(sent))if(dirty[k]===sent[k])delete dirty[k]
  const before=JSON.stringify(previous)
  baseline=data;unpack({...data,...dirty});previous=packed();cachePrefs()
  if(before!==JSON.stringify(previous)){
   if(initial&&!phase&&!params.has('route'))suggest()
   render()
  }
 }catch{if(owner===uid&&Object.keys(sent).length)notify('Saved locally · Sync will retry')}
 finally{
  syncing=false
  if(owner!==uid||Object.keys(dirty).some(k=>sent[k]!==dirty[k]))setTimeout(()=>syncStudent(),0)
 }
}
readLocal()
window.addEventListener('online',()=>syncStudent())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncStudent()})
setInterval(()=>{if(!document.hidden)syncStudent()},240000)
function showIdentity(){
 const who=document.createElement('div');who.className='item'
 const photo=profileMeta.avatar_url||profileMeta.picture
 if(typeof photo==='string'&&/^https:\/\/[\w.-]+\.googleusercontent\.com\//i.test(photo)){
  const img=new Image(36,36);img.alt='';img.referrerPolicy='no-referrer';img.style.borderRadius='50%';img.onerror=()=>img.remove();img.src=photo;who.append(img)
 }
 const info=document.createElement('div');info.style.overflowWrap='anywhere'
 info.textContent=profileMeta.full_name||profileMeta.name||account
 const email=document.createElement('small');email.style.display='block';email.textContent=identity
 info.append(email);who.append(info);$('#language').parentElement.before(who)
}

const distance=(lat,lng,i)=>Math.hypot((geo[i][0]-lat)*111195,(geo[i][1]-lng)*108390)
let disruptions=[],offline=false,lost=false
const bulletins=document.querySelector('[title="Bulletins"]')
if(bulletins)bulletins.onclick=()=>popup('Service updates',offline?'Updates unavailable. Check your connection.':disruptions.length?disruptions.map(d=>'<p>Bus '+Number(String(d.shuttleId).split('_').pop())+' · '+(Number(d.delayMinutes)>0?Number(d.delayMinutes)+' min reported delay':'Service disruption')+'</p>').join(''):'No current reports. Service hours are unverified.')
const busId=()=>vip?201:start===7||end===7?102:101
const current=()=>fleet.find(v=>v.shuttleId.endsWith('_'+busId())&&Date.now()-Date.parse(v.lastUpdated)<60000&&Date.parse(v.lastUpdated)<=Date.now()+5000)
function estimate(){
 const v=current()
 if(!v)return null
 const p=v.prediction,line=lines[busId()-101]
 const wait=line&&p?.direction===Math.sign(line.indexOf(end)-line.indexOf(start))?p.arrivals?.[start]:null
 return {wait:Number.isInteger(wait)&&wait>=0?wait:null,seats:v.occupied==null?null:Number(v.capacity)-Number(v.occupied)}
}
function guidance(){
 const e=estimate()
 if(!e)return lost?'Signal lost · Estimate':offline?'Offline · Estimate':'Estimated · No live GPS'
 if(e.seats===0)return 'Full · Walk instead'
 if(e.wait==null)return 'GPS · Pickup unknown'
 if(e.wait<2)return 'Arriving · May miss'
 return 'Pickup ~'+e.wait+' min'+(e.seats==null?'':' · '+e.seats+' seats')
}
function decision(){
 const {busMinutes,foot,unavailable}=trip()
 const now=new Date(),m=now.getHours()*60+now.getMinutes()
 const next=prefs.classes.filter(([d,h,i])=>i===end&&d===now.getDay()).map(([,h])=>Number(h.slice(0,2))*60+Number(h.slice(-2))-m).filter(v=>v>=0&&v<=60).sort((a,b)=>a-b)[0]
 if(next!=null){const left=next-(unavailable?foot:Math.min(foot,busMinutes))-3;return left<=0?'Class · Leave now':'Class · Leave in '+left+' min'}
 if(unavailable)return 'Walk · '+foot+' min'
 const diff=busMinutes-foot
 return diff===0?t('Same ETA'):t(diff>0?'Walk':'Bus')+' · '+Math.abs(diff)+' min faster'
}
function tell(text){
 notify(text)
 if(prefs.alerts&&window.Notification?.permission==='granted')try{new Notification('Wayline',{body:text})}catch{}
}
function locatePickup(){
 if(!navigator.geolocation)return notify('GPS unavailable')
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
 const ds=geo.map((_,i)=>distance(c.latitude,c.longitude,i)),j=ds.indexOf(Math.min(...ds))
 if(ds[j]>1500||c.accuracy>500)return notify('Outside campus or low GPS accuracy')
 if(j===end||phase)return notify('Nearest stop: '+stops[j][0])
 start=j;vip=false;render();notify('Pickup · '+stops[j][0])
 },()=>notify('Location unavailable. Choose a stop manually.'),{maximumAge:60000,timeout:9000})
}
const apiBase=window.WAYLINE_URL|| (location.protocol==='file:'?'':location.origin)
async function api(action,data){
 if(apiBase&&!/^https:\/\//.test(apiBase)&&!['localhost','127.0.0.1'].includes(new URL(apiBase).hostname))throw Error('Secure server required')
 if(!apiBase)throw Error('Open the hosted app for online services.')
 const response=await fetch(apiBase+'/api/wayline/'+action,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',...(token&&data?{Authorization:'Bearer '+token}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(12000)})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Online service unavailable')
 const obj=await response.json();if(!response.ok)throw Error(obj.error||'Service unavailable')
 return obj
}
const entry=(a,label,k='chevron-right',extra='')=>btn(a,icon(k)+t(label),'item',extra)
const attr=i=>'data-i="'+i+'"'
function trips(){
 popup(t('Trips'),entry('fleet','Fleet map','locate')+'<a class="item" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin='+geo[start]+'&destination='+geo[end]+'&travelmode=walking">'+t('Walking directions to')+' '+stops[end][0]+'</a>'+entry('save',prefs.saved.includes(end)?t('Unsave')+' '+stops[end][0]:'Save destination','bookmark')+
 (!prefs.saved.length&&!prefs.history.length&&!prefs.classes.length?'<p>Save a stop or add a class to plan your next trip.</p>':'')+
 (prefs.saved.length?'<h3>'+t('Saved stops')+'</h3>':'')+prefs.saved.map(i=>entry('place',stops[i][0],'map-pin',attr(i))).join('')+
 (prefs.simulations?.length?'<details><summary>Payment simulations</summary>'+prefs.simulations.map(row=>{const [at,bus]=row.split(':').map(Number);return '<p>Bus '+bus+' · ₹20 simulated · '+new Date(at).toLocaleString()+' · No charge</p>'}).join('')+'</details>':'')+
 (prefs.history.length?'<h3>'+t('Recent trips')+'</h3>':'')+prefs.history.map(([a,b,w],i)=>entry('repeat',stops[a][0]+' → '+stops[b][0],w?'footprints':'bus',attr(i))).join('')+
 '<h3>'+t('Class timetable')+'</h3>'+prefs.classes.map(([day,time,d],i)=>entry('removeClass',['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][day]+' '+time+' · '+stops[d][0],'x',attr(i))).join('')+
 '<select id="day" aria-label="Weekday" class="search">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((n,i)=>'<option value="'+i+'" '+(i===new Date().getDay()?'selected':'')+'>'+n+'</option>').join('')+'</select><input aria-label="Class time" class="search" type="time" value="09:00">'+btn('class',t('Add class')+' · '+stops[end][0],'primary'))
}
function profile(){
 popup(t('Profile'),'<label>'+t('Language')+'<select class="search" id="language">'+['English','தமிழ்','हिन्दी'].map((n,i)=>'<option value="'+i+'" '+(prefs.lang===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 entry('gps',t('Use nearest stop')+' · '+t(prefs.gps?'On':'Off'),'locate')+entry('alerts',t('Reminders')+' · '+t(prefs.alerts?'On':'Off'),'bell')+
 '<a class="item" href="tel:+914162202527">'+t('Security')+' · VIT hostel · 0416 220 2527</a>'+
 (token?entry('logout','Sign out'):entry('login','Sign in'))+
 (account==='driver'?entry('drive','Driver shift','bus'):'')+
 (account==='admin'?entry('admin','Admin console'):'')+
 (driver?entry('stopShift','End shift'):'')+
 entry('replay','Watch Demo','bus')+entry('clear','Clear saved preferences and trips','rotate-ccw')+'<small>'+t('Keep Wayline open for reminders')+'</small>')
 if(uid)showIdentity()
 $('#language').onchange=e=>{prefs.lang=+e.target.value;persist();render();profile()}
}
function pass(){
 popup(t('Pass'),'<div class="stamp">'+icon('ticket')+'<strong>Bus '+trip().id+'</strong>'+stops[start][0]+' → '+stops[end][0]+'</div><p>Preview only · No boarding authorization</p>'+
 (!token?entry('login','Sign in'):vip||!canSync?'':btn('simulate','Simulate ₹20 payment','primary'))+
 ((account==='driver'||account==='admin')?entry('scan','Check demo code'):''))
}
let client,identity='',authInit,authVersion=0
const campus=email=>/^[^@\s]+@(vitstudent|vit)\.ac\.in$/i.exec(email)
function clearAccount(){
 authVersion++;token=account=uid=identity='';stopShift();switchStudent(null)
}
function identify(user,session){
 const role=user?.app_metadata?.role
 const domain=campus(user?.email||'')
 const kind=['driver','admin'].includes(role)?role:domain?(domain[1].toLowerCase()==='vit'?'faculty':'student'):null
 if(!session||!user?.email_confirmed_at||!kind)throw Error('Use a verified VIT account.')
 uid=user.id;identity=user.email;account=kind;token=session.access_token;switchStudent(user)
}
async function startStudentGoogle(){
 if(!['https:','http:'].includes(location.protocol)||(location.protocol==='http:'&&!['localhost','127.0.0.1'].includes(location.hostname)))throw Error('Open the hosted Wayline app to sign in.')
 await initAccount()
 sessionStorage.setItem('waylineGoogle',String(Date.now()))
 const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/',queryParams:{hd:'vitstudent.ac.in',prompt:'select_account'}}})
 if(error){sessionStorage.removeItem('waylineGoogle');throw error}
}
async function finishStudentGoogle(){
 const url=new URL(location.href)
 const started=sessionStorage.getItem('waylineGoogle')
 const code=url.searchParams.get('code')
 if(!started||!(code||url.searchParams.has('error')||url.hash.includes('error=')))return
 sessionStorage.removeItem('waylineGoogle')
 history.replaceState(null,'',url.pathname)
 try{
 if(!code||Date.now()-Number(started)>900000)throw Error()
 const {data,error}=await client.auth.exchangeCodeForSession(code)
 if(error||!data.session)throw Error()
 const verified=await client.auth.getUser()
 const user=verified.data?.user
 const ok=user?.id===data.session.user.id && user?.email_confirmed_at && /^[^@\s]+@vitstudent\.ac\.in$/i.test(user?.email||'') && user?.identities?.some(i=>i.provider==='google') && !['driver','admin'].includes(user?.app_metadata?.role)
 if(!ok){
 await client.auth.signOut({scope:'local'})
 clearAccount()
 popup('Student account required','Choose your verified @vitstudent.ac.in Google account.'+btn('google','Choose another account','primary'))
 return
 }
 identify(user,data.session)
 notify('Signed in with your VIT student account.')
 }catch{clearAccount();popup('Sign-in incomplete','Try again in the same browser.'+btn('login','Back to sign in','primary'))}
}

async function initAccount(){
 if(authInit)return authInit
 authInit=(async()=>{
 const cfg=window.WaylinePublic
 if(!cfg||!window.supabase)throw Error('Account service unavailable. Reload the page.')
 client=window.supabase.createClient(cfg.url,cfg.key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'wayline-'+new URL(cfg.url).hostname}})
 const googleReturn=sessionStorage.getItem('waylineGoogle')&&(new URL(location.href).searchParams.has('code')||/[?#&]error=/.test(location.href))
 if(googleReturn)await finishStudentGoogle()
 const {data:{session}}=await client.auth.getSession()
 if(session&&!googleReturn){
 const result=await client.auth.getUser()
 if(!result.error)try{identify(result.data.user,session)}catch{await client.auth.signOut({scope:'local'})}
 }
 client.auth.onAuthStateChange((event,s)=>{
 if(event==='SIGNED_OUT'||(uid&&s?.user?.id!==uid)){
 clearAccount()
 if($('dialog').open&&$('#panel [data-do=logout],#panel [data-do=startShift],#redeemBus'))profile()
 }else if(uid&&s&&event==='TOKEN_REFRESHED')token=s.access_token
 })
 if(uid&&$('dialog').open&&$('#language'))profile()
 })()
 return authInit
}
function login(mode='login',email=''){
 const register=mode==='register',recover=mode==='recover',reset=mode==='reset'
 const title=register?'Create account':recover?'Forgot password?':reset?'Reset password':t('Sign in')
 popup(title,((mode==='login'||register)?btn('google','Continue with Google','item','style="justify-content:center"')+'<small>Students · @vitstudent.ac.in</small>':'')+'<p class="muted gap">'+(reset?'Enter the recovery code from your email.':register?'Use your @vitstudent.ac.in or @vit.ac.in address.':'Use your campus shuttle account.')+'</p>'+
 '<input class="search" aria-label="Email" type="email" autocomplete="username" placeholder="VIT email" '+(reset?'readonly':'')+'>'+
 (reset?'<input class="search" id="recoveryCode" inputmode="numeric" autocomplete="one-time-code" placeholder="Email code">':'')+
 (recover?'':'<input class="search" type="password" aria-label="Password" autocomplete="'+(register||reset?'new-password':'current-password')+'" placeholder="'+(register||reset?'Password · 8+ characters':'Password')+'">')+
 btn('signin',recover?'Send recovery code':reset?'Update password':title,'primary')+
 (mode==='login'?entry('register','Create account')+entry('recover','Forgot password?'):entry('login','Back to sign in')))
 $('#panel').dataset.mode=mode
 $('input[type=email]').value=email
}
async function submitAccount(){
 const mode=$('#panel').dataset.mode,email=$('input[type=email]').value.trim().toLowerCase(),password=$('input[type=password]')?.value
 const button=$('[data-do=signin]')
 if(!$('input[type=email]').checkValidity()||!email)throw Error('Enter a valid email.')
 if(mode==='register'&&!campus(email))throw Error('Use @vitstudent.ac.in or @vit.ac.in.')
 if(mode!=='recover'&&!password)throw Error('Enter your password.')
 if(['reset','register'].includes(mode)&&password.length<8)throw Error('Use at least 8 characters.')
 button.disabled=true;const label=button.textContent;button.textContent='Please wait…'
 try{
 await initAccount()
 const auth=client.auth
 if(mode==='recover'){
 const {error}=await auth.resetPasswordForEmail(email);if(error)throw error
 return login('reset',email)
 }
 if(mode==='reset'){
 const {error}=await auth.verifyOtp({email,token:$('#recoveryCode').value.trim(),type:'recovery'})
 if(error)throw error
 try{const result=await auth.updateUser({password});if(result.error)throw result.error}
 finally{await auth.signOut({scope:'local'});clearAccount()}
 login('login',email);$('#panel p').textContent='Password updated. Sign in again.';return
 }
 const {data,error}=await (mode==='register'?auth.signUp({email,password}):auth.signInWithPassword({email,password}))
 if(error)throw error
 if(!data.session){login('login',email);$('#panel p').textContent='Check your VIT inbox to confirm your email before signing in.';return}
 try{identify(data.user,data.session)}catch(err){await auth.signOut({scope:'local'});throw err}
 profile()
 }finally{button.disabled=false;button.textContent=label}
}
function drive(){
 popup('Driver shift','<select class="search" id="vehicleId"><option>101</option><option>102</option><option>201</option></select><label>Passengers aboard<input class="search" id="count" type="number" min="0" max="40" value="0"></label>'+btn('startShift',driver?'Update occupancy':'Start GPS sharing','primary')+entry('scan','Check demo code')+(driver?entry('stopShift','End shift'):''))
 if(driver){$('#vehicleId').value=driver.bus;$('#vehicleId').disabled=true;$('#count').value=driver.count}
}
function stopShift(){
 const old=driver;driver=null;old?.close()
 if(watch!=null)navigator.geolocation.clearWatch(watch)
 watch=null
}
function share(){
 const bus=$('#vehicleId').value,count=Number($('#count').value)
 if(!Number.isInteger(count)||count<0||count>(bus==='201'?20:40))throw Error('Invalid passenger count')
 if(driver){if(driver.bus!==bus)throw Error('End this shift before switching vehicles');driver.count=count;driver.sendFix?.();return}
 const id=bus==='201'?'vit_faculty_shuttle_201':'vit_general_bus_'+bus
 if(!/^https:\/\//.test(apiBase)&&!['localhost','127.0.0.1'].includes(new URL(apiBase).hostname))throw Error('Secure server required')
 const socket=new WebSocket(apiBase.replace(/^http/,'ws')+'/?role=driver&shuttleId='+id)
 driver=socket;socket.count=count;socket.bus=bus
 socket.onopen=()=>socket.send(JSON.stringify({type:'AUTH_DRIVER',accessToken:token}))
 socket.onmessage=e=>{
 const m=JSON.parse(e.data)
 if(m.type==='DRIVER_READY'){
 watch=navigator.geolocation.watchPosition(({coords:c,timestamp})=>{
 socket.sendFix=()=>{if(socket.readyState===1)socket.send(JSON.stringify({type:'LOCATION_UPDATE',shuttleId:id,capturedAt:timestamp,accuracy:c.accuracy,occupied:socket.count,lat:c.latitude,lng:c.longitude,speed:(c.speed||0)*3.6,heading:c.heading||0}))}
 socket.sendFix()
 },()=>{stopShift();notify('GPS unavailable. Shift ended.')},{enableHighAccuracy:true,maximumAge:5000})
 notify('Shift active · End from Profile')
 }else if(m.type==='VALIDATION_ERROR')notify('Outside service area')
 }
 socket.onclose=()=>{if(driver===socket){stopShift();notify('Shift disconnected')}}
}
window.addEventListener('pagehide',stopShift)
let cameraStream,revision=0
function stopCamera(){
 cameraStream?.getTracks().forEach(track=>track.stop())
 cameraStream=null
 $('#camera')?.remove()
}
$('dialog').addEventListener('close',()=>{if(!$('dialog').open)stopCamera()})
window.addEventListener('pagehide',stopCamera)
async function scanPass(){
 stopCamera()
 const input=$('input')
 if(!window.jsQR)await new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='./wayline-ui/jsQR.js';script.onload=resolve;script.onerror=()=>reject(Error('Camera unavailable. Paste the code.'));document.head.append(script)
 })
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})
 if(!input.isConnected||!$('dialog').open){stream.getTracks().forEach(track=>track.stop());return}
 cameraStream=stream
 const v=document.createElement('video'),c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 v.id='camera';v.style.width='100%';v.playsInline=true;v.muted=true;input.before(v);v.srcObject=stream
 try{await v.play()}catch(e){stopCamera();throw e}
 const deadline=Date.now()+45000
 function read(){
 if(stream!==cameraStream)return
 if(Date.now()>deadline||!v.isConnected||document.hidden||!$('dialog').open)return stopCamera()
 if(v.videoWidth){
 c.width=480;c.height=Math.round(480*v.videoHeight/v.videoWidth)
 ctx.drawImage(v,0,0,c.width,c.height)
 const result=window.jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)
 if(result&&/^DEMO-[0-9a-f-]{36}$/.test(result.data)){input.value=result.data;stopCamera();return}
 }
 setTimeout(read,180)
 }
 read()
}
async function syncPush(){
 const seq=++revision
 if(!token)return
 try{
 if(walk||!(phase===1&&prefs.alerts||phase===2&&remind)){await api('alert',{cancel:true});return}
 const {webKey}=await api('config')
 if(!webKey||window.Notification?.permission!=='granted')throw Error()
 const reg=await navigator.serviceWorker.getRegistration()
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:webKey})
 if(seq!==revision)return
 await api('alert',{target:sub.toJSON(),lang:prefs.lang,bus:trip().id,stop:phase===2?end:start,arrival:phase===2})
 notify(t('Background reminder active'))
 }catch{notify(t('Keep Wayline open for reminders'))}
}

async function action(a,i){
 if(a==='replay'){$('dialog').close();campusIntro();return}
 if(a==='camera')return scanPass()
 const d=$('dialog')
 if(a==='save'){prefs.saved=prefs.saved.includes(end)?prefs.saved.filter(x=>x!==end):[end,...prefs.saved];persist();trips()}
 if(a==='repeat'){if(phase){phase=0;syncPush()}[start,end,walk]=prefs.history[i];vip=false;phase=0;remind=false;d.close();render()}
 if(a==='class'){const time=$('input[type=time]').value;if(!time)return;if(prefs.classes.some(([d,h,j])=>d===+$('#day').value&&h===time&&j===end))return notify('Class already saved');if(prefs.classes.length>=200)return notify('Class limit reached');prefs.classes.push([+$('#day').value,time,end]);persist();trips()}
 if(a==='removeClass'){prefs.classes.splice(i,1);persist();trips()}
 if(a==='clear'&&confirm('Clear saved stops, trips, classes and preferences on synced devices?')){remind=false;phase=0;prefs={...defaults,saved:[],classes:[],history:[],gps:false,alerts:false,lang:0,simulations:prefs.simulations,orders:prefs.orders};syncPush();persist();profile();render()}
 if(a==='gps'){prefs.gps=!prefs.gps;persist();d.close();if(prefs.gps)locatePickup()}
 if(a==='alerts'){prefs.alerts=!prefs.alerts;persist();if(prefs.alerts&&window.Notification?.permission==='default')await Notification.requestPermission();if(phase===1)syncPush();profile()}
 if(['login','register','recover'].includes(a))login(a,$('input[type=email]')?.value)
 if(a==='google')await startStudentGoogle()
 if(a==='signin')await submitAccount()
 if(a==='logout'){
 revision++;stopShift()
 await api('alert',{cancel:true}).catch(()=>{})
 const {error}=await client.auth.signOut({scope:'local'})
 if(error)throw error
 clearAccount();profile()
 }
 if(a==='simulate'&&canSync&&!vip){
 const owner=uid,bus=trip().id
 if(!window.WaylineQR)await new Promise((resolve,reject)=>{
 const loader=document.createElement('script')
 loader.onload=resolve;loader.onerror=()=>reject(Error('Demo unavailable. Reload and try again.'))
 loader.src='wayline-ui/demo-qr.js';document.head.append(loader)
 })
 const {data,error}=await client.rpc('wayline_demo_pass',{vehicle:bus})
 if(error||owner!==uid)throw Error('Check your connection and VIT sign-in.')
 const qr=await window.WaylineQR.toDataURL(data.code,{width:230,margin:4})
 if(owner!==uid)return
 prefs.simulations=[Date.now()+':'+bus,...(prefs.simulations||[])].slice(0,20);persist()
 popup('Demo · Bus '+bus,'<div class="stamp"><img width="210" height="210" alt="Simulated ticket QR"></div><p>₹20 simulated · No charge<br>Expires '+new Date(data.expires).toLocaleTimeString()+' · Not valid for boarding</p>'+btn('close','Done','primary'))
 $('.stamp img').src=qr
 }
 if(a==='admin'&&account==='admin'){
 const response=await fetch(apiBase+'/api/admin/overview',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(9000)})
 if(!response.ok)throw Error('Admin service unavailable')
 const {data}=await response.json()
 popup('Fleet overview','<p>'+Number(data.activeDrivers)+' active shifts · '+Number(data.activeVehicles)+' reporting vehicles</p><p>'+Number(data.openDisruptions)+' disruptions</p>'+btn('admin','Refresh','primary'))
 }
 if(a==='drive'&&account==='driver')drive()
 if(a==='startShift'&&account==='driver'){share();d.close()}
 if(a==='stopShift'){stopShift();profile()}
 if(a==='scan'&&['driver','admin'].includes(account)){
 popup('Validate pass','<select id="redeemBus" class="search"><option>101</option><option>102</option></select><input class="search" placeholder="Scan or paste demo code">'+btn('camera',t('Camera'))+btn('redeem','Test once','primary'))
 $('#redeemBus').value=driver?.bus||'101'
 }
 if(a==='redeem'){
 const scan=$('input').value.trim()
 if(!/^DEMO-[0-9a-f-]{36}$/.test(scan))throw Error('Scan a Wayline demo code.')
 const {data,error}=await client.rpc('wayline_demo_pass',{vehicle:+$('#redeemBus').value,scan})
 if(error)throw Error('Check your connection and staff sign-in.')
 popup('Demo check',data.matched?'Simulation matched · Not valid for boarding':'Invalid, expired or already used demo')
 }
}
function record(){
 prefs.history=[[start,end,walk],...prefs.history.filter(([x,y])=>x!==start||y!==end)].slice(0,8);persist()
}
function suggest(){
 const now=new Date(),minute=now.getHours()*60+now.getMinutes()
 const next=prefs.classes.map(([d,time,i])=>[d,Number(time.slice(0,2))*60+Number(time.slice(-2))-minute,i]).filter(([d,m])=>d===now.getDay()&&m>=0&&m<=60).sort((a,b)=>a[1]-b[1])[0]
 if(next&&next[2]!==start){end=next[2];walk=trip().foot<trip().busMinutes;notify('Class · '+stops[end][0]+' · Leave in '+Math.max(0,next[1]-trip().mins)+' min')}
 else if(prefs.history.length)[start,end,walk]=prefs.history[0]
}
async function poll(){
 if(document.hidden||!apiBase)return
 const previous=!!current()
 try{const data=await api('fleet');fleet=data.vehicles||[];disruptions=data.disruptions||[];offline=false}
 catch{offline=true;fleet=[];disruptions=[]}
 lost=!current()&&(previous||lost)
 const v=current(),est=estimate()
 if(v&&typeof spaMarkers!=='undefined')spaMarkers[trip().id]?.setLatLng([v.lat,v.lng])
 if(!est||est.wait>4)lastAlert=''
 if(phase<2&&est&&est.seats!==0&&est.wait!=null&&prefs.alerts&&!walk&&est.wait<=2&&lastAlert!==v.shuttleId){tell('Bus '+trip().id+' · Pickup in about '+est.wait+' min');lastAlert=v.shuttleId}
 if(phase===2&&remind&&v&&distance(v.lat,v.lng,end)<220){tell('Approaching '+stops[end][0]);remind=false}
 refreshTimes();window.liveBus101=fleet.some(v=>v.shuttleId.endsWith('101'))
}
function refreshTimes(){
 const {mins,unavailable,busMinutes,foot}=trip()
 if($('.big'))$('.big').textContent=!walk&&unavailable?'—':'~'+mins+' min'
 if($('#decision'))$('#decision').textContent=decision()
 const bus=$('[data-do=bus]'),byFoot=$('[data-do=walk]')
 if(bus&&byFoot){
  bus.querySelector('small').textContent=unavailable?'Check stop':clock(busMinutes)
  byFoot.querySelector('small').textContent=clock(foot)
  bus.classList.toggle('fast',!unavailable&&foot>busMinutes)
  byFoot.classList.toggle('fast',unavailable||foot<busMinutes)
 }
 updateSummary();moveMarker()
}
function updateSummary(){
 const label=$('#rideState'),next=$('[data-do=next]'),v=current()
 if(label)label.textContent=v&&!walk?guidance():t('Simulated journey')
 if(next)next.textContent=t(phase===1?(v?'I boarded':'Simulate boarding'):(v&&!walk?'I arrived':'Simulate arrival'))
 const summary=$('.time small')
 if(summary&&!walk)summary.textContent=(trip().delay?'Delay +'+trip().delay+' min · ':'')+guidance()
}
function moveMarker(){
 const marker=$('#vehicle'),p=current()?.prediction
 if(!marker||walk)return
 marker.style.display=p&&stops[p.from]&&stops[p.to]?'':'none'
 if(!p||marker.style.display==='none')return
 const [,x,y]=stops[p.from],[,a,b]=stops[p.to],fraction=Math.min(1,Math.max(0,Number(p.fraction)))
 marker.style.transform='translate('+(x+(a-x)*fraction)+'px,'+(y+(b-y)*fraction)+'px)'
 $('#heading').style.display=p.direction?'':'none'
 $('#heading').setAttribute('transform','rotate('+(Math.atan2(b-y,a-x)*180/Math.PI+(p.direction<0?180:0))+')')
}
function localize(){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
 const n=walker.currentNode
 if(n.parentNode.tagName==='STYLE')continue
 const v=n.nodeValue.trim()
 if(strings[v])n.nodeValue=t(v)
 else if(/^Bus \d+$/.test(v))n.nodeValue=t('Bus')+v.slice(3)
 }
 document.querySelectorAll('[data-tab]').forEach(b=>b.lastChild.textContent=t(b.dataset.tab))
}
function tab(name){
 if($('dialog').open)$('dialog').close()
 if(document.getElementById('tab-portal')?.classList.contains('hidden'))switchTab('portal')
 if(name==='Trips'){trips();const day=$('#day'),old=JSON.stringify(previous);syncStudent().then(()=>{if(day&&day===$('#day')&&$('dialog').open&&old!==JSON.stringify(previous)&&!day.matches(':focus')&&!$('input[type=time]').matches(':focus'))trips()})}
 if(name==='Profile')profile()
 if(name==='Pass')pass()
 if(name==='Home')window.scrollTo(0,0)
}
window.waylineTab=tab
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab)
const visitor=document.querySelector('#tools button:last-child')
if(visitor)visitor.onclick=()=>popup('Visitors','Choose your stops on Home. The demo map works offline. Passes are for simulation only.')
document.querySelectorAll('#tools button').forEach((b,i)=>{if(i<4)b.onclick=()=>i===0?pass():i===1?profile():account===(i===2?'driver':'admin')?action(i===2?'drive':'admin'):login()})
root.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(8)
 if(b.dataset.do==='fleet'){$('dialog').close();return}
 if(pending)return
 try{pending=true;await action(b.dataset.do,+b.dataset.i)}
 catch(err){if($('dialog').open){let p=$('#problem');if(!p){p=document.createElement('p');p.id='problem';p.role='alert';$('#panel').append(p)}p.textContent=err.message}else notify(err.message)}
 finally{pending=false}
})
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[type=password],input[type=email]'))$('[data-do=signin]')?.click()})
let y0
$('#sheet').addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true})
$('#sheet').addEventListener('touchend',e=>{
 if(innerWidth>800||$('#sheet').scrollTop>0)return
 const delta=e.changedTouches[0].clientY-y0
 if(Math.abs(delta)>62){$('#sheet').classList.toggle('folded',delta>0);fit()}
},{passive:true})
root.append(Object.assign(document.createElement('style'),{textContent:`
:host{font-family:Manrope,Tamil,Hindi,sans-serif}
.big,.time,.mode{font-variant-numeric:tabular-nums}.time small,#decision{font-size:14px;line-height:1.35;text-align:right}
#decision{max-width:50%}.big{font-size:clamp(28px,8vw,38px)}.item small{overflow-wrap:anywhere}
button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
#vehicle{transition:transform .8s ease-out}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

h3{font-size:14px;margin:20px 0 3px}select{color:var(--ink)}
.mode button{position:relative}.mode .fast:after{content:'✓';position:absolute;right:6px;top:5px;font-size:12px;color:var(--accent)}
@media(max-width:800px){#sheet.folded .enter>*:not(:first-child){display:none}main:has(.folded) #map{height:65dvh}#sheet:before{content:'';display:block;width:35px;height:4px;border-radius:5px;background:var(--rule);margin:-10px auto 8px}}
`}))

function trip(){
 const index=start===7||end===7?1:0,l=lines[index],a=l.indexOf(start),b=l.indexOf(end),path=l.slice(Math.min(a,b),Math.max(a,b)+1)
 if(a>b)path.reverse()
 const length=path.slice(1).reduce((m,j,k)=>m+distance(...geo[path[k]],j),0)
 const ride=Math.max(1,Math.ceil(length*1.15/300+(path.length-2)*.4)),foot=Math.max(1,Math.ceil(distance(...geo[start],end)*1.3/75))
 const e=estimate(),unavailable=!!e&&(e.wait==null||e.seats===0||e.wait<2)
 const delay=Math.min(60,Math.max(0,Number(disruptions.find(x=>x.shuttleId.endsWith('_'+busId()))?.delayMinutes)||0))
 const busMinutes=ride+(e?.wait??4)+2+delay
 return {path,ride,foot,delay,busMinutes,unavailable,id:busId(),mins:walk?foot:busMinutes}
}
function clock(m){return new Date(Date.now()+m*60000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
function draw(){
 let seed=16,r=()=>((seed=seed*16807%2147483647)/2147483647)
 const {path,id}=trip(),points=path.map(i=>stops[i].slice(1))
 let s='<rect x="-2200" y="-1000" width="4200" height="2600" fill="var(--land)"/>'
 for(let x=-1890;x<1500;x+=165)for(let y=-800;y<1400;y+=148){
  if(r()<.28)s+='<rect x="'+x+'" y="'+y+'" width="122" height="100" rx="19" fill="var(--park)"/>'
  for(let j=0;j<6;j++){
   let u=x+j%3*46,v=y+Math.floor(j/3)*60
   if(r()<.34){for(let k=0;k<6;k++)s+='<circle cx="'+(u+r()*35)+'" cy="'+(v+r()*40)+'" r="'+(4+r()*5)+'" fill="var(--tree)" opacity=".68"/>'}
   else s+='<rect x="'+u+'" y="'+v+'" width="'+(19+21*r())+'" height="'+(18+r()*33)+'" fill="var(--block)" rx="4"/>'
  }
 }
 s+='<path fill="var(--pond)" d="M-40 140Q85 72 184 89T430 36T750 60V-500H-40Z"/><path fill="var(--park)" d="M490 650Q530 460 790 406V750Z"/>'
 for(let x=-865;x<1550;x+=165)s+='<path stroke="var(--road)" stroke-width="9" d="M'+x+' 90v1000"/>'
 for(let y=110;y<1150;y+=148)s+='<path stroke="var(--road)" stroke-width="9" d="M-900 '+y+'h2600"/>'
 s+='<path fill="none" stroke="var(--road)" stroke-width="22" d="M-800 172H1300M-800 307H1300M-800 470H1300M125 172V448L290 470V90M478 48V470Q478 570 790 630M-120 509Q2 448 125 448"/>'
 const coords=points.join(' ')
 s+='<polyline points="'+coords+'" fill="none" stroke="var(--paper)" stroke-width="16" stroke-linejoin="round"/><polyline id="line" pathLength="1" points="'+coords+'" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" '+(walk?'stroke-dasharray=".003 .027"':'class="draw" stroke-dasharray="1"')+'/>'
 stops.forEach(([name,x,y],i)=>{
  let chosen=i===start||i===end,active=path.includes(i)
  s+='<g transform="translate('+x+' '+y+')" data-do="place" data-i="'+i+'" style="cursor:pointer"><circle r="20" fill="transparent"/><circle r="'+(chosen?12:7)+'" stroke-width="4" stroke="'+(active?'var(--accent)':'var(--sub)')+'" fill="var(--paper)"/><text y="'+(y>400?42:-24)+'" text-anchor="middle" fill="'+(chosen?'var(--ink)':'var(--sub)')+'" stroke="var(--land)" stroke-width="6" paint-order="stroke" font-size="'+(chosen?23:19)+'" font-weight="800">'+name+'</text></g>'
 })
 s+='<g id="vehicle"><path id="heading" fill="var(--accent)" d="M46 -8L59 0L46 8Z"/><rect x="-42" y="-22" width="84" height="44" rx="15" fill="var(--ink)" stroke="var(--paper)" stroke-width="3"/><text y="7" text-anchor="middle" fill="var(--paper)" font-size="20" font-weight="800">'+(walk?'Walk':id)+'</text></g>'
 map.innerHTML=s;map.setAttribute('aria-label','Demo route from '+stops[start][0]+' to '+stops[end][0]);position();fit()
 if(walk&&phase===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const line=$('#line'),marker=$('#vehicle'),t=performance.now()
  requestAnimationFrame(function travel(now){
    if(!marker.isConnected)return
    let u=Math.min(1,(now-t)/4200),pt=line.getPointAtLength(line.getTotalLength()*(.14+.54*u))
    angle(line,pt,line.getTotalLength()*(.14+.54*u))
    marker.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
    if(u<1)requestAnimationFrame(travel)
  })
 }
}
function angle(line,p,n){
 const a=line.getPointAtLength(n-2),b=line.getPointAtLength(n+2)
 $('#heading').setAttribute('transform','rotate('+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+')')
}
function position(){
 if(!walk)return moveMarker()
 const line=$('#line'),p=line.getPointAtLength(line.getTotalLength()*(phase===3?1:phase===2?.68:.14))
 angle(line,p,line.getTotalLength()*(phase===3?1:phase===2?.68:.14))
 $('#vehicle').setAttribute('transform','translate('+p.x+' '+p.y+')')
}
function fit(){if(!map.clientWidth)return;
 const w=map.clientWidth,h=map.clientHeight,left=w>800?420+w*.03:0,ratio=Math.max((left?650:600)/(w-left),445/h)/scale
 map.setAttribute('viewBox',[310+dx-(w+left)*ratio/2,312+dy-h*ratio/2,w*ratio,h*ratio].join(' '))
}
let drag
map.onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];if(!e.target.closest('[data-do]'))map.setPointerCapture(e.pointerId)}
map.onpointermove=e=>{if(!drag)return;const k=map.viewBox.baseVal.width/map.clientWidth;dx=Math.max(-400,Math.min(400,drag[2]+(drag[0]-e.clientX)*k));dy=Math.max(-230,Math.min(230,drag[3]+(drag[1]-e.clientY)*k));fit()}
map.onpointerup=map.onpointercancel=()=>drag=null
new ResizeObserver(()=>{if(map.clientWidth)fit()}).observe(map)
function btn(action,label,cls='',extra=''){return '<button class="'+cls+'" data-do="'+action+'" '+extra+'>'+label+'</button>'}
function row(a,b){return '<div class="row">'+a+b+'</div>'}
function render(){
 const {ride,path,foot,id,mins,busMinutes,unavailable}=trip()
 const mode=(isWalk,m)=>btn(isWalk?'walk':'bus',icon(isWalk?'footprints':'bus')+'<span>'+(isWalk?'Walk':'Bus '+id)+'<small>'+(!isWalk&&unavailable?'Check stop':clock(m))+'</small></span>',(isWalk?unavailable||foot<busMinutes:!unavailable&&foot>busMinutes)?'fast':'','aria-pressed="'+(walk===isWalk)+'"')
 const step=(key,label)=>'<span class="step">'+icon(key)+label+'</span>'
 let title=row('<h1>Plan your trip</h1>','<small id="decision">'+decision()+'</small>')
 let inputs='<div class="selector">'+btn('from','<span class="dot"></span>'+stops[start][0]+'<small>From</small>','line')+btn('to','<span class="pin">'+icon('map-pin')+'</span>'+stops[end][0]+'<small>To</small>','line')+'</div>'
 let modes='<div class="mode">'+mode(false,busMinutes)+mode(true,foot)+'</div>'
 let detail=row('<div class="big" aria-live="polite">'+(!walk&&unavailable?'—':'~'+mins+' min')+'</div>','<div class="time">'+(walk?'Free':vip?'Faculty · Free':'₹20 · Demo')+'<small>'+(walk?'':guidance())+'</small></div>')
 let steps='<div class="steps">'+(walk?step('footprints','Walk directly to '+stops[end][0]):step('footprints','2 min')+'<i></i>'+step('clock',Math.max(0,busMinutes-ride-4)+' min')+'<i></i>'+step('bus',ride+' min')+'<i></i>'+step('footprints','2 min'))+'</div>'
 let content=title+inputs+modes+detail+btn('go',(walk?'Start walking':'View journey')+icon('arrow-right'),'primary')
 if(phase){
 let list=path.map((i,n)=>'<div class="item">'+icon(n===0?'navigation':'map-pin')+stops[i][0]+'<span class="spacer"></span><small>'+clock(walk?Math.round(n*foot/(path.length-1)):busMinutes-ride-2+Math.round(n*ride/(path.length-1)))+'</small></div>').join('')
 content=row(btn('reset',icon('arrow-left'),'','aria-label="Back to planner"'),'<span id="rideState" class="eyebrow">Simulated journey</span>')+'<h1 class="gap">'+(phase===3?'Arrived at ':walk?'Walk to ':'Bus '+id+' to ')+stops[end][0]+'</h1>'
 if(phase===3)content+='<p>Arrived · '+clock(0)+'</p>'+btn('reset','Plan another trip','primary')
 else content+='<p>'+(walk?'Illustrative path · Use walking directions in Trips.':phase===1?'Walk 2 min to the stop. Check the departure before boarding.':'Get off at '+stops[end][0]+', then walk 2 min.')+'</p>'+(phase===1?steps:'')+list+'<p class="gap">'+(!walk&&unavailable?'Pickup unconfirmed':'Arrival ~'+clock(mins))+'</p>'+btn('remind',icon(remind?'check':'bell')+t(remind?'Reminder on':'Remind me before arrival'))+btn('next',phase===1?'Simulate boarding':'Simulate arrival','primary')
 }
 syncTrip(id,stops[start][0],stops[end][0])
 if(!walk&&phase>0&&phase!==3)content+=btn('fleet',icon('locate')+'Find bus '+id+' on fleet map','routeLink')
 $('#sheet').innerHTML='<div class="enter">'+content+'</div>';draw();localize();updateSummary()
}
function popup(title,body){
 stopCamera();if($('dialog').open)$('dialog').close();$('#panel').innerHTML=row('<h2>'+title+'</h2>',btn('close',icon('x'),'','aria-label="Close"'))+body;$('dialog').showModal();localize()
}
function notify(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2600)}
for(let a of ['plus','minus','locate'])$('[data-do='+a+']').innerHTML=icon(a)
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 const a=b.dataset.do,i=Number(b.dataset.i),d=$('dialog')
 if(a==='close')return d.close()
 if(!['fleet','plus','minus','locate','from','to','place','origin','walk','bus','go','reset','next','remind','pass'].includes(a))return
 if(a==='fleet'){d.close();return openFleet()}
 if(['plus','minus','locate'].includes(a)){if(a==='locate'){dx=dy=0;scale=1}else scale=Math.min(3,Math.max(.85,scale*(a==='plus'?1.25:.8)));return fit()}
 if(a==='pass')return pass()
 if(a==='from'||a==='to'){
 popup(a==='from'?'Leaving from':'Going to','<input class="search" aria-label="Search campus stops" placeholder="Search campus stops">'+stops.map(([name],j)=>j===(a==='from'?end:start)?'':btn(a==='from'?'origin':'place',icon(prefs.saved.includes(j)?'bookmark':'map-pin')+name+icon('chevron-right'),'item','data-i="'+j+'"')).join('')+'<p hidden>No stops found</p>')
 const q=$('input');q.focus();q.oninput=()=>{root.querySelectorAll('dialog .item').forEach(x=>x.style.display=x.textContent.toLowerCase().includes(q.value.toLowerCase().trim())?'':'none');$('dialog p').hidden=!!$('dialog .item:not([style*="none"])')};return
 }
 if(a==='origin'||a==='place'){vip=false;if(a==='origin')start=i;else if(i!==start)end=i;else return notify('Choose a different destination');d.close();phase=0;remind=false;dx=dy=0;scale=1}
 if(a==='walk'||a==='bus')walk=a==='walk'
 if(a==='go'){record();phase=walk?2:1;syncPush();$('#sheet').scrollTop=0}
 if(a==='next'){if(phase===2&&remind&&!current()){remind=false;tell('Approaching '+stops[end][0]);b.textContent='Confirm arrival';return}phase++;if(phase===3)remind=false;syncPush()}
 if(a==='reset'){phase=0;syncPush();remind=false;$('#toast').textContent=''}
 if(a==='remind'){remind=!remind;if(remind&&window.Notification?.permission==='default')Notification.requestPermission().then(()=>{if(phase===2&&remind)syncPush()});if(phase===2)syncPush();b.innerHTML=icon(remind?'check':'bell')+t(remind?'Reminder on':'Remind me before arrival');return}
 render()
})

function restoreRoute(id){
 if(!['101','102','201'].includes(id))return
 if(String(trip().id)!==id){
  vip=id==='201';start=id==='102'?7:0;end=vip?4:3;phase=0;remind=false;walk=false;dx=dy=0;scale=1
 }
 render()
}
window.displayRoute=restoreRoute
const params=new URLSearchParams(location.search)
if(params.has('from')&&params.has('to')&&stops[Number(params.get('from'))]&&stops[Number(params.get('to'))]&&Number(params.get('from'))!==Number(params.get('to'))){
 start=Number(params.get('from'));end=Number(params.get('to'))
}
if(!params.has('route'))suggest()
restoreRoute(params.get('route')||String(trip().id))
if(prefs.gps&&!params.has('route'))locatePickup()
if(params.has('tab'))tab(params.get('tab'))
initAccount().catch(()=>{});poll();setInterval(poll,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()})
// A short campus ride, rendered locally without video or network requests.
function campusIntro(auto=false){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 if(auto){
  try{
   if(localStorage.getItem('wayline.intro.seen'))return
   localStorage.setItem('wayline.intro.seen','1')
  }catch{return}
  if(motion.matches||params.has('tab')||params.has('route')||$('dialog').open)return
 }
 if(root.querySelector('#campusIntro'))return
 const overlay=document.createElement('dialog')
 overlay.id='campusIntro'
 overlay.setAttribute('aria-label','Wayline campus ride')
 overlay.innerHTML=`<style>
 #campusIntro[open]{position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;border:none;border-radius:0;display:grid;place-items:center;background:var(--paper);color:var(--ink);animation:none;transform:none;overflow:auto}
 #campusIntro section{width:min(94vw,540px);text-align:center;padding:60px 0}
 #campusIntro canvas{width:100%;display:block}
 #campusIntro strong{display:block;font-size:clamp(36px,9vw,54px);letter-spacing:-.06em;line-height:1.15}
 #campusIntro small{display:block;letter-spacing:.2em;font-size:12px;font-weight:800;color:var(--sub);margin-top:10px}
 #campusIntro button{position:absolute;right:16px;top:max(16px,env(safe-area-inset-top));background:var(--soft);color:var(--ink);padding:0 20px;border:1px solid var(--rule);min-height:46px}
 </style><section><canvas width="1080" height="540" aria-hidden="true"></canvas><strong>Wayline</strong><small>VIT VELLORE</small></section><button autofocus>Skip intro</button>`
 root.append(overlay)
 const c=overlay.querySelector('canvas').getContext('2d'),skip=overlay.querySelector('button')
 const style=getComputedStyle(overlay),color=name=>style.getPropertyValue('--'+name).trim()
 const ink=color('ink'),paper=color('paper'),accent=color('accent'),soft=color('rule'),green=color('tree')
 let frame,timer
 function close(){overlay.close();cleanup()}
 function cleanup(){cancelAnimationFrame(frame);clearTimeout(timer);motion.removeEventListener('change',close);overlay.remove()}
 overlay.onclose=cleanup;skip.onclick=close
 overlay.showModal()
 motion.addEventListener('change',close)
 c.scale(3,3)
 function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function dot(x,y,r,col){box(x-r,y-r,r*2,r*2,r,col)}
 function scene(t){
  const q=Math.min(1,t/.82),x=44+272*q*q*(3-2*q)
  c.clearRect(0,0,360,180)
  dot(245,78-36*q,24,accent)
  for(const [left,width,h] of [[33,66,44],[92,58,64],[145,70,83],[210,64,57],[266,60,41]]){
   box(left,122-h,width,h,3,soft)
   for(let i=left+9;i<left+width-6;i+=13)for(let j=132-h;j<112;j+=15)box(i,j,6,9,1,paper)
  }
  box(158,27,44,95,3,ink);box(154,25,52,5,2,accent)
  dot(180,49,13,paper);box(179,40,2,10,1,ink);box(179,48,8,2,1,ink)
  for(let i=166;i<198;i+=12)box(i,73,5,49,2,paper)
  for(const i of [25,77,124,236,290,334]){
   box(i-1,95,2,27,1,ink);dot(i,90,12,green);dot(i+4,98,9,green)
  }
  box(14,121,332,2,1,soft)
  box(44,144,272,4,2,soft);box(44,144,x-44+.1,4,2,accent)
  for(const i of [44,180,316]){dot(i,146,7,i<=x?accent:soft);dot(i,146,3,paper)}
  const y=94-Math.sin(q*Math.PI*8)*Math.sin(q*Math.PI)
  box(x-34,y,68,32,7,accent);box(x-30,y+5,60,14,3,'#19293a')
  for(let i=-16;i<=16;i+=16)box(x+i,y+5,2,14,0,accent)
  box(x-34,y+21,56,3,1,'#fff');box(x+27,y+22,7,4,2,'#ffe29e')
  for(const i of [-20,20]){dot(x+i,126,7,'#19293a');dot(x+i,126,3,'#fff')}
 }
 if(motion.matches){skip.textContent='Done';scene(1);return}
 const start=performance.now()
 function tick(now){const t=Math.min(1,(now-start)/2500);scene(t);overlay.style.opacity=String(Math.min(1,(1-t)*10));if(t<1)frame=requestAnimationFrame(tick);else close()}
 tick(start);timer=setTimeout(close,2550)
}
campusIntro(true)


if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})


})();