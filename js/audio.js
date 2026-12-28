/* 音效：WebAudio 即時合成，沒有外部音檔。背景音樂在 music.js，兩邊共用同一個輸出。
   boost 是音效的放大倍數：音樂開得越大聲，音效也要跟著放大才聽得到 */
(()=>{const ZK=globalThis.ZK,S=ZK.Sound={sfx:true,ready:null,boost:1};let ac;
/* 瀏覽器規定要先點過畫面才能出聲，所以第一次點的時候才建立。手機接完電話、切回來時也靠點一下恢復 */
S.ctx=()=>ac;
const wake=()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});S.ready&&S.ready()}catch(e){return}if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})};
for(const t of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(t,wake,{capture:true,passive:true});
/* 切到別的分頁或鎖螢幕就安靜 */
document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})});
function tone(c,f,at,d,type='square',v=.05){const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v*S.boost,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}
const FX={step:t=>t(520,0,.05,'square',.038),dice:t=>{for(let i=0;i<7;i++)t(180+Math.random()*260,i*.07,.05,'square',.06)},coin:t=>{t(988,0,.08);t(1319,.08,.22)},pay:t=>{t(392,0,.1);t(294,.1,.2)},card:t=>{[523,659,784].forEach((f,i)=>t(f,i*.07,.1,'triangle',.09))},bad:t=>{[330,277,220].forEach((f,i)=>t(f,i*.12,.16))},build:t=>{[200,200,400].forEach((f,i)=>t(f,i*.11,.07));t(800,.36,.2)},click:t=>t(700,0,.04,'square',.035),turn:t=>{t(587,0,.09,'triangle',.08);t(880,.1,.16,'triangle',.08)},win:t=>{[523,659,784,1047,784,1047].forEach((f,i)=>t(f,i*.14,.24))},jail:t=>{for(let i=0;i<4;i++)t(i%2?600:800,i*.16,.15)}};
S.names=Object.keys(FX);
S.play=(k,c=ac)=>{if(S.sfx&&c&&FX[k]&&!document.hidden)try{FX[k]((...a)=>tone(c,...a))}catch(e){}};
})();
