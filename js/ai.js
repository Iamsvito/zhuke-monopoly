/* AI 決策：只讀 state，回傳一個動作；由外部交給引擎執行，AI 不能作弊改狀態。 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{},E=ZK.Engine,B=ZK.BOARD,N=B.length;
const AI=ZK.AI={rand:Math.random};
AI.NAMES={easy:'簡單',normal:'普通',hard:'困難'};
const W={2:1,3:2,4:3,5:4,6:5,7:6,8:5,9:4,10:3,11:2,12:1};
const setPremium=(s,g)=>ZK.GROUPS[g].lands.reduce((a,i)=>a+E.landValue(s,i),0)*.7;
/* 安全準備金：困難會逐格計算下一次擲骰可能付的租金 */
AI.reserve=(s,p,lv)=>{if(lv==='easy')return 4000;let exp=0,max=0;const pos=s.players[p].pos;
 for(const d in W){const l=s.lands[(pos+ +d)%N];if(l&&l.owner!==null&&l.owner!==p){const r=E.due(s,p,(pos+ +d)%N);exp+=r*W[d]/36;max=Math.max(max,r)}}
 let top=0;for(const i of ZK.OWNABLE){const l=s.lands[i];if(l.owner!==null&&l.owner!==p)top=Math.max(top,E.due(s,p,i))}
 return lv==='hard'?Math.round(2500+exp*.8+max*.15):Math.round(12000+top*.4)};
/* 一塊地對玩家的吸引力：租金報酬 + 增值 + 湊地段 + 阻擋對手 */
AI.appeal=(s,p,i)=>{const c=B[i];let v=1+(c.city==='zb'?.15:c.city==='hc'?.1:0);if(!c.group)return s.lands[ZK.IDX[c.id==='hsr'?'tra':'hsr']].owner===p?1.6:1.05;
 v+=(ZK.TIERS[c.tier].growth-.006)*12;const g=ZK.GROUPS[c.group].lands.filter(k=>k!==i);const mine=g.filter(k=>s.lands[k].owner===p).length;v+=mine/g.length*.5;if(mine===g.length)v+=.6;
 const o=s.lands[g[0]].owner;if(o!==null&&o!==p&&g.every(k=>s.lands[k].owner===o))v+=.4;return v};
AI.evalTrade=(s,p,o)=>{const other=o.from===p?o.to:o.from,sideIn=o.from===p?o.get:o.give,sideOut=o.from===p?o.give:o.get,cash=o.from===p?o.getCash-o.giveCash:o.giveCash-o.getCash;
 const val=(i)=>(E.landValue(s,i)+E.buildingValue(s,i))*1.1;let g=cash;for(const i of sideIn)g+=val(i);for(const i of sideOut)g-=val(i);
 const ow=i=>sideIn.includes(i)?p:sideOut.includes(i)?other:s.lands[i].owner;
 for(const k in ZK.GROUPS){const L=ZK.GROUPS[k].lands,pr=setPremium(s,k);const was=q=>L.every(i=>s.lands[i].owner===q),now=q=>L.every(i=>ow(i)===q);
  g+=(now(p)-was(p))*pr-(now(other)-was(other))*pr*.45}return g};
function bestBuild(s,p){let b=null;for(const i of E.landsOf(s,p)){if(E.canBuild(s,i,p))continue;const c=E.buildCost(s,i,p),g=E.rent(s,i,s.lands[i].level+1)-E.rent(s,i);const roi=g/c;if(!b||roi>b.roi)b={i,c,roi}}return b}
function propose(s,p,lv){const x=s.players[p];if(x.trades||s.round-x.offerRound<(lv==='hard'?3:5))return null;const keep=AI.reserve(s,p,lv);let best=null;
 for(const k in ZK.GROUPS){const L=ZK.GROUPS[k].lands,miss=L.filter(i=>s.lands[i].owner!==p);if(miss.length!==1||miss.length===L.length)continue;const i=miss[0],o=s.lands[i].owner;if(o===null||s.lands[i].mort)continue;
  const base=E.landValue(s,i)+E.buildingValue(s,i);const tries=[1.35,1.7,2.1].map(m=>({from:p,to:o,give:[],get:[i],giveCash:Math.round(base*m/100)*100,getCash:0}));
  for(const j of E.landsOf(s,p))if(!s.lands[j].mort&&!E.hasSet(s,j)&&B[j].group!==k)tries.push({from:p,to:o,give:[j],get:[i],giveCash:Math.max(0,Math.round((base*1.25-E.landValue(s,j)-E.buildingValue(s,j))/100)*100),getCash:0});
  for(const t of tries){if(t.giveCash>x.cash-keep||E.validTrade(s,p,t))continue;const mine=AI.evalTrade(s,p,t);if(mine<=0)continue;const his=AI.evalTrade(s,o,t);if(his<base*.05)continue;if(!best||mine>best.m)best={m:mine,t}}}
 return best&&{type:'trade',to:best.t.to,give:best.t.give,get:best.t.get,giveCash:best.t.giveCash,getCash:0}}

