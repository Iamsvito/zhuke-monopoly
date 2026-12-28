/* 8-bit 風格音效與原創背景旋律（WebAudio 即時合成，無外部音檔） */
(()=>{const ZK=globalThis.ZK,S=ZK.Sound={sfx:true,music:false};let ac,timer,step=0;
const ctx=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}return ac};
function tone(f,at,d,type='square',v=.05){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}
const FX={step:()=>tone(520,0,.05,'square',.025),dice:()=>{for(let i=0;i<7;i++)tone(180+Math.random()*260,i*.07,.05,'square',.04)},coin:()=>{tone(988,0,.08);tone(1319,.08,.22)},pay:()=>{tone(392,0,.1);tone(294,.1,.2)},card:()=>{[523,659,784].forEach((f,i)=>tone(f,i*.07,.1,'triangle',.09))},bad:()=>{[330,277,220].forEach((f,i)=>tone(f,i*.12,.16))},build:()=>{[200,200,400].forEach((f,i)=>tone(f,i*.11,.07));tone(800,.36,.2)},click:()=>tone(700,0,.04,'square',.03),turn:()=>{tone(587,0,.09,'triangle',.08);tone(880,.1,.16,'triangle',.08)},win:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.14,.24))},jail:()=>{for(let i=0;i<4;i++)tone(i%2?600:800,i*.16,.15)}};
S.play=k=>{if(S.sfx&&FX[k])try{FX[k]()}catch(e){}};
// C 大調五聲音階，32 步循環
const M=[0,2,4,0,7,0,4,2,9,0,7,4,2,0,4,0,12,0,9,7,4,0,7,9,7,4,2,0,2,4,1,0],F={1:261.6,2:293.7,4:329.6,7:392,9:440,12:523.3},BS=[130.8,196,110,164.8,130.8,196,146.8,98];
S.setMusic=on=>{S.music=on;clearInterval(timer);if(on&&ctx())timer=setInterval(()=>{if(document.hidden)return;const n=M[step%32];if(n)tone(F[n],0,.22,'triangle',.045);if(step%4===0)tone(BS[(step/4)%8|0],0,.35,'square',.014);step++},190)};
})();
