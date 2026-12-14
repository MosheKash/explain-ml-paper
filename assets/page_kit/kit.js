/* explain-ml-paper page kit. Everything takes plain data; text fields accept trusted HTML written by the author.
   Kit.glossary({key:{t,g,d}})                 <dfn data-g="key">word</dfn> becomes a definition on hover / tap / focus
   Kit.stepper('#id',{w,h,nodes,edges,steps})  a drawn diagram that builds up step by step
   Kit.modules('#id',[fn...])                  nested takes / gives / why cards + "follow a tensor"
   Kit.code('#id',[cls...])                    the real code, line by line, with plain English
   Kit.quiz('#id',[{q,o,a,why}])   Kit.bars('#id',rows)   Kit.zoom()   Kit.canvas / Kit.slider / Kit.css for demos */
const Kit=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const plainText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};

/* ---------- top bar ---------- */
function bar(){
  const secs=$$('section[id][data-nav]');
  const el=document.createElement('div');el.id='bar';
  el.innerHTML=`<nav aria-label="Sections">${secs.map(s=>`<a href="#${s.id}">${s.dataset.nav}</a>`).join('')}</nav><button class="btn" id="gloss-open">Glossary</button><div id="prog"></div>`;
  document.body.prepend(el);
  const links=$$('nav a',el),nav=$('nav',el);let last=-1;
  const upd=()=>{const max=document.documentElement.scrollHeight-innerHeight;$('#prog').style.width=100*scrollY/Math.max(1,max)+'%';
    let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)k=i});if(scrollY>=max-4)k=secs.length-1;
    if(k!==last){last=k;links.forEach((a,i)=>a.classList.toggle('on',i===k));if(links[k])nav.scrollTo({left:links[k].offsetLeft-60})}};
  addEventListener('scroll',upd,{passive:true});upd();
}

/* ---------- glossary ---------- */
function glossary(G){
  const tip=Object.assign(document.createElement('div'),{id:'tip',hidden:true});tip.setAttribute('role','tooltip');document.body.append(tip);
  let cur=null;
  const hide=()=>{tip.hidden=true;cur=null};
  const show=el=>{const g=G[el.dataset.g];if(!g)return;cur=el;tip.innerHTML=`<b>${g.t}</b>${g.d}`;tip.hidden=false;
    const r=el.getClientRects()[0]||el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(12,Math.min(r.left+r.width/2-w/2,document.documentElement.clientWidth-w-12))+scrollX+'px';
    tip.style.top=(r.top-h-10>60?r.top-h-10:r.bottom+10)+scrollY+'px'};
  const prep=()=>$$('dfn[data-g]:not([tabindex])').forEach(d=>{d.tabIndex=0;d.setAttribute('aria-describedby','tip')});
  prep();new MutationObserver(prep).observe(document.body,{childList:true,subtree:true});
  const at=e=>e.target.closest?.('dfn[data-g]');
  addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const d=at(e);d?show(d):cur&&!e.target.closest('#tip')&&hide()});
  addEventListener('focusin',e=>{const d=at(e);d?show(d):hide()});
  addEventListener('click',e=>{const d=at(e);d?show(d):!e.target.closest?.('#tip')&&hide()});
  addEventListener('keydown',e=>e.key==='Escape'&&hide());
  const dl=document.createElement('dialog');dl.id='gloss';dl.setAttribute('aria-label','Glossary');
  dl.innerHTML=`<div class="row"><h2 style="margin:0;flex:1">Glossary</h2><button class="btn" id="gloss-x">Close</button></div><input id="gloss-q" type="search" placeholder="Find a term" aria-label="Find a term"><div id="gloss-l"></div>`;
  document.body.append(dl);
  const draw=q=>{const by={};for(const k in G){const g=G[k];if(!(g.t+' '+plainText(g.d)).toLowerCase().includes(q))continue;(by[g.g||'Terms']??=[]).push(g)}
    $('#gloss-l').innerHTML=Object.entries(by).map(([n,a])=>`<h3>${n}</h3><dl>${a.map(g=>`<dt>${g.t}</dt><dd>${g.d}</dd>`).join('')}</dl>`).join('')||'<p>No term matches. Try a shorter word.</p>'};
  draw('');$('#gloss-q').oninput=e=>draw(e.target.value.trim().toLowerCase());
  $('#gloss-x').onclick=()=>dl.close();dl.onclick=e=>e.target===dl&&dl.close();
  const open=$('#gloss-open');if(open)open.onclick=()=>{hide();dl.showModal()};
  Kit.G=G;
}

