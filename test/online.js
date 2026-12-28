/* 線上測試。A：房間核心（亂動作、斷線、保密）；B：真的開伺服器，用 WebSocket 打完整局。node test/online.js */
const fs=require('fs'),path=require('path'),vm=require('vm'),net=require('net'),{fork}=require('child_process'),ROOT=path.join(__dirname,'..');
for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai','online/room'])vm.runInThisContext(fs.readFileSync(path.join(ROOT,'js',f+'.js'),'utf8'),{filename:f});
const {Engine:E,AI,Online:N}=ZK,ok=(c,m)=>{if(!c)throw Error('失敗：'+m)};let sd=2026;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(R()*a.length)];AI.rand=R;
const eq=(a,b,m)=>{a=JSON.stringify(a);b=JSON.stringify(b);if(a!==b){let i=0;while(a[i]===b[i])i++;throw Error(`失敗：${m}\n ${a.slice(Math.max(0,i-60),i+80)}\n ${b.slice(Math.max(0,i-60),i+80)}`)}};

/* 用戶端模型：和畫面端一樣，只靠收到的訊息重建狀態 */
class Client{constructor(id){this.id=id;this.on=true;this.seq=0;this.errs=[];this.bytes=0;this.n=0}
 recv(m){m=JSON.parse(JSON.stringify(m));const raw=JSON.stringify(m);this.bytes=Math.max(this.bytes,raw.length);this.n++;
  if(m.t==='room')this.room=m;if(m.t==='err'||m.t==='no')this.errs.push(m.m||m.c);
  if(m.t==='state'||m.t==='ev'){ok(!/"rng"|"decks"|"tickets"/.test(raw),'洩漏亂數、牌堆或彩券');if(m.t==='ev'){ok(m.ep===this.ep,'世代不符');ok(m.seq===this.seq+1,`序號跳號 ${this.seq}→${m.seq}`);ok(m.ev.every(e=>e.t!=='item'||e.k===null),'公開事件洩漏道具')}this.seq=m.seq;this.ep=m.ep;this.me=m.me||null;this.s=N.unpack(m.s,this.me);this.s.players.forEach((p,i)=>{if(!this.me||i!==this.me.p)ok(p.bag.every(k=>k==='?'),'看得到別人的道具')})}}}

