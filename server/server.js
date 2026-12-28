#!/usr/bin/env node
/* 竹科太太大富翁：遊戲伺服器。零依賴，Node 18 以上。
   用法：node server/server.js [--port 5200] [--open] [--public]
   伺服器是唯一的裁判：骰子、牌堆、金錢都在這裡計算，玩家只能送出動作，不合法就退回。 */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),zlib=require('zlib'),os=require('os'),{spawn}=require('child_process'),ws=require('./ws');
const ROOT=path.join(__dirname,'..'),arg=n=>{const i=process.argv.indexOf('--'+n);return i<0?null:process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true};
for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai','online/room'])vm.runInThisContext(fs.readFileSync(path.join(ROOT,'js',f+'.js'),'utf8'),{filename:f+'.js'});
const {Online:N}=globalThis.ZK,LIM={rooms:300,conns:600,perIp:24,create:12,idleLobby:15*60e3,idleGame:3*3600e3},DATA=process.env.DATA_DIR||path.join(__dirname,'data'),FILE=path.join(DATA,'rooms.json');
const rid=n=>crypto.randomBytes(n).toString('base64url'),ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',log=(...a)=>console.log(new Date().toLocaleTimeString('zh-TW',{hour12:false}),...a);
let publicUrl=process.env.PUBLIC_URL||'',port=+(arg('port')||process.env.PORT||5200);

/* ---- 靜態檔：開機時列出白名單，其他路徑一律 404 ---- */
const TYPE={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'},files=new Map();
const add=(d,u)=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())add(p,u+e.name+'/');else if(TYPE[path.extname(e.name)])files.set(u+e.name,p)}};
add(path.join(ROOT,'js'),'/js/');add(path.join(ROOT,'css'),'/css/');add(path.join(ROOT,'music'),'/music/');files.set('/',path.join(ROOT,'index.html'));files.set('/index.html',path.join(ROOT,'index.html'));
const cache=new Map();
function asset(url){const f=files.get(url),t=fs.statSync(f).mtimeMs;let c=cache.get(url);if(!c||c.t!==t){let b=fs.readFileSync(f);if(f.endsWith('index.html'))b=Buffer.from(b.toString().replace('</title>','</title>\n<meta name="zk-online" content="ws">'));c={t,b,z:zlib.gzipSync(b),tag:'"'+crypto.createHash('sha1').update(b).digest('hex').slice(0,16)+'"',type:TYPE[path.extname(f)]};cache.set(url,c)}return c}
const CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
const server=http.createServer((q,r)=>{const url=(q.url||'/').split('?')[0],H={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':CSP};
 if(q.method!=='GET'&&q.method!=='HEAD'){r.writeHead(405,H);return r.end()}
 if(url==='/healthz'){r.writeHead(200,{...H,'Content-Type':'application/json'});return r.end(JSON.stringify({ok:true,rooms:rooms.size,players:conns.size}))}
 if(!files.has(url)){r.writeHead(404,{...H,'Content-Type':'text/plain; charset=utf-8'});return r.end('找不到')}
 let c;try{c=asset(url)}catch(e){r.writeHead(500,H);return r.end()}Object.assign(H,{'Content-Type':c.type,ETag:c.tag,'Cache-Control':'no-cache',Vary:'Accept-Encoding'});if(q.headers['if-none-match']===c.tag){r.writeHead(304,H);return r.end()}
 const z=/\bgzip\b/.test(q.headers['accept-encoding']||''),b=z?c.z:c.b;if(z)H['Content-Encoding']='gzip';H['Content-Length']=b.length;r.writeHead(200,H);r.end(q.method==='HEAD'?undefined:b)});

/* ---- 房間管理 ---- */
const rooms=new Map(),conns=new Set(),made=new Map(); // rooms: code → {core, tok:{權杖:玩家編號}, ch:{玩家編號:連線}}
const code=()=>{for(;;){const b=crypto.randomBytes(5),c=[...b].map(x=>ABC[x%ABC.length]).join('');if(!rooms.has(c))return c}};
function open(c,saved){const R={tok:saved?.tok||{},ch:{}};R.core=new N.Room({pace:+process.env.PACE||1,code:c,saved:saved?.r,now:Date.now,seed:()=>crypto.randomBytes(4).readInt32LE(0),out:(id,m)=>R.ch[id]?.send(m),all:(m,pv)=>{const pub=JSON.stringify(m);for(const id in R.ch)R.ch[id].send(pv[id]?{...m,me:pv[id]}:pub)}});rooms.set(c,R);return R}
const share=()=>publicUrl||lan()[0]||'';
function hello(c,m){if(c.id)return;if(m.v!==N.PROTO)return c.send({t:'fail',m:'遊戲版本不同，請重新整理頁面'});let cd=typeof m.code==='string'?m.code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5):'',R;
 if(!cd){const now=Date.now(),L=(made.get(c.ip)||[]).filter(t=>now-t<600e3);if(L.length>=LIM.create||rooms.size>=LIM.rooms)return c.send({t:'fail',m:'開房太頻繁或房間已滿，請稍後再試'});made.set(c.ip,[...L,now]);cd=code();R=open(cd);log('開房',cd)}
 else if(!(R=rooms.get(cd)))return c.send({t:'fail',m:'找不到這個房間，代碼可能打錯或房間已關閉',gone:true});
 let tk=typeof m.token==='string'&&Object.hasOwn(R.tok,m.token)?m.token:null,id=tk&&R.tok[tk];if(!tk){tk=rid(24);id='p'+rid(6)}
 const old=R.ch[id];if(old){delete R.ch[id];old.room=null;old.send({t:'fail',m:'你在另一個分頁打開了這個房間',dup:true});old.close(4001)}
 c.room=R;c.id=id;R.ch[id]=c;R.tok[tk]=id;c.send({t:'you',id,token:tk,code:cd,share:share()});const e=R.core.join(id,m.name);if(e){delete R.ch[id];delete R.tok[tk];c.room=c.id=null;c.send({t:'fail',m:e})}}
