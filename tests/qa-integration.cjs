const fs = require('node:fs');
const { chromium, launch } = require('./browser.cjs');
const base = 'http://127.0.0.1:5204/';
const free = ['ocr','fonts','resizer','watermark'];
const pro = ['cloaker','clean','captions','compress','audio','vresize','trim','vm','preview','batch'];
const routes = [...free,...pro,'pro'];
const results = [], errors = [], measures = [], keyboard = [], links = [];
function check(name, pass, details = '') { results.push({name,pass:!!pass,details}); console.log(`${pass?'PASS':'FAIL'} ${name}${details?' '+JSON.stringify(details):''}`); }
const phase = process.env.QA_PHASE || 'after';
const screenshot = (page,state,width) => page.screenshot({path:`.obs/EV-fix-${state}-${phase}-${width}.png`});
async function go(page,hash='') { await page.evaluate(hash => { location.hash = hash; },hash); await page.waitForTimeout(90); }
async function layout(page,name,width) {
  const m = await page.evaluate(() => ({viewport:innerWidth,content:document.documentElement.scrollWidth}));
  measures.push({name,width,...m}); check(`overflow ${name} ${width}`,m.content <= m.viewport,m);
  if(m.content>m.viewport) {
    const nodes=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.checkVisibility() && e.getBoundingClientRect().right>innerWidth+1).map(e=>({selector:e.id?'#'+e.id:e.tagName+'.'+e.className,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})).slice(-15));
    measures.push({overflow:name,width,nodes}); await screenshot(page,'overflow-'+name.replace(/ /g,'-'),width);
  }
}
async function controls(page,id,width) {
  const drops=await page.locator('#sec-'+id+' .drop').evaluateAll(es=>es.filter(e=>e.checkVisibility()).map(e=>({id:e.id,tabIndex:e.tabIndex,role:e.getAttribute('role'),name:e.getAttribute('aria-label'),file:!!e.querySelector('input[type="file"]')})));
  const trace = await tabWalk(page,`uploads ${id} ${width}`,null,45);
  for(const drop of drops.filter(d=>d.file)) {
    check(`upload keyboard ${id}/${drop.id} ${width}`,drop.tabIndex>=0,drop);
    check(`upload name and role ${drop.id} ${width}`,drop.role==='button' && !!drop.name?.trim(),drop);
    check(`upload Tab ${drop.id} ${width}`,trace.some(x=>x.id===drop.id));
    const el=page.locator('#'+drop.id);await el.scrollIntoViewIfNeeded();
    for (const key of ['Enter','Space']) {
      let opened=false;
      if (drop.tabIndex>=0) {
        await el.focus();
        // Aguarda a troca de foco/fechamento do seletor anterior no Chromium diagnóstico.
        await page.waitForTimeout(100);
        const chooser=page.waitForEvent('filechooser',{timeout:5000}).catch(()=>null);
        await el.press(key); const selected=await chooser; opened=!!selected;
        if(selected) await selected.setFiles([]);
      }
      check(`upload chooser ${key} ${drop.id} ${width}`,opened);
    }
    if(id==='ocr' && width===390) {
      if(drop.tabIndex>=0) await el.focus();
      await screenshot(page,'QA-01-ocr-keyboard',width);
    }
    const hit=await el.evaluate(e=>{const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t && (t===e || e.contains(t));});
    check(`upload touch hit ${id}/${drop.id} ${width}`,hit);
  }
  const clipped=await page.locator('#sec-'+id+' button,#sec-'+id+' input,#sec-'+id+' select,#sec-'+id+' textarea,#sec-'+id+' a[href]').evaluateAll(es=>es.filter(e=>e.checkVisibility()&&!e.disabled).map(e=>({id:e.id,tag:e.tagName,x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right})).filter(e=>e.x<0 || e.right>innerWidth+1));
  check(`control horizontal bounds ${id} ${width}`,clipped.length===0,clipped);
  const skipped=await page.locator('#sec-'+id+' button,#sec-'+id+' input,#sec-'+id+' select,#sec-'+id+' textarea,#sec-'+id+' a[href]').evaluateAll(es=>es.filter(e=>e.checkVisibility()&&!e.disabled&&e.tabIndex<0).map(e=>e.id||e.tagName));
  check(`native keyboard controls ${id} ${width}`,skipped.length===0,skipped);
}
async function tabWalk(page,label,selector,max=90) {
  await page.evaluate(() => {
    const drawer=document.querySelector('#mobile-menu[open]');
    if(drawer) drawer.querySelector('button').focus();
    else { document.body.tabIndex=-1; document.body.focus(); document.body.removeAttribute('tabindex'); }
  });
  const seen = new Set(), trace = [];
  for(let i=0;i<max;i++) {
    await page.keyboard.press('Tab');
    const data = await page.evaluate(() => {
      const e=document.activeElement,s=getComputedStyle(e);
      return {token:[...document.querySelectorAll('*')].indexOf(e),card:e.dataset.t,key:e.id || e.tagName+':'+(e.getAttribute('href') || e.textContent.trim().slice(0,35)),id:e.id,tag:e.tagName,outline:s.outlineStyle,width:s.outlineWidth,shadow:s.boxShadow,border:s.borderColor,visible:e.matches(':focus-visible'),inDrawer:!!e.closest('#mobile-menu')};
    });
    if (seen.has(data.token)) break;
    seen.add(data.token); trace.push(data);
  }
  keyboard.push({label,trace});
  if(selector) check(`tab reaches ${label}`,await page.locator(selector).evaluate((e,ids)=>ids.includes(e.id),trace.map(x=>x.id)),trace.map(x=>x.key));
  check(`visible focus ${label}`,trace.filter(x=>x.tag!=='BODY').every(x=>x.visible && ((x.outline!=='none' && parseFloat(x.width)>0)||x.shadow!=='none')),trace.filter(x=>x.tag!=='BODY' && x.outline==='none'));
  return trace;
}
(async () => {
  const browser=await chromium.launch(launch);
  try {
    for(const width of [390,768,1440,320,1024]) {
      const context=await browser.newContext({viewport:{width,height:900},hasTouch:true,reducedMotion:'reduce'});
      // Regressão do acesso local: contrato indisponível simulado, sem chamar Supabase real.
      await context.route('**/rest/v1/rpc/entitlement', route => route.fulfill({ json: { unavailable: true } }));
      const page=await context.newPage();
      page.on('pageerror',e=>errors.push({width,hash:page.url().split('#')[1]||'home',kind:'pageerror',message:e.message}));
      page.on('console',m=>{if(m.type()==='error') errors.push({width,hash:page.url().split('#')[1]||'home',kind:'console',message:m.text()});});
      await page.goto(base); await page.evaluate(()=>document.fonts.ready);
      check(`home contract ${width}`,await page.locator('.tcard').count()===15 && await page.locator('h1').count()===1 && await page.locator('#coin-hero').count()===0);
      check(`hero asset ${width}`,await page.locator('.landing-coin').evaluate(e=>e.complete && e.naturalWidth>0));
      await layout(page,'home',width); if([390,768,1440].includes(width)) await screenshot(page,'home',width);
      await go(page,'ferramentas'); await page.locator('#ferramentas').scrollIntoViewIfNeeded();
      await layout(page,'catalogo',width); if([390,768,1440].includes(width)) await screenshot(page,'catalogo',width);
      const cardTrace=await tabWalk(page,`catalog ${width}`,null,90);
      check(`catalog 15 cards keyboard ${width}`,routes.every(id=>cardTrace.some(x=>x.card===id)),cardTrace.map(x=>x.card).filter(Boolean));
      for(const id of routes) {
        const card=page.locator('.tcard[data-t="'+id+'"]');await card.scrollIntoViewIfNeeded();
        const hit=await card.evaluate(e=>{const r=e.getBoundingClientRect();const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return target===e||e.contains(target);});check(`catalog touch ${id} ${width}`,hit);
      }
      await page.locator('.tcard[data-t="ocr"]').focus();await page.keyboard.press('Enter');check(`catalog Enter opens ${width}`,await page.locator('#sec-ocr').isVisible());
      await go(page,'ferramentas');await page.locator('.tcard[data-t="resizer"]').tap();check(`catalog tap opens ${width}`,await page.locator('#sec-resizer').isVisible());
      for(const id of routes) {
        const start=errors.length;
        await page.goto(base+'#'+id); await page.locator('#sec-'+id).waitFor();
        check(`direct route ${id} ${width}`,await page.locator('#sec-'+id).isVisible());
        check(`route errors ${id} ${width}`,errors.length===start,errors.slice(start));
        if(free.includes(id)) {check(`free ${id} ${width}`,!await page.locator('#sec-'+id).evaluate(e=>e.classList.contains('locked')) && await page.locator('#sec-'+id+' .gate').count()===0);await controls(page,id,width);}
        if(pro.includes(id)) check(`gate ${id} ${width}`,await page.locator('#sec-'+id+'.locked .gate a[href="#pro"]').isVisible());
        await layout(page,id,width);
        if(id==='ocr') {
          const chooser=page.waitForEvent('filechooser'); await page.locator('#oc-drop').tap(); await chooser;
          check(`touch OCR chooser ${width}`,true);
          await tabWalk(page,`OCR ${width}`,'#oc-drop',35);
          if([390,768,1440].includes(width)) {await page.locator('#oc-drop').scrollIntoViewIfNeeded();await page.evaluate(()=>document.activeElement.blur());await screenshot(page,'ocr',width);}
        }
        if(id==='captions' && [390,768,1440].includes(width)) { await screenshot(page,'gate',width); await page.locator('#sec-captions .gate a[href="#pro"]').tap(); check(`gate CTA ${width}`,await page.locator('#sec-pro').isVisible()); }
        if(id==='pro') { await tabWalk(page,`Pro ${width}`,'#pr-code',40); if([390,768,1440].includes(width)) {await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0);});await screenshot(page,'pro',width);} }
      }
      await page.evaluate(()=>{
        localStorage.setItem('ec_state_v1',JSON.stringify({pro:{active:true,until:Date.now()+60000},usage:{date:'',prints:0}})); window.__ecRenderChip();
      });
      for(const id of pro) { await go(page,id); check(`unlocked ${id} ${width}`,!await page.locator('#sec-'+id).evaluate(e=>e.classList.contains('locked')) && !await page.locator('#sec-'+id+' .gate').isVisible()); await layout(page,id+' unlocked',width);await controls(page,id,width); if(width===320 && ['compress','vresize'].includes(id)) await screenshot(page,'QA-02-'+id+'-unlocked',width); }
      if([390,768,1440].includes(width)) await screenshot(page,'unlocked',width);
      await go(page,''); check(`locks hidden cards ${width}`,await page.locator('.tcard.islocked').count()===0);
      await page.evaluate(()=>{localStorage.removeItem('ec_state_v1'); window.__ecRenderChip();});
      check(`locks restored cards ${width}`,await page.locator('.tcard.islocked').count()===10);
      // Exercise pushState (app), hashchange (native hash), and popstate (history).
      await page.evaluate(()=>window.__ecGo('fonts')); await page.evaluate(()=>window.__ecGo('resizer'));
      await page.goBack(); await page.waitForTimeout(100); check(`history back ${width}`,await page.locator('#sec-fonts').isVisible());
      await page.goForward(); await page.waitForTimeout(100); check(`history forward ${width}`,await page.locator('#sec-resizer').isVisible());
      for(const anchor of ['ferramentas','como-funciona']) { await go(page,anchor); check(`anchor ${anchor} ${width}`,await page.locator('.home').isVisible() && await page.locator('#'+anchor).evaluate(e=>Math.abs(e.getBoundingClientRect().top)<200)); }
      await go(page,'unknown-qa'); check(`unknown home ${width}`,await page.locator('.home').isVisible());
      await go(page,'ocr');
      if(width<900) {
        await page.locator('#menu-toggle').tap(); await page.waitForTimeout(260);
        check(`mobile modal ${width}`,await page.locator('#mobile-menu').evaluate(e=>e.open && e.matches(':modal')));
        const before=await page.locator('#tools-panel').isVisible(); await page.locator('#tools-trigger').tap();
        check(`mobile disclosure ${width}`,!before && await page.locator('#tools-panel').isVisible());
        await page.locator('.nav-group summary').nth(1).tap();
        check(`single accordion ${width}`,await page.locator('.nav-group[open]').count()===1);
        await page.locator('.nav-group summary').first().tap();
        check(`mobile active item ${width}`,await page.locator('#tools-panel a[href="#ocr"]').getAttribute('aria-current')==='page');
        if([390,768].includes(width)) await screenshot(page,'menu-mobile',width);
        const trace=await tabWalk(page,`drawer ${width}`,null,45);
        check(`drawer tab contained ${width}`,trace.every(x=>x.inDrawer));
        await page.keyboard.press('Escape'); check(`mobile Esc disclosure ${width}`,!await page.locator('#tools-panel').isVisible());
        await page.keyboard.press('Escape'); check(`mobile Esc drawer ${width}`,!await page.locator('#mobile-menu').evaluate(e=>e.open));
        check(`mobile focus return ${width}`,await page.locator('#menu-toggle').evaluate(e=>e===document.activeElement));
        await page.locator('#menu-toggle').tap(); await page.locator('#tools-trigger').tap();
        await page.locator('#tools-panel a[href="#fonts"]').tap(); check(`mobile route closes ${width}`,await page.locator('#sec-fonts').isVisible() && !await page.locator('#mobile-menu').evaluate(e=>e.open));
        await page.locator('#menu-toggle').focus();await page.keyboard.press('Enter');await page.locator('#tools-trigger').focus();await page.keyboard.press('Enter');
        await page.locator('.nav-group summary').nth(1).focus();await page.keyboard.press('Enter');await page.keyboard.press('Tab');
        check(`mobile keyboard first image ${width}`,await page.locator('#tools-panel a[href="#resizer"]').evaluate(e=>e===document.activeElement));
        await page.keyboard.press('Enter');check(`mobile keyboard navigates ${width}`,await page.locator('#sec-resizer').isVisible() && !await page.locator('#mobile-menu').evaluate(e=>e.open));
      } else {
        await page.locator('#tools-trigger').hover(); await page.waitForTimeout(60); check(`hover intent waits ${width}`,!await page.locator('#tools-panel').isVisible());
        await page.waitForTimeout(150); check(`hover opens ${width}`,await page.locator('#tools-panel').isVisible());
        check(`active item ${width}`,await page.locator('#tools-panel a[href="#ocr"]').getAttribute('aria-current')==='page');
        if(width===1440) await screenshot(page,'menu-desktop',width);
        await page.mouse.move(2,500); await page.waitForTimeout(300); check(`hover closes ${width}`,!await page.locator('#tools-panel').isVisible());
        await page.locator('#tools-trigger').focus(); await page.keyboard.press('ArrowDown'); check(`arrow first link ${width}`,await page.locator('#tools-panel a[href="#ocr"]').evaluate(e=>e===document.activeElement));
        await page.keyboard.press('Escape'); check(`Esc focus trigger ${width}`,await page.locator('#tools-trigger').evaluate(e=>e===document.activeElement) && !await page.locator('#tools-panel').isVisible());
        await page.keyboard.press('Enter');
        const trace=[];
        for(let n=0;n<16;n++) {await page.keyboard.press('Tab'); trace.push(await page.evaluate(()=>document.activeElement.getAttribute('href')));}
        check(`desktop complete tab order ${width}`,JSON.stringify(trace.slice(0,14))===JSON.stringify(['#ocr','#fonts','#resizer','#watermark','clean','cloaker','captions','compress','audio','vresize','trim','vm','preview','batch'].map(s=>s.startsWith('#')?s:'#'+s)),trace);
        await page.locator('#tools-trigger').focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');check(`desktop keyboard navigates ${width}`,await page.locator('#sec-ocr').isVisible());
      }
      await go(page,'faq');
      const summaries=page.locator('.faq-list summary');
      for(let i=0;i<await summaries.count();i++) {await summaries.nth(i).focus();await page.keyboard.press('Enter');check(`FAQ keyboard ${i+1} ${width}`,await summaries.nth(i).evaluate(e=>e.parentElement.open));}
      await page.locator('#faq').scrollIntoViewIfNeeded(); await layout(page,'faq',width); if([390,768,1440].includes(width)) await screenshot(page,'faq',width);
      await page.locator('.landing-footer').scrollIntoViewIfNeeded(); await layout(page,'footer',width); if([390,768,1440].includes(width)) await screenshot(page,'footer',width);
      if(width===1440) {
        const hrefs=await page.locator('.landing-footer a,.faq-list a').evaluateAll(es=>es.map(e=>({text:e.textContent.trim(),href:e.getAttribute('href')})));
        for(const link of hrefs) {
          if(link.href.startsWith('#')) {await go(page,link.href.slice(1));const id=link.href.slice(1);check(`link ${link.text}`,id==='' || await page.locator('#'+((routes.includes(id)||['login','conta'].includes(id))?'sec-':'')+id).isVisible());}
          else {
            try {const res=await page.request.get(link.href,{timeout:25000});check(`link ${link.text}`,res.ok(),res.status());}
            catch(error) {check(`link ${link.text}`,false,error.message);}
          }
          links.push(link);
        }
        const schemas=await page.locator('script[type="application/ld+json"]').evaluateAll(es=>es.map(e=>JSON.parse(e.textContent)));
        check('JSON-LD types',schemas.some(s=>s['@type']==='SoftwareApplication') && schemas.some(s=>s['@type']==='FAQPage'));
        check('FAQ schema copy',await page.evaluate(()=>{const faq=[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)).find(s=>s['@type']==='FAQPage');const rows=[...document.querySelectorAll('.faq-list details')];return faq.mainEntity.length===rows.length && faq.mainEntity.every((q,i)=>q.name===rows[i].querySelector('summary').textContent && q.acceptedAnswer.text===rows[i].querySelector('p').textContent);}));
        check('canonical and OG absolute',await page.locator('link[rel="canonical"]').getAttribute('href')==='https://estudio-criativos.vercel.app/' && await page.locator('meta[property="og:url"]').getAttribute('content')==='https://estudio-criativos.vercel.app/' && /^https:\/\/estudio-criativos\.vercel\.app\//.test(await page.locator('meta[property="og:image"]').getAttribute('content')));
        for(const file of ['robots.txt','sitemap.xml']) {const r=await page.request.get(base+file); const body=await r.text();check(`public ${file}`,r.ok() && !/admin|#ocr|#pro|localhost/i.test(body),body);}
        await page.goto(base+'estudio-criativos/'); check('Pages subpath coin',await page.locator('.landing-coin').evaluate(e=>e.naturalWidth>0 && new URL(e.currentSrc).pathname==='/estudio-criativos/assets/moeda-neon.webp'));
      }
      check(`zero runtime errors ${width}`,!errors.some(e=>e.width===width),errors.filter(e=>e.width===width));
      await context.close();
    }
    for(const width of [390,1440]) for(const reducedMotion of ['reduce','no-preference']) {
      const context=await browser.newContext({viewport:{width,height:900},reducedMotion});
      await context.route('**/rest/v1/rpc/entitlement', route => route.fulfill({ json: { unavailable: true } }));
      const page=await context.newPage(); await page.goto(base);await page.evaluate(()=>document.fonts.ready);
      const a=await page.locator('.landing-coin').evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {transform:s.transform,animation:s.animationName,x:r.x,y:r.y};});await page.waitForTimeout(650);
      const b=await page.locator('.landing-coin').evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {transform:s.transform,animation:s.animationName,x:r.x,y:r.y};});
      check(`coin static ${reducedMotion} ${width}`,JSON.stringify(a)===JSON.stringify(b) && b.animation==='none',{a,b});
      if(reducedMotion==='reduce') {await page.locator('#faq').scrollIntoViewIfNeeded();const active=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length);check(`reduce no running animation ${width}`,active===0,active);await page.evaluate(()=>scrollTo(0,0));await screenshot(page,'reduced',width);}
      else {const samples=[];await page.locator('.institutional').scrollIntoViewIfNeeded();for(let n=0;n<8;n++){samples.push(await page.locator('.institutional').evaluate(e=>({opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform})));await page.waitForTimeout(50);}measures.push({motion:reducedMotion,width,samples});await screenshot(page,'motion-default',width);}
      if(width===390) {
        await page.locator('#menu-toggle').click(); const samples=[];
        for(let n=0;n<5;n++){samples.push(await page.locator('#mobile-menu').evaluate(e=>({transform:getComputedStyle(e).transform,animation:getComputedStyle(e).animationName,running:e.getAnimations().some(a=>a.playState==='running')})));await page.waitForTimeout(60);}
        measures.push({drawerMotion:reducedMotion,width,samples});
        check(`drawer motion ${reducedMotion}`,reducedMotion==='reduce'?samples.every(s=>s.animation==='none'&&!s.running):samples.some(s=>s.running)&&new Set(samples.map(s=>s.transform)).size>1,samples);
      }
      await context.close();
    }
    // Explicitly measure both configured price paths, including optional Pix fallback.
    for(const port of [5205,5206,5209,5211]) {
      const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
      await page.route('**/rest/v1/rpc/entitlement', route => route.fulfill({ json: null }));
      await page.goto(`http://127.0.0.1:${port}/`);
      const expected=port===5206||port===5209?'37,50':'29,99', numeric=expected.replace(',','.');
      const shell=await page.locator('.landing-price').textContent(); const schema=await page.locator('script[type="application/ld+json"]').first().evaluate(e=>JSON.parse(e.textContent).offers.price);
      const card=await page.locator('.tcard[data-t="pro"]').textContent();
      const meta=await page.locator('meta[name="description"],meta[property="og:description"]').evaluateAll(es=>es.map(e=>e.content));
      const faq=await page.locator('script[type="application/ld+json"]').nth(1).evaluate(e=>JSON.parse(e.textContent).mainEntity[1].acceptedAnswer.text);
      const chip=await page.locator('#plan-chip').getAttribute('title');
      await go(page,'pro');const offer=await page.locator('.badge-pro').textContent(), checkout=await page.locator('#pr-checkout').textContent();
      const support=await page.locator('#sec-pro').textContent();
      const wa=await page.locator('a[href*="wa.me"],a[href*="whatsapp.com"]').evaluateAll(es=>es.map(e=>e.href));
      const data={port,shell,schema,card,meta,faq,chip,offer,checkout,whatsappClaim:/WhatsApp/.test(support),wa,pix:await page.locator('#pr-payload').count()?await page.locator('#pr-payload').textContent():null};measures.push({price:data});
      check(`price consistency ${port}`,[shell,card,offer,checkout,faq,chip,...meta].every(s=>s?.includes(expected)) && schema===numeric && (!data.pix || data.pix.includes('5405'+numeric)),data);
      check(`WhatsApp channel ${port}`,port===5211?data.whatsappClaim && wa.length===2 && wa.every(url=>url==='https://wa.me/5511999990000'):!data.whatsappClaim && wa.length===0,data);
      await screenshot(page,`QA-03-${port===5211?'with-channel':'no-channel'}-${port}`,1440);
      await screenshot(page,`QA-04-${port===5205?'default':port===5206?'override':port===5209?'pix':'support'}`,1440);
      await go(page,''); await page.locator('.landing-price').scrollIntoViewIfNeeded(); await screenshot(page,`QA-04-home-${port}`,1440); await page.close();
    }
  } finally {
    await browser.close();
    const report={executed:new Date().toISOString(),browser:'Chromium-1255',results,errors,measures,keyboard,links,pass:results.filter(x=>x.pass).length,total:results.length};
    fs.writeFileSync(`.obs/fix-${phase}-results.json`,JSON.stringify(report,null,2));
    console.log(`TOTAL ${report.pass}/${report.total}; runtime errors ${errors.length}`);
    if(report.pass!==report.total) process.exitCode=1;
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
