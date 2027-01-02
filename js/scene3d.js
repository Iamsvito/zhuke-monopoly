/* 立體城市：只負責畫面。讀 state 擺建築、棋子、道具，不改任何規則資料。
   所有模型都在這裡用程式捏出來，沒有外部素材。 */
(()=>{const ZK=globalThis.ZK,T=globalThis.THREE,B=ZK.BOARD,Art=ZK.Art;if(!T)return;
const G=2.4,V3=T.Vector3,UP=new V3(0,1,0);
/* ---- 環島路線：54 格沿著 U 形道路排列（15 格寬、10 格深），dir 是建地相對道路的方向 ---- */
const PATH=B.map((_,i)=>{let g,d;
 // 建地一律在道路的北側、東側或西側，免得高樓擋住鏡頭前的棋格
 if(i<=14){g=[14-i,0];d=i===0?[1,0]:i===14?[-1,0]:[0,1]}else if(i<=23){g=[0,i-14];d=[-1,0]}else if(i<=27){g=[i-23,9];d=[0,1]}else if(i<=31){g=[4,36-i];d=[-1,0]}else if(i<=35){g=[i-27,5];d=[0,1]}
 else if(i<=39){g=[9,i-31];d=[1,0]}else if(i<=45){g=[i-31,9];d=[0,1]}else{g=[14,54-i];d=[1,0]}return{g,d}});
const wx=g=>(g[0]-7)*G,wz=g=>-(g[1]-4.5)*G,tile=i=>new V3(wx(PATH[i].g),.32,wz(PATH[i].g));
const plotG=i=>[PATH[i].g[0]+PATH[i].d[0]*1.04,PATH[i].g[1]+PATH[i].d[1]*1.04],plot=i=>new V3(wx(plotG(i)),.1,wz(plotG(i)));

/* ---- 模型工具：把許多小形狀合併成一個帶頂點色的網格 ---- */
const cache={},geo=(k,f)=>cache[k]||(cache[k]=f());
const rbox=(w,h,d,r)=>geo(`r${w},${h},${d},${r}`,()=>{r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];
 for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)].map((q,a)=>{const s=Math.sign(q),m=Math.abs(q);return m>.4?s*H[a]:m>.2?s*(H[a]-r):0}),q=v.map((x,a)=>Math.max(-H[a]+r,Math.min(H[a]-r,x))),e=new V3(v[0]-q[0],v[1]-q[1],v[2]-q[2]).normalize();p.setXYZ(i,q[0]+e.x*r,q[1]+e.y*r,q[2]+e.z*r);n.setXYZ(i,e.x,e.y,e.z)}return g});
const sph=(s=14,a=Math.PI)=>geo(`s${s},${a}`,()=>new T.SphereGeometry(1,s,Math.max(6,s*.7|0),0,Math.PI*2,0,a)),cyl=(t,b,s=14)=>geo(`c${t},${b},${s}`,()=>new T.CylinderGeometry(t,b,1,s)),box=()=>geo('b',()=>new T.BoxGeometry(1,1,1)),tor=(r,a=Math.PI*2)=>geo(`t${r},${a}`,()=>new T.TorusGeometry(1,r,8,20,a)),pri=()=>geo('p',()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g});
const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x2a2a2a}),C=new T.Color(),M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler(),N3=new T.Matrix3();
class Kit{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(g,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){M4.compose(new V3(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz)),new V3(sx,sy,sz));N3.getNormalMatrix(M4);const b=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,v=new V3();C.set(color);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M4);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(N3).normalize();this.n.push(v.x,v.y,v.z);this.c.push(C.r,C.g,C.b)}
  if(g.index)for(const i of g.index.array)this.i.push(b+i);else for(let i=0;i<P.count;i++)this.i.push(b+i);return this}
 rb(w,h,d,c,x,y,z,r=.08,ry=0){return this.add(rbox(w,h,d,r),c,x,y+h/2,z,1,1,1,0,ry)}
 bx(w,h,d,c,x,y,z,ry=0){return this.add(box(),c,x,y+h/2,z,w,h,d,0,ry)}
 cy(rt,rb,h,c,x,y,z,s){const m=Math.max(rt,rb);return this.add(cyl(+(rt/m).toFixed(2),+(rb/m).toFixed(2),s),c,x,y+h/2,z,m,h,m)}
 ball(r,c,x,y,z,sy=1,sz=1,s){return this.add(sph(s),c,x,y,z,r,r*sy,r*sz)}
 roof(w,h,d,c,x,y,z,ry=0){return this.add(pri(),c,x,y,z,w,h,d,0,ry)}
 tree(x,y,z,s=1,c='#4ba64f'){return this.cy(.05*s,.07*s,.35*s,'#7a4a1e',x,y,z,6).ball(.3*s,c,x,y+.55*s,z,1.05,1,9).ball(.2*s,'#6cc05c',x+.1*s,y+.75*s,z+.08*s,1,1,8)}
 pine(x,y,z,s=1){this.cy(.05*s,.08*s,.3*s,'#7a4a1e',x,y,z,6);for(let a=0;a<3;a++)this.add(cyl(0,1,8),a%2?'#3c9a57':'#2f8a4b',x,y+(.42+a*.24)*s,z,(.36-a*.085)*s,.42*s,(.36-a*.085)*s,0,a);return this}
 mesh(sh=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const m=new T.Mesh(g,mat);m.castShadow=sh;m.receiveShadow=true;m.own=true;return m}}

/* ---- 建築 ---- */
const WIN='#ffe9a0',GLS='#8fd3ee';
function tower(k,x,z,w,d,fl,wall,roof,win=GLS,y=0){const h=fl*.34+.12;k.rb(w,h,d,wall,x,y,z,.05);for(let f=0;f<fl;f++){const yy=y+.14+f*.34;for(const s of[1,-1]){const n=Math.max(1,Math.round(w/.27));for(let a=0;a<n;a++)k.bx(w/n*.6,.19,.03,(f*3+a)%5?win:WIN,x-w/2+(a+.5)*w/n,yy,z+s*(d/2+.005));const m=Math.max(1,Math.round(d/.27));for(let a=0;a<m;a++)k.bx(.03,.19,d/m*.6,(f+a*2)%5?win:WIN,x+s*(w/2+.005),yy,z-d/2+(a+.5)*d/m)}}k.rb(w+.1,.1,d+.1,roof,x,y+h,z,.04);return y+h+.1}
const door=(k,x,z,c='#8a5a2b')=>k.bx(.22,.36,.05,c,x,.08,z);
function cottage(k,x,z,s,wall,roof,fl=1){k.rb(.95*s,.55*s*fl,.8*s,wall,x,.06,z,.05);k.roof(1.2*s,.5*s,1.05*s,roof,x,.06+.55*s*fl,z);door(k,x,z+.4*s);for(const a of[-1,1])k.bx(.2*s,.2*s,.04,GLS,x+a*.3*s,.06+.25*s+.55*s*(fl-1),z+.41*s);k.bx(.14*s,.4*s,.14*s,'#a4512f',x+.28*s,.06+.55*s*fl+.12*s,z-.15*s)}
const WALL={home:['#ffe2a8','#ffd0b5','#e9f0c9'],newtown:['#fff0d6','#d9ecf5','#ffe0c2'],hsr:['#e4eef7','#f6e8d4','#dfeae0'],county:['#eef2f4','#d8e8f3','#f7ecd0'],lux:['#fff8ea','#efe2f5','#e6f1ee'],shop:['#ffd3dc','#ffe7a6','#cfeee6'],tech:['#eef3f6','#e2ebf1','#f2f4f0']};
/* 中央大學：松果造型的大禮堂，越蓋越多教學大樓，最高級在樓頂加天文台 */
function pinecone(k,x,z,s){k.cy(.74*s,.8*s,.09*s,'#e9dcc0',x,.05,z,20).add(sph(18,Math.PI/2),'#8f5c2c',x,.12,z,.56*s,.92*s,.56*s);for(let r=0;r<5;r++){const t=.14+r*.28,R=Math.cos(t)*.57*s,n=11-r*2;for(let a=0;a<n;a++){const q=(a+r%2/2)/n*Math.PI*2;k.add(sph(7),r%2?'#c98d4d':'#b47636',x+Math.sin(q)*R,.12+Math.sin(t)*.92*s,z+Math.cos(q)*R,.15*s,.12*s,.09*s,0,q)}}k.bx(.26*s,.26*s,.1*s,'#5d3a1e',x,.1,z+.6*s)}
function campus(k,lv,rf){for(const[x,z,a]of[[-.84,-.72,.95],[-.5,-.84,.75],[.86,.2,.8],[-.86,.05,.7],[.84,.78,.6]].slice(0,lv>3?3:5))k.pine(x,.05,z,a);
 pinecone(k,lv>1?-.34:0,lv>1?.36:.12,lv>1?.78:1.1);if(lv>1){const y=tower(k,.44,-.36,.86,.8,[0,0,2,4,6,8][lv],'#fff1d8',rf);if(lv>3)tower(k,-.42,-.56,.62,.5,lv,'#e6d3b4',rf);if(lv===5)k.cy(.34,.36,.2,'#fff',.44,y,-.36,18).ball(.34,'#e4eef5',.44,y+.2,-.36,1,1,18).add(box(),'#33414e',.44,y+.42,-.12,.12,.34,.16,-.6).add(cyl(1,1,10),'#ffcf4d',.44,y+.56,-.06,.05,.42,.05,.9)}
 k.rb(.9,.05,.16,'#4ec3e8',.3,.05,.86,.02)}
