#!/usr/bin/env node
/* 把整個遊戲包成一個 HTML，輸出到 dist/：
     index.html              放上網站用
     竹科太太大富翁.html      內容相同，點兩下就能玩，也可以直接傳給朋友
   只有一個檔案，更新後不會出現新舊程式混在一起的情況。用法：node tools/build.js */
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'dist'),read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const js=f=>{const s=read(f);if(s.includes('<!--'))throw Error(f+' 含有 HTML 註解標記，不能直接放進頁面');return`<script>\n${s.replace(/<\/script/gi,'<\\/script').trim()}\n</script>`};
let html=read('index.html');
html=html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g,(_,f)=>`<style>\n${read(f).trim()}\n</style>`);
// 平常 PeerJS 是要連線時才載入，單一檔案版直接放進去
html=html.replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,f)=>(f==='js/online/net.js'?js('js/vendor/peerjs.min.js')+'\n':'')+js(f));
const left=/(?:src|href)="(?:js|css)\/[^"]*"/.exec(html);if(left)throw Error('還有外部檔案沒有放進去：'+left[0]);
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);for(const f of['index.html','竹科太太大富翁.html'])fs.writeFileSync(path.join(OUT,f),html);
console.log(`完成：dist/竹科太太大富翁.html（${(Buffer.byteLength(html)/1024).toFixed(0)} KB）`);