const okOrigin=q=>{const o=q.headers.origin;if(!o)return true;try{const h=new URL(o).host;return h===q.headers.host||h===q.headers['x-forwarded-host']||(publicUrl&&h===new URL(publicUrl).host)}catch(e){return false}};
server.on('upgrade',(q,sock,head)=>{sock.on('error',()=>{});if((q.url||'').split('?')[0]!=='/ws')return sock.end('HTTP/1.1 404 Not Found\r\n\r\n');const ip=(process.env.TRUST_PROXY&&(q.headers['x-forwarded-for']||'').split(',')[0].trim())||sock.remoteAddress||'?';
 if(conns.size>=LIM.conns||!process.env.TRUST_PROXY&&!publicUrl&&[...conns].filter(c=>c.ip===ip).length>=LIM.perIp)return sock.end('HTTP/1.1 503 Service Unavailable\r\n\r\n');
 const c=ws.accept(q,sock,head,okOrigin);if(!c)return;c.ip=ip;c.room=null;c.id=null;c.tk=40;c.at=Date.now();conns.add(c);
 c.onclose=()=>{conns.delete(c);if(c.room&&c.room.ch[c.id]===c){delete c.room.ch[c.id];c.room.core.drop(c.id)}};
 c.onmessage=t=>{const now=Date.now();c.tk=Math.min(40,c.tk+(now-c.at)*.012);c.at=now;if(--c.tk<0)return c.close(1008);let m;try{m=JSON.parse(t)}catch(e){return c.close(1007)}if(!m||typeof m!=='object')return c.close(1008);
  try{if(m.t==='hello')return hello(c,m);if(!c.room)return;const R=c.room;R.core.handle(c.id,m);if(m.t==='leave'){for(const k in R.tok)if(R.tok[k]===c.id&&R.core.r.phase==='lobby')delete R.tok[k];delete R.ch[c.id];c.room=c.id=null}}catch(e){log('處理訊息出錯',e);c.send({t:'err',m:'伺服器處理失敗，請重試'})}};
 setTimeout(()=>{if(!c.id)c.close(1008)},15000).unref()});