function core(g){let now=1e6;const cl={},r=new N.Room({code:'TEST',now:()=>now,seed:()=>(R()*2**32)|0,out:(id,m)=>cl[id]?.on&&cl[id].recv(m),all:(m,pv)=>{for(const id in cl)if(cl[id].on&&r.r.mem[id]&&!r.r.mem[id].gone)cl[id].recv(pv[id]?{...m,me:pv[id]}:m)}});
 const ids=['a','b','c','d','e'].slice(0,2+g%4);for(const id of ids){cl[id]=new Client(id);ok(!r.join(id,pk(['小明','<b>壞人</b>','','王太太王太太王太太','小明'])),'加入')}
 ok(new Set(ids.map(i=>r.r.mem[i].name)).size===ids.length,'名字重複');ok(!JSON.stringify(r.info()).includes('<'),'名字沒清理');
 r.handle('b',{t:'start'});ok(r.r.phase==='lobby','非房主開了局');r.handle('a',{t:'start'});ok(r.r.phase==='lobby','沒準備好就開局');r.handle('b',{t:'cfg',cfg:{rounds:40}});ok(r.r.cfg.rounds===15,'非房主改設定');
 r.handle('a',{t:'cfg',cfg:{rounds:15,mode:g%5===4?'classic':'landlord',sec:pk([30,60,0])}});for(const id of ids){r.handle(id,{t:'job',job:pk(Object.keys(ZK.JOBS))});r.handle(id,{t:'job',job:'constructor'});r.handle(id,{t:'ready',on:true})}
 const free=r.r.seats.findIndex(s=>s.k==='open');if(free>=0)r.handle('a',{t:'seat',i:free,k:'ai',ai:pk(['easy','normal','hard','constructor'])});r.handle('a',{t:'start'});ok(r.r.phase==='playing','沒開局 '+cl.a.errs);
 let steps=0,rej=0,sav=0;while(r.r.phase==='playing'&&steps++<60000){now+=pk([250,250,500,1500]);r.tick();if(r.r.phase!=='playing')break;const s=r.r.s,p=E.actor(s);
  for(const id in cl){const c=cl[id];if(c.on&&R()<.0015){c.on=false;r.drop(id)}else if(!c.on&&R()<.01){c.on=true;r.join(id,'x')}}
  // 惡意或過期訊息
  if(R()<.2){const id=pk(ids);if(cl[id].on){const me=r.player(id),before=JSON.stringify(s),q=r.r.seq;if(me!==p||r.r.pl[me].auto){r.handle(id,pk([{t:'act',seq:q,a:{type:'roll'}},{t:'act',seq:q,a:{type:'end'}},{t:'act',seq:q,a:{type:'concede'}},{t:'act',seq:q-1,a:{type:'roll'}},{t:'act',seq:q,a:null},{t:'act',seq:q,a:{type:['roll']}},{t:'act'},{t:'start'},{t:'cfg',cfg:{rounds:40}},{t:'again'},null,5,{t:'zzz'},{t:'say',x:'<img src=x onerror=alert(1)>哈囉'}]));ok(JSON.stringify(s)===before,'越權動作改了狀態');rej++}}}
  const h=r.r.pl[p];if(h.k==='human'&&!h.auto&&cl[h.m]?.on&&now>r.t.busy&&R()<.8){const c=cl[h.m];c.s.players[c.me.p].ai='normal';let a=R()<.93?AI.decide(c.s):{type:pk(['sell','build','mortgage','shop']),i:pk(ZK.OWNABLE),k:pk(Object.keys(ZK.ITEMS))};r.handle(h.m,{t:'act',seq:c.seq,a})}
  // 用戶端狀態要和伺服器一致
  if(steps%7===0)for(const id in cl){const c=cl[id];if(c.on&&c.s){ok(c.seq===r.r.seq,'序號落後');const w=N.unpack(JSON.parse(JSON.stringify(N.pack(r.r.s))),JSON.parse(JSON.stringify(r.mine(id))));for(const q of c.s.players)q.ai=null;eq(c.s,w,'用戶端狀態不同步')}}
  if(R()<.0008){sav++;const saved=JSON.parse(JSON.stringify(r.r));const o=r.o;Object.assign(r,new N.Room({...o,saved}));for(const id in cl)if(cl[id].on)r.join(id,'x')}
  if(steps===4000)for(const id of ids)r.handle(id,{t:'vote',on:true})}
 ok(r.r.phase==='over','沒有結束');for(const id in cl)if(!cl[id].on){cl[id].on=true;r.join(id,'x')}for(const id in cl)ok(cl[id].s.over,'用戶端沒收到結束');
 r.handle('a',{t:'leave'});ok(r.r.host!=='a','房主沒交棒');const h=r.r.host;r.handle(h,{t:'again'});ok(r.r.phase==='lobby'&&!r.r.s,'沒回到大廳');return{steps,rej,sav,round:cl[ids[1]].s.round,bytes:Math.max(...Object.values(cl).map(c=>c.bytes))}}
{let t={rej:0,sav:0,bytes:0};const G=+process.argv[2]||40;for(let g=0;g<G;g++){const q=core(g);t.rej+=q.rej;t.sav+=q.sav;t.bytes=Math.max(t.bytes,q.bytes)}console.log(`A 房間核心：${G} 局通過，擋下 ${t.rej} 個越權訊息，中途存檔重開 ${t.sav} 次，最大單則 ${t.bytes} 字元`)}
// 逾時與代打
{let now=0;const box=[],r=new N.Room({code:'T',now:()=>now,seed:()=>5,out:(i,m)=>box.push([i,m]),all:m=>box.push(['*',m])});r.join('a','甲');r.join('b','乙');r.handle('a',{t:'cfg',cfg:{sec:30}});r.handle('b',{t:'ready',on:true});r.handle('a',{t:'start'});const p=()=>E.actor(r.r.s);
 ok(r.left()>30000&&r.left()<33000,'倒數 '+r.left());now+=20000;r.tick();ok(r.r.seq===1,'太早逾時');now+=13000;r.tick();ok(r.r.seq===2,'逾時沒處理');let k=0;while(!r.r.pl.some(q=>q.auto)&&k++<3000){now+=250;r.tick()}ok(r.r.pl.some(q=>q.auto),'連續逾時沒代打');
 const i=r.r.pl.findIndex(q=>q.auto),id=r.r.pl[i].m;r.handle(id,{t:'back'});ok(!r.r.pl[i].auto,'回來後沒接手');while(p()!==1)now+=250,r.tick();r.drop('b');const q=r.r.seq;now+=10000;r.tick();ok(r.r.seq===q,'斷線寬限太短');now+=6000;r.tick();ok(r.r.pl[1].auto,'斷線沒代打');now+=60000;r.tick();ok(r.r.seq>q,'代打沒動作');r.drop('a');const z=r.r.seq;now+=9e5;r.tick();ok(r.r.seq===z,'全員斷線應暫停');r.join('b','乙');ok(!r.r.pl[1].auto,'重連沒接手');console.log('  逾時、代打、斷線、暫停、重連：通過')}