/* 道具：挑一張現在用最划算的；沒有就回傳 null */
function useItem(s,p,lv){const x=s.players[p];if(x.used>=E.USES||!x.bag.length)return null;if(lv==='easy'&&AI.rand()<.75)return null;
 const foes=s.players.filter(q=>q.alive&&q.id!==p).sort((a,b)=>E.assets(s,b.id).total-E.assets(s,a.id).total),top=foes[0],T=k=>x.bag.includes(k)?E.targets(s,p,k):[],go=(k,t)=>({type:'item',k,...(t===undefined?{}:{t})}),val=i=>E.landValue(s,i)+E.buildingValue(s,i);
 if(x.god&&!ZK.GODS[x.god.k].good&&T('pray').length)return go('pray');
 if(s.phase==='roll'){let t=T('step');if(t.length){let b=null;for(const n of t){const i=E.ahead(x.pos,n),c=B[i],l=s.lands[i];let v=0;if(l){if(l.owner===null)v=x.cash>E.price(s,i,p)*1.2?AI.appeal(s,p,i)*c.price/20000:0;else if(l.owner!==p)v=-E.due(s,p,i)/6000;else v=.3}else v={police:-3,tax:-2,prize:1.4,rest:.8,shop:.8,go:1.2,road:1,school:.5}[c.type]||.3;const me=ZK.JOBS[x.job];if(me.home===c.id)v+=c.type==='school'?E.PRAISE*foes.length/5000:me.grant/6000;const o=s.objs[i];if(o)v+=o.k==='pit'?-2:o.k==='god'?(ZK.GODS[o.g].good?1:-1):0;if(!b||v>b.v)b={n,v}}
   const danger=AI.reserve(s,p,'hard')>x.cash*.5;if(b.v>(danger?.8:2.2))return go('step',b.n)}
  if(T('robot').length){for(let d=1;d<=12;d++){const o=s.objs[E.ahead(x.pos,d)];if(o&&(o.k==='pit'||o.k==='god'&&!ZK.GODS[o.g].good))return go('robot')}}
  return null}
 let t=T('buyout');if(t.length){const i=t[0];if(x.cash-E.buyoutPrice(s,i)>AI.reserve(s,p,lv)*.8&&AI.appeal(s,p,i)>1.35)return go('buyout',i)}
 t=T('swap');if(t.length){const w=t.filter(i=>!E.hasSet(s,i)).sort((a,b)=>val(a)-val(b))[0];if(w!==undefined&&val(x.pos)>val(w)*1.5+6000)return go('swap',w)}
 t=T('digger');if(t.length){const w=t.sort((a,b)=>E.rent(s,b)-E.rent(s,a))[0];if(E.rent(s,w)>5000)return go('digger',w)}
 t=T('hype');if(t.length){const f=i=>ZK.GROUPS[B[i].group].lands.reduce((a,k)=>a+(s.lands[k].owner===p?E.rent(s,k):0),0),w=t.sort((a,b)=>f(b)-f(a))[0];if(f(w)>9000)return go('hype',w)}
 if(T('share').length){const avg=s.players.filter(q=>q.alive).reduce((a,q,_,L)=>a+q.cash/L.length,0);if(avg>x.cash+15000)return go('share')}
 if(T('audit').length&&top.cash+top.deposit>50000)return go('audit',top.id);
 for(const k of['jam','over'])if(T(k).includes(top.id)&&s.round>3)return go(k,top.id);
 for(const k of['pit','fence']){t=T(k);if(!t.length)continue;let w=null;for(const i of t){const d=(i-x.pos+N)%N;if(d<=12)continue;const l=s.lands[i],mine=l&&l.owner===p;const near=foes.filter(q=>{const g=(i-q.pos+N)%N;return g>2&&g<11}).length;const v=k==='fence'?(mine?E.rent(s,i)*near:0):near*3000;if(v>2500&&(!w||v>w.v))w={i,v}}if(w)return go(k,w.i)}
 return null}
function shopItem(s,p,lv){const x=s.players[p];if(lv==='easy'||x.bought||x.bag.length>=5)return null;const at=B[x.pos].type==='shop';if(!at&&x.pts<140)return null;const want=['buyout','digger','swap','step','pray','audit','jam','hype','pit','over','fence'].filter(k=>!x.bag.includes(k)&&E.itemPrice(s,p,k)<=x.pts);return want.length?{type:'shop',k:want[Math.floor(AI.rand()*Math.min(4,want.length))]}:null}

