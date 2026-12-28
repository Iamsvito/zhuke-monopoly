/* 道具卡、神明、新聞、樂透資料 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{};
// need：使用時要指定的目標。steps 步數、player 對手、tile 附近格子、lot 附近對手建築、mine 自己的土地、here 腳下的對手土地
ZK.ITEMS={
 step:{name:'遙控骰',cost:40,need:'steps',color:'#1d5fa8',text:'指定這次走 1 到 12 步，不受骰子影響。'},
 fence:{name:'施工圍籬',cost:30,need:'tile',color:'#ef7d1a',text:'放在前後 10 格內，下一個經過的人會被擋下來。'},
 pit:{name:'工地天坑',cost:45,need:'tile',color:'#6b4a2f',text:'放在前後 10 格內，踩中的人付 6,000 拖吊費並暫停一次。'},
 jam:{name:'塞車卡',cost:45,need:'player',color:'#c62828',text:'讓一位對手塞在光明六路，接下來 2 次只能走 1 步。'},
 over:{name:'加班令',cost:50,need:'player',color:'#4a5560',text:'讓一位對手留在公司，下回合暫停一次。'},
 audit:{name:'查稅函',cost:60,need:'player',color:'#7a1f2b',text:'對手繳交現金與存款的 12%，國庫感謝您的檢舉。'},
 digger:{name:'怪手卡',cost:55,need:'lot',color:'#d9a400',text:'把前後 10 格內對手的一棟建築拆掉一級。'},
 buyout:{name:'強制收購',cost:80,need:'here',color:'#7a3fa0',text:'用市價 1.2 倍，買下你腳下這塊對手的土地與建築。'},
 swap:{name:'都更換地',cost:90,need:'mine',color:'#2f7d46',text:'拿自己的一塊地，換走你腳下這塊對手的地。'},
 hype:{name:'炒房團',cost:55,need:'mine',color:'#d32f2f',text:'自己的一個地段，3 輪內租金加倍。'},
 robot:{name:'掃地機器人',cost:20,need:'',color:'#4db6ac',text:'清掉前方 12 格的圍籬、天坑，還會趕走壞神明。'},
 pray:{name:'請神符',cost:60,need:'',color:'#e08a00',text:'送走身上的壞神明，並請來一位好神明。'},
 share:{name:'均富宣言',cost:110,need:'',color:'#c2356b',text:'所有玩家的現金加起來平分，存款不算。'}};
ZK.GODS={
 wealth:{name:'財神爺',good:true,color:'#d32f2f',text:'每回合送 2,000，付租金打 5 折'},
 earth:{name:'土地公',good:true,color:'#e0a100',text:'建設半價，停在自己的地免費加蓋一級'},
 love:{name:'月老',good:true,color:'#d9488b',text:'每回合幸福 +5'},
 poor:{name:'窮神',good:false,color:'#5a6670',text:'每回合弄丟 2,000'},
 bad:{name:'衰神',good:false,color:'#3d3252',text:'付租金變成 1.5 倍'}};
ZK.GOD_TURNS=5;ZK.BAG=8;
// 每 4 輪一則全城新聞；只使用影響全場的效果
ZK.NEWS=[
 {title:'輕軌路線拍板',text:'第八次動土典禮，這次有帶鏟子。竹北地價 +8%。',fx:[['mulCity','zb',1.08]]},
 {title:'學區重新劃分',text:'家長會群組一夜一千則訊息。大學學區地價 +15%。',fx:[['mulGroup','hcUni',1.15]]},
 {title:'週年慶開打',text:'停車要等兩小時，結帳要等三小時。商業區租金 3 輪 1.5 倍。',fx:[['buff','tier','shop',1.5,3]]},
 {title:'先進製程接單爆滿',text:'便當店宣布同步擴產。科技區地價 +8%，科技 ETF +10%。',fx:[['mulTier','tech',1.08],['stock','tech',1.1]]},
 {title:'颱風路過',text:'新竹又沒放假。外縣市地價 -5%。',fx:[['mulCity','out',.95]]},
 {title:'連假出遊潮',text:'國道變成停車場，民宿老闆笑了。外縣市租金 3 輪 1.5 倍。',fx:[['buff','city','out',1.5,3]]},
 {title:'打房政策上路',text:'記者會很長，跌幅很短。竹北地價 -6%，利率 +0.5%。',fx:[['mulCity','zb',.94],['rate',.005]]},
 {title:'海外大單取消',text:'法說會改成線上舉行，鏡頭沒開。科技 ETF -12%。',fx:[['stock','tech',.88]]}];
})();