function building(i,lv,color){const c=B[i],k=new Kit(),t=c.tier,wall=WALL[t]?.[i%3]||'#fff0d6';
 k.rb(2.1,.16,2.1,color||'#cbbf9d',0,-.1,0,.07).rb(1.92,.1,1.92,lv?'#e9e0cb':'#8fce62',0,0,0,.05);
 if(c.type==='station'){const hs=c.id==='hsr';k.rb(1.8,.7,1,hs?'#eef3f6':'#e8c79a',0,.08,0,.08);if(hs){k.add(cyl(1,1,20),'#5f93ad',0,.72,0,.55,1.9,1.05,0,0,Math.PI/2);k.bx(1.7,.1,.05,'#f0761e',0,.55,.52)}else{k.roof(2,.4,1.2,'#8d3b22',0,.78,0).rb(.5,1.1,.5,'#d8a36a',0,.1,.2).roof(.7,.45,.7,'#8d3b22',0,1.2,.2).cy(.16,.16,.05,'#fff',0,.9,.45)}for(let a=-3;a<4;a++)k.bx(.14,.3,.05,GLS,a*.23,.2,.52);flag(k,color);return k}
 if(!lv){k.bx(.06,.5,.06,'#8a5a2b',-.25,.1,.35).bx(.06,.5,.06,'#8a5a2b',.25,.1,.35).rb(.8,.4,.07,color||'#fff6dc',0,.42,.35,.03).bx(.5,.07,.02,color?'#fff':'#c62828',0,.64,.4).bx(.36,.07,.02,color?'#fff':'#c62828',0,.52,.4).ball(.13,'#b9b4a5',.6,.12,.3,.7,1,7);if(c.icon==='pine')k.pine(-.62,.08,-.5,1.15).pine(.05,.08,-.72,.85).pine(.68,.08,-.45,1);else k.tree(-.6,.08,-.5,.8).tree(.62,.08,-.55,.65);flag(k,color);return k}
 if(c.icon==='pine'){campus(k,lv,color);flag(k,color);return k}
 const rf=color;
 if(t==='shop'){if(lv===1){k.rb(1.3,.6,.9,wall,0,.06,-.1);for(let a=0;a<6;a++)k.bx(.24,.06,.5,a%2?'#fff':rf,-.6+a*.24,.66,.45);door(k,0,.36);k.ball(.12,'#e53935',-.6,.62,.6,1.2).ball(.12,'#ffb300',.6,.62,.6,1.2)}
  else{const f=lv,y=tower(k,0,-.05,1.55,1.35,f,wall,rf);k.rb(1.3,.34,.1,'#e53977',0,.28*f+.2,.68,.04);for(let a=-2;a<3;a++)k.bx(.14,.14,.03,'#fff',a*.23,.28*f+.3,.74);for(let a=0;a<6;a++)k.bx(.26,.05,.3,a%2?'#fff':rf,-.65+a*.26,.42,.75);if(lv>=4){k.add(tor(.09),'#ffcf4d',0,y+.45,0,.42,.42,.42);for(let a=0;a<6;a++)k.ball(.1,['#e53935','#1d5fa8','#2f8f4e'][a%3],Math.cos(a*1.047)*.42,y+.45+Math.sin(a*1.047)*.42,0,1,1,8)}if(lv===5)k.cy(.03,.05,.9,'#ffcf4d',.55,y,-.4).ball(.14,'#ffcf4d',.55,y+.95,-.4)}}
 else if(t==='tech'){const w=[0,1.2,1.5,1.7,1.7,1.7][lv],h=[0,.55,.7,.85,.85,.95][lv];k.rb(w,h,1.3,wall,0,.06,.1,.06).bx(w+.02,.14,1.32,'#2f80c2',0,h*.55,.1);for(let a=0;a<4;a++)k.bx(.18,.18,.04,GLS,-w/2+(a+.5)*w/4,.14,.76);k.rb(w+.08,.08,1.38,rf,0,.06+h,.1,.03);const y=h+.12;k.cy(.1,.12,.45+.08*lv,'#c3ced5',-w*.3,y,-.2).cy(.1,.12,.35+.08*lv,'#c3ced5',-w*.08,y,-.2);if(lv>=3)k.rb(.5,.3,.5,'#c3ced5',w*.25,y,.3);if(lv>=4)tower(k,.42,-.42,.75,.6,lv===5?8:5,'#5aa5cf',rf,'#c9efff',.05);if(lv===5)k.rb(.7,.7,.12,'#ffcf4d',-.35,y+.1,.5,.05).rb(.4,.4,.14,'#2e3b46',-.35,y+.25,.5,.03)}
 else if(lv===1)cottage(k,0,0,1.1,wall,rf);
 else if(lv===2){cottage(k,-.2,-.05,1.15,wall,rf,2);k.tree(.7,.06,.5,.9)}
 else{const lux=t==='lux'||t==='hsr'||t==='county',f=lv===3?(lux?5:4):lv===4?(lux?8:7):(lux?11:9);
  if(lv===3){tower(k,0,-.1,1.25,.95,f,wall,rf);k.tree(-.75,.06,.7,.7).tree(.75,.06,.7,.8)}
  else if(lv===4){tower(k,-.42,-.15,.72,.85,f,wall,rf);tower(k,.45,-.1,.72,.8,f-2,WALL[t][(i+1)%3],rf);k.rb(1.6,.3,.5,'#fff6dc',0,.05,.55,.05);k.tree(.8,.06,.8,.6)}
  else{const y=tower(k,0,-.1,1.05,1.05,f,'#fff6dc','#ffcf4d','#7cc4e8');tower(k,-.62,.2,.5,.7,f-5,wall,rf);tower(k,.62,.2,.5,.7,f-4,wall,rf);k.rb(.7,.35,.7,rf,0,y,-.1,.06).add(cyl(0,1,4),'#ffcf4d',0,y+.65,-.1,.5,.6,.5,0,.785).ball(.1,'#fff',0,y+1,-.1);k.rb(1.2,.06,.45,'#4ec3e8',0,.06,.75,.03)}}
 flag(k,color);return k}
