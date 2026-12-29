// Capture a genuine visual from the pinned public app with a throwaway demo database.
// No production service, credentials, customer names, or business records are read.
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {spawn} = require('node:child_process');
const {mkdtempSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {pathToFileURL}=require('node:url');
const assert = require('node:assert/strict');
const source=process.env.LAUNDRY_SOURCE;
const dir=mkdtempSync(path.join(tmpdir(),'luckyme-portfolio-demo-'));
const db=path.join(dir,'demo.sqlite');
const origin='http://127.0.0.1:4181';
(async()=>{
  let server, browser;
  try {
    const {openStore}=await import(pathToFileURL(path.join(source,'store.js')).href);
    const {shopDate,shiftDay}=await import(pathToFileURL(path.join(source,'public/model.js')).href);
    const store=openStore(db), today=shopDate();
    let id=1;
    for(let offset=-6;offset<=0;offset++){
      const day=shiftDay(today,offset);
      for(const [service,quantity,unitPrice] of [['full',5+(offset+6)%4,19800],['wash',2,9900],['dry',1+(offset+6)%3,11900]]){
        store.saveSale((id++).toString(16).padStart(32,'0'),{day,service,quantity,unitPrice,detergent:0,fabcon:0,addOnTotal:0,note:'Sample record'});
      }
    }
    store.saveInventory(shiftDay(today,-1),{detergent:{received:0,closing:48},fabcon:{received:0,closing:48}});
    store.saveInventory(today,{detergent:{received:0,closing:39},fabcon:{received:0,closing:39}});
    store.saveExpense((id++).toString(16).padStart(32,'0'),{day:today,category:'Supplies',amount:15000,note:'Demo supply expense'});
    store.close();
    server=spawn(process.execPath,['server.js'],{cwd:source,env:{...process.env,HOST:'127.0.0.1',PORT:'4181',LUCKYME_DB:db,LUCKYME_PASSWORD:''},stdio:'inherit'});
    for(let i=0;i<30;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,300));}
    browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
    const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1});
    await page.goto(origin,{waitUntil:'networkidle'});
    await page.getByRole('heading',{name:'Machine cycles'}).waitFor();
    assert.ok((await page.locator('body').innerText()).includes('LuckyMe'));
    await page.screenshot({path:path.join(process.env.QA_OUTPUT,'luckyme-original-demo.png')});
    console.log('Captured original LuckyMe app with fabricated sample records.');
  } finally {
    if(browser)await browser.close();
    if(server)server.kill();
    rmSync(dir,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
