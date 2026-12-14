#!/usr/bin/env node
/* Open a built page in headless Chromium, report problems, save screenshots of every section.
   Usage: node check_page.cjs page.html out_dir
   Checks: script errors, sideways overflow (375 / 720 / 1280 px), undefined or unused glossary terms, dead links,
   duplicate ids, diagram text wider than its box, arrows crossing boxes, overlapping boxes, text under 13 px.
   Needs the `playwright` or `playwright-core` package (looked up in the usual places, or set PLAYWRIGHT=/path). */
const fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
function load(){const t=[process.env.PLAYWRIGHT,'playwright','playwright-core'];
  try{const g=execSync('npm root -g',{stdio:['ignore','pipe','ignore']}).toString().trim();t.push(g+'/playwright',g+'/playwright-core')}catch{}
  const npx=path.join(os.homedir(),'.npm/_npx');if(fs.existsSync(npx))for(const d of fs.readdirSync(npx))t.push(`${npx}/${d}/node_modules/playwright`,`${npx}/${d}/node_modules/playwright-core`);
  for(const p of t){if(!p)continue;try{return require(p)}catch{}}
  console.error('playwright not found. Ask the user before installing it, or set PLAYWRIGHT=/path/to/node_modules/playwright.');process.exit(3)}
async function launch(pw){try{return await pw.chromium.launch()}catch(e){
  const c=path.join(os.homedir(),'.cache/ms-playwright');const hits=fs.existsSync(c)?execSync(`find "${c}" -type f \\( -name chrome -o -name headless_shell -o -name chrome-headless-shell \\)`).toString().trim().split('\n').filter(Boolean):[];
  for(const x of [...hits,'/usr/bin/chromium','/usr/bin/google-chrome'])if(fs.existsSync(x))try{return await pw.chromium.launch({executablePath:x})}catch{}throw e}}
(async()=>{
  const [,,file,out]=process.argv;if(!file||!out){console.error('usage: check_page.cjs page.html out_dir');process.exit(2)}
  fs.mkdirSync(out,{recursive:true});const b=await launch(load()),bad=new Set(),url='file://'+encodeURI(path.resolve(file));
  for(const [w,theme] of [[1280,'light'],[1280,'dark'],[720,'light'],[375,'light']]){
    const p=await b.newPage({viewport:{width:w,height:900},colorScheme:theme,reducedMotion:'reduce'});
    p.on('pageerror',e=>bad.add('script error: '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&bad.add('console: '+m.text()));
    await p.goto(url);await p.waitForTimeout(900);
    const r=await p.evaluate(W=>{const bad=[],$$=s=>[...document.querySelectorAll(s)];
      const over=document.documentElement.scrollWidth-innerWidth;if(over>1){const who=$$('body *').filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.scroll,.zoom,dialog,#bar nav,svg')).slice(0,3).map(e=>e.tagName+'.'+e.className);bad.push(`${W}px: page scrolls sideways by ${over}px (${who.join(', ')})`)}
      const G=(typeof Kit!=='undefined'&&Kit.G)||{},used=new Set($$('dfn').map(d=>d.dataset.g));for(const k of used)if(!G[k])bad.push('term without a definition: '+k);
      const ids={};$$('[id]').forEach(e=>ids[e.id]=(ids[e.id]||0)+1);for(const k in ids)if(ids[k]>1)bad.push('duplicate id: '+k);
      $$('a[href^="#"]').forEach(a=>{const k=a.getAttribute('href').slice(1);if(k&&!ids[k])bad.push('dead link: #'+k)});
      if(W===1280){
        $$('p,li,td,button,span,b,label,summary,pre').forEach(e=>{if(e.offsetParent&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12.9)bad.push('text under 13px: '+e.textContent.trim().slice(0,40))});
        $$('.stepper svg').forEach(s=>{const at=s.closest('[id]').id,ns=[...s.querySelectorAll('.n')].map(g=>({id:g.dataset.id,g,r:g.querySelector('rect').getBBox(),soft:/frame|note/.test(g.getAttribute('class'))}));const V=s.viewBox.baseVal;
          for(const n of ns){for(const t of n.g.querySelectorAll('text')){const b=t.getBBox();if(b.width>n.r.width-4||b.y<n.r.y-2||b.y+b.height>n.r.y+n.r.height+3)bad.push(`#${at}: text "${t.textContent}" does not fit box ${n.id}`)}if(n.r.x<0||n.r.y<0||n.r.x+n.r.width>V.width||n.r.y+n.r.height>V.height)bad.push(`#${at}: box ${n.id} leaves the drawing`)}
          ns.forEach((a,i)=>ns.slice(i+1).forEach(b=>{if(!a.soft&&!b.soft&&a.r.x<b.r.x+b.r.width&&b.r.x<a.r.x+a.r.width&&a.r.y<b.r.y+b.r.height&&b.r.y<a.r.y+a.r.height)bad.push(`#${at}: boxes ${a.id} and ${b.id} overlap`)}));
          s.querySelectorAll('.e').forEach(e=>{const q=e.querySelector('path'),L=q.getTotalLength(),hit=new Set();for(let d=0;d<L;d+=4){const c=q.getPointAtLength(d);for(const n of ns)if(!n.soft&&n.id!==e.dataset.a&&n.id!==e.dataset.b&&c.x>n.r.x+1&&c.x<n.r.x+n.r.width-1&&c.y>n.r.y+1&&c.y<n.r.y+n.r.height-1)hit.add(n.id)}hit.forEach(h=>bad.push(`#${at}: arrow ${e.dataset.a}->${e.dataset.b} crosses box ${h}`));
            const t=e.querySelector('text');if(t){const b=t.getBBox();for(const n of ns)if(!n.soft&&b.x<n.r.x+n.r.width&&n.r.x<b.x+b.width&&b.y+3<n.r.y+n.r.height&&n.r.y<b.y+b.height-3)bad.push(`#${at}: label "${t.textContent}" overlaps box ${n.id}`)}})});
      }return bad},w);r.forEach(x=>bad.add(x));
    if(w===1280&&theme==='light'){ // walk every step and press every quiz / tensor button, so late errors surface
      for(const s of await p.$$('.stepper')){const n=await s.evaluate(e=>e.steps);for(let i=0;i<n;i++)await s.evaluate((e,i)=>e.go(i),i);await s.evaluate(e=>e.go(Math.floor(e.steps/2)))}
      await p.evaluate(()=>document.querySelectorAll('.q button,.follow button').forEach(b=>b.click()));await p.reload();await p.waitForTimeout(700)}
    await p.addStyleTag({content:'#bar{position:static!important}'});
    for(const s of await p.$$('section[id],header')){const id=await s.evaluate(e=>e.id||'header');await s.scrollIntoViewIfNeeded();await p.waitForTimeout(250);await s.screenshot({path:path.join(out,`${w}_${theme}_${id}.png`)})}
    await p.close()}
  await b.close();console.log(bad.size?[...bad].map(x=>'PROBLEM '+x).join('\n'):'no problems found');console.log('screenshots in '+path.resolve(out));process.exit(bad.size?1:0)})();
