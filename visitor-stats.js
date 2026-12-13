(()=>{'use strict';
 const endpoint='/api/visitor-stats', pref='1dd-stats-choice';let choice='';try{choice=localStorage.getItem(pref)||'';}catch{}
 const $=id=>document.getElementById(id);
 const dlg=$('statsPrivacy'), summary=dlg.querySelector('summary'), buttons=dlg.querySelectorAll('button');
 function update(){dlg.dataset.choice=choice;buttons[0].setAttribute('aria-pressed',String(choice==='allow'));buttons[1].setAttribute('aria-pressed',String(choice==='deny'));}
 const permitted=()=>choice==='allow'&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=='1';
 buttons.forEach(b=>b.addEventListener('click',()=>{choice=b.dataset.choice;try{localStorage.setItem(pref,choice);}catch{}update();dlg.open=false;summary.focus();}));update();
 const seen=new Set();const emit=(kind,key)=>{if(!permitted()||seen.has(kind+':'+key))return;seen.add(kind+':'+key);try{navigator.sendBeacon(endpoint,JSON.stringify({kind,key}));}catch{}};
 document.addEventListener('click',e=>{const el=e.target instanceof Element?e.target.closest('a,button'):null;if(!el||!e.isTrusted)return;
 const link=el.getAttribute('href')||'';
 const key=el.matches('.new-year-link')?'hero_promo':el.matches('#new-year-promo .cta')?'promo_check':/^https:\/\/wa\.me\//.test(link)?'whatsapp':el.matches('#booking a[href^="https://docs.google.com/forms/"]')?'booking':el.matches('#location .cta')?'map':/^https:\/\/www\.tiktok\.com\//.test(link)?'tiktok':null;if(key)emit('click',key);},true);
 const sections=[['home',document.querySelector('.hero')],...Object.entries({promo:'new-year-promo',weddings:'weddings',models:'models',contact:'contact',map:'location',faq:'inquiry',booking:'booking',reviews:'reviews',care:'care-guide'}).map(([k,v])=>[k,$(v)])];
 let last='';function visible(){if(document.visibilityState!=='visible')return;
 let best=0;for(const [k,el] of sections){if(!el)continue;const r=el.getBoundingClientRect(),visible=Math.min(innerHeight,r.bottom)-Math.max(0,r.top);if(visible>best){best=visible;last=k;}}}
 let raf=0;function check(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;visible();});}
 addEventListener('scroll',check,{passive:true});addEventListener('resize',check,{passive:true});addEventListener('pageshow',check);check();
 addEventListener('pagehide',()=>{if(last)emit('exit',last);});
})()