// 舊版房間：房主更新網頁後，打到一半的局要能接著玩，土地和棋子都在原位
{const F=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/room-v2.json'),'utf8')),B=ZK.BOARD,cl={};let now=9e6;const q0=F.room.seq,r=new N.Room({code:'OLD23',now:()=>now,seed:()=>7,out:(id,m)=>cl[id]&&cl[id].recv(m),all:(m,pv)=>{for(const id in cl)cl[id].recv(pv[id]?{...m,me:pv[id]}:m)},saved:F.room});
 for(const id of['a','b']){cl[id]=new Client(id);ok(!r.join(id,'x'),'回到舊房間')}const s=()=>r.r.s,own={};for(const i of ZK.OWNABLE)if(s().lands[i].owner!==null)own[B[i].id]=[s().lands[i].owner,s().lands[i].level,s().lands[i].mort];
 ok(s().v===3,'房間升級');eq(own,Object.fromEntries(Object.keys(own).map(k=>[k,F.own[k]])),'土地');eq(Object.keys(own).length,Object.keys(F.own).length,'土地數量');eq(s().players.map(p=>B[p.pos].id),F.pos,'棋子');eq(r.r.seats.map(q=>q.job),['wife','eng','eng','eng'],'座位角色');ok(cl.b.s.players[1].job==='eng'&&cl.b.seq===q0,'玩家收到升級後的局面');
 let k=0;while(!s().over&&k++<40000){now+=300;r.tick();if(s().over)break;const p=E.actor(s()),h=r.r.pl[p];if(h.k==='human'&&!h.auto&&now>r.t.busy){const c=cl[h.m];c.s.players[c.me.p].ai='normal';r.handle(h.m,{t:'act',seq:c.seq,a:AI.decide(c.s)})}}
 ok(s().over&&s().over.why==='rounds','舊房間打完');ok(cl.a.s.over&&cl.b.s.over&&!cl.a.errs.concat(cl.b.errs).length,'兩邊都看到結算 '+cl.a.errs+cl.b.errs);r.handle('a',{t:'again'});ok(r.r.phase==='lobby','回大廳');r.handle('b',{t:'ready',on:true});r.handle('a',{t:'start'});ok(r.r.phase==='playing','用同一間開新局');console.log('  舊版房間升級後接續到結束：通過')}

