import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {chromium}=require('/usr/local/lib/node_modules/playwright');
const root='/home/user/website-f80698e54828c56ed5714277';
const server=spawn('python3',['-m','http.server','4174','--bind','127.0.0.1','--directory',root+'/app/public'],{stdio:'ignore'});
await new Promise(r=>setTimeout(r,500));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4174/?debug=1');
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-splash.png'});
 await page.locator('[data-action="home"].tap').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-menu.png'});
 await page.locator('[data-action="start"]').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-brief.png'});
 await page.locator('[data-action="go"]').click();
 await page.waitForTimeout(1800);
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-game.png'});
 await page.keyboard.down('ArrowUp');await page.waitForTimeout(2400);await page.keyboard.up('ArrowUp');
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-drive.png'});
 console.log(JSON.stringify({errors,state:await page.evaluate(()=>({screen:__night.getScreen(),car:__night.getState().car,checkpoint:__night.getState().checkpoint,fps:__night.getFPS()}))}));
 await page.locator('[data-action="pause"]').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-pause.png'});
 await page.locator('[data-action="end"]').click();
 await page.locator('[data-action="garage"]').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-garage.png'});

 await page.locator('[data-action="options"]').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-options.png'});
 await page.setViewportSize({width:360,height:640});await page.locator('[data-action="home"].nav-item').click();
 await page.waitForTimeout(450);await page.screenshot({path:'/tmp/night-small.png'});
 console.log(JSON.stringify({smallOverflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)}));
}finally{await browser.close();server.kill();}