/* ---------- diagram: nodes {id,x,y,w,h,role,t,s,at}, x/y = centre; edges {a,b,t,at,from,to,via,loop,tx,ty}; tx/ty = label position, default the middle of the longest stretch ---------- */
let uid=0;
function draw(svg,{w,h,nodes,edges=[]}){
  const id='ah'+(uid++);svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const N=Object.fromEntries(nodes.map(n=>[n.id,{w:110,h:44,at:1,...n}]));
  const side=(n,s)=>({t:[n.x,n.y-n.h/2],b:[n.x,n.y+n.h/2],l:[n.x-n.w/2,n.y],r:[n.x+n.w/2,n.y]})[s];
  const pt=(n,s)=>{const [k,o=0]=String(s).split(':'),p=side(n,k);return k==='t'||k==='b'?[p[0]+ +o,p[1]]:[p[0],p[1]+ +o]};   // 'b:20' = bottom side, shifted 20
  const E=edges.map(e=>{const a=N[e.a],b=N[e.b];if(!a||!b)throw Error(`edge ${e.a}->${e.b}: unknown node`);
    const horiz=Math.abs(b.x-a.x)-(a.w+b.w)/2>Math.abs(b.y-a.y)-(a.h+b.h)/2;
    const p=pt(a,e.from||(horiz?(b.x>a.x?'r':'l'):(b.y>a.y?'b':'t'))),q=pt(b,e.to||(horiz?(b.x>a.x?'l':'r'):(b.y>a.y?'t':'b')));
    const pts=[p,...(e.via||[]),q];let L=0,best=0,mid=pts[0];pts.slice(1).forEach((c,i)=>{const l=Math.hypot(c[0]-pts[i][0],c[1]-pts[i][1]);if(l>best){best=l;mid=[(c[0]+pts[i][0])/2,(c[1]+pts[i][1])/2]}});
    return {...e,at:e.at||Math.max(a.at,b.at),d:'M'+pts.map(c=>c.join(' ')).join('L'),mid}});
  svg.innerHTML=`<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="context-stroke"/></marker></defs>`
  +nodes.filter(n=>n.role==='frame').map(node).join('')
  +E.map(e=>`<g class="e ${e.loop?'loop':''}" data-a="${e.a}" data-b="${e.b}" data-at="${e.at}"><path d="${e.d}" marker-end="url(#${id})"/>${e.t?`<text x="${e.tx??e.mid[0]}" y="${e.ty??e.mid[1]-7}" font-size="14" text-anchor="middle">${e.t}</text>`:''}</g>`).join('')
  +nodes.filter(n=>n.role!=='frame').map(node).join('');
  function node(n0){const n=N[n0.id],two=n.s?String(n.s).split('|'):[],fs=n.fs||16,k=two.length,y0=n.role==='frame'?n.y-n.h/2+20:n.y+fs*.35-k*8.5;
    return `<g class="n ${n.role}" data-id="${n.id}" data-at="${n.at}"><rect x="${n.x-n.w/2}" y="${n.y-n.h/2}" width="${n.w}" height="${n.h}" rx="7"/><text x="${n.x}" y="${y0}" font-size="${fs}" font-weight="${n.role==='note'?400:600}" text-anchor="middle">${n.t}</text>${two.map((s,i)=>`<text class="s" x="${n.x}" y="${y0+17*(i+1)}" font-size="14" text-anchor="middle">${s}</text>`).join('')}</g>`}
}

