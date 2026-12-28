/* 隨機亂按測試：合法與不合法動作混著丟，核對帳目與狀態。node test/fuzz.js [場數] */
const fs=require('fs'),path=require('path'),vm=require('vm');
for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),{filename:f});
const {Engine:E,AI}=ZK,G=+process.argv[2]||150;let sd=99;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(R()*a.length)],ok=(c,m)=>{if(!c)throw Error(m)};AI.rand=R;
const used={},okd={},seen={};
for(let g=0;g<G;g++){let s=E.newGame({mode:pk(['classic','landlord']),rounds:20,seed:g*31+1,players:Array.from({length:2+g%3},(_,i)=>({name:'P'+i,job:pk(Object.keys(ZK.JOBS)),ai:'normal'}))});let n=0;
 while(!s.over&&n++<6000&&s.round<120){const p=E.actor(s),x=s.players[p];if(R()<.05){x.bag=Array.from({length:4},()=>pk(Object.keys(ZK.ITEMS)));x.pts+=60}
  let a;const r=R();if(r<.55)a=AI.decide(s);
  else if(r<.8&&x.bag.length){const k=pk(x.bag),T=E.targets(s,p,k);a={type:'item',k,t:R()<.9&&T.length?pk(T):pk([-1,99,'x',null,undefined,3])}}
  else a=pk([{type:'shop',k:pk([...Object.keys(ZK.ITEMS),'constructor','zzz'])},{type:'lotto',n:pk([0,1,7,12,13,'5'])},{type:'skipLotto'},{type:'end'},{type:'roll'},{type:'sell',i:pk(ZK.OWNABLE)},{type:'mortgage',i:pk(ZK.OWNABLE)},{type:'downgrade',i:pk(ZK.OWNABLE)},{type:'build',i:pk(ZK.OWNABLE)},{type:'borrow',n:pk([1000,1e9,-5,1.5])},{type:'travel',to:pk([0,5,60,-1])},{type:'constructor'},{type:'build',i:'5'},{type:'trade',to:'1',give:['1'],get:[],giveCash:0,getCash:1},{type:'trade',to:(p+1)%s.players.length,give:[...E.landsOf(s,p).map(String),...E.landsOf(s,p)],get:[],giveCash:0,getCash:100},{type:'trade',to:(p+1)%s.players.length,give:E.landsOf(s,p).slice(0,1),get:E.landsOf(s,(p+1)%s.players.length).slice(0,1),giveCash:pk([0,500,-1,1.5]),getCash:0},{type:'buy',house:true},{type:'item',k:'constructor'}]);
  const before=JSON.stringify(s),q=E.dispatch(s,p,a);used[a.type]=(used[a.type]||0)+1;if(q.ok){okd[a.type]=(okd[a.type]||0)+1;if(a.type==='item')seen[a.k]=(seen[a.k]||0)+1;for(const e of q.events)seen['~'+e.t]=(seen['~'+e.t]||0)+1}
  else ok(before===JSON.stringify(s),`${JSON.stringify(a)} 被拒絕卻改了狀態：${q.error}`);
  for(const y of s.players){ok(Number.isInteger(y.cash)&&y.cash>=0,'現金 '+y.cash);ok(y.cash===y.stats.startCash+y.stats.flow,'帳目');ok(y.deposit>=0&&y.loan>=0&&y.pts>=0&&Number.isInteger(y.pts)&&y.bag.length<=ZK.BAG+0,'道具');ok(y.pos>=0&&y.pos<52,'位置')}
  for(const i in s.lands){const l=s.lands[i];ok(l.level>=0&&l.level<=5,'等級');if(l.owner!==null)ok(s.players[l.owner].alive,'死人有地');else ok(!l.level&&!l.mort,'無主地')}
  for(const k in s.objs)ok(+k>=0&&+k<52&&['god','fence','pit'].includes(s.objs[k].k),'道路物件');ok(s.over||E.actor(s)!==null&&s.players[E.actor(s)].alive,'輪到死人')}
 if(!s.over&&s.round<120)throw Error('卡住 '+JSON.stringify([s.phase,s.debts,s.trade]))}
console.log('通過',G,'場\n接受',JSON.stringify(okd),'\n道具與事件',JSON.stringify(seen));
// 舊存檔升級
const old=E.newGame({players:[{name:'a',job:'ic'},{name:'b',job:'wife',ai:'easy'}],seed:3});old.v=1;delete old.objs;delete old.tickets;delete old.pool;for(const p of old.players)for(const k of['bag','pts','god','jam','fixed','used','bought'])delete p[k];E.migrate(old);let c=0;while(!old.over&&c++<9000&&old.round<30){const r=E.dispatch(old,E.actor(old),AI.decide(old));ok(r.ok,r.error)}console.log('舊存檔可續玩到第',old.round,'輪');
