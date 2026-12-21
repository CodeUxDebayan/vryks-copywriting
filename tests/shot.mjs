import {chromium} from '@playwright/test';
const [,,url,out,w='1440',h='900',full]=process.argv;
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text()));
await p.goto(url,{waitUntil:'networkidle'});await p.waitForTimeout(600);await p.screenshot({path:out,fullPage:!!full});await b.close();
