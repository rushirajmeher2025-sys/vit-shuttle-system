let displayRoute;
function mountRoutes(profiles, choose) {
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
    el('sign').textContent = id+'  /  '+stops[id][0];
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