const flag=(k,c)=>c&&k.cy(.025,.03,1,'#5b4632',.88,.05,.88,6).bx(.42,.26,.03,c,1.1,.76,.88);
/* 特殊格子的地標 */
const pupil=(k,x,z)=>k.cy(.05,.075,.15,'#fff',x,.08,z,8).cy(.078,.078,.05,'#1d5fa8',x,.08,z,8).ball(.075,'#ffd9b3',x,.29,z,1,1,8).add(sph(8,1.5),'#ffd21f',x,.31,z,.085,.085,.085);
const LAND={school:k=>{k.rb(1.96,.66,.5,'#ffe0ae',0,.05,-.66).rb(2.02,.09,.58,'#d8643c',0,.71,-.66,.03);for(let f=0;f<2;f++)for(let a=-4;a<5;a++)if(Math.abs(a)>1)k.bx(.14,.17,.04,(a+f)%4?GLS:WIN,a*.215,.15+f*.29,-.4);
  k.rb(.54,1.08,.6,'#ffb45c',0,.05,-.62,.05).roof(.76,.36,.8,'#d8433b',0,1.13,-.62).add(cyl(1,1,20),'#fff',0,.92,-.31,.17,.05,.17,Math.PI/2).bx(.025,.11,.02,'#3b2314',0,.92,-.28).bx(.09,.025,.02,'#3b2314',.035,.91,-.28).bx(.2,.32,.05,'#8a5a2b',0,.06,-.31);
  k.add(cyl(1,1,28),'#d8643c',-.12,.075,.42,.84,.05,.5).add(cyl(1,1,28),'#8fce62',-.12,.09,.42,.62,.05,.3).add(tor(.06),'#fff',-.12,.105,.42,.72,.395,.1,Math.PI/2);
  k.cy(.025,.03,1.5,'#c3ced5',.86,.05,.02,6).bx(.32,.22,.03,'#ff7a98',.69,1.3,.02).ball(.05,'#ffcf4d',.86,1.57,.02,1,1,8);pupil(k,-.62,.62);pupil(k,-.2,.84);pupil(k,.42,.5);pupil(k,.78,.72);k.tree(-.88,.05,-.2,.55)},
 go:k=>k.rb(.28,1.5,.28,'#d32f2f',-.85,0,0).rb(.28,1.5,.28,'#d32f2f',.85,0,0).rb(2.2,.4,.36,'#ffcf4d',0,1.35,0).roof(2.4,.35,.6,'#d32f2f',0,1.75,0).ball(.17,'#e53935',-.5,1.15,0,1.25).ball(.17,'#e53935',.5,1.15,0,1.25),
 jail:k=>{k.rb(1.8,1.2,1.4,'#9aa5ab',0,.05,0);for(let a=-3;a<4;a++)k.cy(.035,.035,.7,'#3a444a',a*.2,.35,.72,6);for(const a of[-1,1])k.cy(.24,.26,1.7,'#838f96',a*.9,.05,.6).cy(0,.34,.4,'#c62828',a*.9,1.75,.6)},
 bank:k=>{k.rb(1.9,.2,1.5,'#d8c27a',0,.05,0).rb(1.6,.95,1.1,'#fff6dc',0,.2,-.05);for(let a=-2;a<3;a++)k.cy(.09,.1,.95,'#fff',a*.38,.2,.6,10);k.roof(2,.55,1.6,'#f1c40f',0,1.15,0).cy(.22,.22,.08,'#ffcf4d',0,1.25,.8)},
 tax:k=>{k.rb(1.7,1.3,1.2,'#d9b99a',0,.05,0).rb(1.85,.16,1.35,'#7a1f2b',0,1.35,0);for(let a=-2;a<3;a++)k.bx(.16,.7,.05,'#5a3d2b',a*.32,.3,.61);k.rb(.8,.8,.1,'#fff',0,1.55,.3).bx(.5,.09,.03,'#c62828',0,2.05,.37).bx(.5,.09,.03,'#c62828',0,1.85,.37)},
 chance:k=>k.cy(.5,.7,.3,'#1d5fa8',0,.05,0).ball(.62,'#2f80ed',0,1,0).add(tor(.16,4),'#ffe066',0,1.15,.55,.22,.22,.3).ball(.09,'#ffe066',0,.68,.62),
 fate:k=>{k.cy(.5,.7,.3,'#7a1f2b',0,.05,0);for(let a=0;a<5;a++)k.add(cyl(0,1,4),'#e53935',Math.sin(a*1.2566)*.38,1.05+Math.cos(a*1.2566)*.38,0,.26,.72,.16,0,0,-a*1.2566);k.ball(.34,'#ffcf4d',0,1.05,0,1,.7)},
 shop:k=>{k.rb(1.8,1,1.2,'#fff',0,.05,-.1).rb(1.9,.3,1.3,'#ef7d1a',0,.95,-.1).bx(1.92,.08,1.32,'#2f8f4e',0,1.05,-.1).bx(1.5,.6,.04,GLS,0,.2,.51);k.rb(.6,.8,.09,'#1d5fa8',-.45,1.3,.1,.05,.2).rb(.6,.8,.09,'#d32f2f',.05,1.35,.1).rb(.6,.8,.09,'#ffcf4d',.55,1.3,.1,.05,-.2)},
 lotto:k=>{k.rb(1.5,.9,1.1,'#ffcf4d',0,.05,-.1).bx(1.1,.45,.04,'#7a1f2b',0,.25,.46).ball(.6,'#cfefff',0,1.5,-.1);['#e53935','#1d5fa8','#2f8f4e','#fff','#ffb300'].forEach((c,a)=>k.ball(.17,c,Math.cos(a*1.26)*.42,1.4+(a%2)*.25,-.1+Math.sin(a*1.26)*.48,1,1,9))},
 prize:k=>k.rb(1.3,.9,1.3,'#ef476f',0,.05,0).rb(1.45,.28,1.45,'#ff7a98',0,.9,0).bx(.26,1.16,1.47,'#ffe066',0,.04,0).bx(1.47,1.16,.26,'#ffe066',0,.04,0).add(tor(.28),'#ffe066',-.28,1.35,0,.26,.2,.3,0,0,.5).add(tor(.28),'#ffe066',.28,1.35,0,.26,.2,.3,0,0,-.5),
 rest:k=>{k.cy(1,1,.08,'#58c0e6',0,.06,0,20);for(let a=0;a<4;a++)k.cy(.06,.06,.9,'#fff',Math.cos(a*1.57+.78)*.6,.08,Math.sin(a*1.57+.78)*.6,8);k.cy(0,1,.55,'#ef5350',0,.95,0,8).tree(.95,.05,-.8,.8)},
 police:k=>k.rb(1.7,.9,1.2,'#2b5ea8',0,.05,-.1).rb(1.8,.14,1.3,'#fff',0,.95,-.1).rb(.4,.24,.25,'#e53935',-.22,1.08,0).rb(.4,.24,.25,'#2f80ed',.22,1.08,0).bx(.8,.3,.04,GLS,0,.35,.51),
 road:k=>k.cy(.07,.07,1.9,'#8a949a',-.8,.05,0,8).cy(.07,.07,1.9,'#8a949a',.8,.05,0,8).rb(2,.95,.1,'#2f8f4e',0,1.1,0,.05).bx(.9,.1,.03,'#fff',-.2,1.72,.06).bx(1.4,.1,.03,'#fff',0,1.45,.06).bx(1.1,.1,.03,'#ffe066',-.1,1.23,.06)};

