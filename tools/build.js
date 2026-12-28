#!/usr/bin/env node
/* 把整個遊戲包成一個 HTML，輸出到 dist/：
     index.html              放上網站用。音樂另外放在 music/，走到那個地方才下載，開啟時比較快
     竹科太太大富翁.html      連音樂都包在裡面，點兩下就能玩，也可以直接傳給朋友
   程式只有一個檔案，更新後不會出現新舊程式混在一起的情況。用法：node tools/build.js */
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'dist'),read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const js=f=>{const s=read(f);if(s.includes('<!--'))throw Error(f+' 含有 HTML 註解標記，不能直接放進頁面');return`<script>\n${s.replace(/<\/script/gi,'<\\/script').trim()}\n</script>`};
let html=read('index.html');
html=html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g,(_,f)=>`<style>\n${read(f).trim()}\n</style>`);
// 平常 PeerJS 是要連線時才載入，單一檔案版直接放進去
html=html.replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,f)=>(f==='js/online/net.js'?js('js/vendor/peerjs.min.js')+'\n':'')+js(f));
const left=/(?:src|href)="(?:js|css)\/[^"]*"/.exec(html);if(left)throw Error('還有外部檔案沒有放進去：'+left[0]);
const songs=fs.readdirSync(path.join(ROOT,'music')).filter(f=>f.endsWith('.js')).sort(),mark=/ZK\.tune=\([\s\S]*?<\/script>/,full=html.replace(mark,m=>m+songs.map(f=>'\n'+js('music/'+f)).join(''));if(full===html)throw Error('找不到放音樂的位置');
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'music'),{recursive:true});fs.writeFileSync(path.join(OUT,'index.html'),html);fs.writeFileSync(path.join(OUT,'竹科太太大富翁.html'),full);for(const f of songs)fs.copyFileSync(path.join(ROOT,'music',f),path.join(OUT,'music',f));
const kb=s=>(Buffer.byteLength(s)/1024).toFixed(0)+' KB';console.log(`完成：dist/index.html（${kb(html)}）、dist/music（${songs.length} 首）、dist/竹科太太大富翁.html（${kb(full)}）`);
