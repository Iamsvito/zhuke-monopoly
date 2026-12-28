/* 存檔：本機瀏覽器 localStorage；另可匯出 / 匯入存檔碼跨裝置帶走 */
(()=>{const ZK=globalThis.ZK,P='zhubei-monopoly:',mem={};let ok=true;
const get=k=>{try{return JSON.parse(ZK.local.getItem(P+k))}catch(e){return mem[k]??null}};
const set=(k,v)=>{mem[k]=v;try{ZK.local.setItem(P+k,JSON.stringify(v));return ok=true}catch(e){return ok=false}};
function valid(s){try{ZK.Engine.migrate(s);if(!s||s.v!==3||!Array.isArray(s.players)||s.players.length<2||s.players.length>4||Object.keys(s.lands).length!==ZK.OWNABLE.length)return false;
 const clean=x=>typeof x==='string'?!/[<>&"]/.test(x):x&&typeof x==='object'?Object.entries(x).every(([k,v])=>clean(k)&&clean(v)):true;if(!clean(s))return false;
 const num=['cash','deposit','loan','salary','pos','happy','jail'];if(!s.players.every(p=>ZK.JOBS[p.job]&&Array.isArray(p.bag)&&p.bag.every(k=>Object.hasOwn(ZK.ITEMS,k))&&(!p.god||ZK.GODS[p.god.k])&&num.every(k=>Number.isFinite(p[k]))))return false;if(!ZK.Engine.ECON[s.econ.phase]||!s.players[s.turn])return false;
 for(const p of s.players)ZK.Engine.assets(s,p.id);return true}catch(e){return false}}
ZK.Store={SLOTS:['auto','1','2','3'],save:(k,s)=>set('save-'+k,{at:Date.now(),s}),load:k=>{const d=get('save-'+k);return d&&valid(d.s)?d:null},
 prefs:()=>({speed:1,sfx:true,bgm:2,bgmG:0,zoom:null,d3:true,over:false,...get('prefs')}),setPrefs:v=>set('prefs',v),works:()=>ok,
 encode:s=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))),
 decode:t=>{try{const s=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0))));return valid(s)?s:null}catch(e){return null}}};
})();
