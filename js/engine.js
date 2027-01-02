/* 遊戲規則引擎：純邏輯、不碰 DOM。
   state 是可序列化 JSON；所有變化都經過 dispatch(state, playerId, action)，
   因此日後可原封不動搬到伺服器端做回合驗證。 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{};
const B=ZK.BOARD,N=B.length,IDX=ZK.IDX,r100=x=>Math.round(x/100)*100;
const E=ZK.Engine={};
const PHASE=E.ECON={
 boom:{name:'景氣熱絡',pay:1.3,growth:1.8,drift:.045,rent:1.2,next:[['calm',.7],['slow',.3]]},
 calm:{name:'景氣平穩',pay:1,growth:1,drift:.012,rent:1,next:[['boom',.45],['slow',.55]]},
 slow:{name:'景氣趨緩',pay:.85,growth:.3,drift:-.012,rent:.9,next:[['winter',.45],['calm',.55]]},
 winter:{name:'景氣寒冬',pay:.65,growth:-.6,drift:-.03,rent:.75,next:[['slow',.5],['calm',.5]]}};
E.BAIL=6000;E.TOLL=3000;E.BASE_CREDIT=30000;E.DEPOSIT_RATE=.03;E.BREAK_FEE=.02;E.TICKET=1000;E.DELIVERY=1.5;E.PIT=6000;E.USES=2;E.PRAISE=2000;
E.FUNDS={tech:'科技 ETF',reit:'竹北不動產基金'};

/* ---- 亂數（種子存在 state，存讀檔與伺服器重播結果一致） ---- */
function rnd(s){s.rng=(s.rng+0x6D2B79F5)|0;let t=Math.imul(s.rng^s.rng>>>15,1|s.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];
function shuffle(s,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

E.newGame=o=>{
 const s={v:3,objs:{},pool:20000,tickets:{},mode:o.mode||'classic',maxRounds:o.rounds||25,round:1,turn:0,phase:'roll',extra:false,doubles:0,dice:[1,1],
  rng:(o.seed??Math.floor(Math.random()*2**31))|0,lands:{},debts:[],trade:null,buffs:[],decks:{},
  econ:{phase:'calm',left:5,rate:.06},fund:{tech:100,reit:100},log:[],over:null,built:[],landed:null};
 for(const i of ZK.OWNABLE)s.lands[i]={owner:null,level:0,mort:0,mul:1};
 s.players=o.players.map((c,id)=>{const j=ZK.JOBS[c.job];return{id,name:c.name,job:c.job,ai:c.ai||null,alive:true,cash:j.cash,deposit:0,loan:0,salary:j.salary,
  pos:0,jail:0,skip:0,happy:60,edu:j.edu||0,car:0,lux:0,serviced:0,feePaid:0,payMul:1,shares:{tech:0,reit:0},cost:{tech:0,reit:0},items:{rentFree:0,jailFree:0,freeBuild:0,half:0},
  laps:0,familyDone:false,trades:0,bag:['step',null],pts:80,god:null,jam:0,fixed:0,used:0,bought:0,offerRound:-9,out:null,stats:{bonus:0,rentIn:0,rentOut:0,family:0,mall:0,borrowed:0,built:0,startCash:j.cash,flow:0},ach:[]}});
 const free=Object.keys(ZK.ITEMS).filter(k=>ZK.ITEMS[k].cost<=60);for(const p of s.players)p.bag=['step',pick(s,free)];spawnGod(s);spawnGod(s);
 s.lead=E.richest(s);s.log.push({r:1,m:'遊戲開始，祝各位都買得起竹北。'});return s};

/* 舊版存檔自動升級。v1 沒有道具；v2 是 52 格的棋盤（OLD 是當時的順序），還沒有博愛國小和中央大學，而且有三種工程師 */
const WAS={ic:'eng',process:'eng',equip:'eng'},OLD='go night zbhome fate1 zbnew xinfeng hukou xinpu guanxi ch1 taoyuan taipei keelung jail yilan hualien taitung tax pingtung kaohsiung lotto tainan chiayi changhua taichung miaoli rest zhunan toufen bank tra hccity bigcity shop nthu nycu jinshan guanxin indus police fab park prize gov fareast county road hsr liujia sheraton hsrzone zblux'.split(' '),shift=i=>ZK.IDX[OLD[i]];
E.role=j=>WAS[j]||j;
E.migrate=s=>{if(s&&s.v===1){s.v=2;s.objs={};s.pool=20000;s.tickets={};for(const p of s.players)Object.assign(p,{bag:['step'],pts:80,god:null,jam:0,fixed:0,used:0,bought:0});if(s.decks)s.decks={}}
 if(s&&s.v===2){s.v=3;const move=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[shift(+k),v]));s.lands=move(s.lands);s.objs=move(s.objs);for(const i of ZK.OWNABLE)if(!s.lands[i])s.lands[i]={owner:null,level:0,mort:0,mul:1};
  for(const p of s.players){p.pos=shift(p.pos);p.job=E.role(p.job)}s.built=(s.built||[]).map(shift);if(Number.isInteger(s.landed))s.landed=shift(s.landed);if(s.trade){s.trade.give=s.trade.give.map(shift);s.trade.get=s.trade.get.map(shift)}}
 if(s&&s.v===3&&s.lead===undefined)s.lead=E.richest(s); // 3.4.0 以前的存檔沒有記首富
 return s};

/* ---- 查詢 ---- */
/* 總資產唯一的第一名；有人同分就回傳 null */
E.richest=s=>{let b=null,t=-Infinity,tie=false;for(const p of s.players)if(p.alive){const v=E.assets(s,p.id).total;if(v>t){b=p.id;t=v;tie=false}else if(v===t)tie=true}return tie?null:b};
E.ahead=(i,d)=>((i+d)%N+N)%N;
E.near=(i,r=10)=>{const o=[];for(let d=-r;d<=r;d++)if(d)o.push(E.ahead(i,d));return o};
E.itemPrice=(s,p,k)=>Math.ceil(ZK.ITEMS[k].cost*(B[s.players[p].pos].type==='shop'?1:E.DELIVERY));
/* 某張道具目前可選的目標；空陣列代表現在不能用 */
E.targets=(s,p,k)=>{const x=s.players[p],need=ZK.ITEMS[k].need,here=s.lands[x.pos],foe=here&&here.owner!==null&&here.owner!==p&&!here.mort;
 switch(need){
 case'steps':return s.phase==='roll'&&!x.jail&&!x.jam?Array.from({length:12},(_,i)=>i+1):[];
 case'player':return s.players.filter(q=>q.alive&&q.id!==p&&!(k==='jam'&&q.jam)&&!(k==='over'&&q.skip)).map(q=>q.id);
 case'tile':return E.near(x.pos).filter(i=>!s.objs[i]&&B[i].type!=='jail');
 case'lot':return E.near(x.pos).filter(i=>s.lands[i]&&s.lands[i].owner!==null&&s.lands[i].owner!==p&&s.lands[i].level>0);
 case'here':return foe&&x.cash>=E.buyoutPrice(s,x.pos)?[x.pos]:[];
 case'mine':{const L=E.landsOf(s,p).filter(i=>!s.lands[i].mort);return k==='swap'?foe?L:[]:L.filter(i=>B[i].group&&!s.buffs.some(b=>b.scope==='group'&&b.key===B[i].group))}
 default:return k==='pray'?x.god&&x.god.k&&ZK.GODS[x.god.k].good?[]:[0]:[0]}};