/* ---- Q 版角色 ---- */
function person(jb,color){const k=new Kit(),sk='#ffd9b3',ink='#2d2320',kid=jb==='kid',S={eng:'#5b8fd0',uni:'#2f9e8f',kid:'#ffffff',boss:'#2f3640',wife:'#e0245e',invest:'#7a3fa0',office:'#ffffff'}[jb],hc={eng:ink,uni:'#4a3022',kid:ink,boss:'#3b3b3b',wife:'#6b3a22',invest:'#1d1d1d',office:'#3d2a1a'}[jb];
 k.cy(.5,.56,.12,color,0,0,0,22).cy(.44,.46,.03,'#fff',0,.12,0,22);
 // 國小生比大人矮半個頭
 if(kid){k.cy(.18,.23,.36,S,0,.15,0,16).cy(.238,.245,.13,'#1d5fa8',0,.14,0,16);for(const a of[-1,1])k.ball(.09,S,a*.24,.42,.03,1.2).ball(.08,sk,a*.3,.29,.09)}
 else{k.cy(jb==='wife'?.17:.22,jb==='wife'?.42:.3,.52,S,0,.15,0,16);for(const a of[-1,1]){k.ball(.1,S,a*.29,.5,.03,1.5).ball(.085,sk,a*.33,.34,.1)}}
 const y=kid?.87:1.02;k.ball(.45,sk,0,y,0,.94,.94,22);if(!kid)for(const a of[-1,1])k.ball(.08,sk,a*.44,y-.03,0);
 for(const a of[-1,1])k.ball(.062,ink,a*.16,y+.02,.405,1.35,.5,10).ball(.02,'#fff',a*.16+.02,y+.06,.435);
 for(const a of[-1,1])k.ball(.07,'#ff9e90',a*.27,y-.11,.35,.6,.4,8);if(kid)k.ball(.1,'#a8443a',0,y-.16,.375,.75,.45,12).bx(.045,.035,.02,'#fff',-.035,y-.13,.42).bx(.045,.035,.02,'#fff',.035,y-.13,.42);else k.add(tor(.2,Math.PI),'#a8443a',0,y-.12,.415,.07,.06,.07,0,0,Math.PI);
 const cap=(c,s=.475,yy=.05,zz=-.04,a=1.45)=>k.add(sph(20,a),c,0,y+yy,zz,s,s,s,-.25);
 if(jb==='eng'){cap(hc,.475,.05,-.05,1.4);for(const a of[-1,1])k.add(tor(.13),'#222',a*.17,y+.02,.42,.13,.13,.1);k.bx(.1,.025,.03,'#222',0,y+.01,.45).rb(.15,.18,.03,'#fff',0,.32,.27,.01).bx(.03,.22,.02,'#e53935',0,.46,.24)}
 if(jb==='uni'){cap(hc,.49,.05,-.05,1.5);for(const[a,b,c,r]of[[-.26,.34,.24,.14],[.02,.4,.26,.15],[.27,.33,.22,.13],[-.14,.48,-.02,.14],[.17,.49,-.04,.13],[0,.36,-.3,.18]])k.ball(r,hc,a,y+b,c,.8,1,9);k.add(tor(.09,Math.PI),'#2e3b46',0,y+.02,0,.53,.55,.6);for(const a of[-1,1])k.ball(.15,'#ffcf4d',a*.5,y-.01,0,1.05,1,12).ball(.1,'#2e3b46',a*.57,y-.01,0,1,1,10).bx(.13,.03,.03,ink,a*.16,y+.085,.41).bx(.022,.17,.02,'#fff',a*.07,.4,.255);k.add(tor(.32),'#23796e',0,.63,-.03,.25,.23,.22,1.45).rb(.3,.13,.05,'#23796e',0,.24,.25,.02);
  k.cy(.1,.075,.21,'#f2d3a2',.42,.3,.17,12).cy(.107,.107,.03,'#fff',.42,.51,.17,12).add(cyl(1,1,6),'#e0245e',.45,.63,.16,.017,.24,.017,0,0,-.2)}
 if(kid){k.ball(.475,hc,0,y-.03,-.1,.96,.9,20);for(const a of[-1,1])k.ball(.15,hc,a*.4,y-.12,.04,1.5,1.1,10);k.add(sph(20,.62),hc,0,y+.02,.06,.45,.42,.42,.62).add(sph(20,1.5),'#ffd21f',0,y+.14,-.03,.5,.43,.5,-.14).ball(.28,'#ffb300',0,y+.235,.37,.12,.75,16).ball(.06,'#ffb300',0,y+.57,-.1,.6,1,8);
  k.rb(.44,.42,.2,'#e53935',0,.17,-.29,.08).rb(.3,.16,.06,'#ffcf4d',0,.2,-.4,.03);for(const a of[-1,1])k.bx(.05,.26,.03,'#e53935',a*.11,.24,.205)}
 if(jb==='boss'){cap(hc,.475,.05,-.04,1.35);k.ball(.2,hc,.12,y+.4,.2,.5,1.1).bx(.1,.3,.03,'#fff',0,.36,.23).bx(.05,.26,.03,'#c62828',0,.36,.25).cy(.08,.065,.15,'#fff',.42,.34,.18,12)}
 if(jb==='wife'){cap(hc,.5,.04,-.06,1.6);for(const[a,b,c]of[[-.42,-.12,-.1],[.42,-.12,-.1],[-.36,-.34,-.16],[.36,-.34,-.16],[0,-.25,-.36],[-.24,.36,.12],[.2,.38,.12]])k.ball(.2,hc,a,y+b,c,1,1,10);for(const a of[-1,1])k.ball(.13,'#26323b',a*.15,y+.36,.33,.7,.5);for(let a=-3;a<4;a++)k.ball(.035,'#fff',a*.055,.62-Math.abs(a)*-.012,.2-Math.abs(a)*.015,1,1,7);k.rb(.26,.2,.12,'#d4a017',.46,.16,.12,.04).add(tor(.14,Math.PI),'#d4a017',.46,.36,.12,.08,.1,.08)}
 if(jb==='invest'){cap(hc,.475,.05,-.05,1.35);for(const a of[-1,1])k.rb(.21,.13,.05,'#111',a*.14,y-.04,.4,.05);k.bx(.8,.03,.03,'#111',0,y+.04,.36).add(tor(.16),'#ffcf4d',0,.5,.12,.17,.17,.14,1.1).ball(.07,'#ffcf4d',0,.36,.27);k.rb(.2,.15,.18,'#fff3cf',.42,.34,.14,.02).roof(.28,.14,.24,'#d32f2f',.42,.49,.14)}
 if(jb==='office'){cap(hc,.475,.05,-.05,1.45);k.bx(.06,.3,.03,'#2f8f4e',0,.34,.26).rb(.24,.18,.14,'#e53935',.44,.18,.12,.04).ball(.05,'#6ec6f0',.36,y+.24,.3,1.6)}
 return k}
function carKit(color){return new Kit().rb(1.05,.32,1.7,color,0,.16,0,.12).rb(.95,.1,.5,'#fff',0,.42,.5,.05).bx(.9,.06,.04,'#333',0,.24,.86).ball(.09,'#fff6b0',-.34,.36,.84).ball(.09,'#fff6b0',.34,.36,.84).add(cyl(1,1,14),'#2b2b2b',-.52,.17,.5,.19,.14,.19,0,0,1.57).add(cyl(1,1,14),'#2b2b2b',.52,.17,.5,.19,.14,.19,0,0,1.57).add(cyl(1,1,14),'#2b2b2b',-.52,.17,-.5,.19,.14,.19,0,0,1.57).add(cyl(1,1,14),'#2b2b2b',.52,.17,-.5,.19,.14,.19,0,0,1.57)}
function godKit(g){const k=new Kit(),c=ZK.GODS[g].color,good=ZK.GODS[g].good;k.ball(.34,good?'#fff':'#b9b2c9',-.2,.12,0,.55).ball(.34,good?'#fff':'#b9b2c9',.2,.12,0,.55).cy(.15,.33,.45,c,0,.2,0,14).ball(.29,good?'#ffd9b3':'#c3cbb5',0,.82,0,.95,.95,16);for(const a of[-1,1])k.ball(.04,'#2d2320',a*.1,.84,.26,1.3,.5,8).ball(.09,c,a*.25,.48,.05);
 if(g==='wealth')k.rb(.5,.14,.36,'#d32f2f',0,.98,0,.04).rb(.3,.18,.28,'#ffcf4d',0,1.08,0,.04).bx(.95,.05,.05,'#1d1d1d',0,1.04,-.1).ball(.13,'#ffcf4d',0,.36,.32,.6);
 if(g==='earth')k.ball(.2,'#fff',0,.64,.2,1.2,.6).add(sph(14,1.3),'#8a5a2b',0,.88,0,.32,.32,.32).cy(.03,.03,.9,'#8a5a2b',.36,.1,.12,6);
 if(g==='love')k.ball(.17,'#fff',0,.64,.2,1.3,.6).ball(.13,'#fff',0,1.14,0).add(tor(.25),'#ff4d6d',.34,.45,.2,.13,.13,.13);
 if(g==='poor')k.cy(.05,.42,.24,'#c9a86a',0,1,0,12).bx(.2,.2,.03,'#d9d0b0',.1,.3,.3);
 if(g==='bad')k.add(cyl(0,1,6),'#e8e0ff',-.14,1.16,0,.07,.2,.07,0,0,.25).add(cyl(0,1,6),'#e8e0ff',.14,1.16,0,.07,.2,.07,0,0,-.25).bx(.14,.03,.03,'#2d2320',-.1,.92,.27).bx(.14,.03,.03,'#2d2320',.1,.92,.27);return k}
/* 首富頭上的皇冠：金色另外用一種比較亮的材質 */
const gold=new T.MeshPhongMaterial({vertexColors:true,shininess:110,specular:0xffe7a8,emissive:0x4a2c00});
const crownKit=()=>{const k=new Kit(),g='#ffc21a';k.cy(.33,.3,.15,g,0,0,0,20).cy(.27,.27,.16,'#c62828',0,0,0,16);for(let a=0;a<6;a++){const q=a*Math.PI/3,x=Math.sin(q)*.29,z=Math.cos(q)*.29;k.add(cyl(0,1,7),g,x,.25,z,.105,.24,.105).ball(.055,a%2?'#fff4c2':'#ff5a5f',x,.39,z,1,1,8).ball(.04,a%2?'#49b6ff':'#fff',Math.sin(q+.52)*.325,.075,Math.cos(q+.52)*.325,1,1,7)}const m=k.mesh();m.material=gold;return m};
const fenceKit=()=>{const k=new Kit();for(const a of[-1,1])k.bx(.08,.6,.3,'#fff',a*.6,0,0);for(let r=0;r<2;r++)for(let a=0;a<6;a++)k.bx(.27,.17,.07,(a+r)%2?'#fff':'#ef7d1a',-.68+a*.27,.25+r*.25,0);return k.ball(.1,'#ffcf4d',-.6,.72,0).ball(.1,'#ffcf4d',.6,.72,0)};
const pitKit=()=>{const k=new Kit();k.cy(.72,.72,.03,'#2a1c12',0,0,0,20);for(let a=0;a<9;a++)k.ball(.17,a%2?'#8a5a2b':'#a9713a',Math.cos(a*.698)*.76,.05,Math.sin(a*.698)*.76,.7,1,7);return k.cy(.02,.13,.36,'#ef7d1a',.6,.05,.6,10)};

