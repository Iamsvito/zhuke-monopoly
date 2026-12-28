/* 原創向量美術：格子圖示、職業棋子、中央城市插畫、骰子 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{},A=ZK.Art={};
const K='#3b2314',svg=(b,v='0 0 24 24',c='')=>`<svg viewBox="${v}" class="${c}" aria-hidden="true">${b}</svg>`;
const r=(x,y,w,h,f,s=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${s?` stroke="${K}" stroke-width="1"`:''}/>`;
const p=(d,f='none',w=1,s=K)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const c=(x,y,R,f,s=1)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${f}"${s?` stroke="${K}" stroke-width="1"`:''}/>`;
const t=(x,y,s,f,m)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${f}">${m}</text>`;
const win=(x,y,n,m,dx,dy,w,h,f='#ffe48a')=>{let o='';for(let i=0;i<n;i++)for(let j=0;j<m;j++)o+=r(x+i*dx,y+j*dy,w,h,f,0);return o};
const I={
 go:p('M3 12 12 4l9 8','#d33',1)+r(5,12,14,9,'#fff3cf')+r(10,15,4,6,'#8a5a2b')+r(6.5,14,2.5,2.5,'#7cc4e8'),
 lantern:p('M2 5q10 5 20 0')+p('M7 7v2M17 7v2')+`<ellipse cx="7" cy="13" rx="4" ry="4.5" fill="#e53935" stroke="${K}"/><ellipse cx="17" cy="13" rx="4" ry="4.5" fill="#ffb300" stroke="${K}"/>`+p('M7 17.5v3M17 17.5v3M5 12h4M15 12h4'),
 house:p('M2 12 12 4l10 8z','#c0392b')+r(4,12,16,9,'#ffe9b5')+r(10,15,4,6,'#8a5a2b')+r(5.5,14,3,3,'#7cc4e8')+r(15.5,14,3,3,'#7cc4e8'),
 villa:p('M1 12 8 5l7 7z','#6d3bb0')+r(2.5,12,11,9,'#fff')+r(13.5,9,9,12,'#ffe9b5')+win(15,11,2,3,4,3.2,2,2,'#7cc4e8')+r(6,15,4,6,'#c79a2b')+c(19,5,2.4,'#ffd54f'),
 crane:r(4,12,8,9,'#f3c178')+win(5.5,14,2,2,3.2,3.4,2,2,'#fff')+p('M17 21V3M10 5h12M17 3l5 2M17 3l-7 2M12 5v5',"none",1.4,'#d35400')+r(10.7,9,2.6,2,'#777'),
 sea:c(17,7,3.4,'#ff8a3d')+p('M1 13q3-3 6 0t6 0 5 0 5 0v8H1z','#4aa7d6')+p('M3 17q2-2 4 0t4 0M13 18q2-2 4 0t4 0','none',1,'#fff'),
 oldst:p('M1 9q5-1 6-5h10q1 4 6 5z','#a63d2a')+r(3,9,18,12,'#e8a36a')+p('M5 21v-7q2.5-3 5 0v7zM14 21v-7q2.5-3 5 0v7z','#5d3a1e'),
 persimmon:c(8,14,5,'#f5761a')+c(17,15,4.5,'#ff9330')+p('M5 9l3 1 3-1M14.500 11l2.500 1 2.500-1','#3d8b3d')+p('M8 9V5M17 11V6'),
 mount:p('M1 21 8 7l4 6 4-8 7 16z','#4f9d5b')+p('M8 7l2.200 4-2 1-2-1zM16 5l2 5-2 1-2-1z','#fff'),
 plane:p('M2 13l9-2 4-8 2 .5-1 7 5-1 1.500 1.500-6 3-3 7-1.800-.5.300-6-6 1z','#eaf4fb'),
 tower:r(7,9,10,12,'#5fae9d')+r(9,5,6,4,'#79c7b6')+p('M12 5V1')+win(8.500,11,3,3,2.700,3,1.600,1.800),
 ship:p('M2 14h20l-3 6H5z','#c0392b')+r(7,9,9,5,'#fff')+r(12,5,3,4,'#f1c40f')+p('M1 21q3-2 6 0t6 0 6 0 4 0','none',1.200,'#2b7fb3'),
 jail:r(3,3,18,18,'#cfd3d6')+p('M7 3v18M12 3v18M17 3v18','none',2)+c(12,12,3,'#f7cfa3'),
 balloon:c(12,9,7,'#ef5350')+p('M12 2q-6 7 0 14M12 2q6 7 0 14','#ffd54f')+r(10,18,4,3.500,'#8a5a2b'),
 tax:p('M5 2h14v20l-2.300-2-2.300 2-2.400-2-2.300 2L7.300 20 5 22z','#fff')+t(12,14,9,'#c62828','稅'),
 fish:p('M2 12q8-9 16 0l4-4v8l-4-4q-8 9-16 0z','#3f6fa8')+c(6,11,1.100,'#fff'),
 temple:p('M1 8q5 1 6-4h10q1 5 6 4l-2 3H3z','#d84315')+r(4,11,16,10,'#f7d774')+r(6,11,2,10,'#c62828')+r(16,11,2,10,'#c62828')+r(10,14,4,7,'#5d2a1a'),
 mall:r(2,7,20,14,'#f06a8a')+r(2,7,20,4,'#fff')+t(12,10.500,3.600,'#c2185b','SALE')+r(9,14,6,7,'#bfe6f7')+p('M12 14v7')+p('M6 7V3h12v4','#ffd54f'),
 rest:p('M1 15q11-5 22 0v6H1z','#5bb3d9')+p('M12 15V8')+p('M4 9q8-9 16 0z','#ef5350')+p('M12 4.500v4.500','none',1,'#fff')+c(19,4,2,'#ffd54f'),
 fab:r(1,10,22,11,'#dfe6ea')+r(1,13,22,3,'#2f80c2')+p('M5 10V4h3v6M11 10V6h3v4','#b0bcc4')+p('M6 3q3-3 5-1','none',1.200,'#999')+win(3,17.500,6,1,3.200,1,2,2,'#ffe48a'),
 apart:r(3,5,8,16,'#f2b56b')+r(12,2,9,19,'#e8d6b0')+win(4.500,7,2,4,3,3.300,2,2,'#7cc4e8')+win(13.700,4,2,5,3.500,3.300,2.200,2,'#7cc4e8'),
 bank:p('M2 9 12 3l10 6z','#f1c40f')+r(3,9,18,2,'#fff')+r(5,11,2.500,8,'#fff')+r(10.700,11,2.500,8,'#fff')+r(16.500,11,2.500,8,'#fff')+r(2,19,20,2.500,'#d8c27a'),
 train:r(4,3,16,15,'#2f6fb5')+r(6,6,12,5,'#cdeaf8')+c(8,14.500,1.500,'#ffe48a')+c(16,14.500,1.500,'#ffe48a')+p('M7 18l-3 4M17 18l3 4M6 20h12'),
 hsr:p('M1 17q0-9 12-10h10v11H3q-2 0-2-1z','#fff')+p('M1.500 15h21.500v2.500H2z','#f0761e')+p('M6 11q3-2.500 7-2.500v3.500H5.500z','#3b4a59')+r(15,9,3,2.500,'#3b4a59')+r(19.500,9,3,2.500,'#3b4a59')+p('M1 21h22'),
 gate:p('M2 7q6 0 7-4h6q1 4 7 4z','#8d3b22')+r(5,7,14,4,'#c98f5a')+p('M2 11h20v10h-7v-4q-3-4-6 0v4H2z','#c9b79b'),
 school:r(2,9,20,12,'#f3d9a4')+p('M8 9l4-5 4 5z','#7b4fa0')+c(12,8,1.400,'#fff')+r(10,15,4,6,'#7b4fa0')+win(3.800,12,2,2,3,4,2,2.500,'#7cc4e8')+win(15.500,12,2,2,3,4,2,2.500,'#7cc4e8'),
 food:p('M2 12h20q-1 8-7 8H9q-6 0-7-8z','#e53935')+p('M4 12q2-4 5-2 3-4 6 0 4-2 5 2','#ffe0a3')+p('M8 5q-2-2 0-4M13 5q-2-2 0-4M17 8l5-6'),
 police:r(3,8,18,10,'#2b5ea8')+r(6,4,12,6,'#cdeaf8')+r(9,1.500,3,2.500,'#e53935')+r(12,1.500,3,2.500,'#2f80ed')+c(7.500,18.500,2.500,'#333')+c(16.500,18.500,2.500,'#333')+t(12,15.500,5,'#fff','檢舉'),
 chip:r(5,5,14,14,'#2e3b46')+p('M8 5V2M12 5V2M16 5V2M8 22v-3M12 22v-3M16 22v-3M5 8H2M5 12H2M5 16H2M22 8h-3M22 12h-3M22 16h-3','none',1.500,'#c79a2b')+r(8.500,8.500,7,7,'#ffcf4d'),
 prize:r(3,9,18,12,'#ef476f')+r(2,7,20,4,'#ff7a98')+r(10.500,7,3,14,'#ffe066')+p('M12 7q-6-1-5-4t5 4q-1-7 4-5t-4 5','#ffe066'),
 gov:p('M7 8l5-5 5 5z','#1e88c7')+r(2,8,20,13,'#eef2f4')+p('M5 10v9M8 10v9M11 10v9M14 10v9M17 10v9M20 10v9','none',1.300,'#8aa0ad')+p('M12 3V.5'),
 road:r(2,2,20,20,'#2f8f4e')+p('M7 21 10 4M17 21 14 4','none',1.600,'#fff')+p('M12 5v3M12 11v3M12 17v4','none',1.600,'#ffe066'),
 hotel:r(4,3,16,18,'#c98b4b')+win(6,8,4,3,3.300,3.300,2,2)+r(4,3,16,3.500,'#7a1f2b')+t(12,6,3.200,'#ffd54f','★★★')+r(10,18,4,3,'#5d2a1a'),
 chance:c(12,12,10,'#1d5fa8')+t(12,16.500,13,'#ffe066','?'),
 fate:p('M12 1.500l3 6.700 7.200.8-5.400 4.900 1.500 7.100L12 17.400 5.700 21l1.500-7.100L1.800 9l7.200-.8z','#c62828')+t(12,15.800,8,'#ffe066','命')};
Object.assign(I,{shop:r(3,10,18,11,'#fff')+p('M2 10l2-6h16l2 6z','#ef7d1a')+r(6,13,5,8,'#7cc4e8')+r(13,13,6,5,'#ffe066'),
 lotto:c(12,12,10,'#ffe066')+c(8,10,3.2,'#e53935')+c(15.500,9,3.2,'#1d5fa8')+c(12,16,3.2,'#2f8f4e'),
 trade:p('M3 9h13V5l6 6-6 0M21 15H8v4l-6-6h6','#ffcf4d',1.200),bag:p('M5 8h14l2 13H3z','#ef476f')+p('M8 8q0-6 4-6t4 6','none',1.600)+c(12,14.500,2.500,'#ffe066'),end:p('M4 4h9v16H4z','#8a5a2b')+p('M11 12h11M18 8l4 4-4 4','none',2),
 step:r(3,3,18,18,'#fff')+c(8,8,1.800,'#d32f2f')+c(16,16,1.800,'#d32f2f')+c(12,12,1.800,'#d32f2f'),
 fence:r(2,7,20,4.500,'#fff')+r(2,13,20,4.500,'#fff')+p('M4 11.500l4-4.500h4l-4 4.500zM13 11.500l4-4.500h4l-4 4.500zM4 17.500l4-4.500h4l-4 4.500zM13 17.500l4-4.500h4l-4 4.500z','#ef7d1a',.600)+p('M5 17.500V22M19 17.500V22','none',2),
 pit:`<ellipse cx="12" cy="14" rx="10" ry="6" fill="#a9713a" stroke="${K}"/><ellipse cx="12" cy="14.500" rx="7" ry="3.800" fill="#2a1c12"/>`+p('M16 3l3 8h-6z','#ef7d1a'),
 jam:r(2,3,9,7,'#e53935')+r(13,3,9,7,'#1d5fa8')+r(2,13,9,7,'#ffcf4d')+r(13,13,9,7,'#2f8f4e')+[4,9,15,20].map(x=>c(x,10.500,1.500,'#222',0)+c(x,20.500,1.500,'#222',0)).join(''),
 over:c(12,12,10,'#fff')+p('M12 6v6l5 3','none',2)+c(12,12,1.300,'#d32f2f'),
 audit:p('M4 2h12l4 4v16H4z','#fff')+t(12,16,11,'#c62828','稅'),
 digger:r(2,13,12,6,'#ffcf4d')+r(3,8,6,5,'#7cc4e8')+p('M10 13l5-9 6 5-1 6h-3l1-4-3-2-2 4z','#d9a400')+r(1,19,14,3,'#444'),
 buyout:p('M2 14l8-3 5 2-1 2h7q1 3-3 4l-9 2-7-3z','#ffd9b3')+c(15,6,4.500,'#ffcf4d')+t(15,8.300,6,K,'$'),
 swap:p('M2 11 7 5l5 6v8H2zM13 11l4.500-5 4.500 5v8h-9z','#8fd3ee')+p('M9 22h6M13 20l2 2','none',1.500),
 hype:p('M3 21V13h4v8zM10 21V9h4v12zM17 21V4h4v17z','#e53935')+p('M2 9l7-5 4 2 6-5','none',1.600,'#2f8f4e'),
 robot:`<ellipse cx="12" cy="15" rx="10" ry="5" fill="#4db6ac" stroke="${K}"/><ellipse cx="12" cy="12.500" rx="10" ry="5" fill="#fff" stroke="${K}"/>`+c(12,12,2.200,'#2f8f4e'),
 pray:r(6,2,12,20,'#ffd54f')+t(12,15,9,'#c62828','福'),
 share:c(7,9,5,'#ffcf4d')+c(17,9,5,'#ffcf4d')+c(12,16,5,'#ffcf4d')+t(12,18.500,7,K,'均')});
A.icon=(k,cl='')=>svg(I[k]||I.house,'0 0 24 24',cl);
A.house=l=>l>=5?svg(p('M1 9 5 3h10l4 6z','#8e24aa')+r(2,9,16,9,'#ffd54f')+win(3.500,11,4,1,3.500,1,2.200,3,'#fff')+r(8,14,4,4,'#5d2a1a'),'0 0 20 20','hs man'):svg(p('M1 10 10 2l9 8z','#d32f2f',1.500)+r(3,10,14,8,'#fff3cf')+r(8,13,4,5,'#7a4a1e'),'0 0 20 20','hs');

/* 棋子：共用 Q 版身形，依職業換髮型、服裝與道具 */
A.COLORS=['#d32f2f','#1d5fa8','#2f8f4e','#e08a00'];A.CNAMES=['紅','藍','綠','橘'];
const skin='#ffd9b3',eyes=(y=25)=>c(24,y,1.900,K,0)+c(36,y,1.900,K,0)+c(24.600,y-.7,.6,'#fff',0)+c(36.600,y-.7,.6,'#fff',0),cheek=c(20,30,2.600,'#ff9e90',0)+c(40,30,2.600,'#ff9e90',0),
 smile=p('M26.500 31q3.500 3.500 7 0','none',1.500),head=c(30,24,15,skin),
 body=(f,d='M17 58q-1-20 13-20t13 20z')=>p(d,f,1.500),arms=f=>p('M18 45q-7 3-6 9M42 45q7 3 6 9','none',4.500)+p('M18 45q-7 3-6 9M42 45q7 3 6 9','none',2.600,f);
