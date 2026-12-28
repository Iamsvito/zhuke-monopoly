/* 線上對局的瀏覽器端：接收裁判的訊息、大廳畫面、聊天、倒數、重連。
   這裡不算任何規則，只把裁判給的結果排隊交給 ui.js 播放。 */
(()=>{const ZK=globalThis.ZK,N=ZK.Online,E=ZK.Engine,Art=ZK.Art,UI=ZK.UI,{$,btn,on,fmt}=UI,app=()=>$('#app');
UI.online=null;
class Online{
 constructor(){this.q=[];this.seq=0;this.id=null;this.room=null;this.share='';this.chat=[];this.unread=0;this.wait=null;this.log=[];this.early={};this.dl=0;this.st='connecting'}
 player(){return this.room&&this.id?this.room.pl.findIndex(p=>p.id===this.id):-1}
 host(){return!!this.room&&this.room.host===this.id}
 status(s,x){this.st=s;this.sx=x;const e=$('#net'),t=x||(s==='offline'?this.net.kind==='guest'?'房主斷線了，等他回來……':'連線中斷，正在重新連線……':'連線中……');if(e){e.hidden=s==='online';e.textContent=t}else if(s==='offline'&&$('.hold'))$('.hold').textContent=t}
 clock(ms){this.dl=ms?performance.now()+ms:0}
 msg(m){if(UI.online!==this)return;m=N.scrub(m);switch(m.t){
  case'you':this.id=m.id;this.code=m.code;if(m.share)this.share=m.share;N.tab.set('me',{kind:this.net.kind,code:m.code,token:this.net.token||'',name:this.net.name||this.name});if(this.net.token)N.disk.set('last',{code:m.code,token:this.net.token,at:Date.now()});try{history.replaceState(null,'','#r-'+m.code.toLowerCase())}catch(e){}return;
  case'share':this.share=m.url;if(!UI.s)lobby();return;
  case'fail':case'bye':return end(m.m,m);
  case'room':awake();this.room=m;this.clock(m.dl);if(m.phase==='lobby'){if(UI.s)UI.quitGame();this.q=[];lobby()}else{if(UI.s)UI.retag();back();if(!UI.s)app().innerHTML='<p class="hold">正在進入房間……</p>'}return;
  case'state':if(UI.s&&m.ep===this.ep&&m.seq<this.seq)return;this.ep=m.ep;this.q=[];this.early={};this.seq=m.seq;this.log=m.lg||[];this.clock(m.dl);this.settle({ok:false,error:''});{const s=N.unpack(m.s,m.me);s.log=this.log;this.tag(s);UI.start(s,true);chatBox();this.status(this.st,this.sx);back()}return;
  case'ev':if(!UI.s)return;if(m.ep!==this.ep)return this.sync();if(m.seq<=this.seq)return;if(m.seq!==this.seq+1){this.early[m.seq]=m;setTimeout(()=>{if(this.early[m.seq])this.sync()},700);return}this.seq=m.seq;this.clock(m.dl);this.q.push(m);if(this.wait&&m.by===this.player())this.settle({ok:true,played:new Promise(r=>m.done=r)});UI.run();{const n=this.early[m.seq+1];if(n){delete this.early[m.seq+1];this.msg(n)}}return;
  case'hb':{const behind=()=>!this.room||m.rv>(this.room.rv||0)||this.room.phase!=='lobby'&&(m.ep!==this.ep||m.seq>this.seq);if(behind())setTimeout(()=>{if(UI.online===this&&behind())this.sync()},1200);return}
  case'no':if(m.m)UI.toast(m.m);this.settle({ok:false,error:''});return;
  case'err':UI.toast(m.m);return;
  case'chat':this.chat.push(m);if(this.chat.length>60)this.chat.shift();chatAdd(m);if(m.p>=0&&UI.s)UI.bubble(m.p,m.x);return}}
 sync(){const t=Date.now();if(t-(this.asked||0)<1500)return;this.asked=t;this.net.send({t:'sync'})}
 settle(r){const w=this.wait;if(!w)return;this.wait=null;clearTimeout(w.tm);w.res(r)}
 act(a){return new Promise(res=>{this.settle({ok:false,error:''});const w=this.wait={res};w.tm=setTimeout(()=>{if(this.wait===w){this.settle({ok:false,error:'沒有收到回應，正在重新同步'});this.asked=0;this.sync()}},9000);if(!this.net.send({t:'act',seq:this.seq,a}))this.settle({ok:false,error:'連線中斷，連上後再試一次'})})}
 /* 輪到畫面播放這一步時，才把狀態換成新的 */
 apply(m){const me=m.me;for(const e of m.ev)if(e.t==='item'&&me&&e.p===me.p&&me.gk)e.k=me.gk.shift()||null;this.log.push(...(m.lg||[]));if(this.log.length>80)this.log.splice(0,this.log.length-80);const s=N.unpack(m.s,me);s.log=this.log;this.tag(s);Object.assign(UI.s,s)}
 /* players[].ai 對線上玩家代表「不是我在操作」：null 是我、remote 線上、gone 斷線、auto 電腦代打 */
 tag(s){s.players.forEach((p,i)=>{const r=this.room&&this.room.pl[i];p.ai=!r?'remote':r.id&&r.id===this.id?r.auto?'auto':null:r.k==='ai'?r.ai:r.auto?'auto':r.on?'remote':'gone'})}
 /* 打到一半離開時留著座位憑證，之後按「回到房間」能坐回去 */
 quit(){N.tab.set('me',null);if(this.room&&!(this.room.phase==='playing'&&this.player()>=0))N.disk.set('last',null);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}this.settle({ok:false,error:''});this.net.close();dim()}
}
function end(m,o){const w=UI.online;UI.online=null;w.settle({ok:false,error:''});N.tab.set('me',null);if(!o.keep&&!o.dup&&!o.again)N.disk.set('last',null);try{w.net.close()}catch(e){}dim();UI.quitGame();home(o.again&&!o.keep&&w.net.kind==='guest'?w.net.code:'',m)}
function connect(kind,o){const w=UI.online=new Online();w.name=o.name;N.disk.set('name',o.name);w.net=N.open(kind,{msg:m=>w.msg(m),status:(s,x)=>w.status(s,x)});UI.h.g=[];app().innerHTML=`<p class="hold" role="status">正在連線……</p><div class="nav">${btn('g','取消',()=>{UI.menu();home()})}</div>`;w.net.start(o)}

/* 線上對局時別讓螢幕自己關掉：手機一鎖屏就會斷線 */
let lock=null,asking=false;const dim=()=>{if(lock)lock.release().catch(()=>{});lock=null},awake=async()=>{if(lock||asking||document.hidden)return;asking=true;try{const l=await navigator.wakeLock.request('screen');if(UI.online){lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null})}else l.release()}catch(e){}asking=false};
document.addEventListener('visibilitychange',()=>{if(UI.online)awake()});