E.buyoutPrice=(s,i)=>r100((E.landValue(s,i)+E.buildingValue(s,i))*1.2);
const job=p=>ZK.JOBS[p.job],godOf=p=>p.god&&p.god.k;
E.cur=s=>s.players[s.turn];
E.actor=s=>s.over?null:s.debts.length?s.debts[0].p:s.trade?s.trade.to:s.turn;
E.landsOf=(s,p)=>ZK.OWNABLE.filter(i=>s.lands[i].owner===p);
E.hasSet=(s,i)=>{const g=B[i].group;if(!g)return false;const o=s.lands[i].owner;return o!==null&&ZK.GROUPS[g].lands.every(k=>s.lands[k].owner===o)};
E.landValue=(s,i)=>r100(B[i].price*s.lands[i].mul);
E.buildingValue=(s,i)=>r100((B[i].build||0)*E.levelUnits(s.lands[i].level)*s.lands[i].mul);
E.levelUnits=l=>l>=5?5.5:l; // 豪宅那一級造價 1.5 倍
E.price=(s,i,p)=>{const c=B[i],pl=s.players[p];let v=c.price*s.lands[i].mul;if(c.city==='zb'&&job(pl).zbBuy)v*=job(pl).zbBuy;if(pl.items.half)v*=.5;return r100(v)};
E.buildCost=(s,i,p,lv=s.lands[i].level+1)=>{let v=B[i].build*(lv===5?1.5:1)*(1+(s.lands[i].mul-1)*.5);if(job(s.players[p]).build)v*=job(s.players[p]).build;if(E.hasSet(s,i))v*=.9;if(godOf(s.players[p])==='earth')v*=.5;return r100(v)};
E.rent=(s,i,lv)=>{const c=B[i],l=s.lands[i];const o=s.players[l.owner];if(lv===undefined)lv=l.level;
 let v;
 if(c.type==='station'){const n=['tra','hsr'].filter(k=>s.lands[IDX[k]].owner===l.owner&&l.owner!==null).length;v=n===2?14000:c.rent}
 else v=c.rent*ZK.RENT_MUL[lv];
 v*=l.mul;if(E.hasSet(s,i))v*=1.5;if(c.tier==='tech')v*=PHASE[s.econ.phase].rent;
 for(const b of s.buffs)if(c[b.scope]===b.key)v*=b.x;
 if(o&&job(o).rent)v*=job(o).rent;
 v*=E.inflation(s);if(l.mort)v*=lv?.5:0;return r100(v)};
/* 玩家 p 停在別人的地 i 實際要付的租金：主場免費，學生票與神明都算進去 */
E.due=(s,p,i)=>{const x=s.players[p],g=godOf(x),j=job(x);return j.home===B[i].id?0:r100(E.rent(s,i)*(g==='wealth'?.5:g==='bad'?1.5:1)*(j.fare||1))};
E.inflation=s=>s.mode==='classic'?1+Math.max(0,s.round-10)*.06:1;
E.growthRate=(s,i)=>ZK.TIERS[B[i].tier].growth*PHASE[s.econ.phase].growth;
E.loanRate=(s,p)=>s.econ.rate+(job(s.players[p]).loanRate||0);
E.creditLimit=(s,p)=>{let v=0;for(const i of E.landsOf(s,p))if(!s.lands[i].mort)v+=E.landValue(s,i)+E.buildingValue(s,i);return r100((E.BASE_CREDIT+v*.35)*(job(s.players[p]).credit??1))};
E.salary=(s,p)=>{const x=s.players[p],j=job(x);let m=1+(PHASE[s.econ.phase].pay-1)*j.sens;m*=x.happy>=80?1.15:x.happy<30?.75:1;return r100(x.salary*m*x.payMul)};
E.sellPrice=(s,i,p)=>r100(E.landValue(s,i)*(job(s.players[p]).sell||.8)+E.buildingValue(s,i)*.5);
E.mortValue=(s,i)=>r100((E.landValue(s,i)+E.buildingValue(s,i))*.5);
E.redeemCost=(s,i)=>r100(s.lands[i].mort*1.1);
E.assets=(s,p)=>{const x=s.players[p],a={cash:x.cash,deposit:x.deposit,land:0,house:0,stock:0,other:x.car+x.lux,debt:x.loan};
 for(const i of E.landsOf(s,p)){a.land+=E.landValue(s,i);a.house+=E.buildingValue(s,i);a.debt+=s.lands[i].mort}
 for(const k in x.shares)a.stock+=Math.round(x.shares[k]*s.fund[k]);
 a.total=a.cash+a.deposit+a.land+a.house+a.stock+a.other-a.debt;return a};
E.canBuild=(s,i,p)=>{const l=s.lands[i],c=B[i];
 if(!c.build)return'這裡不能蓋房子';if(l.owner!==p)return'不是你的土地';if(l.mort)return'抵押中，請先贖回';if(l.level>=5)return'已經是豪宅了';
 if(l.level===4&&!E.hasSet(s,i))return'蓋豪宅需要收齊整個地段';if(s.built.includes(i))return'這塊地本回合已經蓋過';
 return''};
E.settleItems=(s,p)=>{const x=s.players[p],j=job(x),it=[];const add=(n,v)=>{v=Math.round(v);if(v)it.push([n,v])};
 add(j.wage||'薪水',E.salary(s,p));
 add('股票與基金配息',(x.shares.tech*s.fund.tech*.02+x.shares.reit*s.fund.reit*.03)*(j.dividend||1));
 add('存款利息',x.deposit*E.DEPOSIT_RATE);add('獎學金',x.edu*500);
 add('家庭生活費',-j.expense);add('信用貸款利息',-x.loan*E.loanRate(s,p));
 let m=0,lv=0;for(const i of E.landsOf(s,p)){m+=s.lands[i].mort;lv+=s.lands[i].level}
 add('房貸支出',-m*E.loanRate(s,p));if(!x.feePaid)add('社區管理費',-lv*300);
 if(x.happy<30)add('家庭失和賠罪費',-4000);
 return it};

