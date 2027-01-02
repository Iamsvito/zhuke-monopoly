/* 音效：WebAudio 即時合成，沒有外部音檔。背景音樂在 music.js。
   音效和音樂各用一個輸出：音效要快，音樂要穩。音樂的緩衝區比較大，畫面忙的時候才不會斷斷續續冒出雜音。
   boost 是音效的放大倍數：音樂開得越大聲，音效也要跟著放大才聽得到 */
(()=>{const ZK=globalThis.ZK,S=ZK.Sound={sfx:true,ready:null,boost:1};let ac,mc;
/* 瀏覽器規定要先點過畫面才能出聲，所以第一次點的時候才建立。手機接完電話、切回來時也靠點一下恢復 */
S.ctx=()=>mc;
const make=h=>new(window.AudioContext||window.webkitAudioContext)({latencyHint:h}),both=f=>{for(const c of new Set([ac,mc]))if(c)f(c).catch(()=>{})};
const wake=()=>{if(!ac)try{ac=make('interactive');try{mc=make('playback')}catch(e){mc=ac}S.ready&&S.ready()}catch(e){return}if(!document.hidden)both(c=>c.state==='running'?Promise.resolve():c.resume())};
for(const t of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(t,wake,{capture:true,passive:true});
/* 切到別的分頁或鎖螢幕就安靜 */
document.addEventListener('visibilitychange',()=>both(c=>document.hidden?c.suspend():c.resume()));
/* 方波直接放會有刺耳的吱聲，所以都先過一個低通濾波，開頭用 4 毫秒淡入，避免喀一聲 */
const soft=c=>{if(!c.zk){const f=c.zk=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1900;f.Q.value=.5;f.connect(c.destination)}return c.zk};
function tone(c,f,at,d,type='square',v=.06){const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*S.boost,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(soft(c));o.start(t);o.stop(t+d)}
const FX={step:t=>t(440,0,.07,'triangle',.07),dice:t=>{for(let i=0;i<7;i++)t(180+Math.random()*260,i*.07,.06,'triangle',.12)},coin:t=>{t(988,0,.08);t(1319,.08,.22)},pay:t=>{t(392,0,.1);t(294,.1,.2)},card:t=>{[523,659,784].forEach((f,i)=>t(f,i*.07,.1,'triangle',.1))},bad:t=>{[330,277,220].forEach((f,i)=>t(f,i*.12,.16))},build:t=>{[200,200,400].forEach((f,i)=>t(f,i*.11,.07));t(800,.36,.2)},click:t=>t(620,0,.045,'triangle',.06),turn:t=>{t(587,0,.09,'triangle',.09);t(880,.1,.16,'triangle',.09)},win:t=>{[523,659,784,1047,784,1047].forEach((f,i)=>t(f,i*.14,.24))},jail:t=>{for(let i=0;i<4;i++)t(i%2?600:800,i*.16,.15)},
 /* 沒開音樂時代替短曲：三連音往上爬，1.429 秒落在重拍 */
 crown:t=>{up(t,[294,392,494,587]);[392,494,587,784].forEach(f=>t(f,1.429,1.2,'triangle',.08))},fallen:t=>{up(t,[196,262,311,392]);[311,294,277,262].forEach((f,i)=>t(f,1.429+i*.357,i===3?.9:.33,'square',.07))}},up=(t,L)=>L.forEach((f,i)=>{for(let j=0;j<3;j++)t(f,(i*3+j)*.119,.1,'triangle',.09)});
S.names=Object.keys(FX);
/* q 是速度，2 就是快一倍 */
S.play=(k,c=ac,q=1)=>{if(S.sfx&&c&&FX[k]&&!document.hidden)try{FX[k]((f,at,d,...z)=>tone(c,f,at/q,d/q,...z))}catch(e){}};
})();