/* ---- 靜態世界 ---- */
function world(){const k=new Kit();let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,at=(x,y)=>[wx([x,y]),wz([x,y])];
 k.rb(44.4,1.3,33,'#7cc65a',0,-1.28,-.6,.6).rb(45.6,1.2,34.2,'#e8cf94',0,-1.6,-.6,.6);
 // 道路
 PATH.forEach((q,i)=>{const n=PATH[(i+1)%B.length].g,x=(wx(q.g)+wx(n))/2,z=(wz(q.g)+wz(n))/2,h=n[1]===q.g[1];k.rb(h?G+2.35:2.35,.14,h?2.35:G+2.35,'#6d7680',x,-.02,z,.06)});
 // 水田與三合院
 for(const[x,y,w]of[[2.15,2.1,3],[1.5,5.15,1.75],[1.5,6.3,1.75],[1.5,7.45,1.75]]){const[a,b]=at(x,y),n=Math.round(w*5);k.rb(w*G*.95,.1,G*1.02,'#b98d4f',a,-.01,b,.04).rb(w*G*.89,.1,G*.92,'#6fc0c9',a,.02,b,.03);for(let r=0;r<4;r++)for(let c=0;c<n;c++)k.add(cyl(0,1,5),(r+c)%3?'#5cb948':'#86cf55',a-w*G*.41+c*w*G*.82/(n-1),.24,b-.8+r*.52,.09,.32,.09)}
 {const[a,b]=at(2.15,3.75);k.rb(6.6,.06,2.9,'#d8c79a',a,0,b+.35,.03).rb(2.8,.8,1,'#e8a878',a,.04,b,.04).roof(3.25,.6,1.4,'#b5432c',a,.84,b);for(const q of[-1.65,1.65])k.rb(.85,.66,1.6,'#e8a878',a+q,.04,b+.75,.04).roof(1.1,.46,1.85,'#b5432c',a+q,.7,b+.75);k.bx(.45,.55,.05,'#6b2d1a',a,.05,b+.51).ball(.13,'#e53935',a-.6,.75,b+.62,1.25).ball(.13,'#e53935',a+.6,.75,b+.62,1.25).tree(a-3,0,b-.3,1.3).tree(a+3,0,b+.2,1.1)}
 // 科學園區：廠辦、綠地、煙囪、晶圓雕塑
 {const[a,b]=at(6.5,3);k.rb(11.6,.1,5.6,'#a7db7e',a,-.01,b,.05).rb(5,1.3,2.5,'#eef3f6',a-1.8,.05,b-.7,.08).bx(5.03,.28,2.53,'#2f80c2',a-1.8,.75,b-.7).rb(5.1,.12,2.6,'#c3ced5',a-1.8,1.35,b-.7,.04);for(let c=0;c<10;c++)k.bx(.3,.42,.05,GLS,a-4.05+c*.5,.2,b+.57);for(let c=0;c<4;c++)k.cy(.17,.2,.8,'#c3ced5',a-3.8+c*.6,1.4,b-1.2);k.rb(1.2,.45,1,'#c3ced5',a-.4,1.45,b-.8,.05);
  tower(k,a+2.7,b-.9,1.7,1.4,9,'#4e9ac7','#fff','#c9efff',.03);tower(k,a+4.4,b-.5,1.2,1.2,6,'#fff6dc','#2f80c2',GLS,.03);k.rb(2.6,.7,.9,'#f6f2e6',a+3.4,.04,b+.9,.06).bx(2.2,.28,.04,GLS,a+3.4,.25,b+1.36);
  k.cy(.8,.9,.16,'#f6f2e6',a-1,.05,b+1.7,20).add(cyl(1,1,28),'#c9b6f0',a-1,1,b+1.7,.75,.08,.75,1.3,0,.25).add(cyl(1,1,28),'#ffcf4d',a-1,1,b+1.72,.3,.1,.3,1.3,0,.25);for(let c=0;c<5;c++)k.tree(a-5.2+c*.75,.04,b+2.2-(c%2)*.5,.8+R()*.4);for(let c=0;c<4;c++)k.tree(a+1+c*1.2,.04,b+2.35,.8+R()*.4)}
 // 右側公園：湖、涼亭、溜滑梯、籃球場
 {const[a0,b]=at(11.5,3),a=a0-1.1;k.rb(9,.08,6.2,'#9ad96f',a0,0,b,.04).cy(1.65,1.65,.06,'#e8dcc0',a-.8,.03,b+.6,24).cy(1.5,1.5,.1,'#58c0e6',a-.8,.03,b+.6,24);for(let c=0;c<14;c++){const t=c*.45;k.tree(a+Math.cos(t)*(2.4+R()*.5),.05,b+Math.sin(t)*2.4,.8+R()*.5,c%4?'#4ba64f':'#ff9fb8')}
  for(let c=0;c<6;c++)k.cy(.05,.05,.8,'#fff',a+1.4+Math.cos(c*1.047)*.6,.05,b-1+Math.sin(c*1.047)*.6,6);k.cy(0,.95,.5,'#d9488b',a+1.4,.85,b-1,6);
  k.rb(.5,.9,.5,'#1d5fa8',a+1.7,.05,b+1.2,.05).roof(.7,.35,.7,'#ffcf4d',a+1.7,.95,b+1.2).add(box(),'#e53935',a+1.1,.42,b+1.2,1,.08,.42,0,0,.72);
  const q=a0+3.35;k.rb(1.9,.05,4.4,'#c9785a',q,.06,b,.02).bx(1.7,.01,.05,'#fff',q,.11,b).add(cyl(1,1,20),'#3f7fb5',q,.105,b,.42,.02,.42);for(const e of[-1,1])k.bx(.05,.01,4.1,'#fff',q+e*.85,.11,b).bx(1.7,.01,.05,'#fff',q,.11,b+e*2.05).bx(.8,.01,.05,'#fff',q,.11,b+e*1.3).cy(.03,.04,1.05,'#5b6b75',q,.08,b+e*2.12,6).bx(.56,.36,.04,'#fff',q,1,b+e*2.04).add(tor(.1),'#ef7d1a',q,1.05,b+e*1.9,.12,.12,.1,Math.PI/2);k.ball(.09,'#ef7d1a',q+.3,.19,b+.5,1,1,8)}
 for(const[x,y,f,c]of[[11.2,8,9,'#ffd9b0'],[12.12,7.9,7,'#d9ecf5'],[13.04,8,6,'#e9d8f0'],[11.2,6.6,6,'#ffe7a6'],[12.12,6.5,10,'#e9f0c9'],[13.04,6.6,8,'#ffe2c4'],[11.2,5.25,7,'#ffd0d8'],[12.12,5.2,5,'#fff0d6'],[13.04,5.25,7,'#d5e8dc']]){const[a,b]=at(x,y);tower(k,a,b,1.6,1.4,f,c,'#c86a4a')}
 // 風城圓環：東門城
 {const[a,b]=at(6.5,8.35),z=1.35;k.cy(3.6,3.7,.08,'#e3d6b8',a,0,b,28).cy(3,3,.05,'#9ad96f',a,.06,b,28).cy(2.1,2.1,.05,'#e3d6b8',a,.09,b,24);k.rb(2.5*z,1*z,1.4*z,'#cbb58d',a,.1,b,.08).bx(.7*z,.68*z,1.43*z,'#4a3626',a,.1,b).cy(.35*z,.35*z,.02,'#4a3626',a,.8*z,b);for(let c=-4;c<5;c++)k.bx(.18*z,.14*z,.12*z,'#b9a47c',a+c*.29*z,1.1*z,b+.62*z);k.rb(1.7*z,.5*z,.8*z,'#c0392b',a,1.12*z,b,.05).roof(2.7*z,.42*z,1.5*z,'#a63d2a',a,1.6*z,b).rb(1.1*z,.36*z,.55*z,'#c0392b',a,1.8*z,b,.04).roof(1.9*z,.45*z,1.1*z,'#a63d2a',a,2.12*z,b);for(let c=0;c<12;c++)k.tree(a+Math.cos(c*.5236)*3.1,.05,b+Math.sin(c*.5236)*3.1,.75+R()*.35,c%3?'#4ba64f':'#ffb3c6')}
 for(const[x,y]of[[3.75,1.9],[9.35,2.2],[9.35,3.9],[4,4.2],[2.75,8.35],[.75,8.35],[10.4,8.4],[12.4,8.6],[9.4,3],[3.8,3]]){const[a,b]=at(x,y);k.tree(a,0,b,.9+R()*.5)}
 // 北側：高架、市區天際線、山
 for(let x=-20.8;x<=20.8;x+=3.2)k.rb(.5,1.7,.8,'#d9d3c3',x,-.05,-15.4,.05);k.rb(43.4,.24,1.7,'#efe9da',0,1.62,-15.4,.05).bx(43.4,.18,.08,'#bdb6a4',0,1.86,-14.6);
 for(let a=0;a<12;a++){const x=-20.2+a*3.6+R();if(Math.abs(x)<20.4)tower(k,x,-17.6+R()*.6,1.5+R()*.6,1.3,3+(R()*7|0),['#c9dbe2','#e8d9c3','#dfe5d2','#e9cfc4'][a%4],'#b48a75')}
 for(let c=0;c<34;c++){const s=R(),x=s<.5?-21.2+R()*1.6:20.2-R()*1.4;k.tree(x,-.03,-15+R()*29,.8+R()*.8,R()<.15?'#ffb3c6':'#4ba64f')}
 // 南側：頭前溪與自行車道
 k.rb(43.6,.07,2.3,'#e8dcc0',0,-.03,14.05,.03).rb(43.6,.07,1.8,'#58c0e6',0,0,14.05,.03).rb(43.6,.05,.75,'#c9785a',0,-.02,12.2,.02);for(let c=0;c<21;c++)k.bx(.7,.02,.06,'#fff',-20.5+c*2.05,.03,12.2);
 for(let c=0;c<27;c++)k.tree(-20.7+c*1.57+R()*.5,-.03,(c%2?15.45:12.95)+R()*.15,.55+R()*.45,['#4ba64f','#4ba64f','#ffb3c6','#6cc05c'][c%4]);for(let c=0;c<60;c++)k.ball(.07,['#ffcf4d','#ff7a98','#fff','#c9b6f0'][c%4],-21.2+R()*42.4,.05,12.75+R()*.35,1,1,6);
 for(const x of[-14,-4,7,16])k.rb(.9,.07,.3,'#8a5a2b',x,.25,12.78,.02).bx(.07,.25,.25,'#5b4632',x-.35,0,12.78).bx(.07,.25,.25,'#5b4632',x+.35,0,12.78);
 const m=k.mesh();const h=new Kit();[[-26,9,15],[-15,13,18],[-3,10,16],[8,14,20],[20,11,17],[31,8,14]].forEach(([x,y,r],a)=>h.add(cyl(0,1,7),a%2?'#6fae8c':'#8cc3a0',x,y/2-2.5,-33-a%3*3,r*.75,y,r*.55,0,a));for(const[x,z,r]of[[-31,8,4],[32,-6,5],[-34,-10,6],[30,14,3]])h.ball(r,'#7cc65a',x,-1.4,z,.35);
 return[m,h.mesh(false)]}