/* ---- B：真的伺服器 ---- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{if(typeof WebSocket==='undefined'){console.log('B 略過（需要 Node 22 以上）');return}
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'zk-')),boot=()=>new Promise(r=>{const p=fork(path.join(ROOT,'server/server.js'),['--port',String(5300+Math.floor(Math.random()*300))],{env:{...process.env,DATA_DIR:tmp,PORT:'',PACE:'0.1'},silent:true});p.stderr.on('data',d=>console.error(String(d)));p.on('message',m=>r([p,m.port]))});
 let[sv,port]=await boot();const base=`http://127.0.0.1:${port}`;
 // 靜態檔與路徑
 const html=await fetch(base+'/');ok(html.ok&&(await html.text()).includes('zk-online'),'首頁');for(const u of['/server/server.js','/package.json','/js/../package.json','/%2e%2e/etc/passwd','/js/%2e%2e/%2e%2e/package.json','/test/online.js','/server/data/rooms.json'])ok((await fetch(base+u)).status===404,'不該能讀 '+u);ok((await fetch(base+'/js/vendor/three.min.js')).headers.get('content-encoding')==='gzip','gzip');ok((await fetch(base+'/',{method:'POST'})).status===405,'POST');
 // 原始封包：分段、逐位元組、過大、未遮罩、非法 UTF-8、跨站
 const raw=(frames,hdr='')=>new Promise(res=>{const s=net.connect(port,'127.0.0.1');let b=Buffer.alloc(0);s.on('data',d=>b=Buffer.concat([b,d]));s.on('close',()=>res(b));s.on('error',()=>res(b));s.write(`GET /ws HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n${hdr}\r\n`);(async()=>{await wait(60);for(const f of frames){s.write(f);await wait(4)}await wait(250);s.destroy();res(b)})()}),
  fr=(op,t,fin=1,mask=true)=>{const d=Buffer.isBuffer(t)?t:Buffer.from(t),k=Buffer.from([1,2,3,4]),n=d.length,h=n<126?[n]:n<65536?[126,n>>8,n&255]:[127,0,0,0,0,n>>>24,n>>16&255,n>>8&255,n&255];h[0]|=mask?128:0;const e=Buffer.from(d);if(mask)for(let i=0;i<n;i++)e[i]^=k[i&3];return Buffer.concat([Buffer.from([(fin?128:0)|op,...h]),...(mask?[k]:[]),e])};
 const hi=JSON.stringify({t:'hello',v:1,name:'測試員'});let b=await raw([fr(1,hi.slice(0,9),0),fr(9,'yo'),fr(0,hi.slice(9))]);ok(b.includes('s3pPLMBiTxaQ9kYGzzhZRbK+xOo='),'握手');ok(b.includes('"t":"you"')&&b.includes(Buffer.from([0x8a,2,121,111])),'分段或 pong');
 b=await raw([...fr(1,hi)].map(x=>Buffer.from([x])));ok(b.includes('"t":"you"'),'逐位元組');const code=(b,c)=>b.includes(Buffer.from([0x88,2,c>>8,c&255]));ok(code(await raw([fr(1,hi,1,false)]),1002),'未遮罩');ok(code(await raw([fr(1,'x'.repeat(20000))]),1009),'過大');ok(code(await raw([fr(1,Buffer.from([0xff,0xfe]))]),1007),'UTF-8');ok(code(await raw([fr(2,'x')]),1003),'二進位');ok(code(await raw([fr(1,'{bad')]),1007),'壞 JSON');
 ok((await raw([],'Origin: https://evil.example\r\n')).includes('403'),'跨站來源');ok((await raw([],`Origin: http://127.0.0.1:${port}\r\n`)).includes('101'),'同站來源');
 // 三個真人用 WebSocket 打完一局，途中斷線與伺服器重啟
 class P{constructor(n){this.n=n;this.c=new Client(n);this.fail=null}
  go(code){return new Promise(res=>{const w=this.w=new WebSocket(`ws://127.0.0.1:${port}/ws`);w.onopen=()=>this.tx({t:'hello',v:1,name:this.n,code:code||this.code,token:this.token});w.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='you'){Object.assign(this,{id:m.id,token:m.token,code:m.code});res(this)}else if(m.t==='fail'){this.fail=m.m;res(this)}else this.c.recv(m)};w.onclose=()=>this.off=true;w.onerror=()=>res(this)})}
  tx(o){if(this.w.readyState===1)this.w.send(JSON.stringify(o))}}
 const bad=await new P('路人').go('ZZZZZ');ok(/找不到/.test(bad.fail),'不存在的房間');
 const A=await new P('甲').go(),B2=await new P('乙').go(A.code.toLowerCase()),C=await new P('丙').go(A.code);await wait(100);ok(A.c.room.host===A.id&&A.c.room.seats.filter(s=>s.k==='human').length===3,'三人入座');
 A.tx({t:'cfg',cfg:{rounds:15,sec:30}});B2.tx({t:'ready',on:true});C.tx({t:'ready',on:true});A.tx({t:'seat',i:3,k:'ai',ai:'hard'});await wait(100);A.tx({t:'start'});await wait(150);ok(A.c.s&&B2.c.s&&C.c.s,'開局');
 const C2=await (()=>{const p=new P('丙');p.token=C.token;return p.go(A.code)})();await wait(100);ok(C2.id===C.id&&/另一個分頁/.test(C.fail||''),'同權杖接手');ok(C2.c.s,'接手後有狀態');
 let acts=0,all=[A,B2,C2],lastSent={};const play=async ms=>{const end=Date.now()+ms;while(Date.now()<end&&!A.c.s.over){for(const p of all){const c=p.c;if(!c.s||c.s.over||!c.me||p.w.readyState!==1)continue;if(E.actor(c.s)===c.me.p&&lastSent[p.n]!==c.seq){lastSent[p.n]=c.seq;c.s.players[c.me.p].ai='normal';p.tx({t:'act',seq:c.seq,a:AI.decide(c.s)});acts++}}await wait(8)}};
 await play(5000);const seq=A.c.seq;ok(seq>8,'有在進行 '+seq);sv.kill('SIGTERM');await wait(500);ok(all.every(p=>p.off),'伺服器關閉');const old=port;[sv,port]=await boot();for(const p of all){p.off=false;p.c.seq=0;await p.go()}await wait(300);ok(all.every(p=>!p.fail),'重啟後找得到房間 '+all.map(p=>p.fail));ok(A.c.seq>=seq,'重啟後接續 '+A.c.seq+'/'+seq);lastSent={};
 await play(9000);ok(A.c.seq>seq+12||A.c.s.over,'重啟後能繼續 '+[seq,A.c.seq,A.c.s.phase,E.actor(A.c.s),JSON.stringify(A.c.room.pl),A.c.room.dl]);for(const p of all)p.tx({t:'vote',on:true});await wait(400);ok(A.c.s.over,'投票結束');ok(A.c.errs.concat(B2.c.errs,C2.c.errs).filter(e=>e&&e!=='stale').length===0,'玩家收到錯誤 '+A.c.errs+B2.c.errs+C2.c.errs);
 A.tx({t:'say',x:'<b>哈囉</b> & "再見"'});let got;B2.w.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='chat')got=m.x};await wait(200);ok(got==='b哈囉/b 再見','聊天清理 '+got);
 for(let i=0;i<120;i++)B2.tx({t:'sync'});await wait(400);ok(B2.off,'洗版沒被切斷');console.log(`B 伺服器：通過（真人動作 ${acts} 個，伺服器重啟後續玩到第 ${A.c.seq} 步）`);sv.kill('SIGKILL');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