/* ---- 內部狀態變更 ---- */
let ev;const emit=e=>ev.push(e);
function log(s,m){s.log.push({r:s.round,m});if(s.log.length>80)s.log.shift()}
function money(s,p,d,why){const x=s.players[p];d=Math.round(d);if(!d)return;x.cash+=d;x.stats.flow+=d;emit({t:'cash',p,d,why})}
function charge(s,p,amt,to,why){amt=Math.round(amt);if(amt<=0||!s.players[p].alive)return;
 const x=s.players[p],lack=amt-x.cash,cut=Math.ceil(lack*(1+E.BREAK_FEE));
 if(lack>0&&x.deposit>=cut&&!s.debts.some(d=>d.p===p)){x.deposit-=cut;money(s,p,lack,'存款自動扣款')}
 if(s.players[p].cash>=amt&&!s.debts.some(d=>d.p===p))pay(s,p,amt,to,why);
 else{s.debts.push({p,amt,to,why});emit({t:'debt',p,amt,why});log(s,`${s.players[p].name} 付不出 ${amt.toLocaleString()}（${why}），需要籌錢。`)}}
function pay(s,p,amt,to,why){money(s,p,-amt,why);if(to!==null&&s.players[to].alive){money(s,to,amt,why);if(why.includes('租金')){s.players[p].stats.rentOut+=amt;s.players[to].stats.rentIn+=amt}}}
function happy(s,p,d){const x=s.players[p],o=x.happy;x.happy=Math.max(0,Math.min(100,o+d));if(x.happy!==o)emit({t:'happy',p,d:x.happy-o})}
const clampMul=m=>Math.round(Math.max(.5,Math.min(3.5,m))*1e4)/1e4;
function mul(s,f,k){for(const i of ZK.OWNABLE)if(f(B[i],s.lands[i]))s.lands[i].mul=clampMul(s.lands[i].mul*k);s.fund.reit=reit(s)}
function reit(s){const z=ZK.OWNABLE.filter(i=>B[i].city==='zb');return Math.round(100*z.reduce((a,i)=>a+s.lands[i].mul,0)/z.length)}
function setEcon(s,k){s.econ.phase=k;s.econ.left=4+Math.floor(rnd(s)*4);emit({t:'econ',k});log(s,`科技業${PHASE[k].name}。`)}
function trimLoan(s,p){const x=s.players[p],over=Math.min(x.loan-E.creditLimit(s,p),x.cash);if(over>0){x.loan-=over;money(s,p,-over,'超額貸款自動償還')}}

function passGo(s,p){const x=s.players[p];const items=E.settleItems(s,p),net=items.reduce((a,b)=>a+b[1],0);
 x.laps++;x.payMul=1;x.feePaid=0;x.car=r100(x.car*.85);if(x.car<3000)x.car=0;happy(s,p,-7);gain(s,p,40);
 emit({t:'settle',p,items,net});log(s,`${x.name} 經過起點，本圈結算 ${net>=0?'+':''}${net.toLocaleString()}。`);
 if(net>=0)money(s,p,net,'每圈結算');else charge(s,p,-net,null,'每圈結算')}
function parkBonus(s,p){const x=s.players[p];const a=r100(3000*(1+(PHASE[s.econ.phase].pay-1))*(job(x).bonus||1));x.stats.bonus+=a;money(s,p,a,'竹科專案獎金')}
function walk(s,p,steps,quiet){const x=s.players[p],dir=steps<0?-1:1,path=[];let gos=0,parks=0,hit=false,met=null;
 for(let k=0;k<Math.abs(steps);k++){x.pos=(x.pos+dir+N)%N;path.push(x.pos);if(dir>0&&x.pos===0)gos++;if(dir>0&&x.pos===IDX.park)parks++;const o=s.objs[x.pos];if(o&&o.k==='god'){delete s.objs[x.pos];met=o.g}if(o&&o.k==='fence'){delete s.objs[x.pos];hit=true;break}}
 emit({t:'move',p,path});if(hit){emit({t:'obj',i:x.pos});emit({t:'note',p,m:'前方施工，請改道——被圍籬擋下來了'})}if(met){giveGod(s,p,met)}if(gos)passGo(s,p);if(parks)parkBonus(s,p)}
const walkTo=(s,p,i)=>walk(s,p,(i-s.players[p].pos+N)%N||N);
function giveGod(s,p,k){s.players[p].god={k,left:ZK.GOD_TURNS};emit({t:'god',p,k});log(s,`${ZK.GODS[k].name}附身 ${s.players[p].name}：${ZK.GODS[k].text}。`)}
function spawnGod(s){const free=B.map((c,i)=>i).filter(i=>i&&!s.objs[i]&&B[i].type!=='jail'&&!(s.players||[]).some(p=>p.pos===i));s.objs[pick(s,free)]={k:'god',g:pick(s,Object.keys(ZK.GODS))}}
function gain(s,p,n){s.players[p].pts=Math.min(999,s.players[p].pts+n)}
function giveItem(s,p,k,why){const x=s.players[p];if(x.bag.length>=ZK.BAG){gain(s,p,20);emit({t:'note',p,m:'道具欄滿了，改送 20 點券'});return}x.bag.push(k);emit({t:'item',p,k,why})}
function toJail(s,p){const x=s.players[p];x.pos=IDX.jail;x.jail=2;s.extra=false;emit({t:'jail',p});log(s,`${x.name} 入獄，暫停活動。`);after(s)}
function after(s){if(s.over)return;s.phase=s.extra&&E.cur(s).alive&&!E.cur(s).jail?'roll':'act'}