/* ---- 地磚文字貼圖 ---- */
const A=2048,CS=256,cv=document.createElement('canvas');cv.width=cv.height=A;const cx=cv.getContext('2d'),tex=new T.CanvasTexture(cv),icons={};
function label(i,s){const c=B[i],X=i%8*CS,Y=(i>>3)*CS,l=s&&s.lands[i],g=c.group&&ZK.GROUPS[c.group],o=l&&l.owner!==null?Art.COLORS[l.owner]:null,F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';cx.save();cx.beginPath();cx.rect(X,Y,CS,CS);cx.clip();
 cx.fillStyle=c.price?'#fff4d3':({chance:'#d6e8fb',fate:'#ffd9d2',shop:'#ffe3c2',lotto:'#fff0a8',prize:'#ffd6e2',rest:'#cdeefa',jail:'#d5dadd',school:'#ffe3c0',police:'#cfdcf2',go:'#ffe08a',road:'#cfeed6'}[c.type]||'#fff0c4');cx.fillRect(X,Y,CS,CS);
 cx.fillStyle=g?g.color:'#4a5560';if(c.price)cx.fillRect(X,Y,CS,58);if(o){cx.strokeStyle=o;cx.lineWidth=26;cx.strokeRect(X+13,Y+13,CS-26,CS-26)}
 const im=icons[c.icon];if(im&&im.ok)cx.drawImage(im,X+(c.price?88:73),Y+(c.price?66:34),c.price?80:110,c.price?80:110);
 cx.textAlign='center';cx.fillStyle='#3b2314';let f=c.short.length>5?36:c.short.length>4?42:50;cx.font=`900 ${f}px ${F}`;cx.fillText(c.short,X+CS/2,Y+(c.price?188:206),CS-36);
 if(l){const r=o?(l.mort?'抵押中':'租 '+ZK.Engine.rent(s,i).toLocaleString()):(ZK.Engine.landValue(s,i)/10000).toFixed(1)+' 萬';cx.font=`900 34px ${F}`;cx.fillStyle=o&&!l.mort?'#b71c1c':'#7a5a3a';cx.fillText(r,X+CS/2,Y+226,CS-50)}cx.restore()}
const die=n=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fffdf4';x.fillRect(0,0,128,128);x.strokeStyle='#e2d3ab';x.lineWidth=8;x.strokeRect(4,4,120,120);x.fillStyle=n===1||n===4?'#d32f2f':'#3b2314';({1:[[2,2]],2:[[1,1],[3,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[3,1],[1,3],[3,3]],5:[[1,1],[3,1],[2,2],[1,3],[3,3]],6:[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]]})[n].forEach(([a,b])=>{x.beginPath();x.arc(a*32,b*32,n===1?22:13,0,7);x.fill()});return new T.CanvasTexture(c)};

/* ---- 執行期 ---- */
let ren,scn,cam,sun,hemi,ready=false,host=null,dyn,toks=[],blds={},objs={},dice=[],marks,ring,train,clouds=[],snow,labels,st=null,orbit=false,onPick=null,last='',raf=0,V=null;
const view={t:new V3(),d:34,yaw:.2,pitch:.74,tt:new V3(),td:34,fd:18,od:0,over:false},anim=new Set();
const drop=o=>{o.parent&&o.parent.remove(o);o.traverse(q=>q.own&&q.geometry.dispose())};
function init(){ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.domElement.setAttribute('aria-hidden','true');ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();API.ok=false;API.unmount();API.lost&&API.lost()});scn=new T.Scene();cam=new T.PerspectiveCamera(34,1,1,360);
 hemi=new T.HemisphereLight(0xffffff,0xb9d59a,.62);sun=new T.DirectionalLight(0xfff0d0,.72);sun.position.set(-16,30,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26.5,right:26.5,top:24,bottom:-22,near:5,far:75});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scn.add(hemi,sun,...world());
 const sea=new T.Mesh(new T.PlaneGeometry(260,200),new T.MeshPhongMaterial({color:'#4cb8dd',shininess:60}));sea.rotation.x=-Math.PI/2;sea.position.y=-1.25;scn.add(sea);
 // 地磚
 const k=new Kit();PATH.forEach(q=>k.rb(2.2,.24,2.2,'#fffaf0',wx(q.g),.06,wz(q.g),.09));scn.add(k.mesh());
 const p=[],u=[],ix=[],n=[];PATH.forEach((q,i)=>{const x=wx(q.g),z=wz(q.g),h=1.02,b=i*4,X=i%8/8,Y=1-(i>>3)/8,e=1/8,m=.002;p.push(x-h,.306,z-h,x+h,.306,z-h,x-h,.306,z+h,x+h,.306,z+h);u.push(X+m,Y-m,X+e-m,Y-m,X+m,Y-e+m,X+e-m,Y-e+m);n.push(0,1,0,0,1,0,0,1,0,0,1,0);ix.push(b,b+2,b+1,b+1,b+2,b+3)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tex.anisotropy=8;labels=new T.Mesh(g,new T.MeshLambertMaterial({map:tex}));labels.receiveShadow=true;scn.add(labels);
 B.forEach((c,i)=>{if(LAND[c.type]){const k=new Kit();k.rb(2.1,.14,2.1,'#e9e0cb',0,-.1,0,.06);LAND[c.type](k);const m=k.mesh();m.position.copy(plot(i));scn.add(m)}});
 for(const c of B)if(!icons[c.icon]){const im=icons[c.icon]=new Image();im.onload=()=>{im.ok=true;last='';clearTimeout(init.t);init.t=setTimeout(()=>st&&API.sync(),60)};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Art.icon(c.icon).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '))}
 // 列車、雲、雪、骰子
 {const k=new Kit();for(let a=0;a<5;a++)k.rb(2.5,.72,1,'#fff',-a*2.6,0,0,.18).bx(2.45,.12,1.03,'#f0761e',-a*2.6,.14,0).bx(2.1,.2,1.03,'#33414e',-a*2.6,.38,0);k.ball(.5,'#fff',1.2,.36,0,.72,1);train=k.mesh();train.position.set(-24,1.9,-15.4);scn.add(train)}
 for(let a=0;a<6;a++){const k=new Kit().ball(1.3,'#fff',0,0,0,.6).ball(1,'#fff',1.3,-.1,.2,.6).ball(.9,'#fff',-1.2,-.12,0,.6),m=k.mesh(false);m.position.set(-26+a*10,8+a%3*1.5,-21-a%2*5);clouds.push(m);scn.add(m)}
 {const g=new T.BufferGeometry(),a=[];for(let i=0;i<900;i++)a.push((Math.random()-.5)*48.4,Math.random()*11,(Math.random()-.5)*38);g.setAttribute('position',new T.Float32BufferAttribute(a,3));const q=document.createElement('canvas');q.width=q.height=32;const x=q.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(16,16,14,0,7);x.fill();snow=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.16,map:new T.CanvasTexture(q),transparent:true,depthWrite:false}));snow.visible=false;scn.add(snow)}
 const dm=[1,6,2,5,3,4].map(n=>new T.MeshPhongMaterial({map:die(n),shininess:50}));for(let a=0;a<2;a++){const m=new T.Mesh(new T.BoxGeometry(1,1,1),dm);m.castShadow=true;m.visible=false;dice.push(m);scn.add(m)}
 ring=new T.Mesh(new T.TorusGeometry(1.18,.07,8,4),new T.MeshBasicMaterial({color:'#ff7a00'}));ring.rotation.set(-Math.PI/2,0,Math.PI/4);ring.scale.setScalar(1.32);ring.visible=false;scn.add(ring);marks=new T.Group();scn.add(marks);dyn=new T.Group();scn.add(dyn);controls(ren.domElement);ready=true}
