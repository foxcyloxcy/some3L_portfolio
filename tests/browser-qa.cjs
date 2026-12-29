/* Runs against a static local server; never sends contact email or touches live data. */
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PORTFOLIO_ORIGIN || 'http://127.0.0.1:4173';
const output = process.env.QA_OUTPUT || 'qa-output';
fs.mkdirSync(output,{recursive:true});

(async () => {
  const browser = await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const issues=[];
  try {
    for (const viewport of [{width:1440,height:900,name:'desktop'},{width:834,height:1112,name:'tablet'},{width:390,height:844,name:'mobile'}]) {
      for (const theme of ['day','night']) {
        const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},reducedMotion:'reduce'});
        page.on('pageerror',error=>issues.push(viewport.name+'/'+theme+': '+error.message));
        page.on('response',response=>{if(response.url().startsWith(origin) && response.status()>=400)issues.push('HTTP '+response.status()+' '+response.url());});
        await page.goto(origin+'/?theme='+theme,{waitUntil:'networkidle'});
        assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
        assert.ok(await page.locator('.portrait-surface img').evaluate(img=>img.complete&&img.naturalWidth>0),'portrait loaded');
        assert.ok(await page.locator('.portrait-surface').evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('linear-gradient(')&&getComputedStyle(el,'::before').content==='none'),'portrait backdrop is matte studio gradient with no rings');
        assert.ok(await page.locator('#time-pill').isVisible(),'clock visible');
        assert.equal(await page.locator('.project-grid .project-card').count(),10);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow at '+viewport.name);
        await page.screenshot({path:path.join(output,viewport.name+'-'+theme+'-hero.png')});
        if(viewport.width<=980) {
          const toggle=page.locator('.nav-menu-toggle');
          await toggle.click();
          assert.equal(await toggle.getAttribute('aria-expanded'),'true');
          await page.locator('.navlinks a[href="#projects"]').click();
          assert.equal(await page.locator('.nav-menu-toggle').getAttribute('aria-expanded'),'false');
        } else {
          await page.locator('.navlinks a[href="#projects"]').click();
        }
        await page.locator('[data-filter="ai"]').click();
        assert.equal(await page.locator('.project-grid .project-card:visible').count(),2);
        await page.locator('.project-grid [data-project="3"] .project-expand').click();
        await page.locator('#featured-project .project-reveal').waitFor({state:'visible'});
        assert.ok((await page.locator('#featured-project').innerText()).includes('Employer-sensitive'));
        await page.locator('#featured-project .project-expand').click();
        assert.equal(await page.locator('#featured-project .project-card').count(),0);
        await page.locator('[data-filter="all"]').click();
        assert.equal(await page.locator('.project-grid .project-card:visible').count(),10);
        await page.locator('#projects').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(output,viewport.name+'-'+theme+'-projects.png')});
        // Local preview assets must decode, including those below the viewport.
        const imageState=await page.locator('.project-grid img').evaluateAll(async images=>{
          await Promise.all(images.map(async image=>{image.loading='eager';try{await image.decode()}catch{}}));
          return images.every(image=>image.naturalWidth>0);
        });
        assert.ok(imageState,'project visuals decode');
        await page.locator('[data-engineering="backend"]').click();
        assert.equal(await page.locator('#engineering-title').innerText(),'Build the foundation that lasts.');
        await page.locator('#engineering').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(output,viewport.name+'-'+theme+'-engineering.png')});
        await page.locator('#engineering-projects [data-show-project="laundry"]').click();
        await page.locator('#featured-project .project-card[data-project="laundry"]').waitFor({state:'visible'});
        assert.ok((await page.locator('#featured-project').innerText()).includes('not direct machine telemetry'));
        await page.locator('#featured-project .project-expand').click();
        await page.locator('#contact').scrollIntoViewIfNeeded();
        assert.ok(await page.locator('#inquiry-form').isVisible());
        const form=page.locator('#inquiry-form');
        assert.equal(await form.evaluate(el=>el.checkValidity()),false);
        await form.locator('[name="name"]').fill('Example Client');
        await form.locator('[name="email"]').fill('example@example.com');
        await form.locator('[name="message"]').fill('I am testing the draft form locally.');
        assert.equal(await form.evaluate(el=>el.checkValidity()),true);
        const response=await page.request.get(origin+'/assets/Lucky-Llemos-Resume.pdf');
        assert.equal(response.status(),200);
        assert.equal((await response.body()).subarray(0,5).toString(),'%PDF-');
        await page.screenshot({path:path.join(output,viewport.name+'-'+theme+'-contact.png')});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow after interactions');
        console.log('PASS '+viewport.name+' '+theme+' theme, menu, project filters, spotlight, engineering nodes, draft validation, PDF');
        await page.close();
      }
    }
    assert.deepEqual(issues,[]);
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