const J={
 ic:arms('#5b8fd0')+body('#5b8fd0')+p('M22 41v16M30 39v19M38 41v16M18 48h24M18 54h24','none',.8,'#dbe9ff')+p('M25 39l5 10 5-10','none',1.500,'#e53935')+r(27,48,6,7,'#fff')+head+p('M15 22Q14 7 30 7t15 15q-4-7-9-7-9 3-14 0-4 1-7 7z','#2d2320')+eyes()+c(24,25,4.800,'rgba(255,255,255,.35)')+c(36,25,4.800,'rgba(255,255,255,.35)')+p('M28.800 25h2.400')+smile,
 process:arms('#f4f8fa')+body('#f4f8fa')+p('M30 40v17','none',1.200)+c(30,24,17,'#f4f8fa')+p('M17 20q13-7 26 0v9H17z',skin)+eyes(24)+p('M17 28q13 4 26 0v5q-13 7-26 0z','#a9d8ef')+r(33,45,7,5,'#2f80c2'),
 equip:arms('#f39c34')+body('#f39c34')+p('M24 40v17M36 40v17','none',2.200,'#fff17a')+head+eyes()+cheek+smile+p('M13 19q2-15 17-15t17 15z','#ffd21f',1.500)+p('M11 19h38v3H11z','#ffd21f',1.200)+p('M30 4v8','none',2)+p('M49 58 46 44m-3.500-3q0-4 3-5v4l3-.5v-4q4 1 3 5t-5 3.500-4-3z','#aab4bb',1.400),
 boss:arms('#2f3640')+body('#2f3640')+p('M25 39l5 6 5-6z','#fff')+p('M28.500 44h3l1.500 9-3 3-3-3z','#c62828')+head+p('M15 20Q16 6 32 7t13 14q-2-6-6-8-10 4-18 0-4 2-6 7z','#4a4a4a')+eyes()+p('M21 20l6 1M39 20l-6 1','none',1.500)+p('M26 32h8','none',1.500)+r(45,48,8,9,'#fff')+p('M53 50q4 1 0 5M47 46v-3M50 46v-3'),
 wife:p('M11 26Q8 5 30 5t19 21q1 9-4 13-2-6-4-6H19q-2 0-4 6-5-4-4-13z','#6b3a22',1.500)+arms('#e0245e')+body('#e0245e','M13 58q4-20 17-20t17 20z')+head+p('M15 24q0-14 15-14t15 14q-7-2-11-8-5 7-19 8z','#6b3a22')+eyes(26)+p('M21 22.500l-2-1.500M39 22.500l2-1.500')+cheek+p('M27 31.500q3 3.500 6 0z','#d81b60')+p('M18 11q6-4 11 0 6-4 13 0l-1 5q-5 3-9-2h-4q-4 5-9 2z','#26323b')+[22,26,30,34,38].map(x=>c(x,40+Math.abs(30-x)*-.25+2,1.700,'#fff')).join('')+r(44,49,12,9,'#d4a017')+p('M47 49q3-7 6 0'),
 invest:arms('#7a3fa0')+body('#7a3fa0')+p('M23 40l7 12 7-12','none',2.400,'#ffd54f')+c(30,52,3,'#ffd54f')+head+p('M16 17Q18 7 30 7t14 10q-6-3-14-3t-14 3z','#1d1d1d')+p('M17 21h26l-1.500 6q-5 4-9.500-2h-4q-4.500 6-9.500 2z','#1d1d1d')+p('M25 32q5 4 10-1','none',1.500)+c(32,33,1,'#ffd54f',0)+p('M43 50l6-6 6 6z','#d32f2f')+r(44.500,50,9,7,'#fff3cf'),
 office:arms('#fff')+body('#fff')+p('M28.500 40h3l1.500 11-3 3-3-3z','#2f8f4e')+p('M17 55h26v3H17z','#4a5560')+head+p('M15 23Q13 8 30 8t15 15l-4-7-5 2-4-3-5 4-5-3z','#3d2a1a')+eyes()+p('M27 32q3-2 6 0','none',1.500)+p('M45 13q4 5 0 7-4-2 0-7z','#6ec6f0')+r(5,48,11,9,'#e53935')+p('M7 48q3.500-6 7 0')};
