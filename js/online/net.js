/* 連線層。各種連法共用同一個介面：start()、send(訊息)、close()，收到的訊息都交給 h.msg()。
   Ws                       連到 server/server.js，伺服器當裁判。
   PeerHost、PeerGuest      網站版和單檔版：PeerJS 用房號配對，接通後瀏覽器之間直接互傳。
   ClaudeHost、ClaudeGuest  在 Claude 的頁面裡開房，那裡會擋 PeerJS，改用頁面內的房間服務。
   後兩種都由房主的頁面執行同一份 room.js 當裁判。 */
(()=>{const ZK=globalThis.ZK,N=ZK.Online,box=S=>({get(k){try{return JSON.parse(S().getItem('zk-'+k))}catch(e){return null}},set(k,v){try{v==null?S().removeItem('zk-'+k):S().setItem('zk-'+k,JSON.stringify(v))}catch(e){}}});
N.tab=box(()=>ZK.tab);N.disk=box(()=>ZK.local);
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))],copy=o=>JSON.parse(JSON.stringify(o));
N.goodCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);

/* 這個頁面能用哪一種連線：ws（遊戲伺服器）、claude（頁面內開房）、peer（瀏覽器直連）、none */
let env,mode;const find=async()=>{if(document.querySelector('meta[name="zk-online"]'))return'ws';const c=window.claude;if(!c||typeof c.use!=='function')return typeof RTCPeerConnection==='undefined'?'none':'peer';
 if(!env){const late=new Promise(r=>setTimeout(()=>r(null),15000)),get=k=>Promise.race([Promise.resolve(c.use(k)).catch(()=>null),late]);const[room,user]=await Promise.all([get('room'),get('user')]);if(!room)return'claude-off';env={room,user}}return'claude'};
N.mode=async()=>mode=await find();N.now=()=>mode;
N.open=(kind,h)=>new(kind==='ws'?N.Ws:kind==='host'?mode==='peer'?N.PeerHost:N.ClaudeHost:mode==='peer'?N.PeerGuest:N.ClaudeGuest)(h);
const word=n=>rnd(n).map(x=>(x%36).toString(36)).join(''),newCode=()=>rnd(5).map(x=>ABC[x%ABC.length]).join('');

N.Ws=class{constructor(h){this.h=h;this.kind='ws';this.tries=0}
 start(o){Object.assign(this,{name:o.name,code:o.code||'',token:o.token||''});this.wake=()=>{if(!document.hidden&&!this.dead&&(!this.w||this.w.readyState>1)){clearTimeout(this.tm);this.dial()}};addEventListener('online',this.wake);document.addEventListener('visibilitychange',this.wake);this.dial()}
 dial(){if(this.dead)return;this.h.status('connecting');const w=this.w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
  w.onopen=()=>w.send(JSON.stringify({t:'hello',v:N.PROTO,name:this.name,code:this.code,token:this.token}));
  w.onmessage=e=>{if(this.w!==w)return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t==='you'){this.tries=0;this.code=m.code;this.token=m.token;this.h.status('online')}if(m.t==='fail'||m.t==='bye')this.dead=true;this.h.msg(m)};
  w.onclose=()=>{if(this.w!==w||this.dead)return;this.h.status('offline');this.tm=setTimeout(()=>this.dial(),Math.min(8000,500*2**this.tries++))}}
 send(m){if(!this.w||this.w.readyState!==1)return false;this.w.send(JSON.stringify(m));return true}
 close(){if(!this.dead)this.send({t:'leave'});this.dead=true;clearTimeout(this.tm);removeEventListener('online',this.wake);document.removeEventListener('visibilitychange',this.wake);const w=this.w;setTimeout(()=>w&&w.close(),200)}};

