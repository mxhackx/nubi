import { spawn } from "node:child_process";
const PORT = 9334;
const chrome = spawn("/usr/bin/google-chrome", ["--headless=new","--disable-gpu","--no-sandbox","--hide-scrollbars",`--remote-debugging-port=${PORT}`,"about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function target(){ for(let i=0;i<40;i++){ try{ const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); const l = await r.json(); const p = l.find(t=>t.type==="page"); if(p) return p; }catch{} await sleep(250);} throw new Error("no chrome"); }
const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
let id=0; const pend=new Map();
ws.addEventListener("message",e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);}});
const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
await send("Emulation.setDeviceMetricsOverride",{width:Number(process.argv[4]||390),height:Number(process.argv[5]||844),deviceScaleFactor:1,mobile:Number(process.argv[4]||390)<600});
await send("Page.navigate",{url:"http://localhost:3055"+(process.argv[3]||"/restaurant")});
await sleep(3500);
const expr = process.argv[2];
const r = await send("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});
console.log(JSON.stringify(r.result.result?.value ?? r.result, null, 1));
ws.close(); chrome.kill();