function land(s,p,depth=0){const x=s.players[p],i=x.pos,c=B[i];s.landed=i;s.phase='act';
 if(s.objs[i]&&s.objs[i].k==='pit'){delete s.objs[i];x.skip=1;emit({t:'obj',i});emit({t:'note',p,m:'掉進工地天坑！付拖吊費並暫停一次'});log(s,`${x.name} 掉進工地天坑。`);charge(s,p,E.PIT,null,'天坑拖吊費')}
 switch(c.type){
 case'land':case'station':{const l=s.lands[i];
  const home=job(x).home===c.id;if(home){emit({t:'home',p,i,m:`回到${c.name}，領獎學金`});money(s,p,job(x).grant,'獎學金')}
  if(l.owner===null){s.phase='buy';return}
  if(l.owner!==p){const r=E.due(s,p,i),o=s.players[l.owner];
   if(home)log(s,`${x.name} 回到${c.name}，免付租金。`);
   else if(!r)emit({t:'note',p,m:`${c.name}抵押中，不用付租金`});
   else if(x.items.rentFree&&r>=4000){x.items.rentFree--;emit({t:'note',p,m:`使用免租券，省下 ${r.toLocaleString()}`});log(s,`${x.name} 在${c.name}使用免租券。`)}
   else{emit({t:'rent',p,to:l.owner,i,r});log(s,`${x.name} 付 ${r.toLocaleString()} 租金給 ${o.name}（${c.name}）。`);charge(s,p,r,l.owner,`${c.name}租金`)}}
  else if(godOf(x)==='earth'&&!l.mort&&c.build&&l.level<4&&!s.built.includes(i)){l.level++;s.built.push(i);emit({t:'build',p,i,lv:l.level});log(s,`土地公幫 ${x.name} 把${c.name}加蓋為${ZK.LEVELS[l.level]}。`)}
  break}
 case'go':money(s,p,5000,'剛好停在起點');break;
 case'school':{const j=job(x);
  if(j.home===c.id){emit({t:'home',p,i,m:'領到模範生獎狀，大家各包 2,000 紅包'});log(s,`${x.name} 在${c.name}領到模範生獎狀。`);happy(s,p,6);for(const q of s.players)if(q.alive&&q.id!==p)charge(s,q.id,E.PRAISE,p,'模範生紅包')}
  else if(j.tutor){emit({t:'note',p,m:`在${c.name}當課輔老師，幸福 +4`});happy(s,p,4);money(s,p,j.tutor,'課輔鐘點費')}
  else{emit({t:'note',p,m:'參加班親會：學力 +1、幸福 +6'});x.edu++;happy(s,p,6);charge(s,p,1000,null,'班費')}break}
 case'chance':case'fate':drawCard(s,p,c.type,depth);return;
 case'tax':{let v=0;for(const k of E.landsOf(s,p))v+=E.landValue(s,k)+E.buildingValue(s,k);
  const t=r100(Math.min(40000,5000+v*.02+x.cash*.03)*(job(x).tax||1));emit({t:'note',p,m:`國稅局：應繳 ${t.toLocaleString()}`});log(s,`${x.name} 繳稅 ${t.toLocaleString()}。`);charge(s,p,t,null,'地價稅與所得稅');break}
 case'jail':emit({t:'note',p,m:'探監送便當，幸福 +2'});happy(s,p,2);charge(s,p,500,null,'探監便當');break;
 case'police':toJail(s,p);return;
 case'rest':happy(s,p,8);x.items.rentFree=1;emit({t:'note',p,m:'湖畔放空：幸福 +8，持有免租券 1 張'});break;
 case'bank':if(x.deposit>0){const a=Math.min(8000,r100(x.deposit*.05));x.deposit+=a;emit({t:'note',p,m:`貴賓理財日：存款加碼 ${a.toLocaleString()}`})}
  else if(x.loan>0){const a=Math.min(8000,Math.max(100,r100(x.loan*.05)),x.loan);x.loan-=a;emit({t:'note',p,m:`貴賓理財日：貸款減免 ${a.toLocaleString()}`})}
  else money(s,p,3000,'銀行開戶禮');break;
 case'prize':{const k=pick(s,['cash','freeBuild','half','rentFree','card','card']);
  if(k==='cash'){const a=8000+Math.floor(rnd(s)*9)*1000;emit({t:'note',p,m:`轉轉樂：現金 ${a.toLocaleString()}`});money(s,p,a,'週年慶轉轉樂')}
  else if(k==='card')giveItem(s,p,pick(s,Object.keys(ZK.ITEMS)),'週年慶轉轉樂');
  else{x.items[k]=k==='rentFree'?1:x.items[k]+1;emit({t:'note',p,m:`轉轉樂：${E.ITEM[k]} 1 張`})}break}
 case'shop':gain(s,p,30);emit({t:'note',p,m:'道具街歡迎光臨，來店禮 30 點券'});break;
 case'lotto':if(job(x).minor){emit({t:'note',p,m:'未滿 18 歲不能買彩券，老闆送一支棒棒糖，幸福 +3'});log(s,`${x.name} 在彩券行拿到一支棒棒糖。`);happy(s,p,3);break}s.phase='lotto';return;
 case'road':s.phase='travel';return}
 after(s)}
E.ITEM={rentFree:'免租券',jailFree:'出獄券',freeBuild:'免費升級券',half:'買地半價券'};

function drawCard(s,p,deck,depth){const src=deck==='chance'?ZK.CHANCE:ZK.FATE;
 if(!s.decks[deck]||!s.decks[deck].length)s.decks[deck]=shuffle(s,src.map(c=>c.id));
 const c=ZK.face(s.decks[deck].pop(),s.players[p].job);emit({t:'card',p,id:c.id,deck});log(s,`${s.players[p].name} 抽到「${c.title}」。`);
 let moved=false;for(const f of c.fx)moved=applyFx(s,p,f,c.title,depth)||moved;if(!moved)after(s)}

function applyFx(s,p,[k,a,b,c],why,depth){const x=s.players[p],j=job(x);
 switch(k){
 case'cash':{let v=a;if(b==='bonus'){v*=j.bonus||1;x.stats.bonus+=v}if(b==='gov')v*=j.gov||1;if(b==='family')v*=j.family||1;if(b==='repair')v*=j.repair||1;v=r100(v);
  if(v>0)money(s,p,v,why);else{if(b==='family')x.stats.family-=v;charge(s,p,-v,null,why)}break}
 case'cashPct':{const v=r100(x.cash*Math.abs(a)*(b==='tax'?j.tax||1:1));charge(s,p,v,null,why);break}
 case'shares':x.shares[a]+=b;break;
 case'stock':s.fund[a]=Math.max(20,Math.min(600,Math.round(s.fund[a]*b)));emit({t:'note',p:null,m:`${E.FUNDS[a]} ${b>1?'上漲':'下跌'}至 ${s.fund[a]}`});break;
 case'salary':x.salary+=r100(a*(j.raise||1));break;
 case'pay':x.payMul=Math.min(x.payMul,a);break;
 case'happy':happy(s,p,a);break;
 case'edu':x.edu+=a;break;
 case'oncall':x.skip=1;break;
 case'mulTier':mul(s,q=>q.tier===a,b);break;
 case'mulGroup':mul(s,q=>q.group===a,b);break;
 case'mulCity':mul(s,q=>q.city===a,b);break;
 case'mulOwn':mul(s,(q,l)=>l.owner===p,a);break;
 case'buff':s.buffs.push({scope:a,key:b,x:c,left:3});break;
 case'econ':setEcon(s,a);break;
 case'rate':s.econ.rate=Math.round(Math.max(.03,Math.min(.12,s.econ.rate+a))*1000)/1000;break;
 case'all':for(const q of s.players)if(q.alive)money(s,q.id,a,why);break;
 case'payEach':for(const q of s.players)if(q.alive&&q.id!==p)charge(s,p,a,q.id,why);break;
 case'collectEach':for(const q of s.players)if(q.alive&&q.id!==p)charge(s,q.id,a,p,why);break;
 case'item':x.items[a]++;break;
 case'perLevel':{const n=E.landsOf(s,p).reduce((t,i)=>t+s.lands[i].level,0);if(n)charge(s,p,r100(-a*n*(b==='repair'?j.repair||1:1)),null,why);break}
 case'mgmt':{const n=E.landsOf(s,p).reduce((t,i)=>t+s.lands[i].level,0);charge(s,p,Math.max(2000,-a*n),null,why);break}
 case'carfix':if(x.serviced){x.serviced=0;emit({t:'note',p,m:'剛保養過，這次免費！'})}else charge(s,p,r100(-a*(j.repair||1)*(x.car?1:.5)),null,x.car?why:(j.ride||'機車')+'維修');break;
 case'demolish':{const o=E.landsOf(s,p).filter(i=>s.lands[i].level).sort((m,n)=>s.lands[n].level-s.lands[m].level||B[n].price-B[m].price)[0];
  if(o===undefined)emit({t:'note',p,m:'名下沒有房子，風只吹亂了頭髮'});else{s.lands[o].level--;emit({t:'note',p,m:`${B[o].name}降為${ZK.LEVELS[s.lands[o].level]}`})}break}
 case'jail':toJail(s,p);return true;
 case'goto':walkTo(s,p,IDX[a]);land(s,p,depth+1);return true;
 case'back':walk(s,p,-a);if(depth<3)land(s,p,depth+1);else after(s);return true;
 default:throw Error('未知效果 '+k)}
 return false}