function controls(el){el.style.touchAction='none';const P=new Map();let mv=0,pd=0;
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1)mv=0;pd=0});
 el.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;touch=performance.now();const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);if(orbit)return;
  if(P.size===1&&mv>7){if(e.shiftKey||e.buttons===2){pan(dx,dy)}else{view.yaw-=dx*.006;view.pitch=Math.max(.42,Math.min(1.35,view.pitch+dy*.004))}}
  if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoomBy(pd/d);pd=d;pan(dx/2,dy/2)}});
 const up=e=>{if(P.has(e.pointerId)&&P.size===1&&mv<8&&e.type==='pointerup')tap(e);P.delete(e.pointerId);pd=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('wheel',e=>{if(orbit)return;e.preventDefault();zoomBy(1+Math.sign(e.deltaY)*.1)},{passive:false})}
function zoomBy(k){view.td=Math.max(8,Math.min(75,view.td*k));if(view.over)view.od=view.td;else view.fd=view.td}
function pan(dx,dy){const k=view.d*.0014,c=Math.cos(view.yaw),s=Math.sin(view.yaw);view.tt.x=Math.max(-18.2,Math.min(18.2,view.tt.x-(dx*c+dy*s)*k));view.tt.z=Math.max(-13,Math.min(13,view.tt.z-(-dx*s+dy*c)*k))}
function tap(e){if(!onPick)return;const r=ren.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 const hit=rc.intersectObjects([labels,...Object.values(blds).map(b=>b.m)],false)[0];let i=-1;if(hit&&hit.object===labels)i=Math.floor(hit.faceIndex/2);else if(hit)i=+Object.keys(blds).find(k=>blds[k].m===hit.object);
 else{const q=rc.ray.intersectPlane(new T.Plane(UP,-.3),new V3());if(q){let b=1.4;PATH.forEach((_,k)=>{for(const v of[tile(k),plot(k)]){const d=Math.hypot(v.x-q.x,v.z-q.z);if(d<b){b=d;i=k}}})}}if(i>=0)onPick(i)}
function size(){if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,w<700?1.75:2));ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
const fit=()=>Math.max(1,.82/cam.aspect);let prev=0,tickN=0,touch=0,held=false;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(now){raf=0;if(!host||!ren.domElement.isConnected)return;raf=requestAnimationFrame(frame);if(document.hidden||held)return;const busy=anim.size>0||now-touch<400||view.t.distanceTo(view.tt)>.05;if(!busy&&now-prev<30)return;const dt=Math.min(.06,(now-prev)/1000);prev=now;if(busy||(tickN++&3)===0)ren.shadowMap.needsUpdate=true;const t=now/1000;
 for(const a of anim){const k=Math.min(1,(now-a.t0)/a.ms);a.f(k);if(k>=1){anim.delete(a);a.ok()}}
 if(orbit&&!calm){view.yaw+=dt*.07}const e=1-Math.pow(.004,dt);view.t.lerp(view.tt,e);view.d+=(view.td-view.d)*e;
 const D=view.d*(orbit?Math.max(1,.9/cam.aspect):fit()),cp=Math.cos(view.pitch);cam.position.set(view.t.x+Math.sin(view.yaw)*cp*D,view.t.y+Math.sin(view.pitch)*D,view.t.z+Math.cos(view.yaw)*cp*D);cam.lookAt(view.t);if(scn.fog){scn.fog.near=D+24;scn.fog.far=D+95}
 train.position.x+=dt*9;if(train.position.x>60)train.position.x=-30;train.visible=train.position.x>-10.5&&train.position.x<21.5;
 clouds.forEach((c,i)=>{c.position.x+=dt*(.25+i*.05);if(c.position.x>34)c.position.x=-34});
 toks.forEach((o,i)=>{if(!o)return;if(o.on&&!o.hop)o.body.position.y=Math.abs(Math.sin(t*4))*.16;else if(!o.hop)o.body.position.y=0;if(o.god)o.god.position.y=1.75+Math.sin(t*2+i)*.1;if(o.cw){o.cw.position.y=o.cy+(o.ch||0)+o.body.position.y+Math.sin(t*2.2)*.04;o.cw.rotation.y=t*.9}const a=o.ry-o.g.rotation.y;o.g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*12)});
 for(const k in objs)if(objs[k].god){objs[k].m.position.y=.55+Math.sin(t*2+ +k)*.14;objs[k].m.rotation.y=Math.sin(t+ +k)*.5+view.yaw}
 marks.children.forEach(m=>m.material.opacity=.45+Math.sin(t*5)*.25);if(snow.visible){const p=snow.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*1.6;if(y<0)y=11;p.setY(i,y)}p.needsUpdate=true}
 ren.render(scn,cam)}
