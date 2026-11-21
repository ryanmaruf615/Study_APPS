const tabs=document.querySelectorAll('nav.tabs button'),panels=document.querySelectorAll('.panel');
tabs.forEach(b=>b.addEventListener('click',()=>{tabs.forEach(x=>x.classList.remove('active'));panels.forEach(p=>p.classList.remove('show'));b.classList.add('active');document.getElementById('tab-'+b.dataset.tab).classList.add('show');}));
const NS='http://www.w3.org/2000/svg';
function el(t,a,x){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e;}
function clr(s){while(s.firstChild)s.removeChild(s.firstChild);}
function arr(s,x1,y1,x2,y2,c,w,op){if(Math.hypot(x2-x1,y2-y1)<1.5)return;s.appendChild(el('line',{x1,y1,x2,y2,stroke:c,'stroke-width':w||2,opacity:op??1,'stroke-linecap':'round'}));const a=Math.atan2(y2-y1,x2-x1),h=7;s.appendChild(el('polygon',{points:`${x2},${y2} ${x2-h*Math.cos(a-.45)},${y2-h*Math.sin(a-.45)} ${x2-h*Math.cos(a+.45)},${y2-h*Math.sin(a+.45)}`,fill:c,opacity:op??1}));}
function txt(s,x,y,t,c,sz,anc){s.appendChild(el('text',{x,y,fill:c||'#8b97a7','font-size':sz||12,'font-family':'monospace','text-anchor':anc||'start'},t));}
