#!/usr/bin/env node
/* 音樂檢查：54 格都有歌、每首歌都有檔案、循環點合理、出處寫清楚。用法：node test/music.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),run=f=>vm.runInThisContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{filename:f});
run('js/data/board.js');run('js/data/music.js');const ZK=globalThis.ZK,T=ZK.TUNES;let n=0;const ok=(c,m)=>{n++;if(!c){console.error('不合格：'+m);process.exitCode=1}};
for(const c of ZK.BOARD)ok(T[ZK.TUNE_AT[c.id]],c.name+' 沒有歌');
const seen={};for(const k in T)for(const c of(T[k].cells||'').split(' ').filter(Boolean)){ok(ZK.IDX[c]!=null,`${k} 寫了不存在的格子 ${c}`);ok(!seen[c],c+' 重複指定');seen[c]=1}
ok(new Set(Object.values(T).map(t=>t.name)).size===Object.keys(T).length,'曲名重複');
/* 把 MP3 一格一格讀過去，得到實際秒數和最低的位元率 */
let low=1e9;const secs=b=>{let i=0,f=0;while(i+4<=b.length&&b[i]===0xff&&(b[i+1]&0xe0)===0xe0){const br=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][b[i+2]>>4],sr=[44100,48000,32000][b[i+2]>>2&3],len=Math.floor(144*br*1000/sr)+(b[i+2]>>1&1);if(!br||!sr)break;low=Math.min(low,br);i+=len;f+=1152/sr}return[f,b.length-i]};
const have={};ZK.tune=(k,a,b,d)=>{have[k]=1;low=1e9;const m=Buffer.from(d,'base64'),[s,rest]=secs(m);ok(low>=160,`${k} 只有 ${low} kbps，壓太多會有吱吱滋滋的雜音`);ok(T[k],k+' 沒有列在曲目裡');ok(rest===0,`${k} 的 MP3 不完整，剩 ${rest} 位元組`);if(T[k]?.once)ok(a===0&&b===0&&s>2&&s<15,k+' 短曲長度不對');else ok(a>0&&b-a>20&&s>=b+.08,`${k} 循環點不合理：${a}→${b}，全長 ${s.toFixed(2)}`)};
for(const f of fs.readdirSync(path.join(ROOT,'music'))){run('music/'+f);ok(have[path.basename(f,'.js')],f+' 的名稱和內容對不上')}
for(const k in T){ok(have[k],k+' 少了聲音檔');ok(T[k].name&&T[k].from&&T[k].at,k+' 的說明不完整')}
console.log(process.exitCode?'音樂檢查沒過':`音樂檢查通過：${Object.keys(T).length} 段，${n} 項`);
