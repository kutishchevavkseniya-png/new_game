// Run with Node and Playwright. No live Telegram or Supabase requests.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const app=path.resolve(__dirname,'../girls-generation-daily-claim-glints');

async function load(browser,telegram=false){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  page.setDefaultTimeout(4000);
  page.on('pageerror',err=>{throw err});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1'){
      return route.fulfill({path:path.join(app,url.pathname==='/'?'index.html':url.pathname)});
    }
    if(url.hostname==='telegram.org')return route.fulfill({
      contentType:'application/javascript',
      body:telegram?'window.Telegram={WebApp:{ready(){},expand(){},initData:"mock",initDataUnsafe:{}}}':''
    });
    return route.abort();
  });
  return page;
}

async function profile(browser){
  const page=await load(browser);
  await page.goto('http://127.0.0.1/');
  const click=selector=>page.locator(selector).first().click();
  await click('[data-page=profile]');
  await click('.rp-gear');
  await click('[data-setting=animations]');
  await click('[data-dismiss]');
  assert(await page.locator('.rp-achievements').isVisible());
  await click('[data-awards]');
  assert.equal(await page.locator('.rp-award').count(),4);
  await click('[data-dismiss]');
  await page.locator('.rp-cast .rp-row').evaluate(row=>{
    const point=clientX=>new Touch({identifier:1,target:row,clientX,clientY:100});
    row.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[point(200)]}));
    row.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[point(100)]}));
  });
  assert.equal(await page.locator('.rp-card').count(),2);
  assert(await page.locator('[data-scene="0"]').isVisible());
  await click('.rp-gallery [data-shift="1"]');
  assert(await page.locator('[data-scene="3"]').isVisible());
  assert.equal(await page.locator('.rp-card').count(),2);
  await click('.rp-bottom [data-goto-hub]');
  await click('[data-hub=friends]');
  await click('[data-friend]');
  assert(await page.locator('.friend-grid').isVisible());
  for(const selector of ['.friend-menu','.moon-grid','.reader-profile']){
    await click('[data-back]');
    await page.waitForSelector(selector);
  }
  await click('[data-exit]');
  await click('[data-daily-open]');
  await click('[data-daily-claim=login]');
  await page.waitForSelector('.gg-daily-task.is-claimed');
  await click('[data-daily-tab=weekly]');
  await click('.gg-week-day.is-claimable');
  await page.waitForSelector('.gg-week-day.is-claimed');
  await page.close();
}

async function rewards(browser){
  const page=await load(browser,true);
  const player={free_spins:1,coconuts:90,cocktails:0};
  const daily={weekday:new Date(Date.now()+10800000).getUTCDay()||7,weekly_claims:[],
    tasks:[{key:'login',completed:true},{key:'collection',completed:true}],streak:3};
  let claims=0,reads=0;
  let release;
  const waitForRead=new Promise(resolve=>{release=resolve});
  await page.route('https://*.supabase.co/**',async route=>{
    const {action,taskKey}=route.request().postDataJSON();
    let json={success:true,player,daily};
    if(action==='daily_state'){
      reads++;
      await waitForRead;
    }
    if(action==='daily_claim'){
      claims++;
      if(taskKey==='login'){
        daily.tasks[0].claimed=true;
        player.coconuts+=10;
      }else if(taskKey==='weekly'){
        daily.weekly_claims.push({day:daily.weekday});
        json={success:true,daily:{amount:10,currency:'coconuts'}};
      }else json={success:false,error:'Награда недоступна'};
    }
    await route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}});
  });
  await page.goto('http://127.0.0.1/');
  await page.click('[data-daily-open]');
  const login=page.locator('[data-daily-claim=login]');
  await login.evaluate(b=>{
    window.loginButton=b;
    b.click();
    b.click();
    if(b.getAttribute('aria-busy')!=='true')throw Error('Missing pending state');
  });
  await page.waitForSelector('.gg-daily-task.is-claimed');
  assert.equal(claims,1);
  assert.equal(reads,0);
  assert(await login.evaluate(b=>b===window.loginButton));
  await page.click('[data-daily-tab=weekly]');
  await page.click('.gg-week-day.is-claimable');
  // A partial response should update the claim before the background read finishes.
  await page.waitForSelector('.gg-week-day.is-claimed');
  assert.equal(claims,2);
  release();
  await page.click('[data-daily-tab=daily]');
  assert.equal(reads,1);
  await page.click('[data-daily-claim=collection]');
  await page.waitForSelector('[data-daily-claim=collection]:enabled');
  assert.equal(claims,3);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    await profile(browser);
    await rewards(browser);
    console.log('OK: profile navigation, independent sliders, local and server rewards');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