const run=(ms,f)=>new Promise(ok=>{if(ms<12||!raf){f(1);return ok()}anim.add({t0:performance.now(),ms,f,ok});setTimeout(()=>{for(const a of anim)if(a.ok===ok){anim.delete(a);f(1);ok()}},ms+1500)});
const off=(n,k)=>n<2?[0,-.42]:n===2?[[-.52,-.42],[.52,-.42]][k]:[[-.55,-.62],[.55,-.62],[-.3,.12],[.75,.2]][k];
const face=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
/* 光柱：越往上越淡 */
let ray;const beam=()=>{if(!ray){const c=document.createElement('canvas');c.width=4;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#000');g.addColorStop(.55,'#8a6a1e');g.addColorStop(1,'#ffe27a');x.fillStyle=g;x.fillRect(0,0,4,128);ray=new T.CanvasTexture(c)}return new T.Mesh(geo('bm',()=>new T.CylinderGeometry(1.25,1,1,28,1,true)),new T.MeshBasicMaterial({map:ray,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}))};
const glit=['#ffd84d','#fff6c9'].map(c=>new T.MeshBasicMaterial({color:c}));
const spark=v=>{const g=new T.Group();for(let i=0;i<16;i++)g.add(new T.Mesh(geo('oc',()=>new T.OctahedronGeometry(.11)),glit[i%2]));g.position.copy(v);scn.add(g);run(700,k=>{const e=1-(1-k)**2;g.children.forEach((m,i)=>{const a=i/16*Math.PI*2,r=(1.1+i%3*.35)*e;m.position.set(Math.cos(a)*r,(.5+i%4*.35)*e-1.3*k*k,Math.sin(a)*r);m.scale.setScalar(Math.max(.001,1-k));m.rotation.y=k*6})}).then(()=>scn.remove(g))};
const API=ZK.Scene={ok:null,info:()=>({tri:ren.info.render.triangles,calls:ren.info.render.calls}),
 mount(el,s,o={}){if(API.ok===false)return false;try{if(!ready)init()}catch(e){API.ok=false;return false}API.ok=true;host=el;el.prepend(ren.domElement);ren.domElement.style.touchAction=o.orbit?'auto':'none';st=s;V=o.view;onPick=o.pick||null;orbit=!!o.orbit;API.clear();last='';size();if(!API.ro){API.ro=new ResizeObserver(size)}API.ro.disconnect();API.ro.observe(el);
  s.players.forEach(p=>{const g=new T.Group(),body=new T.Group();body.add(person(p.job,Art.COLORS[p.id]).mesh());body.scale.setScalar(1.15);body.rotation.x=-.2;g.add(body);dyn.add(g);toks[p.id]={g,body,ry:0,on:false}});
  if(orbit){view.t.set(0,1.5,0);view.tt.copy(view.t);view.d=view.td=40;view.pitch=.5}else{view.yaw=.2;view.pitch=.74}API.sync(true);if(!orbit){API.focus(s.turn,o.over);view.t.copy(view.tt);view.d=view.td}if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}return true},
 unmount(){host=null;st=null;held=false;cancelAnimationFrame(raf);raf=0;for(const a of anim){a.ok()}anim.clear();if(ready)ren.domElement.remove()},
 clear(){toks.forEach(o=>o&&drop(o.g));toks=[];for(const k in blds)drop(blds[k].m);blds={};for(const k in objs)drop(objs[k].m);objs={};marks.clear();ring.visible=false},
 sync(snap){if(!st||!ready)return;const s=st,by={};
  for(const i of ZK.OWNABLE){const l=s.lands[i],key=l.level+'|'+l.owner+'|'+l.mort;if(blds[i]?.key!==key){const old=blds[i];if(old)drop(old.m);const m=building(i,l.level,l.owner===null?null:l.mort?'#8a8a8a':Art.COLORS[l.owner]).mesh();m.position.copy(plot(i));dyn.add(m);blds[i]={m,key};if(!snap&&old)run(450,k=>{const e=k<1?1+Math.sin(k*Math.PI)*.22:1;m.scale.set(2-e,e,2-e)})}}
  for(const k in objs)if(!s.objs[k]||objs[k].key!==s.objs[k].k+(s.objs[k].g||'')){drop(objs[k].m);delete objs[k]}
  for(const k in s.objs)if(!objs[k]){const o=s.objs[k],m=(o.k==='god'?godKit(o.g):o.k==='fence'?fenceKit():pitKit()).mesh();m.position.copy(tile(+k));if(o.k==='fence')m.rotation.y=PATH[k].d[0]?0:Math.PI/2;dyn.add(m);objs[k]={m,key:o.k+(o.g||''),god:o.k==='god'}}
  s.players.forEach(p=>{const o=toks[p.id];o.g.visible=p.alive;if(p.alive)(by[V.pos[p.id]]=by[V.pos[p.id]]||[]).push(p.id);o.on=!orbit&&ZK.Engine.actor(s)===p.id;
   if(!!p.car!==!!o.car){if(o.car)drop(o.car),o.car=null;else{o.car=carKit(Art.COLORS[p.id]).mesh();o.g.add(o.car)}o.body.scale.setScalar(o.car?.85:1.15);o.lift=o.car?.3:0}
   const gk=p.god&&p.god.k;if(o.gk!==gk){if(o.god)drop(o.god);o.god=null;o.gk=gk;if(gk){o.god=godKit(gk).mesh();o.god.scale.setScalar(.6);o.god.position.set(.55,1.75,0);o.g.add(o.god)}}
   const kg=V.lead===p.id;if(kg!==!!o.cw){if(o.cw){drop(o.cw);o.cw=null}else{o.cw=crownKit();o.g.add(o.cw)}}if(o.cw){const q=o.body.children[0].geometry;if(!q.boundingBox)q.computeBoundingBox();o.cy=q.boundingBox.max.y*o.body.scale.y+.1}});
  for(const i in by)by[i].forEach((p,k)=>{const o=toks[p];if(o.hop)return;const v=tile(+i),[a,b]=off(by[i].length,k);v.x+=a;v.z+=b;v.y+=o.lift||0;if(snap)o.g.position.copy(v);else if(o.g.position.distanceTo(v)>.02){const f=o.g.position.clone();run(180,q=>o.g.position.lerpVectors(f,v,q))}o.ry=orbit?face(tile(+i),tile((+i+1)%B.length)):view.yaw*.9});
  const key=JSON.stringify([s.lands,s.buffs,s.round,s.econ.phase]);if(key!==last){last=key;B.forEach((_,i)=>label(i,s));tex.needsUpdate=true}
  const W={boom:['#8fdcff',0xfff3d0,.74,.6],calm:['#a5e0f7',0xfff0d0,.68,.6],slow:['#b9cbd6',0xe9e4da,.55,.62],winter:['#c3ced8',0xdfe8f5,.45,.66]}[s.econ.phase];scn.background=new T.Color(W[0]);scn.fog=new T.Fog(W[0],60,150);sun.color.set(W[1]);sun.intensity=W[2];hemi.intensity=W[3];snow.visible=s.econ.phase==='winter'},
 async hop(p,i,ms){const o=toks[p];if(!o)return;o.hop=true;const f=o.g.position.clone(),v=tile(i);v.z-=.42;v.y+=o.lift||0;o.ry=face(f,v);await run(ms,k=>{o.g.position.lerpVectors(f,v,k);if(!o.car)o.g.position.y+=Math.sin(k*Math.PI)*.75});o.hop=false},
 async dice(d,ms){const c=view.t,r=new V3(Math.cos(view.yaw),0,-Math.sin(view.yaw)),f=new V3(Math.sin(view.yaw),0,Math.cos(view.yaw)),N=[new V3(1,0,0),new V3(0,1,0),new V3(0,0,1),new V3(0,0,-1),new V3(0,-1,0),new V3(-1,0,0)],k0=Math.max(.8,view.d*fit()/19);
  await Promise.all(dice.map((m,a)=>{const q=new T.Quaternion().setFromUnitVectors(N[d[a]-1],UP).premultiply(new T.Quaternion().setFromAxisAngle(UP,view.yaw+(a?.35:-.3))),end=c.clone().addScaledVector(r,(a?1:-1)*.95*k0).addScaledVector(f,2.6*k0);end.y=.8+.5*k0;const from=end.clone().addScaledVector(r,-5*k0).addScaledVector(f,4*k0),sp=new T.Quaternion(),ax=new V3(1,a?.6:-.4,.7).normalize();m.visible=true;m.scale.setScalar(k0);
   return run(ms,t=>{m.position.lerpVectors(from,end,1-(1-t)**2);m.position.y=end.y+Math.abs(Math.cos(t*Math.PI*2.5))*(1-t)*4*k0;m.quaternion.copy(q).premultiply(sp.setFromAxisAngle(ax,(1-t)**2*16))})}));const n=API.dn=(API.dn||0)+1;setTimeout(()=>{if(API.dn===n)dice.forEach(m=>m.visible=false)},Math.max(500,ms*1.3))},
 /* 全螢幕演出蓋住的時候先停下來，把力氣留給演出。放開時鏡頭直接到位 */
 hold(on){if(held&&!on){view.t.copy(view.tt);view.d=view.td}held=on},
 /* 皇冠從天上掉到首富頭上，落下時冒出一圈金光 */
 async crown(p,ms){const o=toks[p];if(!ready||!host||!o||!o.cw)return;const at=o.g.position,b=beam();let hit=false;b.scale.set(.9,6.5,.9);b.position.set(at.x,3.5,at.z);scn.add(b);
  await run(ms,k=>{o.ch=(k<.55?1-(k/.55)**2:k<.82?.1*Math.sin((k-.55)/.27*Math.PI):0)*3.4;b.material.opacity=.42*Math.sin(k*Math.PI);if(k>=.55&&!hit){hit=true;spark(new V3(at.x,at.y+(o.cy||1.8),at.z))}});o.ch=0;scn.remove(b);b.material.dispose()},
 focus(p,over){if(orbit||!toks[p]||!host)return;if(over!==view.over){view.over=!!over;view.od=0}if(over){const wide=host.clientWidth>1020;view.tt.set(wide?.4:0,0,wide?1.6:0);view.td=view.od||Math.max(47,42/(.611*cam.aspect*(wide?.62:1)))/fit()}else{view.tt.copy(tile(V.pos[p]));view.tt.multiplyScalar(.93);view.tt.y=.7;view.td=view.fd}},
 select(i){if(!ready)return;ring.visible=i!=null;if(i!=null){ring.position.copy(tile(i));ring.position.y=.36}},
 mark(L){if(!ready)return;marks.clear();for(const i of L||[]){const m=new T.Mesh(geo('pl',()=>new T.PlaneGeometry(2.1,2.1)),new T.MeshBasicMaterial({color:'#ff9d00',transparent:true,opacity:.5,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(tile(i));m.position.y=.34;marks.add(m)}},
 screen(p){const o=toks[p];if(!o)return null;const v=o.g.position.clone();v.y+=o.cw?2.55:2;v.project(cam);return v.z<1?[(v.x+1)/2*host.clientWidth,(1-v.y)/2*host.clientHeight]:null},view};
})();
