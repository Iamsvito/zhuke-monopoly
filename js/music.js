/* 背景音樂的播放：載入、循環、換歌、短曲。該放哪一首由 ui.js 的 UI.bgm() 決定。
   聲音檔在 music/，輪到那首歌才載入；單一檔案版已經全部包在裡面 */
(()=>{const ZK=globalThis.ZK,S=ZK.Sound,T=ZK.TUNES,M=ZK.Music={vol:0,want:null,now:null,solo:null,onplay:null,onend:null},LV=[0,.2,.4,.75],KEEP=4,BACK=45e3;
const raw={},buf=new Map(),busy={},spot={},ms=()=>performance.now();let out=null,cur=null,one=null;
/* music/*.js 用這個把聲音檔交進來：a、b 是循環的起點和終點（秒） */
ZK.tune=(k,a,b,d)=>{raw[k]={a,b,d}};
const fetchTune=k=>raw[k]?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');e.onload=()=>{e.remove();raw[k]?ok():no(Error(k))};e.onerror=()=>{e.remove();no(Error(k))};e.src=`music/${k}.js`;document.head.append(e)});
const decode=k=>new Promise((ok,no)=>{const s=atob(raw[k].d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const p=S.ctx().decodeAudioData(u.buffer,ok,no);p&&p.catch(()=>{})});
/* 解開後的聲音很佔記憶體，只留最近的幾首；短曲不大，一直留著 */
const trim=()=>{const L=[...buf.keys()].filter(k=>!T[k].once&&(!cur||k!==cur.k));while(L.length>=KEEP)buf.delete(L.shift())};
M.load=k=>{if(buf.has(k)){const b=buf.get(k);buf.delete(k);buf.set(k,b);return Promise.resolve(b)}if(!S.ctx())return Promise.reject(Error('no audio'));return busy[k]||(busy[k]=fetchTune(k).then(()=>decode(k)).then(b=>{delete busy[k];buf.set(k,b);trim();return b},e=>{delete busy[k];throw e}))};
/* 先載好等一下要放的歌。沒開音樂就不要浪費流量 */
M.soon=k=>{if(M.vol&&k&&S.ctx())M.load(k).catch(()=>{})};
/* 淡入和淡出各用一個音量節點，互不干擾，換得再快也不會爆音 */
const voice=(k,b,at,from,fade=.6)=>{const c=S.ctx(),n=c.createBufferSource(),i=c.createGain(),o=c.createGain(),r=raw[k];n.buffer=b;if(!T[k].once){n.loop=true;n.loopStart=r.a;n.loopEnd=Math.min(r.b,b.duration)}if(from){i.gain.setValueAtTime(0,at);i.gain.linearRampToValueAtTime(1,at+fade)}n.connect(i).connect(o).connect(out);n.start(at,from);return{k,n,o,at,from}};
const stop=(v,d)=>{const t=S.ctx().currentTime;v.o.gain.setValueAtTime(1,t);v.o.gain.linearRampToValueAtTime(0,t+d);v.n.stop(t+d+.05)};
const spotOf=v=>{const r=raw[v.k],t=v.from+Math.max(0,S.ctx().currentTime-v.at);return t<r.b||T[v.k].once?t:r.a+(t-r.a)%(r.b-r.a)};
const drop=d=>{if(!cur)return;spot[cur.k]={p:spotOf(cur),t:ms()};stop(cur,d);cur=null;M.now=null};
const level=()=>LV[M.vol||(M.solo?2:0)];
const pick=()=>M.solo||(M.vol?M.want:null);
/* 剛離開不久的歌從中斷的地方接下去（例如關掉銀行視窗），隔久了就從頭放 */
function swap(k,b){const gap=cur?.3:.04;drop(.38);const s=spot[k],from=s&&!M.solo&&ms()-s.t<BACK&&s.p>3?s.p:0;const v=cur=voice(k,b,S.ctx().currentTime+gap,from);M.now=k;if(T[k].once)v.n.onended=()=>{if(cur!==v)return;cur=null;M.now=null;if(M.solo===k)M.solo=null;M.onend&&M.onend();run()};M.onplay&&M.onplay(k)}
function run(){const c=S.ctx();if(!c||one)return;if(!out){out=c.createGain();out.gain.value=0;out.connect(c.destination)}out.gain.setTargetAtTime(level(),c.currentTime,.06);const k=pick();if(!k)return drop(.38);if(cur&&cur.k===k)return;
 // 新歌準備好才換，網路慢的時候舊歌會繼續放，不會突然沒聲音
 M.load(k).then(b=>{if(pick()===k&&!one&&!(cur&&cur.k===k))swap(k,b);extra()},()=>{})}
let more=false;const extra=()=>{if(more||!M.vol)return;more=true;setTimeout(()=>{for(const k in T)if(T[k].once)M.soon(k)},2500)};
M.go=k=>{if(k!==M.want){M.want=k;run()}};
M.level=v=>{if(v!==M.vol){M.vol=v;S.boost=[1,1.2,1.6,2.4][v];run()}};
/* 音樂盒試聽；null 是停止試聽，回到原本的歌 */
M.preview=k=>{M.solo=k;hush(.2);run()};
/* 短曲：背景音樂先停，放完再接回去。沒開音樂或還沒載好就回傳 false，由呼叫的地方改放音效。
   from 是從第幾秒開始放。回傳值是多久之後才真的聽得到（毫秒），要和畫面對拍的時候用 */
M.sting=(k,from=0)=>{const b=buf.get(k),c=S.ctx();if(!M.vol||M.solo||!b||!c||c.state!=='running')return false;hush(.1);drop(.12);const v=one=voice(k,b,c.currentTime+.05,from,.04);v.n.onended=()=>{if(one===v){one=null;run()}};return 50+Math.min(.25,c.outputLatency||c.baseLatency||0)*1000};
const hush=d=>{if(!one)return;const v=one;one=null;stop(v,d)};
M.hush=()=>{if(one){hush(.5);run()}};
S.ready=run;M.tap=()=>out;
})();