/* ---------- stepper: steps [{t,plain,story,spec,hot:[node ids]}] ---------- */
function stepper(sel,o){
  const root=$(sel);root.classList.add('stepper');root.innerHTML=`<div class="stage scroll" style="--minw:${o.minw||Math.min(o.w,760)}px" tabindex="0" aria-label="${o.label||'Diagram, scrolls sideways on small screens'}"><svg role="img" aria-label="${o.label||'Step-by-step diagram'}"></svg></div><div class="say"><div aria-live="polite"><h3></h3><div class="layers"><div class="l-plain"><b>In plain words</b><p></p></div><div class="l-story"><b>In the story</b><p></p></div><div class="l-spec"><b>Exactly</b><p></p></div></div></div><div class="row" style="margin-top:16px"><button class="btn" data-k="-1">Back</button><button class="btn go" data-k="1">Next step</button><button class="btn" data-play>Play</button><div class="dots"></div></div></div>`;
  const svg=$('svg',root),S=o.steps;draw(svg,o);
  let k=0,timer=0;const dots=$('.dots',root);
  dots.innerHTML=S.map((s,i)=>`<button aria-label="Step ${i+1}: ${plainText(s.t)}" title="${plainText(s.t)}"></button>`).join('');
  const stop=()=>{clearInterval(timer);timer=0;$('[data-play]',root).textContent='Play'};
  const go=i=>{k=Math.max(0,Math.min(S.length-1,i));const s=S[k],n=k+1;
    $('h3',root).innerHTML=`Step ${n} of ${S.length}: ${s.t}`;$('.l-plain p',root).innerHTML=s.plain;$('.l-spec p',root).innerHTML=s.spec;
    $('.l-story',root).style.display=s.story?'':'none';$('.l-story p',root).innerHTML=s.story||'';
    const hot=s.hot;$$('[data-at]',svg).forEach(g=>{const at=+g.dataset.at;g.classList.toggle('wait',at>n);
      g.classList.toggle('hot',g.dataset.id?(hot?hot.includes(g.dataset.id):at===n):(hot?hot.includes(g.dataset.a)&&hot.includes(g.dataset.b):at===n))});
    $$('button',dots).forEach((b,i)=>{b.className=i===k?'on':i<k?'past':''});
    $('[data-k="-1"]',root).disabled=!k;$('[data-k="1"]',root).disabled=k===S.length-1;
    const h=$('.hot rect',svg),sc=$('.stage',root);if(h&&sc.scrollWidth>sc.clientWidth){const f=svg.clientWidth/o.w;sc.scrollTo({left:(+h.getAttribute('x')+h.getAttribute('width')/2)*f-sc.clientWidth/2,behavior:still?'auto':'smooth'})}
    o.onstep?.(k)};
  $$('[data-k]',root).forEach(b=>b.onclick=()=>{stop();go(k+ +b.dataset.k)});
  $$('button',dots).forEach((b,i)=>b.onclick=()=>{stop();go(i)});
  $('[data-play]',root).onclick=e=>{if(timer)return stop();if(k===S.length-1)go(0);e.target.textContent='Pause';timer=setInterval(()=>k<S.length-1?go(k+1):stop(),o.ms||5000)};
  svg.onclick=e=>{const g=e.target.closest('.n');if(g){stop();go(+g.dataset.at-1)}};
  root.addEventListener('keydown',e=>{if(e.target.matches('input'))return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();stop();go(k+d)}});
  go(0);root.go=go;root.steps=S.length;return root;
}

/* ---------- module map ----------
   fn {name,job,taught,takes,gives,kind:'learn'|'search',parts:[card|{nest,job,parts}]}
   card {name,role,takes,gives,why,uses:['z'],makes:['zhat'],steps,side:true = joins from outside the chain}; tensors {z:'frame vector z'} */
function modules(sel,fns,tensors={}){
  const root=$(sel);const card=c=>c.parts?`<div class="nest ${c.side?'side':''}" style="--k:${c.parts.length}"><p><b>${c.name}</b>: ${c.job}</p><div class="parts">${c.parts.map(card).join('')}</div></div>`
    :`<div class="card ${c.role} ${c.side?'side':''}" data-uses="${(c.uses||[]).join(' ')}" data-makes="${(c.makes||[]).join(' ')}"><span class="mark"></span><h4>${c.name}</h4><p><b>Takes</b> ${c.takes}</p><p><b>Gives</b> ${c.gives}</p><p class="why"><b>Why</b> ${c.why}</p>${c.steps?`<p class="sym">${c.steps}</p>`:''}</div>`;
  root.innerHTML=(Object.keys(tensors).length?`<div class="row follow"><b>Follow one thing through the model:</b>${Object.entries(tensors).map(([k,t])=>`<button class="btn" data-t="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`:'')
  +fns.map(f=>`<div class="fn ${f.kind||'learn'}"><h3>${f.name}</h3><p>${f.job}</p><p><b>What teaches it:</b> ${f.taught}</p><div class="io"><div><b>Comes in:</b> ${f.takes}</div><div><b>Goes out:</b> ${f.gives}</div></div><div class="parts">${f.parts.map(card).join('')}</div></div>`).join('');
  const btns=$$('[data-t]',root);btns.forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';btns.forEach(x=>x.setAttribute('aria-pressed',x===b&&on));
    $$('.card',root).forEach(c=>{const t=b.dataset.t,m=c.dataset.makes.split(' ').includes(t),u=c.dataset.uses.split(' ').includes(t);c.classList.toggle('makes',on&&m);c.classList.toggle('uses',on&&u);c.classList.toggle('dim',on&&!m&&!u);$('.mark',c).textContent=m&&u?'uses and makes it':m?'makes it':'uses it'})});
}

