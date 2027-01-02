#!/usr/bin/env node
/* 首富檢查：換人的時機、同分、籌錢中、破產、舊存檔、線上打包。用法：node test/lead.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');for(const f of['data/board','data/jobs','data/cards','data/items','engine','ai','online/room'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),{filename:f});
const{Engine:E,IDX,Online:N}=ZK;let n=0;const ok=(c,m)=>{n++;if(!c){console.error('不合格：'+m);process.exitCode=1}},lead=r=>r.events.filter(e=>e.t==='lead');
/* 開一局，讓每個人的現金等於指定的數字，其他資產都是 0 */
const game=(...cash)=>{const s=E.newGame({mode:'landlord',rounds:25,seed:3,players:cash.map((_,i)=>({name:'甲乙丙丁'[i],job:'office',ai:null}))});s.objs={};cash.forEach((c,i)=>{const x=s.players[i];x.stats.flow+=c-x.cash;x.cash=c});s.lead=E.richest(s);return s};
const turnEnd=s=>{s.phase='act';return E.dispatch(s,s.turn,{type:'end'})};
/* 開局：資金不同時最多的人就是首富；全部一樣就還沒有首富 */
{const s=E.newGame({mode:'landlord',rounds:25,seed:1,players:['wife','eng','invest'].map((job,i)=>({name:'P'+i,job}))});ok(s.lead===2,'開局資金最多的是投資客');const t=game(9e4,9e4);ok(t.lead===null,'同分時沒有首富');t.players[1].cash+=100;t.players[1].stats.flow+=100;const r=turnEnd(t),l=lead(r);ok(l.length===1&&l[0].p===1&&l[0].from===null&&!l[0].back,'分出高下才產生首富');ok(t.log.some(q=>q.m==='乙 成為竹北首富！'),'新聞：成為首富')}
/* 付租金讓第二名超車，事件放在最後；再被超回來時標記成「搶回」 */
{const s=game(1e5,98000);const i=IDX.taipei;s.lands[i].owner=1;s.lands[i].level=0;s.players[1].cash-=E.landValue(s,i);s.players[1].stats.flow-=E.landValue(s,i);ok(E.assets(s,1).total===98000,'總資產包含土地');s.players[0].pos=i-2;s.players[0].fixed=2;
 const r=E.dispatch(s,0,{type:'roll'}),l=lead(r);ok(r.events.some(e=>e.t==='rent'),'有付租金');ok(l.length===1&&l[0].p===1&&l[0].from===0&&!l[0].back,'付完租金就換人');ok(r.events.at(-1).t==='lead','換人事件在最後');ok(s.log.at(-1).m==='乙 超越 甲，成為竹北首富！','新聞寫出超越誰');
 s.players[0].cash+=9e4;s.players[0].stats.flow+=9e4;const q=turnEnd(s),m=lead(q);ok(m.length===1&&m[0].p===0&&m[0].back===true,'當過首富的人再超車是「搶回」');ok(q.events.findIndex(e=>e.t==='lead')<q.events.findIndex(e=>e.t==='turn'),'回合結束時，換人排在「輪到誰」之前');ok(s.log.some(x=>x.m==='甲 超越 乙，搶回竹北首富！'),'新聞寫搶回')}
/* 自己理財的動作先不算，回合結束才算 */
{const s=game(1e5,1e5-10);s.phase='act';const r=E.dispatch(s,0,{type:'invest',k:'tech',n:20});ok(r.ok&&!lead(r).length&&s.lead===0,'買基金的手續費當下不換人');ok(E.richest(s)===1,'實際上第二名已經比較多');const q=E.dispatch(s,0,{type:'end'});ok(lead(q).length===1&&s.lead===1,'回合結束才換人')}
/* 正好同分不換 */
{const s=game(1e5,9e4);s.players[1].cash+=1e4;s.players[1].stats.flow+=1e4;s.phase='act';s.players[1].god=null;const r=E.dispatch(s,0,{type:'end'});ok(E.assets(s,0).total===E.assets(s,1).total&&!lead(r).length&&s.lead===0,'同分時維持原本的首富')}
/* 籌錢中先不判斷，付清才換 */
{const s=game(3e4,29500);const i=IDX.guanxin,a=IDX.hualien;s.lands[a].owner=0;s.lands[i].owner=1;s.lands[i].level=3;s.lead=0;const pos=i-3;s.players[0].cash=100;s.players[0].stats.flow-=29900;s.players[0].deposit=0;s.lands[a].mul=3;s.lead=E.richest(s);const who=s.lead;s.players[0].pos=pos;s.players[0].fixed=3;const r=E.dispatch(s,0,{type:'roll'});ok(s.debts.length===1&&!lead(r).length&&s.lead===who,'欠錢還沒付清時不換人')}
/* 首富破產：新首富的事件不寫「超越誰」 */
{const s=game(5e4,4e4,3e4);s.lead=0;s.players[0].cash=10;s.players[0].stats.flow-=49990;s.debts=[{p:0,amt:9e5,to:null,why:'測試'}];const r=E.dispatch(s,0,{type:'bankrupt'}),l=lead(r);ok(r.ok&&l.length===1&&l[0].p===1&&l[0].from===null,'首富破產後由第二名接手');ok(s.log.some(x=>x.m==='乙 成為竹北首富！'),'破產接手的新聞')}
/* 舊存檔讀進來直接補上，不會跳特效 */
{const s=game(1e5,8e4);delete s.lead;const t=E.migrate(JSON.parse(JSON.stringify(s)));ok(t.lead===0,'舊存檔補上首富');t.phase='act';ok(!lead(E.dispatch(t,0,{type:'end'})).length,'補上之後不會誤觸發')}
/* 3.2 版以前的真實存檔也要補得上 */
{const F=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save-v2.json'),'utf8')),t=E.migrate(F.save);ok(t.v===3&&t.lead!==undefined&&t.lead===E.richest(t),'第 2 版存檔補上首富')}
/* 比賽結束時皇冠直接給贏家，不另外跳特效 */
{const s=game(5e4,9e4);s.round=s.maxRounds;s.turn=1;s.players[0].cash+=9e5;s.players[0].stats.flow+=9e5;s.lead=1;const r=turnEnd(s);ok(s.over&&s.lead===s.over.winner&&!lead(r).length,'結束時皇冠給贏家')}
/* 線上：打包再解開，首富還在；舊版房主沒有送也不會壞 */
{const s=game(1e5,8e4),k=N.pack(s);ok(N.unpack(k,null).lead===0,'線上帶得到首富');delete k.le;ok(N.unpack(k,null).lead===null,'舊版房主沒有這個欄位時當成沒有');ok(N.eventMs([{t:'lead'}])>=3000,'裁判有預留演出的時間')}
console.log(process.exitCode?'首富檢查沒過':`首富檢查通過：${n} 項`);
