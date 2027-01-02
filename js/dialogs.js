/* 對話框內容：銀行、交易、建設、家庭、規則、存讀檔。只組畫面，動作一律交給 UI.do() */
(()=>{const ZK=globalThis.ZK,E=ZK.Engine,B=ZK.BOARD,Art=ZK.Art;
const UI=ZK.UI={stack:[],h:{d:[],g:[]}},$=(q,r=document)=>r.querySelector(q);UI.$=$;
const fmt=UI.fmt=n=>'NT$ '+Math.round(n).toLocaleString('en-US'),sg=n=>(n>=0?'+':'−')+Math.abs(Math.round(n)).toLocaleString('en-US'),pct=x=>(x*100).toFixed(1)+'%';UI.sg=sg;UI.pct=pct;
const on=UI.on=(k,f)=>k+(UI.h[k].push(f)-1);
const btn=UI.btn=(k,label,f,cls='',why='')=>`<button type="button" class="${cls}" ${why?`disabled title="${why}"`:`data-h="${on(k,f)}"`}>${label}</button>`;
const sw=i=>`<span class="sw" style="--g:${B[i].group?ZK.GROUPS[B[i].group].color:'#888'}"></span>`;

/* ---- 視窗堆疊 ---- */
UI.open=(render,o={})=>{const d={render,...o};UI.stack.push(d);UI.paint();return d};
UI.close=(d=UI.stack.at(-1))=>{const i=UI.stack.indexOf(d);if(i<0)return;UI.stack.splice(i,1);UI.paint();d.done&&d.done();
 // 線上：看完規則或土地資訊後，補跳出正在等我決定的視窗
 if(UI.online&&!d.prompt&&!UI.stack.length)setTimeout(()=>{if(UI.online&&!UI.stack.length)UI.run()},0)};
UI.closeAll=()=>{const old=UI.stack;UI.stack=[];UI.paint();old.forEach(d=>d.done&&d.done())};
UI.paint=()=>{const L=$('#layer'),d=UI.stack.at(-1),same=d&&L.d===d,y=same?$('.ct',L)?.scrollTop:0;UI.h.d=[];
 if(!d){L.innerHTML='';L.d=null;UI.bgm&&UI.bgm();return}
 const v=d.render(d);L.innerHTML=`<section class="dlg ${v.cls||''}" role="dialog" aria-modal="true" aria-label="${v.title}" tabindex="-1" style="--dw:${v.w||460}px;--h:${v.color||'var(--blue)'};${same?'animation:none':''}"><header><h2>${v.title}</h2>${v.x===false?'':btn('d',v.xl||'關閉',()=>UI.close(d))}</header><div class="ct">${v.body}</div>${v.foot?`<footer>${v.foot}</footer>`:''}</section>`;
 L.d=d;if(y)$('.ct',L).scrollTop=y;if(!same)$('.dlg',L).focus({preventScroll:true});UI.bgm&&UI.bgm()};
UI.modal=(render,ms)=>new Promise(ok=>{let t;const d=UI.open(render,{done(){clearTimeout(t);ok()}});if(ms)t=setTimeout(()=>UI.close(d),ms)});
UI.ask=(title,body,yes,color='var(--red)',manage=false)=>new Promise(r=>{let v=false;UI.open(d=>({title,color,body:`<p>${body}</p>`,xl:'取消',foot:btn('d',yes,()=>{v=true;UI.close(d)},'r')}),{done:()=>r(v),manage})});

/* ---- 土地資訊（右側面板與手機彈窗共用） ---- */
UI.landInfo=(i,k)=>{const s=UI.s,c=B[i],l=s.lands[i],me=UI.me(),mine=l&&me&&l.owner===me.id,g=c.group&&ZK.GROUPS[c.group];
 let o=`<div class="hd" style="--g:${g?g.color:'var(--blue)'}">${Art.icon(c.icon)}<div><h2>${c.name}</h2><small>${l?`${ZK.CITY[c.city]}・${g?g.name:'交通建設'}`:'特殊格子'}</small></div></div><div class="bd"><p>${c.note}</p>`;
 if(!l)return o+'</div>';
 const own=l.owner===null?'無人持有':s.players[l.owner].name;
 o+=`<div class="kv">${c.build?`<span>土地等級</span><span>${ZK.TIERS[c.tier].name}</span>`:''}<span>所有者</span><span>${own}${l.mort?'（抵押中）':''}</span><span>目前地價</span><span>${fmt(E.landValue(s,i))}</span><span>基本租金</span><span>${fmt(E.rent(s,i,0)||c.rent)}</span>${l.owner!==null?`<span>目前租金</span><span>${fmt(E.rent(s,i))}</span>`:''}${c.build?`<span>建設等級</span><span>${ZK.LEVELS[l.level]}（${l.level}/5）</span><span>下一級建設費</span><span>${l.level<5?fmt(E.buildCost(s,i,l.owner??me?.id??0)):'已滿級'}</span>`:''}<span>市場增值率</span><span class="${E.growthRate(s,i)>=0?'up':'dn'}">每輪 ${pct(E.growthRate(s,i))}</span><span>累計漲跌</span><span class="${l.mul>=1?'up':'dn'}">${sg((l.mul-1)*100)}%</span></div>`;
 if(c.build)o+=`<div class="lv">${ZK.LEVELS.map((n,v)=>`<div class="${v===l.level?'now':''}">${n}<br>${E.rent(s,i,v).toLocaleString()}</div>`).join('')}</div><p>${E.hasSet(s,i)?'整段收齊：租金 1.5 倍、建設費 9 折，可蓋豪宅。':`同地段：${g.lands.map(q=>B[q].short).join('、')}`}</p>`;
 else o+='<p>擁有一座車站收 6,000，兩座都有各收 14,000（再乘地價漲幅）。</p>';
 if(mine)o+=`<div class="act2">${UI.landActs(i,k)}</div>`;return o+'</div>'};
UI.landActs=(i,k)=>{const s=UI.s,l=s.lands[i],p=UI.me(),o=[];if(!p||l.owner!==p.id)return'';const debt=s.debts.length>0,can=UI.canManage();if(!can)return'';
 const A=(n,a,cls,why)=>o.push(btn(k,n,()=>UI.do(a),cls,why));
 if(!debt&&B[i].build&&l.level<5){const w=E.canBuild(s,i,p.id),v=p.items.freeBuild?0:E.buildCost(s,i,p.id);A(v?`升級 ${v.toLocaleString()}`:'用券免費升級',{type:'build',i},'g',w||(p.cash<v?'現金不足':''))}
 if(l.mort){if(!debt)A(`贖回 ${E.redeemCost(s,i).toLocaleString()}`,{type:'redeem',i},'b',p.cash<E.redeemCost(s,i)?'現金不足':'')}
 else{A(`${l.level?'房屋':'土地'}抵押 +${E.mortValue(s,i).toLocaleString()}`,{type:'mortgage',i});if(l.level)A('拆售一級',{type:'downgrade',i})}
 const net=E.sellPrice(s,i,p.id)-(l.mort?E.redeemCost(s,i):0);o.push(btn(k,`出售 +${net.toLocaleString()}`,async()=>{if(await UI.ask('出售土地',`把${B[i].name}連同建築賣回銀行，實拿 ${fmt(net)}？`,'確定出售','var(--red)',true))UI.do({type:'sell',i})},'',net<=0?'賣價不足以清償抵押':''));return o.join('')};
const landRow=(i,extra)=>{const s=UI.s,l=s.lands[i];return`<div class="row"><div>${sw(i)}<b>${B[i].name}</b>　${B[i].build?ZK.LEVELS[l.level]:'車站'}${l.mort?'（抵押中）':''}<small>市值 ${fmt(E.landValue(s,i)+E.buildingValue(s,i))}・租金 ${fmt(E.rent(s,i))}</small></div>${extra}</div>`};

/* ---- 建設 ---- */
UI.buildDlg=()=>UI.open(()=>{const s=UI.s,p=UI.me(),L=E.landsOf(s,p.id).filter(i=>B[i].build);
 return{title:'建設房屋',color:'var(--green)',w:560,body:`<p>現金 <b class="num">${fmt(p.cash)}</b>。每塊地每回合可升一級；收齊地段才能蓋豪宅。${p.items.freeBuild?`持有免費升級券 ${p.items.freeBuild} 張。`:''}</p><div class="rows">${L.map(i=>{const w=E.canBuild(s,i,p.id),v=p.items.freeBuild?0:E.buildCost(s,i,p.id),n=s.lands[i].level;return`<div class="row"><div>${sw(i)}<b>${B[i].name}</b>　${ZK.LEVELS[n]}<small>${w||`→ ${ZK.LEVELS[n+1]}，租金 ${E.rent(s,i).toLocaleString()} → ${E.rent(s,i,n+1).toLocaleString()}`}</small></div>${btn('d',w?'無法建設':v?fmt(v):'免費',()=>UI.do({type:'build',i}),'g',w||(p.cash<v?'現金不足':''))}</div>`}).join('')||'<p>你還沒有可以蓋房子的土地。</p>'}</div>`}},{manage:true});

/* ---- 銀行 ---- */
UI.bankDlg=(tab='dep')=>{const st={tab};const val=()=>{const v=Math.floor(+$('#amt')?.value||0);return v>0?v:0};
 const go=(f)=>()=>{const n=val();if(!n)return UI.toast('請輸入金額或數量');UI.do(f(n))};
 const amt=(max,a,b)=>`<div class="amt"><input id="amt" type="number" inputmode="numeric" min="1" step="1" aria-label="金額" value="${Math.max(0,Math.min(10000,max))}">${a}${b}</div>`;
 return UI.open(()=>{const s=UI.s,p=UI.me(),no=ZK.JOBS[p.job].credit===0?'小朋友不能貸款':'額度已用完',T={dep:'存款',loan:'貸款',mort:'抵押與贖回',inv:'投資',rep:'資產清算'},lim=E.creditLimit(s,p.id),own=E.landsOf(s,p.id);let b='';
 if(st.tab==='dep')b=`<div class="kv"><span>現金</span><span>${fmt(p.cash)}</span><span>存款</span><span>${fmt(p.deposit)}</span><span>每圈利息</span><span>${pct(E.DEPOSIT_RATE)}</span></div>${amt(p.cash,btn('d','存入',go(n=>({type:'deposit',n})),'b',p.cash?'':'沒有現金'),btn('d','提領',go(n=>({type:'withdraw',n})),'',p.deposit?'':'沒有存款'))}<div class="act2">${btn('d','全部存入',()=>UI.do({type:'deposit',n:p.cash}),'',p.cash?'':'沒有現金')}${btn('d','全部提領',()=>UI.do({type:'withdraw',n:p.deposit}),'',p.deposit?'':'沒有存款')}</div><p>存款不計入國稅局的現金稅。付款時現金不夠會自動從存款扣，另收 2% 解約費；自己先提領則免費。</p>`;
 if(st.tab==='loan')b=`<div class="kv"><span>信用貸款餘額</span><span>${fmt(p.loan)}</span><span>額度上限</span><span>${fmt(lim)}</span><span>你的利率</span><span>每圈 ${pct(E.loanRate(s,p.id))}</span></div>${amt(Math.max(0,lim-p.loan),btn('d','借款',go(n=>({type:'borrow',n})),'b',lim>p.loan?'':no),btn('d','還款',go(n=>({type:'repay',n})),'g',p.loan?p.cash?'':'沒有現金':'沒有貸款'))}<div class="act2">${btn('d','借到上限',()=>UI.do({type:'borrow',n:lim-p.loan}),'',lim>p.loan?'':no)}${btn('d','能還多少還多少',()=>UI.do({type:'repay',n:Math.min(p.loan,p.cash)}),'',p.loan&&p.cash?'':'沒有可還的貸款')}</div><p>${ZK.JOBS[p.job].credit===0?'櫃台阿姨笑著說：「小朋友，貸款要等長大喔。」缺現金的時候，可以把土地拿去抵押，或是賣掉投資。':`額度＝基本 30,000 加上未抵押房地產的 35%${ZK.JOBS[p.job].credit?`，${ZK.JOBS[p.job].name}再乘以 ${ZK.JOBS[p.job].credit}`:''}。`}</p>`;
 if(st.tab==='mort')b=`<p>空地辦「土地抵押」，有房子的辦「房屋抵押」，都借出市值一半。土地抵押後收不到租金，房屋抵押後租金減半；贖回要多付 10%。</p><div class="rows">${own.map(i=>landRow(i,`<div class="act2">${UI.landActs(i,'d')}</div>`)).join('')||'<p>名下還沒有房地產。</p>'}</div>`;
 if(st.tab==='inv')b=`<p>現金 <b>${fmt(p.cash)}</b>。買賣手續費各 1%。科技 ETF 跟著景氣走，每圈配息 2%；不動產基金跟著竹北地價走，每圈配息 3%。</p><div class="rows">${Object.keys(E.FUNDS).map(k=>{const v=Math.round(p.shares[k]*s.fund[k]),mx=Math.floor(p.cash/(s.fund[k]*1.01)),un=v-p.cost[k];return`<div class="row"><div><b>${E.FUNDS[k]}</b>　每股 ${s.fund[k]}<small>持有 ${p.shares[k].toLocaleString()} 股，市值 ${fmt(v)}${p.shares[k]?`，損益 <b class="${un>=0?'up':'dn'}">${sg(un)}</b>`:''}</small></div><div class="act2">${[100,500].map(n=>btn('d','買 '+n,()=>UI.do({type:'invest',k,n}),'b',mx>=n?'':'現金不足')).join('')}${btn('d','賣一半',()=>UI.do({type:'divest',k,n:Math.ceil(p.shares[k]/2)}),'',p.shares[k]?'':'沒有持股')}${btn('d','全賣',()=>UI.do({type:'divest',k,n:p.shares[k]}),'',p.shares[k]?'':'沒有持股')}</div></div>`}).join('')}</div>`;
 if(st.tab==='rep'){const a=E.assets(s,p.id),it=E.settleItems(s,p.id);b=`<div class="two"><div><h3>資產清算表</h3><div class="slip">${[['現金',a.cash],['存款',a.deposit],['土地市值',a.land],['房屋市值',a.house],['股票與投資',a.stock],['其他（車、精品）',a.other],['貸款與抵押',-a.debt]].map(([n,v])=>`<span>${n}</span><span class="num">${v.toLocaleString()}</span>`).join('')}<span class="tt">總資產</span><span class="tt num">${a.total.toLocaleString()}</span></div></div><div><h3>下次經過起點預估</h3><div class="slip">${it.map(([n,v])=>`<span>${n}</span><span class="num ${v>=0?'up':'dn'}">${sg(v)}</span>`).join('')}<span class="tt">淨收支</span><span class="tt num">${sg(it.reduce((q,w)=>q+w[1],0))}</span></div></div></div>`}
 return{title:'竹北銀行',w:640,body:`<div class="seg">${Object.entries(T).map(([k,n])=>`<button type="button" aria-pressed="${k===st.tab}" data-h="${on('d',()=>{st.tab=k;UI.paint()})}">${n}</button>`).join('')}</div>${b}`}},{manage:true,bgm:()=>'bank'})};

/* ---- 交易 ---- */
UI.tradeDlg=()=>{const st={to:null,give:[],get:[],gc:0,tc:0};
 const read=()=>{st.gc=Math.max(0,Math.floor(+$('#gc')?.value||0));st.tc=Math.max(0,Math.floor(+$('#tc')?.value||0))};
 return UI.open(d=>{const s=UI.s,p=UI.me(),ot=s.players.filter(q=>q.alive&&q.id!==p.id);if(!ot.some(q=>q.id===st.to))st.to=ot[0].id;const t=s.players[st.to];
 const list=(who,key)=>{const L=E.landsOf(s,who).filter(i=>!s.lands[i].mort);st[key]=st[key].filter(i=>L.includes(i));return L.map(i=>`<label class="ck"><input type="checkbox" ${st[key].includes(i)?'checked':''} data-h="${on('d',()=>{read();const a=st[key],n=a.indexOf(i);n<0?a.push(i):a.splice(n,1);UI.paint()})}"><span>${sw(i)}${B[i].name}<small>　${s.lands[i].level?ZK.LEVELS[s.lands[i].level]+'・':''}${fmt(E.landValue(s,i)+E.buildingValue(s,i))}</small></span></label>`).join('')||'<p>沒有可交易的土地（抵押中的不能交易）。</p>'};
 const sum=a=>a.reduce((q,i)=>q+E.landValue(s,i)+E.buildingValue(s,i),0);
 return{title:'土地交易',color:'#7a3fa0',w:680,body:`<div class="seg">${ot.map(q=>`<button type="button" aria-pressed="${q.id===st.to}" data-h="${on('d',()=>{st.to=q.id;st.get=[];UI.paint()})}">${q.name}</button>`).join('')}</div>
 <div class="two"><div><h3>我給（市值 ${sum(st.give).toLocaleString()}）</h3>${list(p.id,'give')}<label>加付現金（我有 ${p.cash.toLocaleString()}）<input id="gc" type="number" inputmode="numeric" min="0" value="${st.gc}"></label></div>
 <div><h3>${t.name} 給（市值 ${sum(st.get).toLocaleString()}）</h3>${list(t.id,'get')}<label>要求現金（對方有 ${t.cash.toLocaleString()}）<input id="tc" type="number" inputmode="numeric" min="0" value="${st.tc}"></label></div></div>`,
 foot:btn('d','提出交易',()=>{read();const a={type:'trade',to:st.to,give:st.give,get:st.get,giveCash:st.gc,getCash:st.tc},w=E.validTrade(s,p.id,a);if(w)return UI.toast(w);UI.close(d);UI.do(a)},'r',p.trades>=3?'每回合最多 3 次':'')}},{manage:true})};
UI.offerHTML=o=>{const s=UI.s,f=s.players[o.from],t=s.players[o.to],side=(q,L,c)=>`<div><h3>${q.name} 給出</h3><div class="rows">${L.map(i=>`<div class="row"><div>${sw(i)}<b>${B[i].name}</b><small>${ZK.LEVELS[s.lands[i].level]}・市值 ${fmt(E.landValue(s,i)+E.buildingValue(s,i))}</small></div></div>`).join('')}${c?`<div class="row"><b>現金</b><b class="num">${fmt(c)}</b></div>`:''}${!L.length&&!c?'<p>沒有</p>':''}</div></div>`;return`<div class="two">${side(f,o.give,o.giveCash)}${side(t,o.get,o.getCash)}</div>`};

/* ---- 家庭 ---- */
UI.familyDlg=()=>UI.open(()=>{const s=UI.s,p=UI.me(),h=E.landsOf(s,p.id).some(i=>s.lands[i].level);
 return{title:'家庭生活',color:'#c2356b',w:720,body:`<p>幸福度 <b>${p.happy}</b>／100，學力 <b>${p.edu}</b>（每點每圈獎學金 500）。每圈幸福 -7；80 以上薪水 +15%，低於 30 薪水 -25% 還要付賠罪費 4,000。每回合可安排一項。</p><div class="hp" style="height:14px;border:1px solid;border-radius:7px;overflow:hidden;background:#fff"><i style="width:${p.happy}%"></i></div><div class="fam">${ZK.FAMILY.map(q=>ZK.fam(q.id,p.job)).map(f=>{const w=p.familyDone?'本回合已安排過':f.needCar&&!p.car?'需要先買車':f.car&&p.car?'已經有車':f.needHouse&&!h?'需要先蓋房子':p.cash<f.cost?'現金不足':'';return`<button type="button" ${w?'disabled':`data-h="${on('d',()=>UI.do({type:'family',id:f.id}))}"`}><b>${f.name}</b><span>${fmt(f.cost)}・幸福 +${f.happy}</span><span>${w||f.note}</span></button>`}).join('')}</div>`}},{manage:true});

/* ---- 道具 ---- */
const ITEM_ACT={step:'選步數',player:'選對手',tile:'選格子',lot:'選建築',mine:'選土地',here:'收購',"":'使用'};
UI.itemDlg=(tab='bag')=>{const st={tab};return UI.open(d=>{const s=UI.s,p=UI.me(),at=B[p.pos].type==='shop',ok=['roll','act'].includes(s.phase);
 const card=(k,foot)=>{const c=ZK.ITEMS[k];return`<div class="itm" style="--c:${c.color}"><div class="ih">${Art.icon(k)}<b>${c.name}</b></div><p>${c.text}</p>${foot}</div>`};
 let b;if(st.tab==='bag'){b=`<p>每回合最多使用 ${E.USES} 張，已用 ${p.used} 張。擲骰前後都能用。</p><div class="itms">${p.bag.map(k=>{const T=E.targets(s,p.id,k),need=ZK.ITEMS[k].need,w=p.used>=E.USES?'本回合已用完':!ok?'先完成目前的決定':T.length?'':{steps:'擲骰前才能用',here:'要停在對手的地上，而且現金足夠',mine:k==='swap'?'要停在對手的地上':'沒有可用的地段',lot:'附近沒有對手的房子',player:'沒有可用的對手'}[need]||'現在不需要';return card(k,`<small>${w}</small>`+btn('d',need==='here'&&!w?`收購 ${E.buyoutPrice(s,p.pos).toLocaleString()}`:ITEM_ACT[need==='steps'?'step':need],()=>aim(d,k,T),'y',w))}).join('')||'<p>還沒有道具。用點券去道具街買，或等轉轉樂送。</p>'}</div>`}
 else b=`<p>${at?'歡迎光臨巨城道具街，今天都是定價。':'外送到府，價格加五成。停在巨城道具街就是定價。'}你有 <b>${p.pts}</b> 點券，道具 ${p.bag.length}／${ZK.BAG}，每回合最多買 3 張。</p><div class="itms">${Object.keys(ZK.ITEMS).map(k=>{const v=E.itemPrice(s,p.id,k);return card(k,btn('d',`${v} 點`,()=>UI.do({type:'shop',k}),'g',p.bag.length>=ZK.BAG?'道具欄已滿':p.bought>=3?'本回合買完了':p.pts<v?'點券不足':''))}).join('')}</div>`;
 return{title:'道具',color:'#c2356b',w:820,body:`<div class="seg"><button type="button" aria-pressed="${st.tab==='bag'}" data-h="${on('d',()=>{st.tab='bag';UI.paint()})}">我的道具（${p.bag.length}）</button><button type="button" aria-pressed="${st.tab==='shop'}" data-h="${on('d',()=>{st.tab='shop';UI.paint()})}">${at?'道具街':'叫外送'}（${p.pts} 點）</button></div>${b}`}},{manage:true,bgm:()=>st.tab==='shop'&&'shop'})};
function aim(d,k,T){const s=UI.s,p=UI.me(),c=ZK.ITEMS[k],use=t=>{UI.closeAll();UI.do(t===undefined?{type:'item',k}:{type:'item',k,t})};
 if(!c.need)return use();if(c.need==='here')return use(T[0]);
 if(c.need==='tile'||c.need==='lot'){UI.closeAll();return UI.aimAt(k,T)}
 UI.open(()=>({title:c.name,color:c.color,w:c.need==='steps'?620:480,xl:'返回',body:`<p>${c.text}</p>`+(c.need==='steps'?`<div class="stp">${T.map(n=>{const i=E.ahead(p.pos,n),l=s.lands[i],o=s.objs[i];return`<button type="button" data-h="${on('d',()=>use(n))}"><b>${n}</b><span>${B[i].short}</span><small>${o?o.k==='god'?ZK.GODS[o.g].name:ZK.ITEMS[o.k].name:!l?'':l.owner===null?'可購買':l.owner===p.id?'自己的':'付 '+E.rent(s,i).toLocaleString()}</small></button>`}).join('')}</div>`
 :c.need==='player'?`<div class="rows">${T.map(t=>`<div class="row"><div style="display:flex;gap:10px;align-items:center"><span style="width:44px">${Art.token(s.players[t].job,Art.COLORS[t])}</span><span><b>${s.players[t].name}</b><small>現金 ${s.players[t].cash.toLocaleString()}・總資產 ${E.assets(s,t).total.toLocaleString()}</small></span></div>${btn('d','就是他',()=>use(t),'r')}</div>`).join('')}</div>`
 :`<div class="rows">${T.map(i=>landRow(i,btn('d',k==='swap'?'用這塊換':'炒這個地段',()=>use(i),'r'))).join('')}</div>`)}),{manage:true})}
UI.lottoDlg=(who,go)=>d=>{const s=UI.s,p=UI.me(),mine=s.tickets[p.id]||[],next=5-s.round%5;return{title:who+'樂透彩券行',color:'#c79200',x:false,w:480,body:`<div class="slip"><span>累積獎金</span><span class="num">${s.pool.toLocaleString()}</span><span>開獎</span><span>${next===5?'本輪結束時':`再 ${next} 輪`}</span><span>你買過的號碼</span><span>${mine.join('、')||'還沒有'}</span></div><p>一張 ${E.TICKET.toLocaleString()}，選一個號碼。老闆說：「上一個買的，現在住高鐵特區。」</p><div class="stp">${Array.from({length:12},(_,i)=>btn('d',`<b>${i+1}</b>`,go({type:'lotto',n:i+1}),'y',p.cash<E.TICKET?'現金不足':'')).join('')}</div>`,foot:btn('d','不買',go({type:'skipLotto'}))}};
UI.newsDlg=()=>UI.open(()=>({title:'竹北新聞',w:560,body:`<div class="log" style="padding:0;font-size:15px">${UI.s.log.slice().reverse().map(l=>`<p>第 ${l.r} 輪　${l.m}</p>`).join('')}</div>`}));

/* ---- 規則 / 設定 / 存讀檔 / 暫停 ---- */
UI.rulesDlg=()=>UI.open(()=>({title:'遊戲規則',color:'var(--green)',w:700,cls:'rules',body:`
<h3>目標</h3><ul><li><b>經典模式</b>：讓其他玩家全部破產。第 10 輪起租金每輪多 6%，不會打到天荒地老。</li><li><b>竹北地主模式</b>：回合數結束時，現金＋土地＋房屋＋投資＋其他資產－負債，最高者獲勝。</li><li>目前總資產第一名是竹北首富，頭上會戴皇冠。被別人超過，皇冠就換人戴。自己蓋房子、跑銀行、買基金的變動，等回合結束才算。</li></ul>
<h3>回合</h3><ul><li>擲兩顆骰子順時針前進。擲出雙重點數可以再擲一次，連續三次就進監獄。</li><li>停在無主土地可以買空地，或連同一級住宅一起買成屋；停在別人的地要付租金。</li><li>擲骰前後都可以建設、交易、跑銀行、安排家庭生活。</li></ul>
<h3>角色</h3><ul>${Object.values(ZK.JOBS).map(j=>`<li><b>${j.name}</b>：${j.skill}。${j.risk}。</li>`).join('')}</ul>
<h3>房地產</h3><ul><li>空地 → 一至四級住宅 → 豪宅，租金分別是基本租金的 1、3、6、10、14、20 倍。</li><li>收齊同色地段：租金 1.5 倍、建設費 9 折，並可蓋豪宅。</li><li>地價每輪依土地等級與景氣漲跌，買價、租金、市值都會跟著變。</li></ul>
<h3>竹科經濟</h3><ul><li>景氣在熱絡、平穩、趨緩、寒冬之間循環，影響薪水、地價、科技區租金與科技 ETF。</li><li>每次經過起點結算薪水、利息、房貸、生活費與管理費；經過新竹科學園區再領專案獎金。</li></ul>
<h3>家庭與幸福</h3><ul><li>幸福度每圈 -7。80 以上薪水 +15%，低於 30 則薪水 -25% 並付賠罪費。</li></ul>
<h3>道具與點券</h3><ul><li>每次擲骰得到等於步數的點券，經過起點再得 40 點。點券用來買道具，外送價加五成。</li>${Object.values(ZK.ITEMS).map(c=>`<li><b>${c.name}</b>（${c.cost} 點）：${c.text}</li>`).join('')}</ul>
<h3>神明</h3><ul><li>神明會在路上閒逛，經過就會附身 ${ZK.GOD_TURNS} 回合。</li>${Object.values(ZK.GODS).map(g=>`<li><b>${g.name}</b>：${g.text}。</li>`).join('')}</ul>
<h3>樂透與新聞</h3><ul><li>每 5 輪開獎一次，每 4 輪有一則影響全城的新聞。</li></ul>
<h3>特殊格子</h3><ul>${B.filter(c=>!c.price).filter((c,i,a)=>a.findIndex(q=>q.type===c.type)===i).map(c=>`<li><b>${c.name}</b>：${c.note}</li>`).join('')}<li>坐牢最多兩回合：付 ${E.BAIL.toLocaleString()} 交保、用出獄券，或擲出雙重點數脫身。期間仍可收租。</li></ul>
<h3>破產</h3><ul><li>現金不足時可以拆售建築、抵押、貸款、賣投資或賣地。全部變現仍不夠才會破產，資產由債主接收；欠銀行則收歸無主地。</li></ul>
<h3>成就</h3><ul>${Object.values(E.ACH).map(a=>`<li><b>${a[0]}</b>：${a[1]}</li>`).join('')}</ul>`}));
/* 音量按鈕：k 是按鈕所在的層，after 是按完要重畫哪裡 */
UI.volSeg=(k,after)=>`<div class="seg vol">${['關','小','中','大'].map((n,v)=>`<button type="button" aria-pressed="${UI.vol()===v}" data-h="${on(k,()=>{UI.setVol(v);after()})}">${n}</button>`).join('')}</div>`;
/* 音樂盒：每個地方的歌都能試聽 */
UI.jukeDlg=()=>{const M=ZK.Music,T=ZK.TUNES;M.onend=()=>UI.paint();return UI.open(()=>{const row=k=>{const t=T[k],p=M.solo===k;return`<div class="row"><div><b>${t.name}</b>　${t.from}<small>${t.at}</small></div>${btn('d',p?'停止':'試聽',()=>{M.preview(p?null:k);UI.paint()},p?'r':'b')}</div>`},K=Object.keys(T);
 return{title:'音樂盒',color:'#7a3fa0',w:560,body:`<div class="rows">${K.filter(k=>!T[k].once).map(row).join('')}</div><h3>短曲</h3><div class="rows">${K.filter(k=>T[k].once).map(row).join('')}</div>`}},{done(){M.onend=null;M.preview(null)}})};
UI.settingsDlg=()=>UI.open(()=>{const P=UI.prefs,seg=(k,o,f)=>`<div class="seg">${o.map(([v,n])=>`<button type="button" aria-pressed="${P[k]===v}" data-h="${on('d',()=>{P[k]=v;ZK.Store.setPrefs(P);UI.applyPrefs();UI.paint()})}">${n}</button>`).join('')}</div>`;
 return{title:'遊戲設定',body:`<div><h3>動畫與 AI 速度</h3>${seg('speed',[[.6,'悠閒'],[1,'普通'],[2,'快速'],[5,'飛快']])}</div><div><h3>音效</h3>${seg('sfx',[[true,'開'],[false,'關']])}</div><div><h3>背景音樂</h3>${UI.volSeg('d',UI.paint)}<p>走到不同的地方會換歌。</p>${btn('d','音樂盒：試聽每個地方的歌',UI.jukeDlg)}</div><div><h3>棋盤畫面</h3>${seg('d3',[[true,'立體城市'],[false,'平面棋盤']])}</div><div><h3>平面棋盤縮放</h3>${seg('zoom',[[null,'自動（手機放大）'],[true,'放大並跟隨'],[false,'整張棋盤']])}</div>`}});
UI.saveDlg=mode=>{let code='';return UI.open(d=>{const S=ZK.Store,sv=mode==='save';
 return{title:sv?'儲存遊戲':'讀取存檔',w:560,body:`<div class="rows">${S.SLOTS.map(k=>{const v=S.load(k),n=k==='auto'?'自動存檔':'存檔 '+k;return`<div class="row"><div><b>${n}</b><small>${v?`第 ${v.s.round} 輪・${v.s.players.map(p=>p.name).join('、')}<br>${new Date(v.at).toLocaleString('zh-TW',{hour12:false})}`:'空的'}</small></div>${sv?k==='auto'?'<small>每次動作後自動更新</small>':btn('d',v?'覆寫':'存檔',()=>{const ok=S.save(k,UI.s);UI.toast(ok?`已存到存檔 ${k}`:'瀏覽器不允許儲存，請改用存檔碼');UI.paint()},'g'):btn('d','讀取',()=>UI.start(v.s),'b',v?'':'沒有存檔')}</div>`}).join('')}</div>
 ${sv?`<div><h3>存檔碼</h3><p>存檔只留在這個瀏覽器。要換裝置，複製存檔碼到另一台貼上。</p></div>${code?`<textarea id="code" rows="4" readonly>${code}</textarea>`:''}`:'<label><h3>貼上存檔碼</h3><textarea id="code" rows="4"></textarea></label>'}`,
 foot:sv?btn('d','產生並複製存檔碼',async()=>{code=S.encode(UI.s);UI.paint();try{await navigator.clipboard.writeText(code);UI.toast('已複製存檔碼')}catch(e){$('#code').select();UI.toast('請長按或 Ctrl+C 複製')}}):btn('d','用存檔碼讀取',()=>{const s=S.decode($('#code').value);s?UI.start(s):UI.toast('存檔碼無效或不完整')},'g')}})};
UI.pauseDlg=()=>{if(UI.online)return UI.onlineMenu();UI.paused=true;UI.open(d=>({title:'暫停',xl:'繼續',body:`<div class="mb" style="width:100%">${btn('d','繼續遊戲',()=>UI.close(d),'y w')}${btn('d','存檔',()=>UI.saveDlg('save'))}${btn('d','讀檔',()=>UI.saveDlg('load'))}${btn('d','竹北新聞',UI.newsDlg)}${btn('d','遊戲規則',UI.rulesDlg)}${btn('d','設定',UI.settingsDlg)}${btn('d','重新開始',async()=>{if(await UI.ask('重新開始','用同樣的玩家與角色重開一局？目前進度會被取代。','重新開始'))UI.restart()})}${btn('d','直接結算',async()=>{if(await UI.ask('直接結算','現在就依總資產排名並結束遊戲？','結算')){UI.close(d);UI.concede()}},'',UI.s.over?'遊戲已結束':'')}${btn('d','回主選單',()=>UI.menu())}</div>`}),{done(){UI.paused=false;UI.run()}})};
})();
