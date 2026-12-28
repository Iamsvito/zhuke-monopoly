/* 角色能力與學校格子：逐項核對金額。node test/roles.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),{filename:f});
const {Engine:E,BOARD:B,JOBS:J,IDX}=ZK;let n=0;
const eq=(got,want,m)=>{n++;if(got!==want)throw Error(`${m}：應該是 ${want}，結果是 ${got}`)};
const game=(...jobs)=>{const s=E.newGame({mode:'landlord',rounds:25,seed:11,players:jobs.map((job,i)=>({name:'P'+i,job}))});s.objs={};for(const p of s.players)p.pos=IDX.rest;return s};
const act=(s,p,a)=>{const r=E.dispatch(s,p,a);if(!r.ok)throw Error(a.type+'：'+r.error);return r.events};
/* 讓目前玩家剛好走到指定的格子（用遙控骰子的步數，不受亂數影響） */
const land=(s,id,steps=3)=>{const x=s.players[s.turn],i=IDX[id];x.pos=(i-steps+B.length)%B.length;x.fixed=steps;const c=s.players.map(p=>p.cash),ev=act(s,x.id,{type:'roll'});return{ev,d:s.players.map((p,k)=>p.cash-c[k])}};
const has=(ev,t)=>ev.some(e=>e.t===t);

// ---- 博愛國小 ----
{const s=game('kid','wife','eng','uni'),h=s.players[0].happy,r=land(s,'boai');eq(r.d.join(),'6000,-2000,-2000,-2000','國小生在博愛國小收紅包');eq(s.players[0].happy,h+6,'國小生幸福');eq(has(r.ev,'home'),true,'國小生回主場事件')}
{const s=game('kid','wife','eng','uni');Object.assign(s.players[2],{alive:false});const r=land(s,'boai');eq(r.d.join(),'4000,-2000,0,-2000','破產的人不用包紅包')}
{const s=game('uni','kid'),r=land(s,'boai');eq(r.d.join(),'3000,0','大學生當課輔老師');eq(s.players[0].edu,6,'大學生學力不變')}
{const s=game('wife','kid'),h=s.players[0].happy,r=land(s,'boai');eq(r.d.join(),'-1000,0','班親會繳班費');eq(s.players[0].edu,1,'班親會學力');eq(s.players[0].happy,h+6,'班親會幸福')}
// 有人付不出紅包：先進入周轉，付清後遊戲繼續
{const s=game('kid','wife');const w=s.players[1];w.stats.flow-=w.cash-500;w.cash=500;w.loan=0;s.lands[IDX.taipei].owner=1;land(s,'boai');eq(s.debts.length,1,'付不出紅包要周轉');eq(E.actor(s),1,'輪到欠錢的人處理');act(s,1,{type:'autoRaise'});eq(s.debts.length,0,'付清');eq(E.actor(s),0,'回到國小生的回合')}

// ---- 中央大學 ----
{const s=game('uni','kid'),r=land(s,'ncu');eq(r.d.join(),'6000,0','大學生領獎學金');eq(s.phase,'buy','還可以買下中央大學')}
{const s=game('uni','kid'),i=IDX.ncu;s.lands[i].owner=1;s.lands[i].level=3;const r=land(s,'ncu');eq(r.d.join(),'6000,0','大學生在自己學校免租金');eq(s.phase,'act','不用付租金就能繼續')}
{const s=game('uni','kid'),i=IDX.ncu;s.lands[i].owner=0;const r=land(s,'ncu');eq(r.d.join(),'6000,0','自己的地也領獎學金')}
{const s=game('wife','kid'),i=IDX.ncu;s.lands[i].owner=1;s.lands[i].level=1;const q=E.rent(s,i),r=land(s,'ncu');eq(r.d.join(),`${-q},${q}`,'其他人照付租金');eq(q>0,true,'租金大於零')}
eq(ZK.GROUPS.hcUni.lands.length,3,'大學學區三塊地');eq(B[IDX.ncu].city,'out','中央大學在外縣市');eq(B[IDX.nthu].city,'hc','清大仍在新竹');

// ---- 租金折扣 ----
for(const[job,k]of[['uni',.85],['kid',.7],['wife',1],['eng',1]]){const s=game(job,'wife'),i=IDX.taipei;s.lands[i].owner=1;s.lands[i].level=2;const full=E.rent(s,i),want=Math.round(full*k/100)*100,r=land(s,'taipei');eq(-r.d[0],want,J[job].name+'付租金');eq(r.d[1],want,'房東收到一樣的錢');eq(E.due(s,0,i),want,'畫面預估租金')}