/* 自動籌款：依「損失最小」順序變現，湊到 need 為止。 */
function raise(s,p,need){const x=s.players[p],short=()=>need-x.cash;let g=0;
 while(short()>0&&g++<400){
  if(x.deposit>0){const a=Math.min(x.deposit,short());x.deposit-=a;money(s,p,a,'提領存款');continue}
  const k=['tech','reit'].find(k=>x.shares[k]>0);
  if(k){const n=Math.min(x.shares[k],Math.ceil(short()/(s.fund[k]*.99))+1);sellShares(s,p,k,n);continue}
  const own=E.landsOf(s,p);
  const lot=own.filter(i=>!s.lands[i].mort&&!s.lands[i].level&&!E.hasSet(s,i)).sort((a,b)=>E.rent(s,a)-E.rent(s,b))[0];
  if(lot!==undefined){mortgage(s,p,lot);continue}
  const room=r100(E.creditLimit(s,p)-x.loan-50);
  if(room>0){borrow(s,p,Math.min(room,Math.ceil(short()/100)*100));continue}
  const any=own.filter(i=>!s.lands[i].mort).sort((a,b)=>E.rent(s,a)-E.rent(s,b))[0];
  if(any!==undefined){mortgage(s,p,any);continue}
  const sell=own.filter(i=>E.sellPrice(s,i,p)>E.redeemCost(s,i)).sort((a,b)=>E.rent(s,a)-E.rent(s,b))[0];
  if(sell!==undefined){sellLand(s,p,sell);continue}
  break}
 return x.cash>=need}
E.canSurvive=(s,p,need)=>{const c=JSON.parse(JSON.stringify(s)),old=ev;ev=[];const ok=raise(c,p,need);ev=old;return ok};
function sellShares(s,p,k,n){const x=s.players[p];x.cost[k]=Math.round(x.cost[k]*(1-n/x.shares[k]));x.shares[k]-=n;money(s,p,Math.round(n*s.fund[k]*.99),`賣出${E.FUNDS[k]}`)}
function mortgage(s,p,i){const a=E.mortValue(s,i),h=s.lands[i].level;s.lands[i].mort=a;money(s,p,a,`${h?'房屋':'土地'}抵押：${B[i].name}`);s.players[p].stats.borrowed+=a;log(s,`${s.players[p].name} 抵押${B[i].name}。`);trimLoan(s,p)}
function borrow(s,p,a){s.players[p].loan+=a;s.players[p].stats.borrowed+=a;money(s,p,a,'信用貸款')}
function sellLand(s,p,i){const l=s.lands[i],a=E.sellPrice(s,i,p)-(l.mort?E.redeemCost(s,i):0);l.owner=null;l.level=0;l.mort=0;money(s,p,a,`出售${B[i].name}`);emit({t:'sold',p,i});log(s,`${s.players[p].name} 出售${B[i].name}。`);trimLoan(s,p)}

function bankrupt(s,p){const x=s.players[p],d=s.debts.find(d=>d.p===p),to=d&&d.to!==null&&s.players[d.to].alive?d.to:null;
 x.alive=false;x.out=s.round;x.jail=0;
 const left=x.cash+x.deposit;x.deposit=0;if(x.cash)money(s,p,-x.cash,'破產清算');if(to!==null&&left>0)money(s,to,left,'破產清算');
 for(const i of E.landsOf(s,p)){const l=s.lands[i];if(to!==null)l.owner=to;else{l.owner=null;l.level=0;l.mort=0}}
 x.god=null;x.bag=[];delete s.tickets[p];x.loan=0;x.shares={tech:0,reit:0};x.car=x.lux=0;
 s.debts=s.debts.filter(q=>q.p!==p).map(q=>q.to===p?{...q,to:null}:q);
 emit({t:'bankrupt',p,to});log(s,`${x.name} 宣告破產${to!==null?`，資產由 ${s.players[to].name} 接收`:''}。`);
 const live=s.players.filter(q=>q.alive);if(live.length===1)return finish(s,'last');
 if(s.turn===p){s.extra=false;s.trade=null;if(!s.debts.length)nextTurn(s);else s.phase='act'}}

function market(s){
 const P=PHASE[s.econ.phase];
 for(const i of ZK.OWNABLE){const l=s.lands[i],hot=B[i].city==='zb'||B[i].city==='hc'?1.25:1;l.mul=clampMul(l.mul*(1+E.growthRate(s,i)*hot+(rnd(s)-.5)*.012))}
 s.fund.reit=reit(s);s.fund.tech=Math.max(20,Math.min(600,Math.round(s.fund.tech*(1+P.drift+(rnd(s)-.5)*.14))));
 if(s.round%2===0&&Object.values(s.objs).filter(o=>o.k==='god').length<2)spawnGod(s);
 s.pool+=2000;if(s.round%5===0)drawLotto(s);
 if(s.round%4===0){const n=pick(s,ZK.NEWS);emit({t:'news',title:n.title,text:n.text});log(s,`新聞：${n.title}。`);for(const f of n.fx)applyFx(s,s.turn,f,n.title,0)}
 s.buffs=s.buffs.map(b=>({...b,left:b.left-1})).filter(b=>b.left>0);
 if(--s.econ.left<=0){let r=rnd(s);for(const[k,w]of P.next){if((r-=w)<=0){setEcon(s,k);break}}}}
function drawLotto(s){const n=1+Math.floor(rnd(s)*12),w=Object.keys(s.tickets).map(Number).filter(p=>s.players[p].alive&&s.tickets[p].includes(n));
 emit({t:'lotto',n,win:w,pool:s.pool});log(s,`樂透開出 ${n} 號，${w.length?w.map(p=>s.players[p].name).join('、')+` 分得 ${s.pool.toLocaleString()}`:'沒有人中獎，獎金累積'}。`);
 if(w.length){for(const p of w)money(s,p,r100(s.pool/w.length),'樂透彩金');s.pool=20000}s.tickets={}}
