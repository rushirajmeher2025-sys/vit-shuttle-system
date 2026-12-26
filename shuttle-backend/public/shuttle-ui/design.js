function buildBoard(){
 const trip=document.querySelector('#journey');
 trip.insertAdjacentHTML('afterbegin',`<svg id="campus" aria-hidden="true" viewBox="0 0 420 180" preserveAspectRatio="xMidYMax slice">
 <defs>
 <pattern id="facade" width="13" height="12" patternUnits="userSpaceOnUse"><path fill="var(--glass)" d="M2 2h8v6H2z"/></pattern>
 <g id="palm" fill="currentColor"><path d="M-2 1Q-3-37 3-63L6-63Q2-30 3 1Z"/><path d="M4-61Q-9-83-25-63Q-6-69 4-58Q-21-67-22-43Q-13-55 4-59Q-7-51-2-36L6-59Q20-57 23-43Q25-59 8-62Q21-68 33-60Q22-81 6-64Q9-77 17-82Q4-83 4-61Z"/></g>
 <g id="wheel"><circle r="12" fill="#151e20"/><circle r="6" fill="#ede8d8"/><circle r="3" fill="#556260"/></g>
 </defs>
 <circle cx="334" cy="62" r="46" fill="var(--sun)"/>
 <path d="M0 100L50 91 77 94 130 70 164 86 207 81 243 69 284 77 327 62 351 72 402 47 430 63V160H0Z" fill="var(--hill)"/>
 <g fill="var(--brick)"><path d="M0 78h38V63h44v65h62V92h56v40h54V85h22V51h54V85h52V71h38v84H0Z"/>
 <path fill="url(#facade)" d="M0 83h38V68h42v62H0ZM279 54h47v71h-47zM332 89h48v44h-48zM386 77h34v50h-34z"/>
 <path d="M271 47h64v5h-64zM285 32h36v15h-36z"/><text x="303" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="var(--sun)">VIT</text></g>
 <g color="var(--trees)"><use href="#palm" transform="translate(58 147) scale(1.2)"/><use href="#palm" transform="translate(375 149) scale(1.45)"/><use href="#palm" transform="translate(344 145) scale(.86)"/>
 <path fill="currentColor" d="M0 120q19-21 43 0q20-8 34 7q19-18 35 0h164q25-23 44-5q24-15 44-2q38-22 56 0v38H0Z"/></g>
 <path fill="#16282a" d="M0 147h420v33H0z"/><path stroke="#82908b" stroke-width="2" d="M0 154h420"/><path class="dash" stroke="#fff4d7" stroke-dasharray="32 26" stroke-width="3" d="M0 172h420"/>
 <g id="shuttleArt"><g transform="translate(100 83)">
 <ellipse cx="112" cy="73" rx="119" ry="6" fill="#09191b"/>
 <path d="M0 67V9Q0 0 12 0H195Q207 0 210 11L220 42V67Z" fill="#fff8e4" stroke="#16282a" stroke-width="3"/>
 <path d="M2 44H218V60H2Z" fill="var(--paint)"/>
 <path d="M4 9H201L212 40H4Z" fill="#14272c"/>
 <path stroke="#536869" stroke-width="2" d="M28 10V39M52 10V39M76 10V39M100 10V39M124 10V39M148 10V39M187 10V39"/>
 <path fill="#395053" d="M5 11H145L4 27ZM192 11H200L209 36Z"/>
 <path fill="#19272c" d="M151 9H183V65H151Z"/><path fill="#42575b" d="M154 13h11v40h-11zM169 13h11v40h-11z"/>
 <rect x="5" y="10" width="36" height="17" fill="#0a1719"/><text id="busNumber" x="23" y="23" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#ffcb58">101</text>
 <text x="77" y="56" font-size="11" font-weight="900" letter-spacing="2" fill="#122126">VIT</text>
 <path stroke="#fff" stroke-width="5" d="M209 54h10"/><path stroke="#132427" stroke-width="4" d="M0 66h221"/>
 <use href="#wheel" x="38" y="66"/><use href="#wheel" x="197" y="66"/>
 </g></g></svg>`);
 document.querySelector('#options').insertAdjacentHTML('afterend','<div id="approach" aria-hidden="true"><span id="origin"></span><i></i><span id="destination"></span></div>');
 const options=document.querySelector('#choices h2');
 options.innerHTML='Departures <small>Next stop · Fare</small>';
 document.querySelector('#track').innerHTML='Track shuttle <span class="material-symbols-outlined">north_east</span>';
 document.querySelector('#tools h2').textContent='Campus services';
}

let displayRoute;
function mountRoutes(profiles, choose) {
  buildBoard();
  const stops = {'101':['Men’s Express','SJT'],'102':['Ladies’ Loop','LH Portico'],'201':['VIP Loop','Tech Tower']};
  const el = id => document.getElementById(id);
  for (const [id,[name,stop]] of Object.entries(stops)) {
    const button = document.createElement('button');
    button.dataset.route = id;
    button.onclick = () => choose(id);
    button.innerHTML = '<b>'+id+'</b><span>'+name+'<small>'+stop+' · '+(id==='201'?'Free':'₹20')+'</small></span><strong>'+profiles[id].eta+' min</strong>';
    el('options').append(button);
  }
  displayRoute = id => {
    const p = profiles[id];
    el('journey').dataset.bus=id;
    el('busNumber').textContent=id;
    el('origin').textContent='Bus '+id;
    el('destination').textContent=stops[id][1]+' · '+p.eta+' min';
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      el('shuttleArt').animate([{transform:'translateX(-340px)'},{transform:'translateX(6px)',offset:.83},{transform:'translateX(0)'}],{duration:720,easing:'cubic-bezier(.22,.65,.27,1)'});
      for(const node of [el('arrival'),el('routeName')])node.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'});
    }
    el('sign').textContent = id+'  ·  '+stops[id][0];
    el('routeName').textContent = stops[id][1];
    el('arrival').innerHTML = '<b>'+p.eta+'</b> min';
    el('details').textContent = p.crowd.replace('● ','')+' crowding  ·  '+p.speed+' km/h';
    el('track').dataset.route = id;
    for(const button of el('options').children) button.setAttribute('aria-pressed',button.dataset.route===id);
  };
  choose('101');
}
document.addEventListener('DOMContentLoaded',()=>{
  const dialogSelector = '.fixed.inset-0[id*="Modal"]';
  let previous;
  for (const dialog of document.querySelectorAll(dialogSelector)) {
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    new MutationObserver(()=>{
      if(dialog.classList.contains('hidden')) previous?.focus({preventScroll:true});
      else {
        previous=document.activeElement;
        dialog.querySelector('button,input')?.focus({preventScroll:true});
      }
    }).observe(dialog,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('keydown',e=>{
    const dialog=document.querySelector(dialogSelector+':not(.hidden)');
    if(!dialog)return;
    if(e.key==='Escape') dialog.querySelector('button[onclick*="close"],button[onclick*="toggle"]')?.click();
    if(e.key==='Tab'){
      const list=[...dialog.querySelectorAll('a[href],button,input,select,textarea')].filter(x=>x.offsetWidth&&!x.disabled);
      if(!list.length)return;
      if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1).focus()}
      else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}
    }
  });
});
