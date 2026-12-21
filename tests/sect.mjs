// node tests/sect.mjs <url> <outdir> <width> <selector>... : screenshot each section after it has printed
import {chromium} from '@playwright/test';
const [,,url,out,w,...sels]=process.argv;
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:+w,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text()));
await p.goto(url,{waitUntil:'networkidle'});
for(const [i,s] of sels.entries()){const el=p.locator(s).first();
  if(!await el.count()){console.log('missing',s);continue}
  await el.scrollIntoViewIfNeeded();await p.mouse.wheel(0,200);await p.waitForTimeout(2600);
  await el.screenshot({path:`${out}/${w}-${i}-${s.replace(/\W+/g,'')}.png`});}
await b.close();