function nextTurn(s){let n=s.turn,wrap=false;do{n++;if(n>=s.players.length){n=0;wrap=true}}while(!s.players[n].alive);
 if(wrap){if(s.mode==='landlord'&&s.round>=s.maxRounds)return finish(s,'rounds');s.round++;market(s)}
 s.turn=n;s.extra=false;s.players[n].used=0;s.players[n].bought=0;s.players[n].fixed=0;s.doubles=0;s.built=[];s.landed=null;const x=s.players[n];x.familyDone=false;x.trades=0;s.phase='roll';emit({t:'turn',p:n,round:s.round});
 if(x.god){const g=x.god.k;if(g==='wealth')money(s,n,2000,'財神爺紅包');if(g==='poor')charge(s,n,2000,null,'被窮神弄丟');if(g==='love')happy(s,n,5);if(--x.god.left<=0){emit({t:'note',p:n,m:`${ZK.GODS[g].name}離開了`});x.god=null}}
 if(x.skip>0){x.skip--;s.phase='act';emit({t:'note',p:n,m:`${x.name} 這回合暫停一次`});log(s,`${x.name} 暫停一次。`)}}
function finish(s,why){const rank=s.players.map(p=>({p:p.id,alive:p.alive,out:p.out||999,...E.assets(s,p.id)})).sort((a,b)=>b.alive-a.alive||b.out-a.out||b.total-a.total);
 s.over={why,winner:rank[0].p,rank};s.phase='over';s.debts=[];s.trade=null;checkAch(s,true);emit({t:'over'});log(s,`${s.players[rank[0].p].name} 獲勝！`)}

/* ---- 成就 ---- */
E.ACH={landlord:['竹北最大地主','持有 5 塊以上竹北土地，且全場最多'],bonus:['竹科年終王','獎金與分紅累計 80,000'],master:['房地產投資大師','收齊 2 個完整地段'],vip:['百貨公司 VIP','百貨與精品消費累計 30,000'],nodebt:['零負債人生','遊戲結束時存活，且全程沒有借貸或抵押'],tech:['科技業人生勝利組','持有科技 ETF 市值 80,000']};
function checkAch(s,end){for(const x of s.players){if(!x.alive)continue;const own=E.landsOf(s,x.id),zb=p=>E.landsOf(s,p).filter(i=>B[i].city==='zb').length;
 const t={landlord:zb(x.id)>=5&&s.players.every(q=>q===x||zb(q.id)<zb(x.id)),bonus:x.stats.bonus>=80000,master:Object.values(ZK.GROUPS).filter(g=>g.lands.every(i=>own.includes(i))).length>=2,vip:x.stats.mall>=30000,nodebt:!!end&&x.stats.borrowed===0,tech:x.shares.tech*s.fund.tech>=80000};
 for(const k in t)if(t[k]&&!x.ach.includes(k)){x.ach.push(k);emit({t:'ach',p:x.id,k})}}}

/* ---- 首富 ---- */
/* 總資產第一名換人時送出 lead 事件。同分時維持原本的人；有人正在籌錢時先不判斷，等錢付清再說。
   自己理財的動作（QUIET）等回合結束再一起算：手續費會讓總資產上下跳，不然同一回合會換來換去 */
const QUIET=['build','downgrade','sell','mortgage','redeem','deposit','withdraw','borrow','repay','invest','divest','family','shop','trade'];
function crown(s,type){if(s.over){s.lead=s.over.winner;return}if(s.debts.length||QUIET.includes(type))return;const n=E.richest(s),o=s.lead??null,old=o===null?null:s.players[o];
 if(n===null){if(old&&!old.alive)s.lead=null;return}if(n===o)return;
 const x=s.players[n],back=!!x.stats.led;if(old)old.stats.led=1;x.stats.led=1;s.lead=n;
 // 換人的畫面排在「輪到誰」之前，才不會演到一半又跳走
 const k=ev.findIndex(e=>e.t==='turn'),e={t:'lead',p:n,from:old&&old.alive?o:null,back};if(k<0)ev.push(e);else ev.splice(k,0,e);
 log(s,`${x.name} ${e.from!==null?`超越 ${old.name}，`:''}${back?'搶回':'成為'}竹北首富！`)}

/* ---- 動作 ---- */
const FREE=['build','downgrade','sell','mortgage','redeem','deposit','withdraw','borrow','repay','invest','divest','family','trade','item','shop'];
const IN_DEBT=['downgrade','sell','mortgage','withdraw','borrow','divest','payDebt','autoRaise','bankrupt'];
const no=m=>{throw{rule:m}};
const amt=v=>Number.isInteger(v)&&v>0?v:no('金額需要是正整數');
const own=(s,p,i)=>s.lands[i]&&s.lands[i].owner===p?s.lands[i]:no('這不是你的土地');
E.validTrade=(s,p,o)=>{const a=s.players[p],b=s.players[o.to];if(!b||!b.alive||o.to===p)return'交易對象無效';
 if(!Array.isArray(o.give)||!Array.isArray(o.get)||o.give.length+o.get.length>40||![...o.give,...o.get].every(Number.isInteger)||new Set([...o.give,...o.get]).size!==o.give.length+o.get.length)return'交易內容無效';
 if(!Number.isInteger(o.giveCash)||!Number.isInteger(o.getCash)||o.giveCash<0||o.getCash<0)return'金額無效';
 if(!(o.give.length+o.get.length))return'至少要包含一塊土地';if(!o.give.length&&!o.giveCash||!o.get.length&&!o.getCash)return'雙方都要拿出東西';
 if(o.giveCash>a.cash)return'你的現金不足';if(o.getCash>b.cash)return'對方現金不足';
 for(const i of o.give)if(!s.lands[i]||s.lands[i].owner!==p||s.lands[i].mort)return'只能交易自己未抵押的土地';
 for(const i of o.get)if(!s.lands[i]||s.lands[i].owner!==o.to||s.lands[i].mort)return'對方的土地抵押中或已易主';return''};