/* ---- 入口：開房或加入 ---- */
const nameNow=()=>N.clean($('#oname')?.value||'',8)||'玩家',linked=()=>N.goodCode((/^#r-([a-z0-9]{5})$/i.exec(location.hash)||[])[1]),isFile=location.protocol==='file:';
/* 公開的網站版。換網址時改這裡 */
const SITE='<a href="https://iamsvito.github.io/zhuke-monopoly/" target="_blank" rel="noopener">iamsvito.github.io/zhuke-monopoly</a>';
const HOW={
 claude:()=>'<section class="panel"><h2>怎麼讓朋友加入</h2><ol class="how"><li>打開這個頁面右上角的 Share，輸入朋友的 email 邀請他，權限先選 Viewer。他要用那個 email 登入 Claude。</li><li>你建立房間，把 5 碼代碼傳給他。</li><li>他打開同一個頁面，按「線上多人」，輸入代碼加入。</li></ol><p>朋友打開後顯示不能連線的話，把他的權限改成 Editor 再試。Editor 也能修改這個頁面，只給信任的人。</p><p>朋友沒有 Claude 帳號的話，大家一起改用網站版，不用登入：'+SITE+'</p></section>',
 peer:()=>`<section class="panel"><h2>怎麼和朋友玩</h2><ol class="how">${isFile?'<li>先把這份遊戲檔案傳給朋友，兩邊要用同一份。用手機或不想傳檔案，就一起改用網站版：'+SITE+'</li><li>一個人按「建立房間」，把 5 碼代碼傳給朋友。</li><li>朋友打開遊戲，按「線上多人」，輸入代碼加入。</li>':'<li>一個人按「建立房間」，把連結傳給朋友。</li><li>朋友打開連結，按「加入房間」。</li>'}<li>斷線會自動接回來。不小心關掉的話，回到這裡按「回到房間」，房主按「繼續主持房間」，24 小時內都能接著玩。</li></ol><p>連線後，房主和朋友的裝置會直接互傳資料，彼此有辦法看到對方的 IP 位址，所以只和認識的人玩。有些公司、學校或行動網路會擋這種連線，換一個網路再試。</p><details><summary>進階：換配對伺服器</summary><label>網址<input id="obrk" autocomplete="off" spellcheck="false" placeholder="留空就用 PeerJS 的公用伺服器"></label>${btn('g','儲存',()=>{const v=$('#obrk').value.trim();try{N.broker(v)}catch(e){return UI.toast('網址格式不對')}N.disk.set('broker',v||null);UI.toast('已儲存')})}<p>雙方找到彼此要靠 PeerJS 的免費公用伺服器，它停擺時才需要換。自己架設的指令是 <code>npx peerjs --port 9000 --path /</code>，大家要填同一個網址。</p></details></section>`};
async function home(code='',warn=''){UI.quitGame();UI.h.g=[];app().innerHTML='<p class="hold">正在確認連線方式……</p>';const mode=await N.mode();if(UI.online||UI.s||!$('.hold'))return;code=N.goodCode(code||linked());
 const ws=mode==='ws',ok=ws||mode==='claude'||mode==='peer',fresh=x=>x&&Date.now()-x.at<(ws?3:24)*3600e3,last=mode!=='claude'&&N.disk.get('last'),kept=!ws&&N.disk.get('host'),hostNow=x=>connect(ws?'ws':'host',{name:nameNow(),...x}),joinNow=x=>connect(ws?'ws':'guest',{name:nameNow(),...x});
 const nm=N.disk.get('name')||['王太太','陳工','林房東','張副理','小籠包','阿福'][Math.random()*6|0],join=()=>{const c=N.goodCode($('#ocode').value);if(c.length!==5)return UI.toast('房間代碼是 5 個英數字');joinNow({code:c,...(last&&last.code===c?{token:last.token}:{})})};
 app().innerHTML=`<div class="setup"><h1>線上多人</h1>${warn?`<p class="warn panel">${warn}</p>`:''}${ok?`
 <section class="panel"><label><h2>你的名字</h2><input id="oname" maxlength="8" value="${N.clean(nm,8)}"></label></section>
 <div class="duo"><section class="panel"><h2>加入朋友的房間</h2><label>房間代碼<input id="ocode" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${code}" placeholder="例如 K7M2P"></label>${btn('g','加入房間',join,code?'r':'b')}${fresh(last)&&last.code!==code?btn('g',`回到房間 ${N.goodCode(last.code)}`,()=>joinNow({code:last.code,token:last.token,back:true}),'y'):''}</section>
 <section class="panel"><h2>自己開房間</h2><p>${ws?'開好後把連結傳給朋友，最多 4 人同局，其他人可以觀戰。':'你的頁面會當裁判，最好用電腦開，遊戲中讓這個分頁一直開著。最多 4 人同局，其他人可以觀戰。'}</p>${btn('g','建立房間',()=>hostNow(),code?'b':'r')}${fresh(kept)&&kept.r?.phase==='playing'?btn('g',`繼續主持房間 ${N.goodCode(kept.code)}`,()=>hostNow({resume:true}),'y'):''}</section></div>${HOW[mode]?HOW[mode]():''}`
 :`<section class="panel"><h2>這個頁面目前不能連線</h2><p>${mode==='claude-off'?'房間服務沒有回應。先確認你已登入 Claude，再重新整理。你是受邀的朋友的話，請頁面擁有者把你的權限改成 Editor，或一起改用網站版：'+SITE:N.WHY.browser}</p></section>`}
 <div class="nav">${btn('g','回主選單',UI.menu)}</div></div>`;
 const c=$('#ocode');if(c){c.oninput=()=>c.value=N.goodCode(c.value);c.onkeydown=e=>{if(e.key==='Enter')join()};if(code)$('#oname').focus()}if($('#obrk'))$('#obrk').value=N.disk.get('broker')||''}
addEventListener('hashchange',()=>{if(!UI.online&&!UI.s&&linked())home()});
UI.onlineHome=home;

/* ---- 大廳 ---- */
function lobby(){const w=UI.online,r=w&&w.room;if(!r||r.phase!=='lobby'||UI.s)return;const me=r.seats.find(s=>s.id===w.id),host=w.host(),send=m=>()=>w.net.send(m),nameBox=$('#oname'),keep=nameBox&&document.activeElement===nameBox?[nameBox.value,nameBox.selectionStart]:null,y=scrollY;UI.h.g=[];
 const tail='#r-'+r.code.toLowerCase(),link=w.net.kind==='ws'?((/^(localhost|127\.|\[::1\])/.test(location.host)&&w.share)||location.origin)+'/'+tail:N.now()==='peer'&&!isFile?location.href.split('#')[0]+tail:'',seg=(o,v,f)=>`<div class="seg">${o.map(([k,n])=>`<button type="button" aria-pressed="${k===v}" ${host?`data-h="${on('g',()=>f(k))}"`:'disabled'}>${n}</button>`).join('')}</div>`,cfg=c=>w.net.send({t:'cfg',cfg:c});
 const full=r.seats.filter(s=>s.k!=='open'),wait=full.find(s=>s.k==='human'&&s.id!==r.host&&(!s.ready||!s.on)),mem=r.mem.find(m=>m.id===w.id);
 app().innerHTML=`<div class="setup lob"><div class="rc panel"><div><span>房間代碼</span><b class="big">${r.code}</b></div>${link?`<input id="olink" readonly value="${link}" aria-label="邀請連結">`:`<p>朋友打開${isFile?'同一份遊戲檔案':'同一個頁面'}，按「線上多人」輸入代碼就能加入。</p>`}${btn('g',link?'複製連結':'複製代碼',()=>copy(link||r.code),'y')}</div>
 <p id="net" class="warn panel" ${w.st==='online'?'hidden':''}></p>
 <div class="seats">${r.seats.map((s,i)=>s.k==='open'?`<div class="sit panel none"><p>${me?'等朋友加入':'空位'}</p>${host?`<div class="act2">${Object.entries(ZK.AI.NAMES).filter(([k])=>['easy','normal','hard'].includes(k)).map(([k,n])=>btn('g','電腦・'+n,send({t:'seat',i,k:'ai',ai:k}))).join('')}</div>`:''}${!me?btn('g','坐這裡',send({t:'sit',i}),'b'):''}</div>`
  :`<div class="sit panel ${s.id===w.id?'mine':''}" style="--c:${Art.COLORS[full.indexOf(s)]}">${Art.token(s.job,Art.COLORS[full.indexOf(s)])}<div><b>${s.k==='ai'?'電腦・'+ZK.AI.NAMES[s.ai]:s.name}</b><small>${ZK.JOBS[s.job].name}</small><small class="${s.k==='ai'||s.ready||s.id===r.host?'up':'dn'}">${s.k==='ai'?'隨時可以開始':!s.on?'斷線中':s.id===r.host?'房主':s.ready?'準備好了':'還在挑角色'}</small></div>${host&&s.id!==w.id?btn('g',s.k==='ai'?'移除':'請離開',s.k==='ai'?send({t:'seat',i,k:'open'}):send({t:'kick',id:s.id}),'x'):''}</div>`).join('')}</div>
 <div class="nav go2">${btn('g','離開房間',()=>UI.menu())}${me?host?btn('g',full.length<2?'至少要兩位玩家':wait?`等 ${wait.name} 準備`:'開始遊戲',send({t:'start'}),'r',full.length<2?'可以加電腦':wait?'還有人沒準備好':''):btn('g',me.ready?'取消準備':'準備好了',send({t:'ready',on:!me.ready}),me.ready?'':'r'):'<p class="wt">你正在觀戰席</p>'}</div>
 <section class="panel"><div class="duo2"><label>你的名字<input id="oname" maxlength="8" value="${mem?mem.name:''}"></label></div>${me?`<h2>你的角色</h2><div class="jobs">${Object.keys(ZK.JOBS).map(k=>{const j=ZK.JOBS[k];return`<button type="button" class="job" aria-pressed="${me.job===k}" data-h="${on('g',send({t:'job',job:k}))}">${Art.token(k,Art.COLORS[full.indexOf(me)])}<b>${j.name}</b><span>資金 ${j.cash.toLocaleString()}</span><dl><dt>薪水</dt><dd>每圈 ${j.salary.toLocaleString()}</dd><dt>專長</dt><dd>${j.skill}</dd><dt>風險</dt><dd>${j.risk}</dd></dl></button>`}).join('')}</div>`:''}</section>
 <section class="panel"><h2>規則${host?'':'（由房主決定）'}</h2>${seg([['landlord','竹北地主模式'],['classic','經典模式']],r.cfg.mode,v=>cfg({mode:v}))}${r.cfg.mode==='landlord'?seg(N.ROUNDS.map(n=>[n,n+' 輪']),r.cfg.rounds,v=>cfg({rounds:v})):'<p>打到只剩一人沒有破產，通常要 50 輪左右。</p>'}<h2>每次決定的時間</h2>${seg(N.SECS.map(n=>[n,n?n+' 秒':'不限時']),r.cfg.sec,v=>cfg({sec:v}))}<p>逾時會自動跳過這一步，連續兩次就先由電腦代打。</p></section>
 <section class="panel"><h2>背景音樂</h2>${UI.volSeg('g',lobby)}<p>只影響這台裝置。大家在同一個房間裡玩的話，開一台就夠了。</p></section>
 ${r.mem.some(m=>!r.seats.some(s=>s.id===m.id))?`<p class="panel wt">觀戰：${r.mem.filter(m=>!r.seats.some(s=>s.id===m.id)).map(m=>m.name).join('、')}</p>`:''}</div>`;
 const e=$('#oname');e.onchange=()=>w.net.send({t:'name',name:e.value});if(keep){e.value=keep[0];e.focus();e.setSelectionRange(keep[1],keep[1])}scrollTo(0,y);w.status(w.st,w.sx);UI.bgm()}
async function copy(t){try{await navigator.clipboard.writeText(t);UI.toast('已複製')}catch(e){const i=$('#olink')||Object.assign(document.createElement('input'),{value:t});if(!i.isConnected)document.body.append(i);i.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}if(!i.id)i.remove();UI.toast(ok?'已複製':'請手動複製：'+t)}}

/* ---- 對局中：聊天、代打、選單、倒數 ---- */
function chatBox(){const g=$('.game'),w=UI.online;if(!g||!w)return;const n=document.createElement('p');n.id='net';n.className='warn panel';n.hidden=true;g.append(n);const c=document.createElement('section');c.id='chat';c.className='panel';c.hidden=true;c.innerHTML=`<header><b>聊天</b><button type="button" id="cx">關閉</button></header><div id="cl" aria-live="polite"></div><div class="qk"></div><form id="cf"><input id="ci" maxlength="40" autocomplete="off" aria-label="訊息" placeholder="說點什麼"><button type="submit" class="b">送出</button></form>`;g.append(c);
 N.QUICK.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>w.net.send({t:'say',q:i});$('.qk',c).append(b)});$('#cx').onclick=()=>UI.chat(false);$('#cf').onsubmit=e=>{e.preventDefault();const v=$('#ci').value.trim();if(v&&w.net.send({t:'say',x:v}))$('#ci').value=''};w.chat.forEach(m=>chatAdd(m,true))}
