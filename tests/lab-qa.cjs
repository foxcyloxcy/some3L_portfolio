/* Browser acceptance checks of the built React lab with synthetic data only. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PORTFOLIO_ORIGIN||'http://127.0.0.1:4173',output=process.env.QA_OUTPUT||'qa-output';
fs.mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
 for(const [width,height,device] of [[1440,900,'desktop'],[834,1112,'tablet'],[390,844,'mobile']])for(const theme of ['day','night']){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.on('pageerror',e=>errors.push(device+'/'+theme+': '+e.message));
   page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status()+' '+r.url())});
   await page.goto(origin+'/?theme='+theme);
   await page.locator('#lab a[href$="#voice"]').click();
   await page.locator('#voice-scenario').waitFor();
   // Preserve explicit theme for deterministic screenshot and testing.
   await page.goto(origin+'/lab/index.html?theme='+theme+'#voice');
   await page.locator('#voice-scenario').waitFor();
   assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
   const next=async n=>{for(let i=0;i<n;i++)await page.getByRole('button',{name:'Next step'}).click()};
   const outcome=async expected=>{assert.match(await page.locator('.result-strip').innerText(),expected)};
   const fit=async()=>{const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({name:e.tagName,class:String(e.className),right:e.getBoundingClientRect().right})).filter(e=>e.right>innerWidth+2).slice(0,10)}));assert.ok(overflow.scroll<=overflow.width+2,device+' '+page.url()+' layout overflows '+JSON.stringify(overflow));};
   const screenshot=async lab=>{await fit();await page.screenshot({path:path.join(output,'lab-'+device+'-'+theme+'-'+lab+'.png'),fullPage:true})};
   await page.getByRole('button',{name:'Run call'}).click();
   await page.getByRole('button',{name:/Pause/}).click();
   await page.getByRole('button',{name:'Reset',exact:true}).click();
   await next(5);await outcome(/Booking confirmed/);
   await page.locator('#voice-scenario').selectOption('timeout');await next(5);await outcome(/Booking unconfirmed/);await screenshot('voice');
   await page.locator('#voice-scenario').selectOption('handoff');await next(5);await outcome(/Transferred to human/);
   await page.getByRole('link',{name:/Architecture/}).click();await page.locator('#architecture-route').waitFor();
   await page.locator('[data-node=store]').click();assert.match(await page.locator('.stage-detail').innerText(),/Persistence/);
   await next(9);await outcome(/Response delivered/);await screenshot('architecture');
   await page.locator('#architecture-route').selectOption('fallback');await next(6);await outcome(/Escalated to human/);
   if(device==='desktop'&&theme==='day'){
      await page.getByRole('button',{name:'Open 3D'}).click();
      await page.locator('[data-testid=architecture-canvas] canvas').waitFor({timeout:30000});
      await page.waitForTimeout(1000);
      const canvas=page.locator('[data-testid=architecture-canvas] canvas');
      assert.ok(await canvas.evaluate(c=>c.width>0&&c.height>0),'3D canvas has rendered dimensions');
      await page.getByRole('button',{name:'Database',exact:true}).click();
      assert.match(await page.locator('.stage-detail').innerText(),/Persistence/);
      await screenshot('architecture-3d');
   }
   await page.getByRole('link',{name:/Document AI/}).click();await page.locator('#receipt-sample').waitFor();
   await page.locator('#receipt-sample').selectOption('mismatch');await next(4);await outcome(/Needs review/);
   await page.locator('#observed-total').fill('195');await outcome(/Verified/);await screenshot('document');
   await page.getByRole('link',{name:/Business app/}).click();await page.getByRole('button',{name:'Record sale'}).waitFor();
   await page.getByRole('button',{name:'Record sale'}).click();assert.match(await page.locator('.laundry-metrics').innerText(),/₱188/);await outcome(/Balanced/);
   await page.getByLabel('Observed detergent closing').fill('18');await outcome(/Variance detected/);await screenshot('laundry');
   await page.getByRole('button',{name:'Match recorded'}).click();await outcome(/Balanced/);
   await page.getByRole('button',{name:'Undo last'}).click();assert.match(await page.locator('.laundry-metrics').innerText(),/₱0/);
   await page.getByRole('button',{name:'Reset demo'}).click();await outcome(/Balanced/);
   await page.getByRole('button',{name:/Switch to/}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),theme==='day'?'night':'day');
   await page.close();console.log('PASS engineering labs '+device+' '+theme);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
