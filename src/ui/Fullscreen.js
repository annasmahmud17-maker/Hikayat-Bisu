import cfg from '../config/combat.json?v=z2-2' with {type:'json'};
import {el,button,theme} from './dom.js?v=z2-2';

export function createFullscreenControl(getStrings){
 const root=el('div',null,document.body,'fullscreen-control');
 theme(root);
 root.style.setProperty('--fullscreen-size',cfg.ui.minimumTarget+'px');
 root.style.setProperty('--fullscreen-inset',cfg.ui.fullscreenInset+'px');
 let noticeTimer;
 const toggle=button(root,'⛶',async()=>{
  clearTimeout(noticeTimer);
  notice.hidden=true;
  toggle.disabled=true;
  try{
   if(document.fullscreenElement||document.webkitFullscreenElement){
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    if(!exit)throw new Error();
    await exit.call(document);
   }else{
    const target=document.documentElement;
    const request=target.requestFullscreen||target.webkitRequestFullscreen;
    if(!request)throw new Error();
    await request.call(target);
   }
  }catch{
   notice.textContent=getStrings().fullscreenUnavailable;
   notice.hidden=false;
   noticeTimer=setTimeout(()=>notice.hidden=true,cfg.ui.messageMs);
  }finally{
   toggle.disabled=false;
   refresh();
  }
 });
 toggle.className='fullscreen-toggle';
 const notice=el('p',null,root,'fullscreen-notice');
 notice.setAttribute('role','status');
 notice.hidden=true;
 const refresh=()=>{
  // Native dialogs occupy the browser top layer. Keep the toggle in that
  // layer too, so it remains reachable above puzzle and menu backdrops.
  const dialogs=[...document.querySelectorAll('dialog[open]')];
  const parent=dialogs.at(-1)||document.body;
  if(root.parentNode!==parent)parent.append(root);
  const active=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
  const label=getStrings()[active?'exitFullscreen':'enterFullscreen'];
  toggle.setAttribute('aria-label',label);
  toggle.setAttribute('title',label);
  toggle.setAttribute('aria-pressed',String(active));
 };
 document.addEventListener('fullscreenchange',refresh);
 document.addEventListener('webkitfullscreenchange',refresh);
 new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 refresh();
 return root;
}
