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
