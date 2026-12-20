const {chromium}=require('playwright');
const a=require('node:assert/strict');
const fs=require('node:fs');
const root=process.env.PH_BASE_URL||'http://127.0.0.1:8768';
const output=process.env.PH_SCREENSHOT_DIR;
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.PH_BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--single-process']});
const context=await browser.newContext({reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
const p=await context.newPage(), errors=[];let posts=0;
p.on('pageerror',e=>errors.push(e.message));
p.on('response',r=>{if(r.url().startsWith(root)&&r.status()>=400)errors.push(r.url()+' '+r.status())});
p.on('request',r=>{if(r.method()==='POST')posts++});
for(const w of [1440,1024,851,768,390,320]){
  await p.setViewportSize({width:w,height:900});await p.goto(root);
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))});
  a.equal(await p.locator('h1').count(),1);a.equal(await p.locator('main').count(),1);
  a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w}: horizontal overflow`);
  a.equal(await p.locator('.pillar-index a').count(),4);
  for(const to of ['#consulting','#courses','#tools','#facilitation']){
    await p.locator('.pillar-index a[href="'+to+'"]').click();a.equal(new URL(p.url()).hash,to);
    a.ok(await p.locator(to+' h2').isVisible());
  }
  if(output&&[1440,390,320].includes(w)){
    fs.mkdirSync(output,{recursive:true});
    await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:output+'/'+w+'-homepage.png',fullPage:true});
    if(w!==320)await p.screenshot({path:output+'/'+w+'-hero.png'});
  }
}
await p.setViewportSize({width:390,height:844});await p.goto(root);
const menu=p.locator('.menu-toggle');await menu.focus();await p.keyboard.press('Enter');a.equal(await menu.getAttribute('aria-expanded'),'true');
await p.keyboard.press('Escape');a.equal(await menu.getAttribute('aria-expanded'),'false');a.ok(await menu.evaluate(e=>e===document.activeElement));
await menu.click();await p.locator('#nav a[href="#facilitation"]').click();a.equal(await menu.getAttribute('aria-expanded'),'false');
const kind=p.locator('#kind');
for(const k of ['Consulting','Courses interest','If I’m Out waitlist','Haus Shop interest','Facilitation','The Finish Line paid assignment']){
  await p.locator('.route[data-kind="'+k+'"]').click();a.equal(await kind.inputValue(),k);a.equal(await p.locator('#room-fields').isVisible(),k==='Facilitation');
  await p.locator('input[name="name"]').fill('QA preview');await p.locator('input[name="email"]').fill('review@example.org');
  await p.locator('textarea[name="details"]').fill('A clear decision & a more helpful handoff.');await p.locator('input[name="timing"]').fill('Next month');
  if(k==='Facilitation'){await p.locator('input[name="audience"]').fill('New team leads');await p.locator('select[name="format"]').selectOption('Remote')}
  await p.locator('#inquiry button[type=submit]').click();a.ok(await p.locator('#draft').isVisible());
  const v=await p.locator('#message').inputValue();
  const mail=await p.locator('#mail').getAttribute('href');
  const body=decodeURIComponent(mail.split('&body=')[1]);
  a.equal(v,body);a.match(mail,/^mailto:biz\.portfoliohaus@gmail\.com\?subject=/);a.ok(v.includes('Help needed: '+k));a.ok(v.includes('review@example.org'));a.ok(v.includes('Timing: Next month'));a.ok(v.includes('A clear decision & a more helpful handoff.'));
  a.equal(v.includes('Audience: New team leads'),k==='Facilitation');a.equal(v.includes('Format: Remote'),k==='Facilitation');
  if(k==='Facilitation'){await p.locator('#copy').click();a.equal(await p.evaluate(()=>navigator.clipboard.readText()),v);if(output)await p.locator('#inquiry').screenshot({path:output+'/390-facilitation-inquiry.png'})}
}
a.equal(posts,0);
for(const r of ['/start/','/contact/']){await p.goto(root+r);await p.waitForURL(root+'/#contact')}
for(const r of ['/work/','/tools/can-they-repeat-it/','/about/'])a.equal((await context.request.get(root+r)).status(),200);
a.deepEqual(errors,[]);
const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
const q=await nojs.newPage();await q.goto(root);a.equal(await q.locator('#nav a:visible').count(),6);a.ok(await q.locator('noscript+form').isHidden());a.ok(await q.getByRole('link',{name:'Email Portfolio Haus directly to start an inquiry.'}).isVisible());
await browser.close();console.log('PASS: six widths, all four anchors, all six tailored CTAs, valid review and mailto body, clipboard, mobile keyboard nav, contact redirects, archived routes reachable (HTTP), no JS fallback, all assets, no page errors or POSTs.');
})().catch(e=>{console.error(e);process.exit(1)});