// ---- 每圈結算 ----
{const s=game('uni'),it=Object.fromEntries(E.settleItems(s,0));eq(it['打工薪水']>0,true,'大學生打工薪水');eq(it['獎學金'],3000,'學力 6 的獎學金')}
{const s=game('kid','wife'),L=E.settleItems(s,0),it=Object.fromEntries(L);eq(it['零用錢'],8000,'國小生零用錢');eq(L.some(([k])=>k==='生活費'),false,'國小生沒有生活費')}

// ---- 貸款 ----
{const s=game('kid','uni','wife');for(const p of[0,1,2])s.lands[[IDX.taipei,IDX.tainan,IDX.taichung][p]].owner=p;eq(E.creditLimit(s,0),0,'國小生不能貸款');const r=E.dispatch(s,0,{type:'borrow',n:1000});eq(r.ok,false,'國小生借款會被拒絕');eq(E.creditLimit(s,1)<E.creditLimit(s,2),true,'大學生額度比較低');act(s,0,{type:'mortgage',i:IDX.taipei});eq(s.players[0].cash>J.kid.cash,true,'國小生可以抵押土地')}

// ---- 彩券行 ----
{const s=game('kid','wife'),h=s.players[0].happy,r=land(s,'lotto');eq(r.d.join(),'0,0','國小生不能買彩券');eq(s.phase,'act','國小生直接進行下一步');eq(s.players[0].happy,h+3,'棒棒糖');eq(E.dispatch(s,0,{type:'lotto',n:7}).ok,false,'硬要買也會被拒絕')}
{const s=game('uni','wife');land(s,'lotto');eq(s.phase,'lotto','大學生可以買彩券')}

// ---- 工程師 ----
{let a=0,b=0;for(let k=1;k<400&&!(a&&b);k++){const s=game('eng','wife');s.rng=k;const c=s.players[0].cash;const r=E.dispatch(s,0,{type:'roll'});const d=r.events.find(e=>e.t==='dice').d,first=r.events.filter(e=>e.t==='cash'&&e.p===0)[0]?.d;if(d[0]===d[1]&&d[0]>2&&!a){eq(first,4000,'雙重點數加班費');a=1}if(d[0]!==d[1]&&d[0]+d[1]<=4&&!b){eq(first,-3000,'半夜被叫回廠');b=1}void c}eq(a&&b,1,'兩種情況都有測到')}

// ---- 卡片換說法，效果不變 ----
for(const id in ZK.CARDS)for(const job in J){const c=ZK.face(id,job),o=ZK.CARDS[id];eq(JSON.stringify(c.fx),JSON.stringify(o.fx),id+' 效果');eq(!!c.title&&!!c.text,true,id+' 有文字');const sum=t=>(t.match(/\d[\d,]*\d{3}|\d+(?= ?%)/g)||[]).filter(x=>x!=='0').join();if(!/0%/.test(c.text))eq(sum(c.text),sum(o.text),`${id} ${J[job].name}版的數字`)}
for(const j in ZK.FAMILY_FACES)for(const id in ZK.FAMILY_FACES[j]){const a=ZK.FAMILY.find(f=>f.id===id),b=ZK.fam(id,j);eq(!!a,true,'家庭項目存在 '+id);for(const k in a)if(k!=='name'&&k!=='note')eq(b[k],a[k],id+' 效果不變');for(const w of a.note.match(/學力 \+\d|增值 \d+%|折舊 \d+%|交流道免費通行|保值一半/g)||[])eq(b.note.includes(w),true,id+' 說明有寫到效果')}
{const s=game('kid','uni');act(s,0,{type:'family',id:'cram'});eq(s.players[0].edu,1,'安親班加學力');eq(s.players[0].cash,J.kid.cash-5000,'安親班價錢');eq(s.log.at(-1).m.includes('安親班')||s.log.some(l=>l.m.includes('安親班')),true,'新聞用角色的說法')}
for(const j in ZK.FACES){eq(j in J,true,'角色存在');for(const id in ZK.FACES[j])eq(id in ZK.CARDS,true,'卡片存在')}
for(const j in J)for(const k of['rent','income','buy','build','jail','hit','lucky','broke'])eq(ZK.QUIPS[j][k].length>0,true,J[j].name+' 台詞 '+k);
for(const j in J)if(J[j].home){eq(ZK.QUIPS[j].home.length>0,true,'主場台詞');eq(J[j].home in IDX,true,'主場在地圖上')}
console.log('角色與學校',n,'項核對全部正確');
