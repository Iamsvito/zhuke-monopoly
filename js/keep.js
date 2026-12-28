/* 瀏覽器存檔的最底層：ZK.local、ZK.tab，用法和 localStorage、sessionStorage 一樣。
   放在網站上時直接轉給瀏覽器。直接打開檔案（file://）時，Chrome 重新整理後大約一成會讀不到剛存的資料，
   但同一個分頁的 window.name 不會掉，所以多存一份在那裡，重新整理後把少掉的補回去。 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{},L=()=>localStorage,S=()=>sessionStorage;
const plain=A=>({getItem:k=>A().getItem(k),setItem:(k,v)=>A().setItem(k,v),removeItem:k=>A().removeItem(k)});
ZK.local=plain(L);ZK.tab=plain(S);if(location.protocol!=='file:')return;
const T='zk-t',put=(A,k,v)=>v===null?A().removeItem(k):A().setItem(k,v),times=()=>{try{return JSON.parse(L().getItem(T))||{}}catch(e){return{}}};
let bag={zk:1,L:{},S:{}}; // 每一筆是 [內容, 寫入時間]；內容 null 代表刪掉了
try{const o=JSON.parse(window.name);if(o&&o.zk===1&&performance.getEntriesByType('navigation')[0]?.type==='reload')bag=o}catch(e){}
const pack=()=>{try{window.name=JSON.stringify(bag)}catch(e){}};
/* 別的分頁後來又改過的就不要蓋掉 */
try{const t=times();let n=0;for(const k in bag.L){const[v,at]=bag.L[k];if(at>=(t[k]||0)&&L().getItem(k)!==v){put(L,k,v);t[k]=at;n++}}if(n)L().setItem(T,JSON.stringify(t));for(const k in bag.S)if(S().getItem(k)!==bag.S[k][0])put(S,k,bag.S[k][0])}catch(e){}pack();
const twice=(A,b)=>{const write=(k,v)=>{const at=Date.now();bag[b][k]=[v,at];pack();if(b==='L'){const t=times();t[k]=at;L().setItem(T,JSON.stringify(t))}put(A,k,v)};return{getItem:k=>A().getItem(k),setItem:(k,v)=>write(k,String(v)),removeItem:k=>write(k,null)}};
ZK.local=twice(L,'L');ZK.tab=twice(S,'S')})();
