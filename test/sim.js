/* 自動對局測試：node test/sim.js [場數] */
const fs=require('fs'),path=require('path'),vm=require('vm');
for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),{filename:f});
const {Engine:E,AI}=ZK,n=+process.argv[2]||200,jobs=Object.keys(ZK.JOBS),assert=(c,m)=>{if(!c)throw Error(m)};
assert(ZK.BOARD.length===54,'54 格');assert(ZK.OWNABLE.length===41,'41 塊');assert(Object.keys(ZK.CARDS).length>=40,'卡片');
let seed=7;const R=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};AI.rand=R;
function check(s){for(const x of s.players){assert(Number.isInteger(x.cash)&&x.cash>=0,'現金異常 '+x.cash);assert(x.cash===x.stats.startCash+x.stats.flow,'帳目不符');assert(x.deposit>=0&&x.loan>=0&&Number.isInteger(x.deposit)&&Number.isInteger(x.loan),'銀行異常');assert(x.pts>=0&&x.bag.length<=ZK.BAG,'道具欄');for(const k in x.shares)assert(x.shares[k]>=0,'股數')}
 for(const i in s.lands){const l=s.lands[i];assert(l.level>=0&&l.level<=5&&l.mul>0,'土地');if(l.owner!==null)assert(s.players[l.owner].alive,'死人有地');else assert(!l.level&&!l.mort,'無主地殘留')}}
const res={};
for(const mode of['classic','landlord'])for(const np of[2,3,4]){const win={},cnt={},wl={},cl={};let rounds=[],bk=0,cap=0,leads=0,acts={},seen=new Set(),cities=0;
 for(let g=0;g<n;g++){const lv=['easy','normal','hard'];const ps=Array.from({length:np},(_,i)=>({name:'P'+i,job:jobs[Math.floor(R()*jobs.length)],ai:process.argv[3]||lv[Math.floor(R()*3)]}));
  let s=E.newGame({mode,rounds:25,players:ps,seed:Math.floor(R()*1e9)}),k=0;
  while(!s.over&&s.round<300){const p=E.actor(s),a=AI.decide(s);const was=s.lead,r=E.dispatch(s,p,a);assert(r.ok,`${a.type}: ${r.error}`);{const L=r.events.filter(e=>e.t==='lead');leads+=L.length;assert(L.length<=1&&(L.length?L[0].p===s.lead&&s.lead!==was:s.lead===was||s.lead===null||s.over&&s.lead===s.over.winner),'首富事件和狀態不一致');if(!s.over&&!s.debts.length&&['roll','end','item','respond','payDebt','bankrupt'].includes(a.type)){const t=E.richest(s);assert(t===null||t===s.lead,'首富不是總資產最高的人')}}acts[a.type]=(acts[a.type]||0)+1;for(const e of r.events)if(e.t==='card')seen.add(e.id);check(s);if(k++%50===0)s=JSON.parse(JSON.stringify(s));assert(k<60000,'卡死')}
  if(!s.over)cap++;else{const w=s.players[s.over.winner];win[w.job]=(win[w.job]||0)+1;wl[w.ai]=(wl[w.ai]||0)+1}
  for(const x of s.players){cnt[x.job]=(cnt[x.job]||0)+1;cl[x.ai]=(cl[x.ai]||0)+1;if(!x.alive)bk++}rounds.push(s.round)}
 rounds.sort((a,b)=>a-b);const pc=(a,b)=>Object.fromEntries(Object.keys(b).map(k=>[k,Math.round((a[k]||0)/b[k]*100)]));
 console.log(mode,np+'人','回合中位',rounds[n>>1],'p90',rounds[Math.floor(n*.9)],'未結束',cap,'破產',bk,'首富平均換',(leads/n).toFixed(1)+' 次','卡片',seen.size,'\n  職業勝率%',JSON.stringify(pc(win,cnt)),'難度勝率%',JSON.stringify(pc(wl,cl)),np===4?'\n  '+JSON.stringify(acts):'')}