/* 進入專屬房間；服務不提供專屬房間時，改用整頁共用的房間，靠代碼 c 分開 */
const enter=async code=>{const r=env.room;try{return await r.join('g-'+code.toLowerCase())}catch(e){if(!e||!['not_permitted','capability_removed','invalid_argument'].includes(e.code))throw e;return{emit:(t,d)=>r.emit(t,d),on:(...a)=>r.on(...a),presence:p=>r.presence(p),peers:()=>r.peers(),onPeers:(...a)=>r.onPeers(...a),onConnection:(...a)=>r.onConnection(...a),leave:()=>r.presence({z:null})}}};
/* 背景分頁的計時器會被瀏覽器放慢，裁判的時鐘放在 Worker 裡比較準 */
const clock=f=>{let w,u;try{u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'}));w=new Worker(u);w.onmessage=f}catch(e){w=null}const last={t:Date.now()},iv=setInterval(()=>{if(!w||!last.w)f()},250);if(w)w.onmessage=()=>{last.w=1;f()};return()=>{clearInterval(iv);if(w)w.terminate();if(u)URL.revokeObjectURL(u)}};
/* 頁面內的房間每則訊息上限 4 KiB，大的拆成幾段送 */
const enc=new TextEncoder(),bytes=s=>enc.encode(JSON.stringify(s)).length;
N.chop=(s,max=3400)=>{const out=[];let a=0;while(a<s.length){let b=Math.min(s.length,a+max);while(bytes(s.slice(a,b))>max)b=a+Math.max(1,Math.floor((b-a)*.85));if(b<s.length&&/[\uD800-\uDBFF]/.test(s[b-1])&&b-a>1)b--;out.push(s.slice(a,b));a=b}return out};

/* 房主的頁面當裁判。房間核心、時鐘、存檔和房主自己的訊息都在這裡，子類別只管怎麼送給其他人：
   tell(玩家, 訊息)、cast(訊息, 私人欄位)、pulse(心跳) */
class Host{
 constructor(h){this.h=h;this.kind='host';this.beats=0;this.last={};this.slots={}}
 load(o){const old=o.resume&&N.disk.get('host');this.code=old?old.code:newCode();if(old)Object.assign(this,{last:old.last||{},slots:old.slots||{},key:old.key});return old||null}
 run(o,old){this.core=new N.Room({pace:N.pace,code:this.code,fixedHost:true,now:()=>Date.now(),seed:()=>crypto.getRandomValues(new Int32Array(1))[0],saved:old?old.r:null,
   out:(id,m)=>id==='host'?this.h.msg(copy(m)):this.tell(id,m),all:(m,pv)=>{this.h.msg(copy(pv.host?{...m,me:pv.host}:m));this.cast(m,pv)}});
  this.own=word(12);N.disk.set('hosting',{code:this.code,own:this.own});this.h.msg({t:'you',id:'host',code:this.code});this.core.join('host',o.name);
  this.at=Date.now();this.stop=clock(()=>this.beat());this.bye=()=>{this.save();if(this.part)this.part()};addEventListener('pagehide',this.bye);this.save()}
 beat(){const now=Date.now();if(now-this.at>8000){if(this.woke)this.woke(now);this.core.wake()}this.at=now;this.core.tick();
  if(++this.beats%14===0)this.pulse({t:'hb',seq:this.core.r.seq,ep:this.core.r.ep,rv:this.core.r.rv||0});if(this.beats%4===0)this.save()}
 /* 同一個房間在另一個分頁繼續主持時，這一頁要讓出來，不然會有兩個裁判 */
 save(){if(this.lost)return;const q=N.disk.get('hosting');if(q&&q.code===this.code&&q.own!==this.own){this.lost=true;this.h.msg({t:'fail',m:'你在另一個分頁繼續主持這個房間了',dup:true});return}
  if(this.core.dirty){this.core.dirty=false;N.disk.set('host',{code:this.code,key:this.key,at:Date.now(),r:this.core.r,last:this.last,slots:this.slots})}}
 send(m){this.core.handle('host',copy(m));return true}
 halt(){if(this.stop)this.stop();this.stop=null;removeEventListener('pagehide',this.bye);if(this.core&&!this.lost){this.lost=true;N.disk.set('host',null);N.disk.set('hosting',null)}}
}

N.ClaudeHost=class extends Host{constructor(h){super(h);this.i=0;this.peerOf={};this.dup={}}
 async start(o){const old=this.load(o);this.h.status('connecting');
  try{this.rm=await enter(this.code);await this.rm.emit('m',{c:this.code,i:0,k:0,n:1,d:'{"t":"hi"}'})}
  catch(e){return this.h.msg({t:'fail',m:e&&e.code==='not_permitted'?'只有這個頁面的擁有者能開房。你可以用房間代碼加入。':'現在連不上房間服務，請稍後再試。'})}
  this.rm.presence({z:{host:1,c:this.code}}).catch(()=>{});this.h.status('online');this.run(o,old);
  this.un=[this.rm.onPeers(c=>this.look(c.peers),()=>this.h.status('offline')),this.rm.onConnection(on=>this.h.status(on?'online':'offline'))]}
 look(list){const here={},alive=new Set(list.map(p=>p.peer));for(const p of list){const z=p.presence&&p.presence.z;if(p.sameTab||p.kind!=='viewer'||!z||z.c!==this.code||typeof z.id!=='string'||!/^[a-z0-9]{8,24}$/.test(z.id))continue;
   // 用分頁的座位碼認人，重新整理後能坐回原位；平台有給身分編號時一併核對，避免別人冒用
   const id='g'+z.id,own=this.slots[z.id],was=this.peerOf[id];if(own&&own.by&&p.by&&own.by!==p.by)continue;this.slots[z.id]={by:p.by||own&&own.by||null};if(was&&was!==p.peer&&alive.has(was)){if(!this.dup[p.peer]){this.dup[p.peer]=1;this.tx({t:'fail',m:'你在另一個分頁打開了這個房間',dup:true,to:p.peer})}continue}
   here[id]=1;if(was!==p.peer){this.peerOf[id]=p.peer;const e=this.core.join(id,z.name);if(e){this.tx({t:'fail',m:e,to:p.peer});delete this.peerOf[id];continue}}
   let n=0;for(const q of Array.isArray(z.q)?z.q.slice(0,20):[])if(Array.isArray(q)&&Number.isFinite(q[0])){n=Math.max(n,q[0]);if(q[0]>(this.last[id]||0)){this.last[id]=q[0];try{this.core.handle(id,q[1])}catch(e){console.error(e)}}}if(n&&this.peerOf[id])this.tx({t:'ack',n,to:p.peer})}
  for(const id in this.peerOf)if(!here[id]){delete this.peerOf[id];this.core.drop(id)}}
 tell(id,m){if(this.peerOf[id])this.tx({...m,to:this.peerOf[id],yo:id})}
 cast(m,pv){const mes={};let n=0;for(const id in this.peerOf){n++;if(pv[id])mes[this.peerOf[id]]=pv[id]}if(n)this.tx({...m,mes})}
 pulse(m){if(Object.keys(this.peerOf).length)this.tx(m)}
 tx(o){const P=N.chop(JSON.stringify(o)),i=++this.i;P.forEach((d,k)=>this.rm.emit('m',{c:this.code,i,k,n:P.length,d}).catch(()=>{}))}
 close(){(this.un||[]).forEach(f=>f());if(this.core&&!this.lost)this.tx({t:'bye',m:'房主關閉了房間'});this.halt();if(this.rm)setTimeout(()=>this.rm.leave().catch(()=>{}),400)}};

N.ClaudeGuest=class{constructor(h){this.h=h;this.kind='guest';this.q=[];this.n=0;this.buf={}}
 async start(o){this.code=o.code;this.name=o.name;this.slot=N.tab.get('slot')||rnd(12).map(x=>(x%36).toString(36)).join('');N.tab.set('slot',this.slot);this.h.status('connecting');
  try{this.rm=await enter(this.code)}catch(e){return this.h.msg({t:'fail',m:'現在連不上房間服務，請稍後再試。'})}
  this.un=[this.rm.on('m',m=>this.part(m),()=>this.h.status('offline')),this.rm.onPeers(c=>this.look(c.peers)),this.rm.onConnection(on=>{if(!on)this.h.status('offline');else if(this.id)this.h.status('online')})];this.push();
  this.tm=setTimeout(()=>{if(!this.id)this.h.msg({t:'fail',m:'找不到這個房間。確認代碼，並請房主保持頁面開著。',gone:true})},12000)}
 look(L){const h=L.find(p=>p.presence&&p.presence.z&&p.presence.z.host===1&&p.presence.z.c===this.code&&!p.sameTab);if(h&&h.peer!==this.host){this.host=h.peer;this.buf={};if(this.id)this.h.status('online')}else if(!h&&this.host){this.host=null;this.h.status('offline')}}
 me(){const p=this.rm.peers().find(p=>p.sameTab);return p&&p.peer}
 part(m){if(!this.host)this.look(this.rm.peers());if(m.peer!==this.host)return;const d=m.data;if(!d||d.c!==this.code||!Number.isInteger(d.i)||!Number.isInteger(d.k)||!Number.isInteger(d.n)||d.n<1||d.n>40||d.k<0||d.k>=d.n||typeof d.d!=='string')return;
  const b=this.buf[d.i]=this.buf[d.i]||{n:d.n,g:0,p:[]};if(b.p[d.k]===undefined){b.p[d.k]=d.d;b.g++}for(const i in this.buf)if(i<d.i-30)delete this.buf[i];if(b.g<b.n)return;delete this.buf[d.i];let o;try{o=JSON.parse(b.p.join(''))}catch(e){return}
  const me=this.me();if(o.to&&o.to!==me)return;if(o.mes){if(o.mes[me])o.me=o.mes[me];delete o.mes}if(o.yo&&this.id!==o.yo){this.id=o.yo;clearTimeout(this.tm);this.h.status('online');this.h.msg({t:'you',id:o.yo,code:this.code})}
  if(o.t==='ack'){const L=this.q.length;this.q=this.q.filter(q=>q[0]>o.n);if(this.q.length!==L)this.push();return}
  if(o.t==='hb'&&!this.id&&!this.asked){this.asked=true;this.send({t:'sync'});setTimeout(()=>this.asked=false,3000)}
  if(this.id||o.t==='fail')this.h.msg(o)}
 push(){this.rm.presence({z:{id:this.slot,c:this.code,name:this.name,q:this.q.slice(0,10)}}).catch(()=>{})}
 send(m){if(!this.rm)return false;this.n=Math.max(this.n+1,Date.now());this.q.push([this.n,m]);this.push();return true}
 close(){if(!this.rm)return;clearTimeout(this.tm);this.send({t:'leave'});(this.un||[]).forEach(f=>f());setTimeout(()=>this.rm.leave().catch(()=>{}),700)}};

/* ---- 瀏覽器直連（PeerJS）。配對伺服器只負責用房號把兩邊接起來，對局資料不經過它 ---- */
N.PRE='zhuke-monopoly-';
N.WHY={missing:'找不到這個房間。確認代碼，也請房主保持頁面開著。',server:'連不上配對伺服器。確認網路，或等一下再試。',browser:'這個瀏覽器不支援連線，請換 Chrome、Edge 或 Safari。',blocked:'找到房間了，但兩邊的網路接不起來。換一個網路再試，例如改用手機熱點。'};
/* 預設用 PeerJS 的免費公用伺服器，可以在「進階」換成自己的。網址不對會丟出錯誤 */
N.broker=(v=N.disk.get('broker'))=>{v=String(v||'').trim();if(!v)return{};const u=new URL(/^https?:\/\//.test(v)?v:'https://'+v),tls=u.protocol==='https:';return{host:u.hostname,port:+u.port||(tls?443:80),path:u.pathname||'/',secure:tls}};
/* 瀏覽器要先問出自己的對外位址才能直連，兩家都放，一家被擋還有另一家。
   turn 是 PeerJS 附的中繼站，給不能直連的網路用。2026-12-28 時兩台都連不上，留著等它恢復 */
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
/* 兩邊的地圖、卡牌、角色要一樣才能一起玩，用檢查碼比對 */
let sum;N.sum=()=>{if(!sum){let a=5381;for(const c of JSON.stringify([ZK.BOARD,ZK.GROUPS,ZK.LEVELS,ZK.RENT_MUL,ZK.TIERS,ZK.JOBS,ZK.FAMILY,ZK.CARDS,ZK.ITEMS,ZK.GODS,ZK.NEWS]))a=Math.imul(a,33)^c.codePointAt(0);sum=(a>>>0).toString(36)}return sum};
const lib=()=>window.Peer?Promise.resolve(true):new Promise(ok=>{const s=document.createElement('script');s.src='js/vendor/peerjs.min.js';s.onload=()=>ok(!!window.Peer);s.onerror=()=>{s.remove();ok(false)};document.head.append(s)});
const PING=4000,SILENT=13000,LATER=700;

N.PeerHost=class extends Host{constructor(h){super(h);this.ch={};this.tries=0}
 async start(o){this.o=o;const old=this.load(o);this.key=this.key||word(24);this.h.status('connecting');if(!await lib())return this.fail('server');if(this.dead)return;
  if(old){this.run(o,old);this.h.status('connecting','正在重新開放房間……')}this.dial()}
 fail(k){this.h.msg({t:'fail',m:N.WHY[k],again:true})}
 dial(){clearTimeout(this.tm);const p=this.p=new Peer(N.PRE+this.code,{...N.broker(),config:ICE,token:this.key}),mine=()=>this.p===p&&!this.dead;
  p.on('open',()=>{if(!mine())return;clearTimeout(this.tm);this.tries=0;if(!this.core)this.run(this.o,null);this.h.status('online')});
  p.on('connection',c=>{if(mine()&&this.core)this.greet(c)});
  p.on('disconnected',()=>{if(mine()&&this.core)this.again()});
  p.on('error',e=>{if(!mine()||this.core)return;if(e.type==='unavailable-id'&&this.tries++<5){this.code=newCode();return this.dial()}this.fail(e.type==='browser-incompatible'?'browser':'server')});this.wait()}
 /* 用同一組權杖接手舊的登記時，配對伺服器不會回「開好了」。幾秒沒消息就重新登記一次 */
 wait(){const p=this.p;this.tm=setTimeout(()=>{if(this.dead||this.p!==p||p.open)return;if(!this.core)this.fail('server');else if(p.destroyed||p.disconnected)this.again();else p.disconnect()},this.core?5000:12000)}
 /* 只重連配對伺服器：重建 Peer 會把已經接通的玩家全部切斷 */
 again(){clearTimeout(this.tm);this.h.status('offline','配對伺服器斷線，正在重連。已經進房的人不受影響。');this.tm=setTimeout(()=>{if(this.dead)return;if(this.p.destroyed)return this.dial();try{this.p.reconnect()}catch(e){return this.dial()}this.wait()},Math.min(15000,1000*2**this.tries++))}
 greet(c){const g={c,id:null,at:Date.now(),o:0,k:0,n:0,t:0};setTimeout(()=>{if(!g.id)c.close()},20000);
  c.on('data',d=>{const now=g.at=Date.now();let a;if(now-g.t>5000){g.t=now;g.n=0}if(typeof d!=='string'||d.length>4000||++g.n>80)return c.close();try{a=JSON.parse(d)}catch(e){return c.close()}
   const m=Array.isArray(a)&&a[1];if(!m||typeof m!=='object')return c.close();if(!(a[0]>g.k))return;g.k=a[0];if(m.t==='hello')return g.id||this.hello(g,m);if(!g.id||this.ch[g.id]!==g||m.t==='ping')return;
   try{this.core.handle(g.id,m)}catch(e){console.error(e)}
   if(m.t==='leave'){delete this.ch[g.id];if(this.core.r.phase==='lobby')for(const k in this.slots)if(this.slots[k]===g.id)delete this.slots[k]}});
  c.on('close',()=>{if(g.id&&this.ch[g.id]===g){delete this.ch[g.id];this.core.drop(g.id)}});c.on('error',()=>{})}
 hello(g,m){const no=(g,x)=>{this.put(g,{t:'fail',...x});setTimeout(()=>g.c.close(),LATER)};if(m.v!==N.PROTO||m.sum!==N.sum())return no(g,{m:'你和房主的遊戲版本不一樣。兩邊都重新整理頁面，或改用同一個檔案。'});
  if(typeof m.token!=='string'||!/^[a-z0-9]{16,40}$/.test(m.token))return g.c.close();const id=Object.hasOwn(this.slots,m.token)?this.slots[m.token]:this.slots[m.token]='p'+word(8),old=this.ch[id];
  if(old)no(old,{m:'你在另一個分頁打開了這個房間',dup:true});g.id=id;this.ch[id]=g;this.put(g,{t:'you',id,code:this.code});const e=this.core.join(id,m.name);if(e){delete this.ch[id];delete this.slots[m.token];no(g,{m:e})}}
 put(g,m){try{g.c.send(JSON.stringify([++g.o,m]))}catch(e){}}
 tell(id,m){if(this.ch[id])this.put(this.ch[id],m)}
 cast(m,pv){for(const id in this.ch)this.put(this.ch[id],pv[id]?{...m,me:pv[id]}:m)}
 pulse(m){this.cast(m,{});const now=Date.now();for(const g of Object.values(this.ch))if(now-g.at>SILENT)g.c.close()}
 woke(now){for(const g of Object.values(this.ch))g.at=now}
 /* 關分頁前主動切斷，朋友才會馬上知道；從瀏覽器的上一頁快取回來就重新開放 */
 part(){const p=this.p;clearTimeout(this.tm);if(p)p.destroy();addEventListener('pageshow',e=>{if(e.persisted&&!this.dead)this.dial()},{once:true})}
 close(){this.dead=true;clearTimeout(this.tm);const p=this.p,quick=this.lost;if(this.core&&!quick)this.cast({t:'bye',m:'房主關閉了房間'},{});this.halt();if(p)setTimeout(()=>p.destroy(),quick?0:LATER)}};

N.PeerGuest=class{constructor(h){this.h=h;this.kind='guest'}
 async start(o){Object.assign(this,{code:o.code,name:o.name,token:o.token||word(24),back:!!o.back,t0:Date.now()});this.h.status('connecting');if(!await lib())return this.fail('server');if(this.dead)return;
  this.wake=()=>{if(!document.hidden)setTimeout(()=>{if(!this.dead&&(!this.c||Date.now()-this.at>6000))this.dial()},1200)};this.hide=()=>{clearTimeout(this.tm);this.drop();addEventListener('pageshow',e=>{if(e.persisted)this.dial()},{once:true})};addEventListener('pagehide',this.hide);addEventListener('online',this.wake);document.addEventListener('visibilitychange',this.wake);
  this.iv=setInterval(()=>{if(this.c)Date.now()-this.at>SILENT?this.cutoff():this.put({t:'ping'})},PING);this.dial()}
 fail(k,x){this.h.msg({t:'fail',m:N.WHY[k],again:true,...x})}
 drop(){const p=this.p;this.p=this.c=null;if(p)p.destroy()}
 dial(){if(this.dead)return;clearTimeout(this.tm);this.drop();let met=false;const p=this.p=new Peer(`${N.PRE}${this.code}-${word(10)}`,{...N.broker(),config:ICE}),mine=()=>this.p===p&&!this.dead;
  this.tm=setTimeout(()=>{if(mine())this.miss(met?'blocked':'server')},15000);
  p.on('error',e=>{if(mine()&&!this.c)this.miss({'peer-unavailable':'missing','browser-incompatible':'browser'}[e.type]||'server')});
  p.on('open',()=>{if(!mine()||met)return;met=true;const c=p.connect(N.PRE+this.code,{reliable:true});
   c.on('open',()=>{if(!mine())return;clearTimeout(this.tm);this.c=c;this.o=this.k=0;this.at=Date.now();this.put({t:'hello',v:N.PROTO,sum:N.sum(),name:this.name,token:this.token})});
   c.on('data',d=>{if(mine()&&this.c===c)this.got(d)});c.on('close',()=>{if(mine()&&this.c===c)this.cutoff()});c.on('error',()=>{if(mine()&&!this.c)this.miss('blocked')})})}
 /* 還沒進過房就直接說原因；進過的一直重試，等房主回來 */
 miss(k){clearTimeout(this.tm);this.drop();if(k==='browser'||!this.id&&!this.back)return this.fail(k);if(!this.id&&Date.now()-this.t0>60000)return this.fail(k,{m:'房主還沒回來。請他打開遊戲按「繼續主持房間」，你再按「回到房間」。',keep:true});
  this.h.status('offline',k==='server'?'連不上配對伺服器，正在重試……':'');this.tm=setTimeout(()=>this.dial(),2500)}
 cutoff(){this.drop();this.h.status('offline');clearTimeout(this.tm);this.tm=setTimeout(()=>this.dial(),700)}
 got(d){this.at=Date.now();let a;try{a=JSON.parse(d)}catch(e){return}const m=Array.isArray(a)&&a[1];if(!m||typeof m!=='object'||!(a[0]>this.k))return;this.k=a[0];
  if(m.t==='you'){this.id=m.id;this.h.status('online')}if(m.t==='fail'||m.t==='bye')this.dead=true;this.h.msg(m)}
 put(m){try{this.c.send(JSON.stringify([++this.o,m]))}catch(e){}}
 send(m){if(!this.c)return false;this.put(m);return true}
 close(){if(!this.dead&&this.c)this.put({t:'leave'});this.dead=true;clearTimeout(this.tm);clearInterval(this.iv);removeEventListener('pagehide',this.hide);removeEventListener('online',this.wake);document.removeEventListener('visibilitychange',this.wake);const p=this.p;if(p)setTimeout(()=>p.destroy(),300)}};
})();