/* ---- 時鐘、心跳、保存 ---- */
let beat=Date.now();
setInterval(()=>{const now=Date.now(),slept=now-beat>8000;beat=now;for(const[c,R]of rooms){try{if(slept)R.core.wake();R.core.tick()}catch(e){log('房間',c,'出錯',e)}if(Date.now()-R.core.seen>(R.core.r.phase==='playing'?LIM.idleGame:LIM.idleLobby)){rooms.delete(c);dirty=true;log('關閉閒置房間',c)}}},250);
setInterval(()=>{const now=Date.now();for(const c of conns){if(now-c.alive>50000)c.end();else c.ping()}for(const[k,L]of made)if(now-L.at(-1)>600e3)made.delete(k)},18000);
let dirty=false,saving=false;
function save(sync){if(!sync&&(saving||!(dirty||[...rooms.values()].some(R=>R.core.dirty))))return;dirty=false;const o={at:Date.now(),rooms:{}};for(const[c,R]of rooms){R.core.dirty=false;o.rooms[c]={r:R.core.r,tok:R.tok}}const t=JSON.stringify(o);
 try{fs.mkdirSync(DATA,{recursive:true});if(sync)return fs.writeFileSync(FILE,t);saving=true;fs.writeFile(FILE+'.tmp',t,e=>{if(e){saving=false;return}fs.rename(FILE+'.tmp',FILE,()=>{saving=false})})}catch(e){saving=false}}
setInterval(save,3000);
try{const o=JSON.parse(fs.readFileSync(FILE,'utf8'));if(Date.now()-o.at<6*3600e3)for(const c in o.rooms){if(o.rooms[c].r.phase!=='lobby')open(c,o.rooms[c])}if(rooms.size)log('恢復',rooms.size,'個進行中的房間')}catch(e){}
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{save(true);process.exit(0)});

/* ---- 啟動 ---- */
const lan=()=>Object.values(os.networkInterfaces()).flat().filter(a=>a&&a.family==='IPv4'&&!a.internal&&!/^169\.254/.test(a.address)).sort((a,b)=>/^192\.168/.test(b.address)-/^192\.168/.test(a.address)).map(a=>`http://${a.address}:${port}`);
let tries=0;server.on('error',e=>{if(e.code==='EADDRINUSE'&&!process.env.PORT&&tries++<10){port++;server.listen(port)}else{console.error('伺服器無法啟動：',e.message);process.exit(1)}});
server.on('listening',()=>{port=server.address().port;console.log(`\n  竹科太太大富翁 伺服器已啟動\n\n  這台電腦：  http://localhost:${port}`);for(const u of lan())console.log(`  同一個 Wi-Fi：${u}`);console.log('\n  Windows 第一次會問防火牆，選「允許存取」，其他裝置才連得進來。\n  關掉這個視窗就會停止。\n');if(arg('open'))launch(`http://localhost:${port}`);if(arg('public'))tunnel();if(process.send)process.send({port})});
function launch(u){const[c,a]=process.platform==='win32'?['cmd',['/c','start','""',u]]:process.platform==='darwin'?['open',[u]]:['xdg-open',[u]];try{spawn(c,a,{stdio:'ignore',detached:true,windowsVerbatimArguments:true}).on('error',()=>{}).unref()}catch(e){}}
/* 用 Cloudflare 的免費臨時通道取得公開網址；第一次執行會下載 cloudflared */
function tunnel(){console.log('  正在取得公開網址，第一次要下載工具，約一分鐘……');const p=spawn(`npx -y cloudflared tunnel --url http://localhost:${port}`,{shell:true,stdio:['ignore','pipe','pipe']});let got=false;
 const see=d=>{const m=!got&&/https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(d);if(m){got=true;publicUrl=m[0];for(const c of conns)c.send({t:'share',url:publicUrl});console.log(`\n  傳給朋友的網址：${publicUrl}\n`)}};p.stdout.on('data',see);p.stderr.on('data',see);
 p.on('error',()=>console.log('  無法啟動 npx，請確認 Node.js 已安裝完整。'));p.on('exit',()=>{publicUrl='';console.log(got?'  公開網址已中斷，請重新啟動。':'  拿不到公開網址。同一個 Wi-Fi 的朋友仍然可以加入。')});process.on('exit',()=>p.kill())}
server.listen(port);
