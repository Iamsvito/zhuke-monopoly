/* 首富換人：總資產第一名換人時的全螢幕演出，由 ui.js 的 lead 事件呼叫。
   前奏 1.429 秒（HIT）兩個人在排行榜上換位，重拍那一下，皇冠正好落在新首富頭上。點一下可以跳過 */
(()=>{const ZK=globalThis.ZK,UI=ZK.UI,Art=ZK.Art,Mu=ZK.Music,HIT=1429,OUT=280,INK='#3b2314';
const DROP=`<svg viewBox="0 0 12 16"><path d="M6 1q5 7 5 10a5 4.500 0 0 1-10 0q0-3 5-10z" fill="#7fd3f7" stroke="${INK}" stroke-width="1.200"/></svg>`,
 CLOUD=`<svg viewBox="0 0 30 26"><path d="M9 16l-2 7M15 16l-2 7M21 16l-2 7" stroke="#7fd3f7" stroke-width="2" stroke-linecap="round"/><path d="M7 15a5 5 0 0 1 .5-9.900A7 7 0 0 1 21 5a5 5 0 0 1 1.500 10z" fill="#cfd8e3" stroke="${INK}" stroke-width="1.400"/></svg>`;
const still=()=>!Element.prototype.animate||matchMedia('(prefers-reduced-motion:reduce)').matches;
// 直接指定開始的時間。不指定的話瀏覽器會等下一格畫面才開始算，手機慢的時候就會落後音樂。
// 動畫的時鐘和 performance.now() 不保證同時歸零，gap 是兩邊的差
let gap=0;requestAnimationFrame(t=>{gap=(document.timeline?.currentTime??t)-t});
const run=(el,f,t)=>{const a=el.animate(f,{fill:'both',easing:'linear',...t});try{a.startTime=performance.now()+gap}catch(e){}return a};

/* 彩帶從左右兩側噴出來；自己被超過的時候，改成鈔票慢慢飄走 */
function paper(cv,sad){const W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,1.5),x=cv.getContext('2d'),R=Math.random,C=['#ffcf4d','#fff3cf','#ffcf4d',...Art.COLORS],u=Math.max(7,Math.min(W,H)*.017);if(!x)return;cv.width=W*q;cv.height=H*q;x.scale(q,q);
 const L=Array.from({length:sad?16:W<700?84:140},(_,i)=>sad?{x:W*(.1+R()*.8),y:H*(R()*.9-.5),vx:0,vy:H*(.26+R()*.16),w:u*2.6,h:u*1.4,c:i%2?'#9fd3a8':'#bcd7f2',a:R()*6,s:1+R()*2,k:R()*6}
  :{x:i%2?W+8:-8,y:H*(.72+R()*.2),vx:(i%2?-1:1)*W*(.12+R()*.72),vy:-H*(.75+R()*.8),w:u*(.6+R()*.6),h:u*(1.100+R()),c:C[i%C.length],a:R()*6,s:(R()-.5)*9,k:R()*6});
 let p=performance.now();const tick=t=>{if(!cv.isConnected)return;const dt=Math.min(.05,(t-p)/1000);p=t;x.clearRect(0,0,W,H);
  for(const e of L){if(sad)e.x+=Math.sin(t/500+e.k)*W*.05*dt;else{e.vy=Math.min(H*.42,e.vy+H*1.500*dt);e.vx*=1-.9*dt}e.x+=e.vx*dt;e.y+=e.vy*dt;e.a+=e.s*dt;if(e.y>H+30)continue;x.save();x.translate(e.x,e.y);x.rotate(e.a);x.scale(1,Math.cos(t/130+e.k)*.8+.2);x.fillStyle=e.c;x.fillRect(-e.w/2,-e.h/2,e.w,e.h);if(sad){x.fillStyle=INK;x.globalAlpha=.55;x.font=`900 ${e.h*.8}px sans-serif`;x.textAlign='center';x.fillText('$',0,e.h*.28)}x.restore()}requestAnimationFrame(tick)};requestAnimationFrame(tick)}

/* p 新首富、from 原本的首富（沒有就是 null）、back 曾經當過首富、sad 被超過的是自己
   was / now 是換人前後每個人的總資產，quip 是兩個人的台詞，rate 是速度，hold 是落地後停留多久
   ding：這台是線上的客人，音樂由房主那台放，這台沒開音樂時只在落地時叮一聲，才不會和房主的音樂撞在一起
   land：皇冠落地，把首富換成新的人；out：畫面開始淡出。回傳的 Promise 在演完或跳過時完成 */
UI.crowning=({p,from,back,sad,was,now,quip,rate,hold,ding,land,out})=>new Promise(done=>{
 const g=document.querySelector('.game');if(!g){land();out();return done()}
 const P=UI.s.players,n=P[p],o=from==null?null:P[from],lite=still(),tune=sad?'fallen':'crown';
 // 速度快的時候從前奏的中間開始放，重拍一樣會對到皇冠落地
 const lag=Mu.sting(tune,HIT/1000*(1-1/rate));if(lag===false&&!ding)ZK.Sound.play(tune,undefined,rate);
 const hit=lite?0:HIT/rate+(lag||0),title=!o?'竹北首富誕生！':sad?'首富被搶走了！':back?'搶回首富！':'首富換人！',sub=o?`${n.name} 超越 ${o.name}`:`${n.name} 總資產第一名`;
 const who=(q,c,x='')=>`<div class="ld-c ${c}"><div class="ld-a">${Art.token(q.job,Art.COLORS[q.id])}${x?Art.token(q.job,Art.COLORS[q.id],'cry',true):''}</div>${x}</div>`,plate=(q,c)=>`<div class="ld-p ${c}" style="--c:${Art.COLORS[q.id]}"><span>${q.name}</span><b class="num">${was[q.id].toLocaleString()}</b></div>`,talk=(q,c,t)=>`<div class="ld-y ${c}" style="--c:${Art.COLORS[q.id]}">${t}</div>`;
 const d=document.createElement('div'),$=c=>d.querySelector(c);d.className='ld'+(sad?' sad':'')+(o?'':' solo');
 d.innerHTML=`<span class="ld-v" role="status">${title}${sub}</span><div class="ld-r" aria-hidden="true"></div><div class="ld-b" aria-hidden="true"><h2 class="big">總資產排行榜</h2><p></p><div class="ld-s"><div class="ld-k a"><b class="big">1</b></div>${o?`<div class="ld-k b"><b class="big">2</b></div>${who(o,'o',`<div class="ld-x">${sad?CLOUD:DROP}</div>`)}`:''}${who(n,'n')}<div class="ld-w">${Art.icon('crown')}</div></div><div class="ld-n">${o?plate(o,'o'):''}${plate(n,'n')}</div><div class="ld-q">${talk(n,'n',quip[0])}${o?talk(o,'o',quip[1]):''}</div></div><canvas aria-hidden="true"></canvas><div class="ld-f"></div>`;
 g.querySelectorAll('.ld').forEach(e=>e.remove());g.append(d);
 const T=[],at=(ms,f)=>T.push(setTimeout(f,ms)),t0=performance.now(),N=$('.n .ld-a'),W=$('.ld-w');let landed=false,placed=false,over=false;
 const place=()=>{if(!placed){placed=true;land()}};
 // 先讓畫面落地，再更新後面的面板和立體城市，慢的手機才不會在重拍那一下卡住
 const boom=()=>{landed=true;if(lag===false&&ding)ZK.Sound.play('coin');if(lite)place();else at(120,place);d.classList.add('on');$('h2').textContent=title;$('p').textContent=sub;for(const[c,q]of[['.ld-p.n b',n],['.ld-p.o b',o]])if(q)$(c).textContent=now[q.id].toLocaleString();if(lite)return;
  run($('.ld-f'),{opacity:[.85,0]},{duration:380});run($('.ld-b'),{transform:['translateY(.5em)','translateY(-.34em)','translateY(.18em)','none']},{duration:300});
  run($('h2'),[{transform:'scale(2.300) rotate(-10deg)',opacity:0},{transform:'scale(.920) rotate(-3deg)',opacity:1,offset:.6},{transform:'rotate(-3deg)'}],{duration:340});run($('p'),{opacity:[0,1],transform:['translateY(.8em)','none']},{duration:260,delay:140});
  run($('.ld-r'),{opacity:[0,1]},{duration:240});run($('.ld-r'),{transform:['scale(2) rotate(0)','scale(2) rotate(60deg)']},{duration:hold+900});
  // 落地先壓扁再彈起來，皇冠跟著頭頂的高度走
  run(N,[{transform:'scale(1.140,.8)'},{transform:'translateY(-.7em) scale(.950,1.080)',offset:.4},{transform:'scale(1.050,.940)',offset:.75},{transform:'none'}],{duration:520});run(W,[{transform:'translateY(.94em)'},{transform:'translateY(-1.070em)',offset:.4},{transform:'translateY(.28em)',offset:.75},{transform:'none'}],{duration:520});
  at(540,()=>{for(const e of[N,W])run(e,{transform:['none','translateY(-.24em)']},{duration:340,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})});
  if(o){run($('.o .ld-a'),[{transform:'scale(1.100,.84)'},{transform:'scale(.970,1.040)',offset:.5},{transform:'none'}],{duration:360});run($('.ld-x'),{opacity:[0,1],transform:['translateY(-1em)','none']},{duration:300,delay:220})}
  for(const[c,w]of[['.ld-y.n',260],['.ld-y.o',560]])if($(c))run($(c),[{transform:'scale(.3)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.7},{transform:'none'}],{duration:240,delay:w});
  paper($('canvas'),sad)};
 const end=skip=>{if(over)return;over=true;T.forEach(clearTimeout);removeEventListener('keydown',key,true);place();if(skip)Mu.hush();out();if(skip||lite){d.remove();return done()}
  d.style.pointerEvents='none';fly(g,W,p);run(d,{opacity:[1,0]},{duration:OUT});setTimeout(()=>{d.remove();done()},OUT)};
 // 連按「結束回合」的那一下不算跳過
 const tap=()=>{if(performance.now()-t0>350)end(true)},key=e=>{if(!['Escape','Enter','Space'].includes(e.code)||!d.isConnected||UI.stack.length||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tap()};
 d.onclick=tap;addEventListener('keydown',key,true);
 if(!lite){const t={duration:hit},X=(a,k)=>[{transform:`translateX(${a}em)`},{transform:`translateX(${a}em)`,offset:k},{transform:'none'}];run(d,{opacity:[0,1]},{duration:160});
  if(o){const y='translateY(1.300em) ',up='cubic-bezier(.2,.7,.4,1)',dn='cubic-bezier(.6,0,.9,.5)';
   // 第二名先抖一抖、蹲下，再跳上第一名的位子；原本的第一名被擠下來
   run($('.ld-c.n'),X(7.6,.64),t);run(N,[{transform:y},...[-3,3,-4,4].map((r,i)=>({transform:y+`rotate(${r}deg)`,offset:.12+i*.11})),{transform:y+'scale(1.160,.78)',offset:.62,easing:up},{transform:'translateY(-3.400em) scale(.940,1.080)',offset:.82,easing:dn},{transform:'none'}],t);
   run($('.ld-c.o'),X(-7.6,.74),t);run($('.o .ld-a'),[{transform:'translateY(-1.300em)'},{transform:'translateY(-1.300em)',offset:.72},{transform:'translateY(-2.200em) rotate(16deg)',offset:.84,easing:dn},{transform:'none'}],t);
   run($('.ld-p.n'),X(7.9,.66),t);run($('.ld-p.o'),X(-7.9,.66),t);
   run(W,[{transform:'none'},{transform:'none',offset:.56,easing:up},{transform:'translateY(-3.600em) rotate(200deg)',offset:.78,easing:dn},{transform:'rotate(360deg)'}],t)}
  else run(W,[{transform:'translateY(-9em)',opacity:0},{transform:'translateY(-7em) rotate(60deg)',opacity:1,offset:.5,easing:'ease-in'},{transform:'rotate(360deg)'}],t);
  // 兩個人的總資產一路跳到現在的數字
  const E=[['.ld-p.n b',n],['.ld-p.o b',o]].filter(q=>q[1]).map(([c,q])=>[$(c),was[q.id],now[q.id]]),tick=q=>{if(landed||!d.isConnected)return;const k=Math.max(0,Math.min(1,(q-t0-120)/(hit*.72))),e=k*k*(3-2*k);for(const[b,a,z]of E)b.textContent=Math.round(a+(z-a)*e).toLocaleString();requestAnimationFrame(tick)};requestAnimationFrame(tick)}
 if(hit)at(hit,boom);else boom();at(hit+hold+(lite?900:0),()=>end(false))});

/* 皇冠從畫面中央飛到玩家面板上 */
function fly(g,W,p){const to=g.querySelector(`#p${p} .cw`);if(!to)return;const a=W.getBoundingClientRect(),b=to.getBoundingClientRect(),f=document.createElement('div'),k=b.width/a.width,x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;W.style.visibility='hidden';f.className='ld-fly';f.innerHTML=Art.icon('crown');f.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px`;g.append(f);
 run(f,[{transform:'none'},{transform:`translate(${x*.4}px,${y*.4-50}px) scale(${(1+k)/2}) rotate(160deg)`,offset:.45},{transform:`translate(${x}px,${y}px) scale(${k}) rotate(345deg)`}],{duration:560,easing:'ease-in-out'});setTimeout(()=>f.remove(),580)}
})();
