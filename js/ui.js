/* 畫面與流程：主選單、設定、棋盤、動畫播放、回合推進 */
(()=>{const ZK=globalThis.ZK,E=ZK.Engine,B=ZK.BOARD,Art=ZK.Art,Snd=ZK.Sound,Mu=ZK.Music,Store=ZK.Store,UI=ZK.UI,{$,btn,on,fmt,sg}=UI,app=$('#app');
let promptD=null,gid=0,busy=false,running=false,ses=null,snoozed=false;UI.s=null;UI.sel=null;UI.paused=false;UI.prefs=Store.prefs();
/* 線上對局：動畫不慢於 1 倍，落後時自動加快追上 */
const spd=()=>UI.online?Math.max(1,UI.prefs.speed)*(UI.online.q.length>1?2.5:1):UI.prefs.speed;
const sleep=ms=>new Promise(r=>setTimeout(r,ms/spd())),wait=ms=>new Promise(r=>setTimeout(r,ms));
const cashTxt=n=>innerWidth<=620?Math.round(n).toLocaleString('en-US'):fmt(n);
const S3=ZK.Scene,is3=()=>!!S3&&UI.prefs.d3&&S3.ok!==false;
UI.applyPrefs=()=>{Snd.sfx=UI.prefs.sfx;UI.bgm();if(UI.s&&$('.mid')){setView();paint();follow()}};
if(S3)S3.lost=()=>{if(UI.s&&$('.game')){UI.toast('立體畫面中斷，已切換成平面棋盤');UI.applyPrefs()}};
/* 立體 / 平面切換；瀏覽器不支援 WebGL 時自動留在平面棋盤 */
function setView(){const g=$('.game');let on=is3();if(on&&!g.classList.contains('v3')){g.classList.add('v3');on=S3.mount($('.mid'),UI.s,{view:V,pick,over:UI.prefs.over})}if(!on){if(g.classList.contains('v3'))S3.unmount();g.classList.remove('v3')}zoom()}
UI.toast=m=>{const T=$('#toast');[...T.children].filter(e=>e.textContent===m).forEach(e=>e.remove());while(T.children.length>2)T.firstChild.remove();const d=document.createElement('div');d.textContent=m;$('#toast').append(d);setTimeout(()=>d.remove(),2600)};
addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b||b.disabled)return;const h=b.dataset.h,f=UI.h[h[0]][+h.slice(1)];if(b.type!=='checkbox')Snd.play('click');f&&f(e)});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(UI.stack.length){const x=$('#layer .dlg>header button');x&&x.click()}else if(UI.s&&$('.game'))UI.pauseDlg()}
 if(e.code==='Space'&&!UI.stack.length&&(document.activeElement===document.body||document.activeElement.classList.contains('dlg'))){const g=$('#go');if(g&&!g.disabled){e.preventDefault();g.click()}}});

/* ---- 背景音樂 ---- */
/* 音樂跟著「我」走：線上是自己；單機是真人，電腦走的時候不換歌；同機多人時誰走到哪裡就換哪裡的歌。
   ear 是跟著誰，here 是他停在哪一格（到站才更新，路過不換歌），fin 是已經在結算。自己出局或觀戰時，固定跟著一位還在場上的人 */
let ear=null,here=0,fin=false,due=false,said=null;
const mine=p=>{const q=UI.s.players[p];return!!q&&q.alive&&(UI.online?p===UI.online.player():!q.ai)};
const hear=p=>{const L=UI.s.players,any=L.some(q=>mine(q.id)),ok=i=>any?mine(i):!!L[i]&&L[i].alive;if(p!=null&&mine(p))ear=p;if(!ok(ear))ear=ok(UI.s.turn)?UI.s.turn:(L.find(q=>ok(q.id))||L[0]).id;here=V.pos[ear];UI.bgm()};
/* 線上的客人預設關閉，因為一家人常常在同一個客廳，房主那台有聲音就夠了 */
const volKey=()=>UI.online&&UI.online.room&&!UI.online.host()?'bgmG':'bgm';
UI.vol=()=>UI.prefs[volKey()];
UI.setVol=v=>{const P=UI.prefs,k=volKey();if(P[k])P.was=P[k];P[k]=v;Store.setPrefs(P);UI.bgm();if(UI.s&&$('#top'))panels()};
UI.bgm=()=>{if(due)return;due=true;queueMicrotask(()=>{due=false;const d=UI.stack.map(q=>q.bgm&&q.bgm()).filter(Boolean).pop();Mu.level(UI.vol());Mu.go(d||(!UI.s||!$('.game')?'menu':fin?'win':ZK.TUNE_AT[B[here].id]))})};
Mu.onplay=k=>{const g=$('.game');if(!g||Mu.solo||k===said)return;said=k;g.querySelectorAll('.np').forEach(e=>e.remove());const d=document.createElement('div');d.className='np';d.textContent='♪ '+ZK.TUNES[k].name;g.append(d);setTimeout(()=>d.remove(),3800)};
const muBtn=()=>{const v=UI.vol();return`<button type="button" class="mu" aria-label="背景音樂" aria-pressed="${v>0}" title="背景音樂：${v?'開':'關'}" data-h="${on('g',()=>UI.setVol(v?0:UI.prefs.was||2))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500V5.500l10-2.500v12.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="6.300" cy="17.800" rx="3.300" ry="2.600" fill="currentColor"/><ellipse cx="16.300" cy="15.800" rx="3.300" ry="2.600" fill="currentColor"/>${v?'':'<path d="M3 3l18 18" stroke="#c62828" stroke-width="3" stroke-linecap="round"/>'}</svg></button>`};

/* ---- 主選單與開局設定 ---- */
const leave=keep=>{if(!keep&&UI.online){const o=UI.online;UI.online=null;o.quit()}gid++;busy=running=false;promptD=null;UI.s=null;UI.aim=null;ear=said=null;fin=false;if(Mu.solo)Mu.preview(null);setTimeout(Mu.hush);S3&&S3.unmount();UI.stack=[];UI.paint();UI.paused=false;UI.h.g=[]};
UI.quitGame=()=>leave(true);
let demo;const attract=()=>{if(!is3())return;if(!demo){demo=E.newGame({mode:'classic',seed:7,players:['wife','eng','uni','kid'].map((job,i)=>({name:''+i,job,ai:'easy'}))});ZK.OWNABLE.forEach((i,k)=>{if(k%5!==2){demo.lands[i].owner=(k*7)%4;demo.lands[i].level=B[i].build?(k*3)%6:0}});demo.econ.phase='boom';demo.players.forEach((p,i)=>p.pos=['zbhome','hsr','ncu','nthu'].map(k=>ZK.IDX[k])[i])}
 const m=$('.menu');m.classList.add('v3');if(!S3.mount(m,demo,{orbit:true,view:{pos:demo.players.map(p=>p.pos)}}))m.classList.remove('v3')};