AI.decide=s=>{const p=E.actor(s),x=s.players[p],lv=x.ai||'normal';
 if(s.debts.length)return{type:E.canSurvive(s,p,s.debts[0].amt)?'autoRaise':'bankrupt'};
 if(s.trade){const g=AI.evalTrade(s,p,s.trade),scale=[...s.trade.give,...s.trade.get].reduce((a,i)=>a+E.landValue(s,i),0);
  const broke=s.trade.getCash>x.cash-AI.reserve(s,p,lv)*.5;return{type:'respond',accept:!broke&&g>scale*(lv==='hard'?.06:lv==='normal'?.02:-.08)}}
 const keep=AI.reserve(s,p,lv),liquid=x.cash+x.deposit;
 if(s.phase==='roll'){
  if(x.jail){const free=ZK.OWNABLE.filter(i=>s.lands[i].owner===null).length,danger=keep>x.cash*.6;
   if(x.items.jailFree&&!danger)return{type:'useJailCard'};if(free>8&&!danger&&x.cash>E.BAIL+keep*.6)return{type:'payBail'}}
  return useItem(s,p,lv)||{type:'roll'}}
 if(s.phase==='lotto')return x.cash>keep+E.TICKET*3?{type:'lotto',n:1+Math.floor(AI.rand()*12)}:{type:'skipLotto'};
 if(s.phase==='buy'){const i=x.pos,c=E.price(s,i,p),a=lv==='easy'?1:AI.appeal(s,p,i),k=keep*(a>1.7?.35:a>1.35?.65:1);
  if(liquid-c>=k||(lv==='easy'&&liquid>c*1.3)){if(x.cash<c)return{type:'withdraw',n:Math.min(x.deposit,c-x.cash+6000)};const h=B[i].build?E.buildCost(s,i,p,1):0;return{type:'buy',house:!!h&&x.cash-c-h>=keep*1.4+(lv==='easy'?30000:lv==='hard'?5000:12000)}}
  if(lv==='hard'&&a>1.7){const need=Math.ceil((c+3000-x.cash)/100)*100;if(need>0&&need<=E.creditLimit(s,p)-x.loan&&x.loan<20000)return{type:'borrow',n:need}}
  return{type:'skipBuy'}}
 if(s.phase==='travel'){if(lv==='easy')return{type:'skipTravel'};let b=null;for(const i of ZK.OWNABLE)if(s.lands[i].owner===null){const c=E.price(s,i,p);if(x.cash-c-E.TOLL<keep*.7)continue;const v=AI.appeal(s,p,i)*c;if(!b||v>b.v)b={i,v}}
  if(b)return{type:'travel',to:b.i};const go=0;return x.cash>8000&&E.settleItems(s,p).reduce((a,q)=>a+q[1],0)>5000?{type:'travel',to:go}:{type:'skipTravel'}}
 const u=useItem(s,p,lv)||shopItem(s,p,lv);if(u)return u;
 // act：建設 → 家庭 → 還債 → 交易 → 投資 → 結束
 const b=bestBuild(s,p);
 if(b){if(x.items.freeBuild)return{type:'build',i:b.i};if(lv==='easy'?x.cash>b.c*3&&AI.rand()<.6:liquid-b.c>=keep*(lv==='hard'?.6:b.roi>.4?1:1.25)){if(x.cash<b.c)return{type:'withdraw',n:Math.min(x.deposit,b.c-x.cash+6000)};return{type:'build',i:b.i}}}
 if(!x.familyDone){if(lv==='easy'){if(AI.rand()<.12&&x.cash>15000)return{type:'family',id:'dine'}}
  else if(x.happy<(lv==='hard'?38:45)&&x.cash>keep+4000){const f=ZK.FAMILY.filter(f=>!f.needCar&&!f.needHouse&&!f.car&&f.cost<Math.max(5000,(x.cash-keep)*.25)).sort((m,n)=>(n.happy+(n.edu||0)*3)/n.cost**.8-(m.happy+(m.edu||0)*3)/m.cost**.8)[0];if(f)return{type:'family',id:f.id}}}
 if(x.loan>0&&x.cash>keep*1.3+2000)return{type:'repay',n:Math.min(x.loan,Math.floor(x.cash-keep*1.3))};
 if(lv!=='easy'){const m=E.landsOf(s,p).filter(i=>s.lands[i].mort).sort((i,j)=>B[j].price-B[i].price).find(i=>x.cash-E.redeemCost(s,i)>keep*1.2);if(m!==undefined)return{type:'redeem',i:m};
  const t=propose(s,p,lv);if(t)return t;
  const bad=s.econ.phase==='winter'||s.econ.phase==='slow';if(lv==='hard'&&bad&&x.shares.tech>0)return{type:'divest',k:'tech',n:x.shares.tech};
  const spare=x.cash-keep*1.8-25000;if(spare>5000){if(lv==='hard'&&s.econ.phase==='boom'){const n=Math.floor(spare*.5/(s.fund.tech*1.01));if(n>20)return{type:'invest',k:'tech',n}}else return{type:'deposit',n:Math.floor(spare*.6)}}}
 return{type:'end'}};
})();