function chatAdd(m,quiet){const L=$('#cl');if(!L)return;const p=document.createElement('p'),b=document.createElement('b');b.textContent=m.name+'：';if(m.p>=0)b.style.color=Art.COLORS[m.p];p.append(b,m.x);L.append(p);while(L.children.length>60)L.firstChild.remove();L.scrollTop=L.scrollHeight;if(!quiet&&$('#chat').hidden&&m.p!==UI.online.player()){UI.online.unread++;const e=$('#cbtn');if(e)e.textContent=`聊天 ${UI.online.unread}`}}
UI.chat=on=>{const c=$('#chat');if(!c)return;c.hidden=!(on??c.hidden);UI.online.unread=0;const e=$('#cbtn');if(e)e.textContent='聊天';if(!c.hidden){$('#cl').scrollTop=1e6;if(innerWidth>1020)$('#ci').focus()}};
function back(){const w=UI.online,m=$('.mid');if(!m||!w)return;const p=w.player(),auto=p>=0&&w.room.pl[p].auto&&w.room.phase==='playing',e=$('.bk');if(e&&!auto)e.remove();if(auto&&!e){const d=document.createElement('div');d.className='bk panel';d.append('電腦正在幫你代打');const b=document.createElement('button');b.type='button';b.className='r';b.textContent='我回來了';b.onclick=()=>w.net.send({t:'back'});d.append(b);m.append(d)}}
UI.onlineMenu=()=>UI.open(d=>{const w=UI.online,r=w.room,p=w.player(),v=r.votes.includes(p),alive=p>=0&&UI.s.players[p].alive&&!UI.s.over;return{title:`房間 ${r.code}`,xl:'繼續',body:`<div class="mb" style="width:100%">${btn('d','繼續遊戲',()=>UI.close(d),'y w')}${btn('d','竹北新聞',UI.newsDlg)}${btn('d','遊戲規則',UI.rulesDlg)}${btn('d','設定',UI.settingsDlg)}${btn('d',v?'收回結算提議':'提議直接結算',()=>w.net.send({t:'vote',on:!v}),'',alive?'':'你現在不能提議')}${btn('d','離開房間',async()=>{if(await UI.ask('離開房間',w.net.kind==='host'?'你是房主，離開後房間會關閉，大家都不能再玩。只是想暫停的話，直接關掉這個分頁，之後按「線上多人」再按「繼續主持房間」。':N.now()==='claude'?'離開後由電腦接手你的位置。在同一個分頁輸入同樣的代碼可以再回來。':'離開後由電腦接手你的位置。之後在這個瀏覽器按「線上多人」，再按「回到房間」就能坐回來。','離開'))UI.menu()},'w')}</div>${r.votes.length?`<p>提議直接結算：${r.votes.map(i=>UI.s.players[i].name).join('、')}（${r.votes.length}／${r.need}，全員同意才會結束）</p>`:''}<p>線上對局不能暫停，其他人會繼續玩。</p>`}});
setInterval(()=>{const w=UI.online,e=$('#clk');if(!e||!w)return;const s=w.dl?Math.ceil((w.dl-performance.now())/1000):0;e.hidden=!(s>0);if(s>0){e.textContent=`${s} 秒`;e.classList.toggle('hot',s<=10)}},250);