UI.menu=()=>{leave();const a=Store.load('auto');app.innerHTML=`<div class="menu">${Art.scene('boom')}<div class="in"><h1 class="logo">竹科太太大富翁<small>竹北置產人生</small></h1><div class="cast">${Object.keys(ZK.JOBS).map((j,i)=>Art.token(j,Art.COLORS[i%4])).join('')}</div><div class="mb">${a&&!a.s.over?btn('g',`繼續上一局（第 ${a.s.round} 輪）`,()=>UI.start(a.s),'y w'):''}${btn('g','單人對戰 AI',()=>setup('solo'),'r w')}${btn('g','同機多人',()=>setup('multi'),'b big2')}${btn('g','線上多人',()=>UI.onlineHome(),'g big2')}${btn('g','讀取存檔',()=>UI.saveDlg('load'))}${btn('g','遊戲規則',UI.rulesDlg)}${btn('g','遊戲設定',UI.settingsDlg,'w')}</div></div></div>`;attract()};
/* 預設四位剛好是一家人 */
const NAMES=['王太太','王工程師','王大寶','王小寶'],JK=Object.keys(ZK.JOBS);
let cfg;
function setup(kind){cfg={kind,n:4,mode:'landlord',rounds:25,cur:0,seats:NAMES.map((name,i)=>({name,ai:kind==='solo'&&i>0?'normal':null,job:ZK.CAST[i]}))};players()}
const keepNames=()=>cfg.seats.forEach((s,i)=>{const e=$('#nm'+i);if(e)s.name=e.value.replace(/[<>&"'`\\]/g,'').trim().slice(0,8)||NAMES[i]});
const seg=(opts,val,set)=>`<div class="seg">${opts.map(([v,n])=>`<button type="button" aria-pressed="${v===val}" data-h="${on('g',()=>{keepNames();set(v);players()})}">${n}</button>`).join('')}</div>`;
function players(){UI.h.g=[];app.innerHTML=`<div class="setup"><h1>${cfg.kind==='solo'?'單人對戰 AI':'同機多人'}</h1><section class="panel"><h2>玩家人數</h2>${seg([[2,'2 人'],[3,'3 人'],[4,'4 人']],cfg.n,v=>cfg.n=v)}
 ${cfg.seats.slice(0,cfg.n).map((s,i)=>`<div class="seat"><span class="dot" style="background:${Art.COLORS[i]}">${Art.CNAMES[i]}</span><input id="nm${i}" maxlength="8" value="${s.name}" aria-label="玩家 ${i+1} 名稱"><select id="ai${i}" aria-label="玩家 ${i+1} 類型" ${cfg.kind==='solo'&&!i?'disabled':''}>${cfg.kind==='solo'&&i?'':`<option value="">真人玩家</option>`}${i||cfg.kind!=='solo'?Object.entries(ZK.AI.NAMES).map(([k,n])=>`<option value="${k}" ${s.ai===k?'selected':''}>電腦・${n}</option>`).join(''):''}</select></div>`).join('')}</section>
 <section class="panel"><h2>勝利條件</h2>${seg([['landlord','竹北地主模式'],['classic','經典模式']],cfg.mode,v=>cfg.mode=v)}<p>${cfg.mode==='classic'?'打到只剩一人沒有破產。通常要 50 輪左右，適合慢慢玩。':'打滿固定輪數，總資產最高者成為竹北最大地主。'}</p>${cfg.mode==='landlord'?seg([[15,'15 輪（短）'],[25,'25 輪（標準）'],[40,'40 輪（長）']],cfg.rounds,v=>cfg.rounds=v):''}</section>
 <div class="nav">${btn('g','回主選單',UI.menu)}${btn('g','選擇角色',()=>{keepNames();for(let i=0;i<cfg.n;i++){const e=$('#ai'+i);cfg.seats[i].ai=e.value||null}if(cfg.seats.slice(0,cfg.n).every(s=>s.ai))return UI.toast('至少要有一位真人玩家');cfg.cur=0;jobs()},'r')}</div></div>`;
 app.querySelectorAll('select').forEach((e,i)=>e.onchange=()=>cfg.seats[i].ai=e.value||null)}
function jobs(){UI.h.g=[];const s=cfg.seats[cfg.cur];app.innerHTML=`<div class="setup"><h1>選擇角色</h1><section class="panel"><div class="seg">${cfg.seats.slice(0,cfg.n).map((q,i)=>`<button type="button" aria-pressed="${i===cfg.cur}" data-h="${on('g',()=>{cfg.cur=i;jobs()})}"><span class="sw" style="--g:${Art.COLORS[i]}"></span>${q.name}：${ZK.JOBS[q.job].name}</button>`).join('')}</div>
 <div class="jobs">${JK.map(k=>{const j=ZK.JOBS[k];return`<button type="button" class="job" aria-pressed="${s.job===k}" data-h="${on('g',()=>{s.job=k;jobs()})}">${Art.token(k,Art.COLORS[cfg.cur])}<b>${j.name}</b><span>資金 ${j.cash.toLocaleString()}</span><dl><dt>薪水</dt><dd>每圈 ${j.salary.toLocaleString()}</dd><dt>開銷</dt><dd>每圈 ${j.expense.toLocaleString()}</dd><dt>專長</dt><dd>${j.skill}</dd><dt>風險</dt><dd>${j.risk}</dd></dl></button>`}).join('')}</div></section>
 <div class="nav">${btn('g','上一步',players)}${cfg.cur<cfg.n-1?btn('g','下一位玩家',()=>{cfg.cur++;jobs();scrollTo(0,0)},'b'):''}${btn('g','開始遊戲',()=>UI.start(E.newGame({mode:cfg.mode,rounds:cfg.rounds,players:cfg.seats.slice(0,cfg.n)})),'r')}</div></div>`}
UI.restart=()=>{const s=UI.s;UI.start(E.newGame({mode:s.mode,rounds:s.maxRounds,players:s.players.map(p=>({name:p.name,job:p.job,ai:p.ai0||p.ai}))}))};

/* ---- 棋盤 ---- */
/* 平面棋盤 15×14 格一圈：四個角是起點 0、監獄 14、休息區 27、違停檢舉 41 */
const side=i=>[0,14,27,41].includes(i)?'co':i<14?'bo':i<27?'le':i<41?'to':'ri';
const at=i=>i<=14?[14,15-i]:i<=27?[28-i,1]:i<=41?[1,i-26]:[i-40,15];
UI.start=(s,keep)=>{leave(keep);UI.s=s;ses=keep?null:new ZK.LocalSession(s);UI.sel=null;busy=running=false;snoozed=false;view();tally();
 app.innerHTML=`<div class="game"><header class="top panel" id="top"></header><aside class="left" id="pls"></aside><section class="mid" aria-label="棋盤"><div class="scr"><div class="board">${B.map((c,i)=>{const[r,k]=at(i),g=c.group&&ZK.GROUPS[c.group];return`<button type="button" class="cell ${side(i)} ${c.price?'':'sp '+c.type}" id="c${i}" style="grid-area:${r}/${k};${g?`--g:${g.color}`:c.type==='station'?'--g:#4a5560':''}" aria-label="${c.name}">${c.price?'<span class="s"></span>':''}<span class="m">${Art.icon(c.icon,'ic')}<span class="n">${c.short}</span></span><i class="ob"></i></button>`}).join('')}<div class="ctr"><div id="scene"></div><div class="logo lg">竹科太太大富翁<small>竹北置產人生</small></div></div>${s.players.map(p=>`<div class="tk" id="t${p.id}">${Art.token(p.job,Art.COLORS[p.id])}${king}</div>`).join('')}</div></div><div class="dice" id="dice">${Art.die(s.dice[0])}${Art.die(s.dice[1])}</div></section><aside class="right"><section class="panel info" id="info"></section><section class="panel log" id="log"></section></aside><nav class="bar panel" id="bar"></nav></div>`;
 app.querySelectorAll('.cell').forEach((e,i)=>e.onclick=()=>pick(i));
 scene=null;setView();paint();const g=gid;setTimeout(()=>{if(g===gid&&UI.s){tokens();follow()}},60);UI.run()};
let scene,V={cash:[],pos:[],lead:null,tot:[]};const view=()=>{V.cash=UI.s.players.map(p=>p.cash);V.pos=UI.s.players.map(p=>p.pos);V.lead=UI.s.lead??null};
/* 記下這回合開始時的總資產，首富換人的畫面用來顯示「從多少變多少」 */
const worth=()=>UI.s.players.map(p=>E.assets(UI.s,p.id).total),tally=()=>{V.tot=worth()};
const king='<span class="cw" role="img" aria-label="總資產第一名" title="總資產第一名">'+Art.icon('crown')+'</span>';
const camBtn=()=>{if(is3()){UI.prefs.over=!UI.prefs.over;follow()}else{UI.prefs.zoom=!isZoom();zoom();follow()}Store.setPrefs(UI.prefs);panels()};
const isZoom=()=>UI.prefs.zoom??innerWidth<=620;
const zoom=()=>{const m=$('.mid');m.classList.toggle('zoom',!is3()&&isZoom());tokens()};
const xy=i=>{const e=$('#c'+i);return[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2]};
function tokens(){const s=UI.s;if(!s||!$('.board')||is3())return;const by={};s.players.forEach(p=>{const e=$('#t'+p.id);e.style.display=p.alive?'':'none';e.classList.toggle('king',V.lead===p.id);if(p.alive)(by[V.pos[p.id]]=by[V.pos[p.id]]||[]).push(p.id)});
 const w=$('.board').offsetWidth;for(const i in by){const[x,y]=xy(i);by[i].forEach((p,k)=>{const n=by[i].length,e=$('#t'+p),o=n>1?[[-1,-.4],[1,.4],[1,-.9],[-1,.9]][k]:[0,0];e.style.left=x+o[0]*w*.016+'px';const t=y+o[1]*w*.014;e.style.top=Math.max(t,w*(V.lead===p?.082:.058))+'px'})}} // 最上面一排往下挪一點，頭和皇冠才不會被切掉
function follow(p=E.actor(UI.s)??UI.s.turn){if(is3()){S3.focus(p,UI.prefs.over);return}if(!isZoom())return;const sc=$('.scr'),[x,y]=xy(V.pos[p]);sc.scrollTo({left:x-sc.clientWidth/2,top:y-sc.clientHeight/2,behavior:'smooth'})}
addEventListener('resize',()=>{if(UI.s&&$('.mid')){zoom();follow()}});
function pick(i){const s=UI.s;if(UI.aim){const a=UI.aim;if(!a.list.includes(i))return UI.toast('請點亮起來的格子');endAim();return UI.do({type:'item',k:a.k,t:i})}if(s.phase==='travel'&&!busy&&UI.me()&&!UI.me().ai){if(i===UI.me().pos)return UI.toast('你已經在這裡了');return UI.ask('前往'+B[i].name,B[i].note+(UI.me().car?'':`<br>通行與油資 ${fmt(E.TOLL)}。`),'出發','var(--green)',true).then(y=>y&&UI.do({type:'travel',to:i}))}
 UI.sel=i;info();marks();if(innerWidth<=1020||is3()&&!$('#info').offsetParent)UI.open(()=>({title:'土地資訊',body:`<section class="info">${UI.landInfo(i,'d')}</section>`}),{info:true})}
const endAim=()=>{UI.aim=null;document.querySelectorAll('.aim').forEach(e=>e.remove());document.querySelectorAll('.cand').forEach(e=>e.classList.remove('cand'));if(is3()){S3.mark([]);follow()}};
UI.aimAt=(k,list)=>{UI.aim={k,list};if(is3()){S3.mark(list);S3.view.td=Math.max(S3.view.td,27)}list.forEach(i=>$('#c'+i).classList.add('cand'));const d=document.createElement('div');d.className='aim panel';d.innerHTML=`${Art.icon(k)}<span><b>${ZK.ITEMS[k].name}</b><br>點一個亮起來的格子</span>`;const b=document.createElement('button');b.type='button';b.textContent='取消';b.onclick=endAim;d.append(b);$('.mid').append(d)};
function marks(){if(is3())S3.select(UI.sel);B.forEach((c,i)=>$('#c'+i).classList.toggle('sel',i===UI.sel))}
function cells(){const s=UI.s;if(is3())S3.sync();B.forEach((c,i)=>{const o=s.objs[i],e=$('#c'+i+' .ob');e.textContent=o?o.k==='god'?ZK.GODS[o.g].name[0]:o.k==='pit'?'坑':'籬':'';e.className='ob'+(o?' on '+(o.k==='god'&&ZK.GODS[o.g].good?'gd':''):'')});for(const i of ZK.OWNABLE){const l=s.lands[i],e=$('#c'+i);e.classList.toggle('own',l.owner!==null);e.classList.toggle('mt',!!l.mort);e.style.setProperty('--o',l.owner!==null?Art.COLORS[l.owner]:'transparent');const k=l.level;if(e.lv!==k){e.lv=k;$('.s',e).innerHTML=k>=5?Art.house(5):Array(k).fill(Art.house(1)).join('')}}
 $('.board').classList.toggle('pickable',s.phase==='travel'&&!UI.me()?.ai);marks()}
UI.me=()=>{const a=E.actor(UI.s);return a===null?null:UI.s.players[a]};
UI.canManage=()=>{const s=UI.s,p=UI.me();return!!p&&!p.ai&&!busy&&!s.trade&&!s.over};
function info(){const s=UI.s;$('#info').innerHTML=UI.landInfo(UI.sel??s.landed??UI.s.players[s.turn].pos,'g')}
const aiTag=p=>!p.ai?UI.online?'・你':'':{remote:'・線上玩家',gone:'・斷線中',auto:'・電腦代打'}[p.ai]||'・電腦'+ZK.AI.NAMES[p.ai];
function panels(){const s=UI.s,act=E.actor(s);UI.h.g=[];
 $('#top').classList.toggle('net',!!UI.online);$('#top').innerHTML=`<b><i class="lb">第 </i>${s.round}${s.mode==='landlord'?' / '+s.maxRounds:''} 輪</b><div class="st"><span>${E.ECON[s.econ.phase].name}</span><span><i class="lb">貸款</i>利率 ${UI.pct(s.econ.rate)}</span><span><i class="lb">科技 </i>ETF ${s.fund.tech}</span><span class="wd">不動產基金 ${s.fund.reit}</span><span>樂透 ${s.pool.toLocaleString()}</span></div>${btn('g',is3()?UI.prefs.over?'跟隨':'全城':isZoom()?'全圖':'放大',camBtn)}${UI.online?`<b id="clk" hidden></b><button type="button" id="cbtn" data-h="${on('g',()=>UI.chat())}">聊天${UI.online.unread?' '+UI.online.unread:''}</button>`:''}${muBtn()}${btn('g',UI.online?'選單':'暫停',UI.pauseDlg)}`;
 $('#pls').innerHTML=s.players.map(p=>{const a=E.assets(s,p.id),it=Object.entries(p.items).filter(q=>q[1]).map(([k,n])=>E.ITEM[k]+(n>1?'×'+n:''));const sta=[p.ai==='gone'?'斷線中':p.ai==='auto'?'電腦代打':'',p.jail?'坐牢中':'',p.jam?`塞車 ${p.jam} 次`:'',p.skip?'下回合暫停':''].filter(Boolean).join('・');return`<section class="panel pl ${act===p.id?'on':''} ${p.alive?'':'dead'}" id="p${p.id}" style="--c:${Art.COLORS[p.id]}">${V.lead===p.id?king:''}${Art.token(p.job,Art.COLORS[p.id])}<h3><span>${p.name}</span>${p.god?`<span class="gd" style="--c:${ZK.GODS[p.god.k].color}" title="${ZK.GODS[p.god.k].text}">${ZK.GODS[p.god.k].name[0]}<i>${ZK.GODS[p.god.k].name.slice(1)} ${p.god.left}</i></span>`:''}</h3><div class="jb">${ZK.JOBS[p.job].name}${aiTag(p)}</div><div class="cash num" id="m${p.id}">${p.alive?cashTxt(V.cash[p.id]):'已破產'}</div><div class="mt"><span>總<i class="lb">資產</i> ${a.total.toLocaleString()}</span><span>土地 ${E.landsOf(s,p.id).length} 塊</span><span class="o">點券 ${p.pts}</span><span class="o">道具 ${p.bag.length} 張</span><span class="o x">存款 ${p.deposit.toLocaleString()}</span><span class="o x">負債 ${a.debt.toLocaleString()}</span><span class="o x">幸福 ${p.happy}${p.car?'・有車':''}</span><span class="o x">薪水 ${p.salary.toLocaleString()}</span>${sta?`<span class="sta">${sta}</span>`:''}${it.length?`<span class="o x" style="grid-column:1/-1">${it.join('、')}</span>`:''}</div><div class="hp"><i style="width:${p.happy}%"></i></div></section>`}).join('');
 info();$('#log').innerHTML='<h3>竹北新聞</h3>'+s.log.slice(-30).reverse().map(l=>`<p>第 ${l.r} 輪　${l.m}</p>`).join('');
 const p=UI.me(),hu=p&&!p.ai&&!busy&&!s.over,no=s.over?'遊戲已結束':'還沒輪到你',ph=s.phase,mg=hu?s.debts.length?'請先處理欠款':s.trade?'請先回覆交易':'':no;
 const any=hu&&E.landsOf(s,p.id).some(i=>B[i].build),D=(f)=>()=>f();
 const ic=(k,l)=>`${Art.icon(k)}<span>${l}</span>`;
 $('#bar').innerHTML=(s.over?btn('g',ic('prize','查看結算'),()=>overDlg(),'y go'):`<button type="button" id="go" class="r go ${!mg&&ph==='roll'?'pulse':''}" ${mg||ph!=='roll'?`disabled title="${mg||'本回合已經擲過'}"`:`data-h="${on('g',()=>UI.do({type:'roll'}))}"`}>${ic('step',hu&&p.fixed?`走 ${p.jam?1:p.fixed} 步`:s.extra&&hu?'再擲一次':'擲骰子')}</button>`)
 +btn('g',ic('house','購買土地'),()=>{snoozed=false;prompt()},'y'+(!mg&&ph==='buy'?' pulse':''),mg||(ph==='buy'?'':'現在沒有可以買的土地'))
 +btn('g',ic('crane','建設房屋'),D(UI.buildDlg),'g',mg||(any?'':'你還沒有可以蓋房子的土地'))+btn('g',ic('bag',hu?`道具 ${p.bag.length}`:'道具'),D(UI.itemDlg),'p',mg)+btn('g',ic('trade','交易'),D(UI.tradeDlg),'',mg)+btn('g',ic('bank','銀行'),D(UI.bankDlg),'b',mg)+btn('g',ic('mall','家庭'),D(UI.familyDlg),'',mg)
 +btn('g',ic('end','結束回合'),endTurn,!mg&&ph==='act'?'y pulse':'',mg||(ph==='roll'?(s.extra?'還要再擲一次':'請先擲骰子'):''))}
function paint(){const s=UI.s;if(!s||!$('.game'))return;if(!is3()&&scene!==s.econ.phase){scene=s.econ.phase;$('#scene').outerHTML=`<div id="scene" style="height:100%">${Art.scene(scene)}</div>`}
 cells();panels();tokens();s.players.forEach(p=>{const t=$('#t'+p.id);t.classList.toggle('on',p.id===E.actor(s));t.classList.toggle('jl',p.jail>0)});hear();if(UI.stack.at(-1))UI.paint()}

/* ---- 流程 ---- */
async function endTurn(){const s=UI.s;if(UI.aim)endAim();if(s.phase==='lotto')await UI.do({type:'skipLotto'},true);else if(s.phase==='buy')await UI.do({type:'skipBuy'},true);else if(s.phase==='travel')await UI.do({type:'skipTravel'},true);if(UI.s===s&&s.phase==='act'&&UI.canManage())return UI.do({type:'end'});UI.run()}
UI.do=async(a,hold)=>{if(UI.aim)endAim();const s=UI.s,p=UI.me();if(!s||busy||!p||p.ai)return;await act(p.id,a);if(!hold)UI.run()};
UI.concede=async()=>{if(UI.online)return UI.online.net.send({t:'vote',on:true});while(busy)await wait(60);await act(0,{type:'concede'});UI.run()};
async function act(p,a){const g=gid;if(UI.online){const o=UI.online;if(o.wait)return false;busy=true;panels();const r=await o.act(a);if(g!==gid)return false;if(!r.ok){busy=false;if(r.error)UI.toast(r.error);paint();return false}await r.played;return g===gid}
 busy=true;const r=await ses.send(p,a);if(g!==gid)return false;if(!r.ok){busy=false;UI.toast(r.error);return false}
 try{if(!['deposit','withdraw'].includes(a.type))panels();await play(r.events,g)}finally{if(g===gid){busy=false;view();Store.save('auto',UI.s);paint()}}return true}
/* 線上：伺服器的結果依序排隊播放。分頁在背景或落後太多時略過動畫，直接套用結果 */
const drop=()=>{const L=UI.stack.filter(d=>d===promptD&&!(UI.s.debts.length&&UI.canAct())||d.manage&&!UI.canAct());if(L.length){UI.stack=UI.stack.filter(d=>!L.includes(d));UI.paint();L.forEach(d=>d.done&&d.done())}if(UI.aim&&!UI.canAct())endAim()};
UI.canAct=()=>{const p=UI.me();return!!p&&!p.ai};
async function runOnline(){if(running||!UI.s)return;running=true;const g=gid,o=UI.online;try{while(g===gid&&UI.online===o&&o.q.length){const m=o.q.shift();busy=true;const skip=document.hidden||o.q.length>6;o.apply(m);drop();if(!skip)await play(m.ev,g);else tally();if(g!==gid)return;busy=false;view();paint();m.done&&m.done()}}finally{if(g===gid)running=false}
 if(g!==gid||!UI.s||o.wait)return;busy=false;if(UI.s.over)overDlg();else prompt()}
UI.retag=()=>{UI.online.tag(UI.s);if(busy)panels();else{paint();runOnline()}};
UI.run=async()=>{if(UI.online)return runOnline();if(running||!UI.s)return;running=true;const g=gid;try{while(g===gid&&UI.s&&!UI.paused){while(busy)await wait(40);if(g!==gid)return;const s=UI.s;paint();if(s.over){overDlg();break}const p=UI.me();if(!p.ai){prompt();break}await sleep(420);if(g!==gid||UI.paused)break;
  if(!await act(p.id,ZK.AI.decide(s))){console.error('AI 動作被拒');break}}}finally{if(g===gid)running=false}};
const human=p=>p!==null&&!UI.s.players[p].ai;

/* 依目前階段，主動跳出需要玩家決定的視窗 */
function prompt(){const s=UI.s,p=UI.me();if(!p||p.ai||busy)return;if(promptD&&UI.stack.includes(promptD)){UI.paint();return}
 if(UI.stack.length&&!s.debts.length&&!s.trade)return;const open=(r,o={})=>promptD=UI.open(r,{...o,prompt:true});const multi=s.players.filter(q=>!q.ai).length>1,who=multi?p.name+'：':'';
 if(s.debts.length){UI.stack=UI.stack.filter(d=>!d.manage&&!d.info);return open(d=>{const q=s.debts[0];if(!q||!human(q.p)){setTimeout(()=>UI.close(d));return{title:'',body:'',x:false}}const x=s.players[q.p],ok=x.cash>=q.amt,can=ok||E.canSurvive(s,q.p,q.amt),own=E.landsOf(s,q.p);
   return{title:who+'資金周轉',color:'var(--red)',x:false,w:620,body:`<div class="slip"><span>要付：${q.why}</span><span class="num">${q.amt.toLocaleString()}</span><span>手上現金</span><span class="num">${x.cash.toLocaleString()}</span><span class="tt">${ok?'可以付清':'還差'}</span><span class="tt num">${ok?'':(q.amt-x.cash).toLocaleString()}</span></div><p>${can?'可以自己挑要變現的資產，或交給銀行依損失最小的順序幫你籌。':'就算全部變現也不夠。竹北的月亮，今晚特別圓。'}</p><div class="act2">${x.deposit?btn('d',`提領存款 ${x.deposit.toLocaleString()}`,()=>UI.do({type:'withdraw',n:x.deposit})):''}${E.creditLimit(s,q.p)>x.loan?btn('d',`貸款 +${(E.creditLimit(s,q.p)-x.loan).toLocaleString()}`,()=>UI.do({type:'borrow',n:E.creditLimit(s,q.p)-x.loan})):''}${Object.keys(E.FUNDS).filter(k=>x.shares[k]).map(k=>btn('d',`賣出${E.FUNDS[k]}`,()=>UI.do({type:'divest',k,n:x.shares[k]}))).join('')}</div><div class="rows">${own.map(i=>`<div class="row"><div><b>${B[i].name}</b><small>${ZK.LEVELS[s.lands[i].level]}${s.lands[i].mort?'・抵押中':''}</small></div><div class="act2">${UI.landActs(i,'d')}</div></div>`).join('')}</div>`,
   foot:can?btn('d','付款',()=>UI.do({type:'payDebt'}),'g',ok?'':'現金還不夠')+(ok?'':btn('d','自動籌款並付清',()=>UI.do({type:'autoRaise'}),'y')):btn('d','宣告破產',()=>UI.do({type:'bankrupt'}),'r')}})}
 if(s.trade)return open(d=>{const o=s.trade;if(!o){setTimeout(()=>UI.close(d));return{title:'',body:'',x:false}}return{title:`${s.players[o.from].name} 向 ${p.name} 提出交易`,color:'#7a3fa0',x:false,w:600,body:UI.offerHTML(o),foot:btn('d','接受',()=>{UI.close(d);UI.do({type:'respond',accept:true})},'g')+btn('d','婉拒',()=>{UI.close(d);UI.do({type:'respond',accept:false})})}});
 if(s.phase==='roll'&&p.jail)return open(d=>({title:who+'你在監獄裡',color:'#4a5560',body:`<p>剩 ${p.jail} 回合。坐牢期間照樣可以收租金，也可以關掉這個視窗先處理資產。</p>`,xl:'先看看',foot:btn('d',`交保 ${E.BAIL.toLocaleString()}`,()=>{UI.close(d);UI.do({type:'payBail'})},'b',p.cash<E.BAIL?'現金不足':'')+btn('d','使用出獄券',()=>{UI.close(d);UI.do({type:'useJailCard'})},'g',p.items.jailFree?'':'沒有出獄券')+btn('d','擲雙重點數碰運氣',()=>{UI.close(d);UI.do({type:'roll'})},'r')}));
 if(snoozed)return;
 if(s.phase==='buy'){const i=p.pos,c=B[i];return open(d=>{const v=E.price(s,i,p.id),h=c.build?E.buildCost(s,i,p.id,1):0,go=a=>()=>{d.done=null;UI.close(d);UI.do(a)};
   return{title:who+'要買下這裡嗎？',color:c.group?ZK.GROUPS[c.group].color:'#4a5560',xl:'先想想',body:`<div style="display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center">${Art.icon(c.icon)}<div><h2 class="big" style="font-size:25px">${c.name}</h2><p>${c.note}</p></div></div><div class="slip"><span>土地價格${p.items.half?'（已套用半價券）':''}</span><span class="num">${v.toLocaleString()}</span>${h?`<span>一級住宅</span><span class="num">${h.toLocaleString()}</span>`:''}<span>空地租金${h?' → 一級住宅租金':''}</span><span class="num">${E.rent(s,i,0).toLocaleString()}${h?' → '+E.rent(s,i,1).toLocaleString():''}</span><span class="tt">手上現金</span><span class="tt num">${p.cash.toLocaleString()}</span></div>${c.group?`<p>同地段：${ZK.GROUPS[c.group].lands.map(q=>`${B[q].short}（${s.lands[q].owner===null?'無主':s.players[s.lands[q].owner].name}）`).join('、')}</p>`:''}${p.cash<v?'<p>現金不足。可以先關掉視窗去銀行周轉，再按「購買土地」。</p>':''}`,
   foot:btn('d',`買土地 ${v.toLocaleString()}`,go({type:'buy'}),'r',p.cash<v?'現金不足':'')+(h?btn('d',`買成屋 ${(v+h).toLocaleString()}`,go({type:'buy',house:true}),'g',p.cash<v+h?'現金不足':''):'')+btn('d','不買',go({type:'skipBuy'}))}},{done(){snoozed=true}})}
 if(s.phase==='lotto'){const go=a=>()=>{UI.close(promptD);UI.do(a)};return open(UI.lottoDlg(who,go))}
 if(s.phase==='travel')return open(d=>{const list=ZK.OWNABLE.filter(i=>s.lands[i].owner===null&&i!==p.pos).concat([0]);const go=a=>()=>{d.done=null;UI.close(d);UI.do(a)};
   return{title:who+'竹北交流道',color:'var(--green)',xl:'點棋盤選地點',body:`<p>${p.car?'有車真好，免費通行。':`通行與油資 ${fmt(E.TOLL)}。`}選一個目的地，或關掉視窗直接點棋盤上任一格。</p><label>無主土地與起點<select id="tv">${list.reverse().map(i=>`<option value="${i}">${B[i].name}${B[i].price?`（${E.price(s,i,p.id).toLocaleString()}）`:''}</option>`).join('')}</select></label>`,foot:btn('d','出發',()=>{const to=+$('#tv').value;go({type:'travel',to})()},'g',!p.car&&p.cash<E.TOLL?'現金不足':'')+btn('d','不去',go({type:'skipTravel'}))}},{done(){snoozed=true}})}

/* ---- 事件動畫 ---- */
async function ban(html,ms){document.querySelectorAll('.ban').forEach(e=>e.remove());const m=$('.mid');if(!m)return;const d=document.createElement('div');d.className='ban';d.setAttribute('role','status');d.innerHTML=html;m.append(d);await sleep(ms);d.remove()}
const tk=p=>Art.token(UI.s.players[p].job,Art.COLORS[p]);
function float(p,d){const e=$('#p'+p);if(!e)return;const f=document.createElement('span');f.className='fl num '+(d>0?'up':'dn');f.textContent=sg(d);e.append(f);setTimeout(()=>f.remove(),1300);if(is3()){const q=S3.screen(p);if(q){const h=f.cloneNode(true);h.className+=' hd';h.style.left=q[0]+'px';h.style.top=q[1]+'px';$('.mid').append(h);setTimeout(()=>h.remove(),1300)}}
 const m=$('#m'+p),a=V.cash[p],b=a+d,t0=performance.now();V.cash[p]=b;const tick=t=>{const k=Math.min(1,(t-t0)/350);if(m.isConnected)m.textContent=cashTxt(a+(b-a)*k);if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* 角色台詞泡泡：跟著棋子移動，不擋流程 */
const line=(p,k)=>{const L=ZK.QUIPS[UI.s.players[p].job][k];return L[Math.random()*L.length|0]};
function say(p,k,chance=1){if(Math.random()<=chance)UI.bubble(p,line(p,k))}
UI.bubble=(p,text)=>{const m=$('.mid');if(!m)return;m.querySelectorAll('.bub').forEach(e=>+e.dataset.p===p&&e.remove());const d=document.createElement('div');d.className='bub';d.dataset.p=p;d.style.setProperty('--c',Art.COLORS[p]);d.textContent=text;m.append(d);
 const end=performance.now()+Math.max(900,2300/spd()),tick=t=>{if(!d.isConnected)return;if(t>end)return d.remove();let q;if(is3())q=S3.screen(p);else{const a=$('#t'+p).getBoundingClientRect(),b=m.getBoundingClientRect();q=[a.left+a.width/2-b.left,a.top-b.top]}if(q){const w=d.offsetWidth/2+6;d.style.left=Math.max(w,Math.min(m.clientWidth-w,q[0]))+'px';d.style.top=Math.max(d.offsetHeight+60,q[1])+'px'}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
async function play(ev,g){const s=UI.s,nm=p=>s.players[p].name;
 for(const e of ev){if(g!==gid)return;const hu=e.p!=null&&human(e.p);
  switch(e.t){
  case'turn':snoozed=false;UI.sel=null;tally();paint();follow(e.p);Snd.play('turn');await ban(`${tk(e.p)}<b>輪到 ${nm(e.p)}</b>`,human(e.p)?800:450);break;
  case'dice':{snoozed=false;if(is3()){Snd.play('dice');await S3.dice(e.d,950/spd());await sleep(250);if(e.special)break;break}const D=$('#dice');D.classList.add('roll');Snd.play('dice');for(let k=0;k<5;k++){D.innerHTML=Art.die(1+Math.random()*6|0)+Art.die(1+Math.random()*6|0);await sleep(110)}D.classList.remove('roll');D.innerHTML=Art.die(e.d[0])+Art.die(e.d[1]);await sleep(330);break}
  case'move':follow(e.p);if((mine(e.p)||e.p===ear)&&e.path.length)Mu.soon(ZK.TUNE_AT[B[e.path.at(-1)].id]);for(const i of e.path){if(g!==gid)return;V.pos[e.p]=i;Snd.play('step');const ms=e.path.length>14?70:190;if(is3()){follow(e.p);await S3.hop(e.p,i,ms/spd())}else{tokens();if(isZoom())follow(e.p);await sleep(e.path.length>14?55:135)}}if(is3())S3.sync();UI.sel=V.pos[e.p];marks();hear(e.p);break;
  case'cash':float(e.p,e.d);Snd.play(e.d>0?'coin':'pay');await sleep(260);break;
  case'happy':break;
  case'rent':Snd.play('pay');say(e.p,'rent');if(e.r>=8000)setTimeout(()=>g===gid&&say(e.to,'income'),500/spd());await ban(`${tk(e.p)}<span>${nm(e.p)} 停在 ${B[e.i].name}<br><b>付 ${nm(e.to)} 租金 ${fmt(e.r)}</b></span>`,human(e.p)||human(e.to)?1700:900);break;
  case'note':await ban(`${e.p!=null?tk(e.p):''}<span>${e.m}</span>`,hu?1400:850);break;
  case'home':say(e.p,'home');if(!(hu&&s.players[e.p].job==='kid'&&Mu.sting('award')))Snd.play('win');await ban(`${tk(e.p)}<span>${nm(e.p)}<br><b>${e.m}</b></span>`,hu?1900:1200);break;
  case'debt':Snd.play('bad');await ban(`${tk(e.p)}<span><b>${nm(e.p)} 資金不足</b><br>${e.why} ${fmt(e.amt)}</span>`,900);break;
  case'card':{const c=ZK.face(e.id,s.players[e.p].job),K={good:['正面事件','var(--green)'],bad:['負面事件','var(--red)'],special:['特殊事件','#7a3fa0']}[c.kind];const tune=hu&&Mu.sting(e.deck);if(!tune)Snd.play(c.kind==='bad'?'bad':'card');await UI.modal(d=>({title:`${e.deck==='chance'?'機會':'命運'}・${nm(e.p)}`,color:K[1],cls:'card',x:false,body:`${Art.icon(e.deck)}<h2 class="big">${c.title}</h2><p>${c.text}</p><span class="kd">${K[0]}</span>`,foot:btn('d',hu?'知道了':'略過',()=>UI.close(d),'y')}),hu?UI.online?9000:0:2300/spd());if(tune)Mu.hush();break}
  case'settle':{Snd.play(e.net>=0?'coin':'bad');const r=d=>({title:`${nm(e.p)} 的每圈結算`,color:'var(--green)',x:false,body:`<div class="slip">${e.items.map(([n,v])=>`<span>${n}</span><span class="num ${v>=0?'up':'dn'}">${sg(v)}</span>`).join('')}<span class="tt">本圈淨收支</span><span class="tt num">${sg(e.net)}</span></div>`,foot:btn('d','收下',()=>UI.close(d),'y')});if(hu)await UI.modal(r,UI.online?9000:0);else await ban(`${tk(e.p)}<span>${nm(e.p)} 經過起點<br><b>淨收支 ${sg(e.net)}</b></span>`,900);break}
  case'econ':Snd.play('card');await ban(`<span>科技業快報<br><b>${E.ECON[e.k].name}</b></span>`,1300);break;
  case'jail':V.pos[e.p]=ZK.IDX.jail;hear(e.p);tokens();if(is3())S3.sync();follow(e.p);say(e.p,'jail');Snd.play('jail');await ban(`${tk(e.p)}<b>${nm(e.p)} 進監獄反省</b>`,1200);break;
  case'buy':cells();say(e.p,'buy',.75);Snd.play('build');await ban(`${tk(e.p)}<span>${nm(e.p)} 買下<br><b>${B[e.i].name}${e.h?'（含成屋）':''}</b></span>`,hu?700:950);break;
  case'build':cells();say(e.p,'build',.4);Snd.play('build');if(!hu)await ban(`${tk(e.p)}<span>${B[e.i].name}<br><b>升級為${ZK.LEVELS[e.lv]}</b></span>`,750);else UI.toast(`${B[e.i].name}升級為${ZK.LEVELS[e.lv]}`);break;
  case'sold':cells();break;
  case'set':cells();Snd.play('win');await ban(`${tk(e.p)}<span>${nm(e.p)} 收齊<br><b>${ZK.GROUPS[e.g].name}，租金 1.5 倍</b></span>`,1700);break;
  case'use':{Snd.play('card');const c=ZK.ITEMS[e.k];if(e.i!=null&&is3()){S3.mark([e.i])}await ban(`<span class="bi" style="--c:${c.color}">${Art.icon(e.k)}</span><span>${nm(e.p)} 使用<br><b>${c.name}${e.to!=null?' → '+nm(e.to):e.i!=null?' → '+B[e.i].short:''}</b></span>`,hu?900:1300);if(e.to!=null)say(e.to,'hit');if(is3())S3.mark([]);break}
  case'item':Snd.play('coin');if(!e.k){await ban(`${tk(e.p)}<span>${nm(e.p)}<br><b>獲得一張道具卡</b></span>`,1000);break}await ban(`<span class="bi" style="--c:${ZK.ITEMS[e.k].color}">${Art.icon(e.k)}</span><span>${nm(e.p)} 獲得道具<br><b>${ZK.ITEMS[e.k].name}</b></span>`,1200);break;
  case'obj':cells();break;
  case'smash':cells();Snd.play('build');UI.toast(`${B[e.i].name}被拆掉一級`);await sleep(300);break;
  case'god':{const q=ZK.GODS[e.k];cells();Snd.play(q.good?'win':'bad');say(e.p,q.good?'lucky':'hit');await ban(`${tk(e.p)}<span>${q.name}附身 ${nm(e.p)}<br><b>${q.text}</b></span>`,hu?1900:1200);break}
  case'news':Snd.play('card');await UI.modal(d=>({title:'竹北新聞快報',color:'#1d5fa8',cls:'card',x:false,body:`<h2 class="big">${e.title}</h2><p>${e.text}</p>`,foot:btn('d','知道了',()=>UI.close(d),'y')}),3200/spd());break;
  case'lotto':Snd.play(e.win.length?'win':'card');await UI.modal(d=>({title:'樂透開獎',color:'#c79200',cls:'card',x:false,body:`<div class="lt">${e.n}</div><h2 class="big">${e.win.length?e.win.map(nm).join('、')+' 中獎！':'沒有人中獎'}</h2><p>${e.win.length?`分得獎金 ${fmt(e.pool)}`:`獎金 ${fmt(e.pool)} 累積到下一期`}</p>`,foot:btn('d','知道了',()=>UI.close(d),'y')}),3200/spd());break;
  case'offer':if(!human(e.from)||!human(e.to))await ban(`<span>${nm(e.from)} 向 ${nm(e.to)} 提議交易<br><b>${[...e.give,...e.get].map(i=>B[i].short).join('、')}</b></span>`,1200);break;
  case'tradeEnd':cells();Snd.play(e.ok?'coin':'bad');await ban(`<b>${e.ok?'成交！雙方握手，代書收錢。':`${nm(e.to)} 婉拒了交易`}</b>`,1200);break;
  case'ach':if(s.over)break;Snd.play('win');await ban(`${tk(e.p)}<span>${nm(e.p)} 達成成就<br><b>${E.ACH[e.k][0]}</b></span>`,1500);break;
  case'lead':{const sad=e.from!=null&&mine(e.from)&&!mine(e.p),was=V.tot,now=worth(),q=spd(),d3=is3();if(d3)setTimeout(()=>g===gid&&V.lead!==e.p&&S3.hold(true),200);
   await UI.crowning({...e,sad,was,now,quip:[line(e.p,'lead'),e.from!=null?line(e.from,'lost'):''],ding:volKey()==='bgmG',rate:Math.max(1,Math.min(2,q)),hold:(human(e.p)||e.from!=null&&human(e.from)?1600:1000)/Math.min(2,q),land(){if(g!==gid)return;V.lead=e.p;V.tot=now;panels();tokens();if(is3())S3.sync();follow(e.p)},
    out(){if(g!==gid)return;if(d3)S3.hold(false);if(is3())S3.crown(e.p,700);else $('#t'+e.p+' .cw')?.animate?.([{transform:'translate(-50%,-330%) scale(2.4)',opacity:0},{transform:'translate(-50%,-40%) scale(1.1)',opacity:1,offset:.7},{transform:'translate(-50%,-58%)'}],{duration:520,easing:'ease-in'})}});
   if(g!==gid)return;await sleep(550);if(g===gid)follow();break}
  case'bankrupt':say(e.p,'broke');cells();tokens();if(!Mu.sting('broke'))Snd.play('bad');await ban(`${tk(e.p)}<span><b>${nm(e.p)} 宣告破產</b><br>${e.to!=null?`資產由 ${nm(e.to)} 接收`:'土地收歸無主'}</span>`,2000);
   if(UI.online){if(e.p===UI.online.player())UI.toast('你破產了，可以留下來觀戰')}else if(hu&&!s.over&&!s.players.some(p=>p.alive&&!p.ai)){let end=false;await UI.modal(d=>({title:'你破產了',color:'var(--red)',x:false,body:'<p>房子沒了，至少不用再繳管理費。要看電腦打完，還是直接結算？</p>',foot:btn('d','繼續觀戰',()=>UI.close(d))+btn('d','直接結算',()=>{end=true;UI.close(d)},'r')}));if(end&&g===gid&&!s.over)await ses.send(0,{type:'concede'})}break;
  }}}

/* ---- 結算 ---- */
function overDlg(){const s=UI.s,w=s.players[s.over.winner];if(UI.stack.some(d=>d.over))return;fin=true;if(!UI.vol())Snd.play('win');
 const C=[['cash','現金','#ffcf4d'],['land','土地','#2f8f4e'],['house','房屋','#c62828'],['stock','投資','#1d5fa8'],['other','其他','#c2356b']],mx=Math.max(1,...s.over.rank.map(r=>r.cash+r.deposit+r.land+r.house+r.stock+r.other));
 UI.open(d=>({title:s.mode==='landlord'?'竹北最大地主誕生':'人生勝利組誕生',color:'var(--red)',xl:'看棋盤',w:680,body:`<div style="display:grid;justify-items:center;text-align:center;gap:4px"><div style="width:120px">${tk(w.id)}</div><h2 class="big" style="font-size:32px">${w.name} 獲勝</h2><p>${{last:'其他人都破產了，最後的房東就是你。',rounds:`打完 ${s.maxRounds} 輪，總資產最高。`,concede:'提前結算，依目前總資產排名。'}[s.over.why]}</p></div>
 <div>${s.over.rank.map((r,i)=>{const p=s.players[r.p];return`<div class="rank"><b class="big">${i+1}</b>${Art.token(p.job,Art.COLORS[p.id])}<div><b>${p.name}</b>　${ZK.JOBS[p.job].name}${r.alive?`<div class="bars" title="資產組成">${C.map(([k,n,c])=>`<i style="width:${Math.max(0,(k==='cash'?r.cash+r.deposit:r[k])/mx*100)}%;background:${c}"></i>`).join('')}</div><small>收租 ${p.stats.rentIn.toLocaleString()}・付租 ${p.stats.rentOut.toLocaleString()}・負債 ${r.debt.toLocaleString()}</small>`:`<br><small>第 ${p.out} 輪破產</small>`}<div>${p.ach.map(k=>`<span class="ac">${E.ACH[k][0]}</span>`).join('')}</div></div><b class="num">${r.alive?r.total.toLocaleString():'0'}</b></div>`}).join('')}<p style="font-size:14px;margin-top:8px">${C.map(([,n,c])=>`<span class="sw" style="--g:${c}"></span>${n}　`).join('')}</p></div>`,
 foot:UI.online?(UI.online.host()?btn('d','回大廳開下一局',()=>UI.online.net.send({t:'again'}),'r'):'<p style="flex:1 1 200px">等房主開下一局，會自動帶你回大廳。</p>')+btn('d','離開房間',UI.menu):btn('d','再來一局',UI.restart,'r')+btn('d','回主選單',UI.menu)}),{over:true})}

UI.applyPrefs();
const boot=d=>{if(UI.onlineResume())return;const s=d&&d.g&&Store.decode(Store.encode(d.g));s?UI.start(s):UI.menu()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({g:UI.online?null:UI.s}));hot?.ready?hot.ready(boot):boot(hot?.data);
})();
