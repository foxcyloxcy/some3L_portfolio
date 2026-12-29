/* Acceptance checks of the real compiled 3D project walkthroughs. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PORTFOLIO_ORIGIN||'http://127.0.0.1:4173',output=process.env.QA_OUTPUT||'qa-output';
fs.mkdirSync(output,{recursive:true});
const projects=[
 ['telephony','AI Telephony & Real-Time Systems'],['laundry','LuckyMe Laundry Management'],['document','Document Data Extractor'],['payple','Payple'],['reloved','The Reloved Marketplace'],['talentsage','TalentSage'],['elements','Periodic Table & Element Calculator'],['audio','Audio Recording Explorer'],['affiliation','Commercial Affiliation']
];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
 for(const [width,height,device] of [[1440,900,'desktop'],[834,1112,'tablet'],[390,844,'mobile']])for(const theme of ['day','night']){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(device+'/'+theme+': '+e.message));
  page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status()+' '+r.url())});
  const fit=async()=>{const result=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({name:e.tagName,class:String(e.className),right:e.getBoundingClientRect().right})).filter(e=>e.right>innerWidth+2).slice(0,5)}));assert.ok(result.scroll<=result.width+2,device+' '+page.url()+' layout overflow '+JSON.stringify(result))};
  await page.goto(origin+'/?theme='+theme);
  assert.equal(await page.locator('.project-grid .project-workflow').count(),9);
  assert.equal(await page.locator('#skills,#lab,[data-project="7"]').count(),0);
  for(const [id] of projects)assert.equal(await page.locator('.project-grid .project-workflow[href$="#'+id+'"]').count(),1);
  await page.locator('.project-grid .project-workflow[href$="#telephony"]').click();
  await page.getByRole('heading',{name:projects[0][1],exact:true}).waitFor();
  await page.goto(origin+'/lab/index.html?theme='+theme+'#telephony');
  await page.getByLabel('Choose project').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  assert.equal(await page.getByLabel('Choose project').locator('option').count(),9);
  for(const [id,title] of projects){
   await page.getByLabel('Choose project').selectOption(id);
   await page.getByRole('heading',{name:title,exact:true}).waitFor();
   assert.equal(await page.getByRole('button',{name:'3D',exact:true}).getAttribute('aria-pressed'),'true');
   const check3D=(device==='desktop'&&theme==='day')||(id==='telephony'&&device==='mobile'&&theme==='night');
   if(check3D){
    const canvas=page.getByTestId('architecture-canvas').locator('canvas');
    await canvas.waitFor({timeout:30000});
    await page.locator('.scene-label').first().waitFor({timeout:30000});
    assert.ok(await canvas.evaluate(c=>c.width>0&&c.height>0),'WebGL canvas size');
    assert.equal(await page.locator('.scene-label').count(),await page.locator('.service-list button').count(),'all service labels rendered');
    if(device==='mobile'){assert.equal(await page.locator('.scene-label:visible').count(),1,'only active 3D label shown on narrow screens')}
    await fit();
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:path.join(output,'workflow-'+device+'-'+theme+'-'+id+'-3d.png'),fullPage:true});
   }
   await page.getByRole('button',{name:'2D',exact:true}).click();
   await page.locator('.topology2d').waitFor();
   await fit();
   if(device==='mobile'){assert.equal(await page.locator('.topology2d button span:visible').count(),1,'mobile graph avoids overlapping text')}
   const services=page.locator('.service-list button');assert.ok(await services.count()>=5);
   assert.equal(await page.locator('.topology2d svg line').count()>=4,true);
   const initial=await page.locator('.event-name').innerText();
   await services.last().click();
   assert.equal(await page.locator('.node-panel h3').innerText(),await services.last().innerText());
   assert.equal(await page.locator('.event-name').innerText(),initial,'inspecting does not change active event');
   await page.getByRole('button',{name:'Next event',exact:true}).click();
   assert.notEqual(await page.locator('.event-name').innerText(),initial);
   await page.getByRole('button',{name:'Previous event',exact:true}).click();
   assert.equal(await page.locator('.event-name').innerText(),initial);
   const next=page.getByRole('button',{name:'Next event',exact:true});
   while(await next.isEnabled())await next.click();
   assert.ok(await page.getByText('Simulation complete',{exact:false}).isVisible());
   await page.getByRole('button',{name:'Restart',exact:true}).click();
   assert.equal(await page.locator('.event-name').innerText(),initial);
   const scenario=page.getByLabel('Choose scenario');
   await scenario.selectOption({index:1});
   while(await next.isEnabled())await next.click();
   assert.ok(await page.getByText('Simulation complete',{exact:false}).isVisible());
   assert.ok(await page.locator('.trace-events .warning').count()>0||id==='affiliation');
   await scenario.selectOption({index:0});
   if(id==='telephony'){
    await page.getByRole('button',{name:'Run scenario',exact:false}).click();
    await page.waitForFunction(()=>document.querySelector('.trace-events')?.children.length>=2);
    await page.getByRole('button',{name:'Pause',exact:false}).click();
    await page.getByRole('button',{name:'Restart',exact:true}).click();
   }
   if(id==='laundry'||id==='affiliation'){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(output,'workflow-'+device+'-'+theme+'-'+id+'-2d.png'),fullPage:true})}
   console.log('PASS '+device+' '+theme+' '+id+(check3D?' (WebGL)':''));
  }
  await page.getByRole('button',{name:/Switch to/}).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme==='day'?'night':'day');
  await page.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