/* 重新整理或斷線重開後，自動回到原本的房間 */
UI.onlineResume=()=>{const h=linked();let m=N.tab.get('me');
 // 直接打開檔案時，瀏覽器偶爾會在重新整理後弄丟分頁暫存，改用網址裡的代碼對照存檔
 if(!m&&h&&performance.getEntriesByType('navigation')[0]?.type==='reload'){const k=N.disk.get('host'),l=N.disk.get('last'),o={code:h,name:N.disk.get('name')};if(k?.code===h)m={...o,kind:'host'};else if(l?.code===h)m={...o,token:l.token,kind:document.querySelector('meta[name="zk-online"]')?'ws':'guest'}}
 if(!m||!m.code||h&&h!==m.code)return!!h&&(home(),true);
 (async()=>{const mode=await N.mode(),o={name:N.clean(m.name,8)||'玩家',code:m.code,token:m.token,back:true},page=mode==='claude'||mode==='peer';if(m.kind==='ws'&&mode==='ws')connect('ws',o);else if(m.kind==='host'&&page&&N.disk.get('host')?.code===m.code)connect('host',{...o,resume:true});else if(m.kind==='guest'&&page)connect('guest',o);else{N.tab.set('me',null);home(m.code)}})();
 app().innerHTML='<p class="hold">正在回到房間……</p>';return true};
})();
