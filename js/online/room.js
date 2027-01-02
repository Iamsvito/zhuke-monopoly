/* 線上房間核心：座位、開局、回合驗證、計時、斷線代打、重連、投票結束。
   不碰網路也不碰畫面。伺服器（server/server.js）和由房主頁面當裁判的連法（net.js）共用同一份，
   所以規則只有一套：玩家送「動作」，這裡用 engine.js 驗證後，才把結果廣播出去。 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{},E=ZK.Engine,AI=ZK.AI,N=ZK.Online=ZK.Online||{},JK=Object.keys(ZK.JOBS);
N.PROTO=1;N.SECS=[30,60,90,0];N.ROUNDS=[15,25,40];
N.LIMIT={members:12,grace:15000,lobby:40000,host:12000,chat:700};
N.QUICK=['快一點啦，雞排都涼了','這塊地我先看到的！','拜託不要停我家','謝謝老闆，歡迎再來','等我一下，小孩在哭','我先去加班，你們慢慢玩','竹北房價又漲了','這局穩了','哭啊，又是我付錢','再一局！'];
/* 文字清理：去掉標記符號與看不見的控制字元 */
N.clean=(v,n)=>typeof v==='string'?[...v.normalize('NFC').replace(/[<>&"'`\\\p{C}]/gu,'').replace(/\s+/g,' ').trim()].slice(0,n).join(''):'';
/* 收到的資料一律當成不可信：畫面會用到的字串先去掉標記符號 */
N.scrub=(x,d=0)=>typeof x==='string'?x.replace(/[<>&"]/g,''):Array.isArray(x)?d>12?[]:x.map(y=>N.scrub(y,d+1)):x&&typeof x==='object'?d>12?{}:Object.fromEntries(Object.entries(x).filter(([k])=>k!=='__proto__').map(([k,v])=>[N.scrub(k),N.scrub(v,d+1)])):x;

/* ---- 狀態打包：只送畫面需要的欄位。亂數種子、牌堆、別人的道具與彩券一律不送 ---- */
N.pack=s=>({m:s.mode,M:s.maxRounds,r:s.round,t:s.turn,ph:s.phase,x:s.extra?1:0,d:s.dice,
 L:ZK.OWNABLE.map(i=>{const l=s.lands[i];return[l.owner,l.level,l.mort,l.mul]}),
 P:s.players.map(({ai,offerRound,stats,bag,...p})=>({...p,bag:bag.length,stats:{rentIn:stats.rentIn,rentOut:stats.rentOut}})),
 db:s.debts,tr:s.trade,bf:s.buffs,ob:s.objs,po:s.pool,e:[s.econ.phase,s.econ.rate],f:s.fund,b:s.built,ld:s.landed,le:s.lead,ov:s.over});
N.unpack=(k,me)=>{const s={v:3,mode:k.m,maxRounds:k.M,round:k.r,turn:k.t,phase:k.ph,extra:!!k.x,dice:k.d,lands:{},debts:k.db,trade:k.tr,buffs:k.bf,objs:k.ob,pool:k.po,tickets:{},econ:{phase:k.e[0],rate:k.e[1],left:9},fund:k.f,built:k.b,landed:k.ld,lead:k.le??null,over:k.ov,doubles:0,decks:{},rng:0,log:[]};
 ZK.OWNABLE.forEach((i,n)=>{const l=k.L[n];s.lands[i]={owner:l[0],level:l[1],mort:l[2],mul:l[3]}});
 s.players=k.P.map((p,i)=>({...p,ai:null,offerRound:-9,bag:me&&me.p===i?me.bag.slice():Array(p.bag).fill('?'),stats:{bonus:0,family:0,mall:0,borrowed:0,built:0,startCash:0,flow:0,...p.stats}}));
 if(me)s.tickets[me.p]=me.tk;return s};

/* 這批事件在畫面上大約要演多久，用來安排電腦出手與倒數開始的時間 */
const MS={turn:600,dice:1250,cash:260,rent:1500,note:1100,home:1500,debt:900,card:2600,settle:1300,econ:1300,jail:1200,buy:900,build:600,set:1700,offer:1200,tradeEnd:1200,ach:1500,bankrupt:2000,use:1200,item:1200,smash:300,god:1600,news:3300,lotto:3300,lead:4200};
N.eventMs=ev=>ev.reduce((a,e)=>a+(e.t==='move'?e.path.length*(e.path.length>14?75:200):MS[e.t]||0),0);
/* 逾時的保守處理：不替玩家花錢買東西，只讓遊戲往下走 */
N.fallback=s=>{const p=E.actor(s);if(s.debts.length)return{type:E.canSurvive(s,p,s.debts[0].amt)?'autoRaise':'bankrupt'};if(s.trade)return{type:'respond',accept:false};
 return{type:{roll:'roll',buy:'skipBuy',travel:'skipTravel',lotto:'skipLotto',act:'end'}[s.phase]}};

/* o：code、now()、seed()、out(id,訊息)、all(訊息,{id:私人欄位})、fixedHost、saved、pace（節奏倍率，測試用） */
N.Room=class{
 constructor(o){this.o=o;this.pace=o.pace||1;const now=o.now();
  this.r=o.saved||{v:1,code:o.code,phase:'lobby',host:null,cfg:{mode:'landlord',rounds:15,sec:60},seats:[0,1,2,3].map(()=>({k:'open',m:null,job:null,ai:'normal',ready:false})),mem:{},pl:[],seq:0,ep:0,s:null,votes:[]};
  this.t={busy:now,dead:0};this.seen=now;this.dirty=true;
  if(o.saved){if(this.r.s)E.migrate(this.r.s);for(const q of this.r.seats)if(q.job)q.job=E.role(q.job);this.r.ep=(this.r.ep||0)+1;for(const m of Object.values(this.r.mem)){m.on=false;m.off=now}if(this.r.s)this.arm(1500)}}
 /* ---- 查詢 ---- */
 seatOf(id){return this.r.seats.findIndex(s=>s.k==='human'&&s.m===id)}
 player(id){return this.r.pl.findIndex(p=>p.k==='human'&&p.m===id)}
 online(){return Object.values(this.r.mem).filter(m=>m.on).length}
 voters(){const r=this.r;return r.pl.map((q,i)=>i).filter(i=>r.pl[i].k==='human'&&!r.pl[i].auto&&r.s.players[i].alive&&r.mem[r.pl[i].m]?.on)}
 left(){const r=this.r;if(r.phase!=='playing'||!this.t.dead)return 0;const q=r.pl[E.actor(r.s)];return!q||q.k==='ai'||q.auto?0:Math.max(1,Math.round(this.t.dead-this.o.now()))}
 info(){const r=this.r,nm=id=>r.mem[id]?.name||'玩家';return{t:'room',code:r.code,phase:r.phase,host:r.host,fixed:!!this.o.fixedHost,cfg:r.cfg,seq:r.seq,ep:r.ep,rv:r.rv||0,dl:this.left(),
  seats:r.seats.map(s=>({k:s.k,id:s.m,name:s.k==='human'?nm(s.m):null,job:s.job,ai:s.ai,ready:s.ready,on:s.k==='human'?!!r.mem[s.m]?.on:true})),
  mem:Object.entries(r.mem).filter(([,m])=>!m.gone).map(([id,m])=>({id,name:m.name,on:m.on})),
  pl:r.pl.map(p=>({k:p.k,id:p.m,ai:p.ai,auto:!!p.auto,on:p.k==='ai'||!!r.mem[p.m]?.on})),votes:r.votes,need:r.s&&!r.s.over?this.voters().length:0}}
 mine(id){const p=this.player(id),s=this.r.s;return p<0||!s?null:{p,bag:s.players[p].bag,tk:s.tickets[p]||[]}}
 full(id){const s=this.r.s;return{t:'state',seq:this.r.seq,ep:this.r.ep,s:N.pack(s),lg:s.log.slice(-40),me:this.mine(id),dl:this.left()}}
 room(){this.dirty=true;this.r.rv=(this.r.rv||0)+1;this.o.all(this.info(),{})}
 arm(ms=0){ms*=this.pace;const r=this.r,now=this.o.now();if(ms)this.t.busy=Math.min(Math.max(now,this.t.busy)+ms,now+ms+4000);this.t.dead=r.cfg.sec?Math.max(now,this.t.busy)+r.cfg.sec*1000:0}

 /* ---- 進出 ---- */
 uniq(name,id){const used=new Set(Object.entries(this.r.mem).filter(([k,m])=>k!==id&&!m.gone).map(([,m])=>m.name));let n=name,i=2;while(used.has(n))n=[...name].slice(0,7).join('')+i++;return n}
 join(id,name){const r=this.r;let m=r.mem[id];
  if(!m){if(Object.values(r.mem).filter(m=>!m.gone).length>=N.LIMIT.members)return'房間人數已滿';m=r.mem[id]={name:this.uniq(N.clean(name,8)||'玩家',id),on:true,off:0,miss:0,say:0}}
  m.on=true;m.gone=false;m.off=0;m.miss=0;if(!r.host||!r.mem[r.host]||r.mem[r.host].gone)r.host=id;
  if(r.phase==='lobby'&&this.seatOf(id)<0){const i=r.seats.findIndex(s=>s.k==='open');if(i>=0)this.sit(id,i)}
  const p=this.player(id);if(p>=0&&r.pl[p].auto){r.pl[p].auto=false;if(r.s&&E.actor(r.s)===p)this.arm()}
  this.seen=this.o.now();this.room();if(r.s)this.o.out(id,this.full(id));return''}
 sit(id,i){const r=this.r,old=this.seatOf(id),used=new Set(r.seats.filter(s=>s.k!=='open').map(s=>s.job)),keep=old>=0?r.seats[old].job:null;if(old>=0)r.seats[old]={k:'open',m:null,job:null,ai:'normal',ready:false};
  r.seats[i]={k:'human',m:id,job:keep||ZK.CAST.find(j=>!used.has(j))||JK.find(j=>!used.has(j)),ai:'normal',ready:false}}
 drop(id){const m=this.r.mem[id];if(m&&m.on){m.on=false;m.off=this.o.now();this.room()}}
 leave(id){const r=this.r,m=r.mem[id];if(!m)return;const i=this.seatOf(id);if(r.phase==='lobby'){if(i>=0)r.seats[i]={k:'open',m:null,job:null,ai:'normal',ready:false};delete r.mem[id]}
  else{m.on=false;m.gone=true;m.off=this.o.now();const p=this.player(id);if(p>=0)r.pl[p].auto=true}
  r.votes=r.votes.filter(p=>r.pl[p]?.m!==id);if(r.host===id&&!this.o.fixedHost)r.host=this.heir();this.room();this.tally()}
 heir(){const r=this.r;return Object.keys(r.mem).find(k=>r.mem[k].on&&this.seatOf(k)>=0)||Object.keys(r.mem).find(k=>r.mem[k].on)||null}

 /* ---- 收到玩家訊息 ---- */
 handle(id,m){const r=this.r,me=r.mem[id];if(!me||!m||typeof m!=='object')return;const host=id===r.host,si=this.seatOf(id),st=r.seats[si],bad=x=>this.o.out(id,{t:'err',m:x}),now=this.o.now();
  switch(m.t){
  case'act':return this.act(id,m);
  case'sync':this.o.out(id,this.info());if(r.s)this.o.out(id,this.full(id));return;
  case'say':{if(now-me.say<N.LIMIT.chat)return bad('說太快了，喘口氣');const x=Number.isInteger(m.q)?N.QUICK[m.q]:N.clean(m.x,40);if(!x)return;me.say=now;this.o.all({t:'chat',p:this.player(id),name:me.name,x},{});return}
  case'back':{const p=this.player(id);if(p>=0&&r.pl[p].auto){r.pl[p].auto=false;me.miss=0;this.arm();this.room()}return}
  case'vote':{const p=this.player(id);if(r.phase!=='playing'||p<0||!r.s.players[p].alive)return bad('現在不能投票');r.votes=r.votes.filter(q=>q!==p);if(m.on)r.votes.push(p);this.room();this.tally();return}
  case'leave':return this.leave(id);
  case'again':if(!host)return bad('只有房主可以開下一局');if(r.phase!=='over')return;Object.assign(r,{phase:'lobby',s:null,pl:[],votes:[]});
   for(const s of r.seats){s.ready=false;if(s.k==='human'&&(!r.mem[s.m]||r.mem[s.m].gone))Object.assign(s,{k:'open',m:null,job:null})}for(const k in r.mem)if(r.mem[k].gone)delete r.mem[k];
   for(const k in r.mem)if(r.mem[k].on&&this.seatOf(k)<0){const i=r.seats.findIndex(s=>s.k==='open');if(i>=0)this.sit(k,i)}return this.room()}
  if(r.phase!=='lobby')return bad('遊戲進行中，不能更改設定');
  switch(m.t){
  case'name':{const n=N.clean(m.name,8);if(!n)return bad('名字不能空白');me.name=this.uniq(n,id);break}
  case'sit':if(!Number.isInteger(m.i)||r.seats[m.i]?.k!=='open')return bad('這個座位有人了');this.sit(id,m.i);break;
  case'stand':if(si>=0)r.seats[si]={k:'open',m:null,job:null,ai:'normal',ready:false};break;
  case'job':if(!st)return bad('先坐下才能選角色');if(!Object.hasOwn(ZK.JOBS,m.job))return bad('沒有這個角色');st.job=m.job;break;
  case'ready':if(!st)return bad('先坐下');st.ready=!!m.on;break;
  case'cfg':{if(!host)return bad('只有房主可以改設定');const c=m.cfg||{};if(['landlord','classic'].includes(c.mode))r.cfg.mode=c.mode;if(N.ROUNDS.includes(c.rounds))r.cfg.rounds=c.rounds;if(N.SECS.includes(c.sec))r.cfg.sec=c.sec;break}
  case'seat':{if(!host)return bad('只有房主可以安排座位');const s=Number.isInteger(m.i)&&r.seats[m.i];if(!s||s.k==='human')return bad('這個座位有人了');if(m.k==='ai'){const used=new Set(r.seats.filter(q=>q!==s&&q.k!=='open').map(q=>q.job)),free=JK.filter(j=>!used.has(j));Object.assign(s,{k:'ai',m:null,job:s.k==='ai'?s.job:free[Math.abs(this.o.seed())%free.length],ai:Object.hasOwn(AI.NAMES,m.ai)?m.ai:'normal',ready:true})}else Object.assign(s,{k:'open',m:null,job:null,ready:false});break}
  case'kick':if(!host)return bad('只有房主可以請人離開');if(m.id===id||!Object.hasOwn(r.mem,m.id))return;this.o.out(m.id,{t:'bye',m:'房主請你離開房間'});return this.leave(m.id);
  case'start':{if(!host)return bad('只有房主可以開始');const L=r.seats.filter(s=>s.k!=='open');if(L.length<2)return bad('至少要兩位玩家，可以加電腦');if(!L.some(s=>s.k==='human'))return bad('至少要有一位真人');
   const w=L.find(s=>s.k==='human'&&s.m!==id&&(!s.ready||!r.mem[s.m]?.on));if(w)return bad(`${r.mem[w.m]?.name||'有人'} 還沒準備好`);let n=0;const AN=['金城嬸','小林科長','旺來伯','春嬌姊'];
   r.pl=L.map(s=>({k:s.k,m:s.m,ai:s.k==='ai'?s.ai:null,auto:false}));r.s=E.newGame({mode:r.cfg.mode,rounds:r.cfg.rounds,seed:this.o.seed(),players:L.map(s=>({name:s.k==='ai'?AN[n++]:r.mem[s.m].name,job:s.job,ai:s.k==='ai'?s.ai:null}))});
   for(const k in r.mem)r.mem[k].miss=0;r.phase='playing';r.votes=[];r.seq=1;this.arm(1800);this.room();for(const k in r.mem)if(r.mem[k].on)this.o.out(k,this.full(k));return}
  default:return}
  this.room()}

 /* ---- 對局 ---- */
 act(id,m){const r=this.r,p=this.player(id),fail=(x,c)=>this.o.out(id,{t:'no',m:x,c:c||''});if(r.phase!=='playing'||p<0)return fail('你不在這一局裡');if(r.pl[p].auto)return fail('目前由電腦代打，按「我回來了」接手');
  if(m.seq!==r.seq){fail('','stale');return this.o.out(id,this.full(id))}
  const a=m.a;if(!a||typeof a!=='object'||Array.isArray(a)||typeof a.type!=='string'||a.type==='concede')return fail('未知動作');const e=this.apply(p,a);if(e)fail(e);else r.mem[id].miss=0}
 apply(p,a){const r=this.r,s=r.s,last=s.log.at(-1),q=E.dispatch(s,p,a);if(!q.ok)return q.error||'動作無效';
  r.seq++;this.arm(N.eventMs(q.events));if(s.over){r.phase='over';r.votes=[];this.t.dead=0}
  const priv={};for(const id in r.mem){const v=r.mem[id].on&&this.mine(id);if(v)priv[id]={...v,gk:q.events.filter(e=>e.t==='item'&&e.p===v.p).map(e=>e.k)}}
  this.dirty=true;this.o.all({t:'ev',seq:r.seq,ep:r.ep,by:p,ev:q.events.map(e=>e.t==='item'?{...e,k:null}:e),lg:s.log.slice(s.log.lastIndexOf(last)+1),s:N.pack(s),dl:this.left()},priv);if(s.over)this.room();return''}
 tally(){const r=this.r;if(r.phase!=='playing')return;const V=this.voters();if(V.length&&r.votes.length&&V.every(p=>r.votes.includes(p)))this.apply(0,{type:'concede'})}
 /* 裁判自己停擺過（電腦睡眠）：重新計時，不算在玩家頭上 */
 wake(){const now=this.o.now();for(const m of Object.values(this.r.mem))if(!m.on)m.off=now;if(this.r.phase==='playing')this.arm(1500);this.room()}
 /* 由外部每 0.25 秒呼叫一次 */
 tick(){const r=this.r,now=this.o.now(),on=this.online();if(on)this.seen=now;
  if(!this.o.fixedHost){const h=r.mem[r.host];if((!h||!h.on&&now-h.off>N.LIMIT.host)&&on){const n=this.heir();if(n&&n!==r.host){r.host=n;this.room()}}}
  if(r.phase==='lobby'){for(const id in r.mem)if(!r.mem[id].on&&now-r.mem[id].off>N.LIMIT.lobby)this.leave(id);return}
  if(r.phase!=='playing'||!on)return; // 全部人都斷線時先暫停，等人回來
  const s=r.s,p=E.actor(s),q=r.pl[p];if(!q)return;
  if(q.k==='ai'||q.auto){if(now<this.t.busy+400*this.pace)return;let a;try{a=AI.decide(s)}catch(e){a=N.fallback(s)}if(this.apply(p,a))this.apply(p,N.fallback(s));return}
  const m=r.mem[q.m];if(!m||!m.on){if(!m||now-m.off>N.LIMIT.grace){q.auto=true;this.arm();this.room()}return}
  if(this.t.dead&&now>this.t.dead){if(++m.miss>=2){q.auto=true;this.room()}this.apply(p,N.fallback(s))}}
};
})();