/* ---------- code map: cls {sig,is,file,open,unread,lines:[{c,say,shape,role}]} ---------- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function code(sel,list){$(sel).innerHTML=list.map(c=>`<details class="cls ${c.unread?'unread':''}" ${c.open?'open':''}><summary><code>${esc(c.sig)}</code><span>${c.is}${c.file?` <code>${esc(c.file)}</code>`:''}</span></summary>${(c.lines||[]).map(l=>`<div class="ln ${l.role||''}"><pre>${esc(l.c)}</pre><div><span class="say1">${l.say}</span>${l.shape?`<span class="shape">${esc(l.shape)}</span>`:''}</div></div>`).join('')}</details>`).join('')}

/* ---------- quiz: {q,o:[..],a:index,why | why:[per option]} ---------- */
function quiz(sel,Q){const root=$(sel);root.innerHTML=Q.map(q=>`<div class="q"><p>${q.q}</p>${q.o.map(o=>`<button class="btn">${o}</button>`).join('')}<div class="fb" aria-live="polite"></div></div>`).join('');
  $$('.q',root).forEach((el,i)=>{const bs=$$('button',el);bs.forEach((b,j)=>b.onclick=()=>{bs.forEach(x=>x.classList.remove('yes','no'));const ok=j===Q[i].a;b.classList.add(ok?'yes':'no');
    $('.fb',el).innerHTML=(ok?'<b>Right.</b> ':'<b>Not quite.</b> ')+(Array.isArray(Q[i].why)?Q[i].why[j]:ok?Q[i].why:'Have another go.')})})}

const bars=(sel,rows,max=100,unit='')=>{$(sel).classList.add('bars');$(sel).innerHTML=rows.map(([n,v,me])=>`<div class="${me?'me':''}"><span>${n}</span><i style="width:${100*v/max}%"></i><span>${v}${unit}</span></div>`).join('')};

/* ---------- full figures: <div data-zoom><img></div> ---------- */
function zoom(){$$('[data-zoom]').forEach(b=>{const img=$('img',b),box=document.createElement('div');box.className='zoom';box.tabIndex=0;img.replaceWith(box);box.append(img);
  const row=document.createElement('div');row.className='row';row.style.margin='10px 0';row.innerHTML='<button class="btn" data-z="1">Fit width</button><button class="btn" data-z=".7">Smaller</button><button class="btn" data-z="1.4">Larger</button><span class="small">Drag to move around</span>';b.prepend(row);
  let z=+b.dataset.zoom||1;const set=(v)=>{const cx=(box.scrollLeft+box.clientWidth/2)/Math.max(1,img.clientWidth),cy=(box.scrollTop+box.clientHeight/2)/Math.max(1,img.clientHeight);z=Math.max(.3,Math.min(8,v));box.style.setProperty('--z',z);box.scrollLeft=cx*img.clientWidth-box.clientWidth/2;box.scrollTop=cy*img.clientHeight-box.clientHeight/2};
  box.style.setProperty('--z',z);
  $$('[data-z]',row).forEach(x=>x.onclick=()=>set(x.dataset.z==='1'?1:z*x.dataset.z));
  let d=null;box.onpointerdown=e=>{if(e.pointerType!=='mouse')return;e.preventDefault();d=[e.clientX+box.scrollLeft,e.clientY+box.scrollTop];box.setPointerCapture(e.pointerId)};box.onpointermove=e=>{if(d){box.scrollLeft=d[0]-e.clientX;box.scrollTop=d[1]-e.clientY}};box.onpointerup=box.onpointercancel=()=>d=null})}

/* ---------- demo helpers ---------- */
const css=(v,el=document.body)=>{const s=document.createElement('span');s.style.color=`var(${v})`;el.append(s);const c=getComputedStyle(s).color;s.remove();return c};
function canvas(sel,ratio,paint){   // paint(ctx,w,h) in CSS pixels; returns redraw(). Redraws on resize and theme change.
  const c=$(sel),x=c.getContext('2d');const go=()=>{const w=c.clientWidth,h=Math.round(w*ratio),d=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);c.style.height=h+'px'}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);paint(x,w,h)};
  const ro=new ResizeObserver(go);ro.observe(c);new MutationObserver(go).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',go);return go}
function slider(sel,{label,min,max,step,value,fmt=v=>v,on}){const el=$(sel),id=sel.replace(/\W/g,'')+'-in';el.className='ctl';el.innerHTML=`<label for="${id}"><span>${label}</span><output>${fmt(value)}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`;$('input',el).oninput=e=>{$('output',el).textContent=fmt(+e.target.value);on(+e.target.value)};return $('input',el)}
/* run fn every ms only while el is on screen */
function whileVisible(el,fn,ms=40){let t=0;const io=new IntersectionObserver(([e])=>{clearInterval(t);t=0;if(e.isIntersecting)t=setInterval(fn,ms)});io.observe(el)}
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
return {$,$$,still,bar,glossary,draw,stepper,modules,code,quiz,bars,zoom,css,canvas,slider,whileVisible,gauss}})();