A.token=(jb,color,cl='')=>svg(`<ellipse cx="30" cy="61" rx="22" ry="7" fill="${K}"/><ellipse cx="30" cy="59" rx="22" ry="7" fill="${color}" stroke="${K}" stroke-width="1.500"/><ellipse cx="30" cy="57.500" rx="16" ry="4" fill="#fff" opacity=".35"/>`+J[jb],'0 0 60 70',cl);
A.die=n=>{const P={1:[[12,12]],2:[[7,7],[17,17]],3:[[6.500,6.500],[12,12],[17.500,17.500]],4:[[7,7],[17,7],[7,17],[17,17]],5:[[7,7],[17,7],[12,12],[7,17],[17,17]],6:[[7,6],[17,6],[7,12],[17,12],[7,18],[17,18]]}[n];
 return svg(`<rect x="1" y="1" width="22" height="22" rx="5" fill="#fffdf4" stroke="${K}" stroke-width="1.500"/><path d="M3 20q9 2 18 0" stroke="#d9c999" stroke-width="2" fill="none"/>`+P.map(([x,y])=>c(x,y,n===1?3.600:2.100,n===1||n===4?'#c62828':K,0)).join(''),'0 0 24 24','die')};

/* 中央插畫：天空與光線隨景氣變化 */
A.scene=ph=>{const S={boom:['#58b7e8','#ffe9a8','#ffd23e'],calm:['#7cc3e6','#fbeec4','#ffc94d'],slow:['#8fa9b8','#e9dcc0','#e8c27a'],winter:['#6d8496','#d5dbe0','#e7ecef']}[ph];
 let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const bl=(x,w,h,f,wf,base=430)=>{let o=`<rect x="${x}" y="${base-h}" width="${w}" height="${h}" fill="${f}"/><rect x="${x+w*.72}" y="${base-h}" width="${w*.28}" height="${h}" fill="#000" opacity=".12"/>`;for(let yy=base-h+9;yy<base-12;yy+=14)for(let xx=x+6;xx<x+w-7;xx+=11)if(R()>.22)o+=`<rect x="${xx}" y="${yy}" width="6" height="8" fill="${wf}"/>`;return o};
 let far='',near='';for(let x=-10;x<610;x+=38+R()*14)far+=bl(x,34+R()*10,70+R()*80,'#b9cfd3','#d6e5e6',410);
 [[18,56,150,'#e7a96b'],[82,48,196,'#f0d5a0'],[138,58,128,'#d98b6a'],[404,54,176,'#efc98c'],[466,62,222,'#d9e0d0'],[536,56,160,'#e49a77']].forEach(b=>{near+=bl(b[0],b[1],b[2],b[3],'#5f93ad')+`<path d="M${b[0]-3} ${430-b[2]}h${b[1]+6}v-7h-${b[1]+6}z" fill="#a4482f"/>`});
 const rays=Array.from({length:12},(_,i)=>`<path d="M300 210L${300+700*Math.cos(i*.5236)} ${210+700*Math.sin(i*.5236)}L${300+700*Math.cos(i*.5236+.26)} ${210+700*Math.sin(i*.5236+.26)}z"/>`).join('');
 let rice='';for(let k=0;k<7;k++)rice+=`<path d="M${-80+k*20} ${506+k*15}Q300 ${492+k*17} ${680-k*20} ${506+k*15}" fill="none" stroke="#3f8f3d" stroke-width="${3+k*.8}" stroke-dasharray="${3+k} ${6+k}"/>`;
 const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 20q-14 0-12-11T4 1q4-12 18-9T38 0q14-2 14 9T40 20z" fill="#fff" opacity=".9"/>`;
 const tree=(x,y)=>`<rect x="${x-2}" y="${y}" width="4" height="14" fill="#7a4a1e"/><circle cx="${x}" cy="${y-4}" r="11" fill="#3f9a4d"/><path d="M${x} ${y-15}a11 11 0 0 1 0 22q7-11 0-22z" fill="#2c7a3c"/>`;
 return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" class="scene" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S[0]}"/><stop offset=".75" stop-color="${S[1]}"/></linearGradient></defs>
 <rect width="600" height="600" fill="url(#sky)"/><g fill="#fff" opacity=".22">${rays}</g><circle cx="300" cy="210" r="${ph==='winter'?0:52}" fill="${S[2]}"/>
 ${cloud(60,150,1.300)}${cloud(480,120,1.500)}${cloud(400,215,.8)}
 <path d="M-10 420V330l60-50 50 30 70-90 34 26 26-40 60 80 60-46 70 60 60-40 60 52 70-32v140z" fill="#8fb7a6"/><path d="M-10 430v-50q90-60 170-24t170-10 150 10 130-10v84z" fill="#6da184"/>
 ${far}${near}
 <g><rect x="200" y="330" width="196" height="100" fill="#eef3f5"/><rect x="340" y="330" width="56" height="100" fill="#cfd9de"/><rect x="200" y="350" width="196" height="16" fill="#2f80c2"/><path d="M216 330v-26h16v26M244 330v-36h16v36M352 330v-30h18v30" fill="#b9c6cd"/><path d="M200 330h196v-6H200z" fill="#93a5af"/><g fill="#5f93ad">${Array.from({length:12},(_,i)=>`<rect x="${208+i*15.500}" y="378" width="9" height="34"/>`).join('')}</g><rect x="262" y="372" width="72" height="24" fill="#c62828"/><text x="298" y="390" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">科學園區</text></g>
 <rect y="428" width="600" height="90" fill="#8cc36b"/><path d="M0 446h600v10H0z" fill="#d9cfb6"/><g fill="#c4b998">${Array.from({length:9},(_,i)=>`<path d="M${20+i*72} 456h14v44h-14z"/>`).join('')}</g>
 <g class="hsr"><path d="M0 446v-20h180q34 2 44 14 2 6-6 6z" fill="#fff"/><path d="M0 438h222q3 8-6 8H0z" fill="#f0761e"/><path d="M186 428q20 1 28 8h-28z" fill="#33414e"/><g fill="#33414e">${Array.from({length:10},(_,i)=>`<rect x="${6+i*17}" y="430" width="11" height="6"/>`).join('')}</g></g>
 <rect y="498" width="600" height="110" fill="#79bb52"/>${rice}
 <g transform="translate(40 470)"><path d="M-6 26Q12 20 16 4h68q4 16 22 22z" fill="#a63d2a"/><path d="M58 4h26q4 16 22 22H66z" fill="#000" opacity=".15"/><rect x="2" y="26" width="96" height="32" fill="#e8b07a"/><rect x="42" y="32" width="16" height="26" fill="#6b2d1a"/><circle cx="22" cy="42" r="7" fill="#6b2d1a"/><circle cx="78" cy="42" r="7" fill="#6b2d1a"/><circle cx="36" cy="33" r="4" fill="#e53935"/><circle cx="64" cy="33" r="4" fill="#e53935"/></g>
 ${tree(176,498)}${tree(420,492)}${tree(448,500)}${tree(560,496)}${tree(16,520)}
 ${ph==='winter'?`<g fill="#fff">${Array.from({length:50},()=>`<circle cx="${R()*600}" cy="${R()*600}" r="${1.500+R()*2.500}"/>`).join('')}</g>`:''}</svg>`};
})();