const A={
 roll(s,p){if(s.phase!=='roll')no('現在不能擲骰子');const x=s.players[p],d=[1+Math.floor(rnd(s)*6),1+Math.floor(rnd(s)*6)];let n=d[0]+d[1];const special=!x.jail&&(x.jam||x.fixed);
  if(special){n=x.jam?1:x.fixed;if(x.jam)x.jam--;x.fixed=0}const dbl=!special&&d[0]===d[1];if(special&&n>1){d[0]=Math.min(6,Math.ceil(n/2));d[1]=n-d[0]}else if(special){d[0]=1;d[1]=1}
  s.dice=d;s.extra=false;gain(s,p,n);emit({t:'dice',p,d,n,special:!!special});if(special&&n===1)emit({t:'note',p,m:'塞在車陣裡，只前進 1 步'});
  if(x.jail){if(dbl){x.jail=0;emit({t:'note',p,m:'擲出雙重點數，提前出獄！'})}else{x.jail--;emit({t:'note',p,m:x.jail?'沒有擲出雙重，繼續反省':'刑期屆滿，下回合恢復自由'});s.phase='act';return}}
  else if(dbl){if(++s.doubles===3){emit({t:'note',p,m:'連續三次雙重，超速被攔！'});toJail(s,p);return}s.extra=true}
  const j=job(x);if(dbl&&j.overtime){x.stats.bonus+=j.overtime;money(s,p,j.overtime,'輪班加班費')}
  walk(s,p,n);if(!special&&j.oncall&&n<=4)charge(s,p,j.oncall,null,'半夜被叫回廠');land(s,p)},
 payBail(s,p){const x=s.players[p];if(s.phase!=='roll'||!x.jail)no('你沒有在坐牢');if(x.cash<E.BAIL)no('現金不足以交保');x.jail=0;money(s,p,-E.BAIL,'交保')},
 useJailCard(s,p){const x=s.players[p];if(s.phase!=='roll'||!x.jail||!x.items.jailFree)no('無法使用出獄券');x.items.jailFree--;x.jail=0;emit({t:'note',p,m:'律師同學出馬，恢復自由'})},
 buy(s,p,a){if(s.phase!=='buy')no('現在不能購買');const x=s.players[p],i=x.pos,c=B[i],h=a.house?1:0;if(h&&!c.build)no('車站不能蓋房子');
  const v=E.price(s,i,p)+(h?E.buildCost(s,i,p,1):0);if(x.cash<v)no('現金不足');if(x.items.half)x.items.half--;
  money(s,p,-v,`購買${c.name}`);s.lands[i].owner=p;s.lands[i].level=h;if(h){s.built.push(i);x.stats.built++}emit({t:'buy',p,i,h});log(s,`${x.name} 以 ${v.toLocaleString()} 買下${c.name}${h?'（含成屋）':''}。`);
  if(E.hasSet(s,i)){emit({t:'set',p,g:c.group});log(s,`${x.name} 收齊「${ZK.GROUPS[c.group].name}」！`)}after(s)},
 skipBuy(s){if(s.phase!=='buy')no('沒有待決定的土地');after(s)},
 lotto(s,p,a){if(s.phase!=='lotto')no('你不在彩券行');if(!Number.isInteger(a.n)||a.n<1||a.n>12)no('號碼要在 1 到 12 之間');if(s.players[p].cash<E.TICKET)no('現金不足');money(s,p,-E.TICKET,'樂透彩券');s.pool+=E.TICKET;(s.tickets[p]=s.tickets[p]||[]).push(a.n);log(s,`${s.players[p].name} 買了 ${a.n} 號彩券。`);after(s)},
 skipLotto(s){if(s.phase!=='lotto')no('你不在彩券行');after(s)},
 shop(s,p,a){const x=s.players[p];if(!Object.hasOwn(ZK.ITEMS,a.k))no('沒有這個道具');const v=E.itemPrice(s,p,a.k);if(x.bag.length>=ZK.BAG)no('道具欄已滿');if(x.pts<v)no('點券不足');if(x.bought>=3)no('每回合最多買 3 張');x.bought++;x.pts-=v;x.bag.push(a.k);log(s,`${x.name} 買了一張道具卡。`)},
 item(s,p,a){const x=s.players[p],k=a.k,it=x.bag.indexOf(k);if(it<0||!Object.hasOwn(ZK.ITEMS,k))no('你沒有這張道具');if(x.used>=E.USES)no(`每回合最多使用 ${E.USES} 張道具`);if(!['roll','act'].includes(s.phase))no('請先完成目前的決定');const T=E.targets(s,p,k),t=ZK.ITEMS[k].need?a.t:0;if(!T.includes(t))no(T.length?'目標無效':'現在沒有可用的目標');
  x.bag.splice(it,1);x.used++;const here=x.pos,foe=ZK.ITEMS[k].need==='player'?s.players[t]:null;emit({t:'use',p,k,to:foe?foe.id:null,i:['tile','lot','mine'].includes(ZK.ITEMS[k].need)?t:null});log(s,`${x.name} 使用${ZK.ITEMS[k].name}${foe?`，目標是 ${foe.name}`:''}。`);
  switch(k){case'step':x.fixed=t;break;case'fence':case'pit':s.objs[t]={k};emit({t:'obj',i:t});break;case'jam':foe.jam=2;break;case'over':foe.skip=1;break;
  case'audit':charge(s,foe.id,r100((foe.cash+foe.deposit)*.12),null,'國稅局查稅');break;
  case'digger':s.lands[t].level--;emit({t:'smash',i:t});break;
  case'buyout':{const v=E.buyoutPrice(s,here),o=s.lands[here].owner;money(s,p,-v,`收購${B[here].name}`);money(s,o,v,`${B[here].name}被收購`);s.lands[here].owner=p;emit({t:'sold',p:o,i:here});break}
  case'swap':{const o=s.lands[here].owner;s.lands[here].owner=p;s.lands[t].owner=o;emit({t:'sold',p:o,i:here});break}
  case'hype':s.buffs.push({scope:'group',key:B[t].group,x:2,left:3});break;
  case'robot':for(let d=1;d<=12;d++){const i=E.ahead(here,d),o=s.objs[i];if(o&&(o.k!=='god'||!ZK.GODS[o.g].good)){delete s.objs[i];emit({t:'obj',i})}}break;
  case'pray':giveGod(s,p,pick(s,Object.keys(ZK.GODS).filter(g=>ZK.GODS[g].good)));break;
  case'share':{const L=s.players.filter(q=>q.alive),sum=L.reduce((q,w)=>q+w.cash,0),each=Math.floor(sum/L.length);let rest=sum-each*L.length;for(const q of L){money(s,q.id,each+(rest-->0?1:0)-q.cash,'均富宣言')}}}
  if((k==='buyout'||k==='swap')&&E.hasSet(s,here))emit({t:'set',p,g:B[here].group})},
 travel(s,p,a){if(s.phase!=='travel')no('你不在交流道');const x=s.players[p],i=a.to;if(!B[i]||i===x.pos)no('目的地無效');if(!x.car){if(x.cash<E.TOLL)no('現金不足');money(s,p,-E.TOLL,'國道通行與油資')}walkTo(s,p,i);land(s,p)},
 skipTravel(s){if(s.phase!=='travel')no('你不在交流道');after(s)},
 build(s,p,a){const i=a.i,x=s.players[p],w=E.canBuild(s,i,p);if(w)no(w);const v=x.items.freeBuild?0:E.buildCost(s,i,p);if(x.cash<v)no('現金不足');if(!v)x.items.freeBuild--;
  money(s,p,-v,`建設${B[i].name}`);s.lands[i].level++;s.built.push(i);x.stats.built++;emit({t:'build',p,i,lv:s.lands[i].level});log(s,`${x.name} 將${B[i].name}升級為${ZK.LEVELS[s.lands[i].level]}。`)},
 downgrade(s,p,a){const l=own(s,p,a.i);if(l.mort)no('抵押中不能拆售');if(!l.level)no('這裡沒有建築');const b=E.buildingValue(s,a.i);l.level--;money(s,p,r100((b-E.buildingValue(s,a.i))*.5),`拆售${B[a.i].name}建築`);emit({t:'sold',p,i:a.i});trimLoan(s,p)},
 sell(s,p,a){const l=own(s,p,a.i);if(l.mort&&E.sellPrice(s,a.i,p)<=E.redeemCost(s,a.i))no('賣價不足以清償抵押');sellLand(s,p,a.i)},
 mortgage(s,p,a){if(own(s,p,a.i).mort)no('已經抵押');mortgage(s,p,a.i)},
 redeem(s,p,a){const l=own(s,p,a.i),v=E.redeemCost(s,a.i);if(!l.mort)no('沒有抵押');if(s.players[p].cash<v)no('現金不足');l.mort=0;money(s,p,-v,`贖回${B[a.i].name}`);log(s,`${s.players[p].name} 贖回${B[a.i].name}。`)},
 deposit(s,p,a){amt(a.n);if(s.players[p].cash<a.n)no('現金不足');s.players[p].deposit+=a.n;money(s,p,-a.n,'存款')},
 withdraw(s,p,a){amt(a.n);if(s.players[p].deposit<a.n)no('存款不足');s.players[p].deposit-=a.n;money(s,p,a.n,'提款')},
 borrow(s,p,a){amt(a.n);if(s.players[p].loan+a.n>E.creditLimit(s,p))no('超過貸款額度');borrow(s,p,a.n)},
 repay(s,p,a){amt(a.n);const x=s.players[p];if(a.n>x.loan)no('超過貸款餘額');if(x.cash<a.n)no('現金不足');x.loan-=a.n;money(s,p,-a.n,'償還貸款')},
 invest(s,p,a){amt(a.n);if(!E.FUNDS[a.k])no('沒有這檔基金');const x=s.players[p],v=Math.round(a.n*s.fund[a.k]*1.01);if(x.cash<v)no('現金不足');x.shares[a.k]+=a.n;x.cost[a.k]+=v;money(s,p,-v,`買進${E.FUNDS[a.k]}`)},
 divest(s,p,a){amt(a.n);if(!E.FUNDS[a.k]||s.players[p].shares[a.k]<a.n)no('持有股數不足');sellShares(s,p,a.k,a.n)},
 family(s,p,a){const x=s.players[p],f=ZK.fam(a.id,x.job),j=job(x);if(!f)no('沒有這個項目');if(x.familyDone)no('每回合只能安排一項家庭消費');if(f.needCar&&!x.car)no('你還沒有車');if(f.car&&x.car)no('車庫只有一個車位');
  const h=E.landsOf(s,p).filter(i=>s.lands[i].level).sort((m,n)=>E.landValue(s,n)-E.landValue(s,m))[0];if(f.needHouse&&h===undefined)no('你還沒有房子可以裝潢');if(x.cash<f.cost)no('現金不足');
  x.familyDone=true;money(s,p,-f.cost,f.name);x.stats.family+=f.cost;if(j.cashback)money(s,p,r100(f.cost*j.cashback),'竹科太太消費回饋');
  if(f.mall)x.stats.mall+=f.cost;if(f.asset)x.lux+=f.asset;if(f.edu)x.edu+=f.edu;if(f.car)x.car=f.car;if(f.id==='service')x.serviced=1;if(f.id==='fee')x.feePaid=1;
  if(f.id==='deco'){s.lands[h].mul=clampMul(s.lands[h].mul*1.1);emit({t:'note',p,m:`${B[h].name}裝潢完成，增值 10%`})}happy(s,p,f.happy);log(s,`${x.name} 花 ${f.cost.toLocaleString()} 在${f.name}。`)},
 trade(s,p,a){const x=s.players[p],o={from:p,to:a.to,give:a.give,get:a.get,giveCash:a.giveCash,getCash:a.getCash},w=E.validTrade(s,p,o);if(w)no(w);if(x.trades>=3)no('每回合最多提出 3 次交易');x.trades++;x.offerRound=s.round;s.trade=o;emit({t:'offer',...o})},
 respond(s,p,a){const o=s.trade;if(!o)no('沒有待回覆的交易');s.trade=null;const f=s.players[o.from],t=s.players[o.to];
  if(!a.accept||E.validTrade(s,o.from,o)){emit({t:'tradeEnd',ok:false,...o});log(s,`${t.name} 婉拒了 ${f.name} 的交易。`);return}
  for(const i of o.give)s.lands[i].owner=o.to;for(const i of o.get)s.lands[i].owner=o.from;
  if(o.giveCash){money(s,o.from,-o.giveCash,'土地交易');money(s,o.to,o.giveCash,'土地交易')}if(o.getCash){money(s,o.to,-o.getCash,'土地交易');money(s,o.from,o.getCash,'土地交易')}
  emit({t:'tradeEnd',ok:true,...o});log(s,`${f.name} 與 ${t.name} 完成交易：${[...o.give,...o.get].map(i=>B[i].short).join('、')}。`);
  for(const i of [...o.give,...o.get])if(E.hasSet(s,i)){emit({t:'set',p:s.lands[i].owner,g:B[i].group});break}},
 payDebt(s,p){const d=s.debts[0];if(!d)no('沒有欠款');if(s.players[p].cash<d.amt)no('現金還不夠');s.debts.shift();pay(s,p,d.amt,d.to,d.why);log(s,`${s.players[p].name} 付清 ${d.amt.toLocaleString()}（${d.why}）。`)},
 autoRaise(s,p){const d=s.debts[0];if(!d)no('沒有欠款');if(!E.canSurvive(s,p,d.amt))no('變賣所有資產也不夠，只能宣告破產');raise(s,p,d.amt);A.payDebt(s,p)},
 bankrupt(s,p){const d=s.debts[0];if(!d)no('你還沒有走到這一步');if(E.canSurvive(s,p,d.amt))no('你還有資產可以變現，先試試籌款');bankrupt(s,p)},
 end(s){if(s.phase==='roll')no(s.extra?'擲出雙重點數，還要再擲一次':'請先擲骰子');if(s.phase!=='act')no('請先完成目前的決定');nextTurn(s)}};

E.dispatch=(s,p,a)=>{ev=[];
 if(s.over)return{ok:false,error:'遊戲已結束',events:[]};
 if(a.type==='concede'){finish(s,'concede');return{ok:true,events:ev}}
 try{for(const k of['i','n','t','to'])if(a[k]!==undefined&&a[k]!==null&&!Number.isInteger(a[k]))no('參數錯誤');if(p!==E.actor(s))no('還沒輪到你');const f=Object.hasOwn(A,a.type)&&A[a.type];if(!f)no('未知動作');
  if(s.debts.length){if(!IN_DEBT.includes(a.type))no('請先處理欠款')}
  else if(s.trade){if(a.type!=='respond')no('請先回覆交易')}
  else if(['payDebt','autoRaise','bankrupt','respond'].includes(a.type))no('現在不需要');
  f(s,p,a);if(!s.over)checkAch(s,false);
  // 欠款者若已非當前玩家回合且破產，輪到存活者
  if(!s.over&&!s.debts.length&&!E.cur(s).alive)nextTurn(s);
  crown(s,a.type);
  return{ok:true,events:ev}}
 catch(e){if(e&&e.rule)return{ok:false,error:e.rule,events:[]};throw e}};
E._raise=raise;
})();
