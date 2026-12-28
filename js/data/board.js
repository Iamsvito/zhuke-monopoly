/* 地圖與土地資料：只有資料，不含規則 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{};
ZK.CITY={zb:'竹北',hc:'新竹',out:'外縣市'};
// 土地等級：growth = 每輪基本增值率
ZK.TIERS={
 home:{name:'一般住宅區',growth:.006},
 newtown:{name:'新興重劃區',growth:.012},
 hsr:{name:'高鐵特區',growth:.014},
 county:{name:'縣治特區',growth:.013},
 lux:{name:'高級住宅區',growth:.015},
 shop:{name:'商業區',growth:.009},
 tech:{name:'科技產業區',growth:.011}};
// 完整地段：同一 group 全收集 → 租金 1.5 倍、建設費 9 折、可蓋豪宅
ZK.GROUPS={
 zbLife:{name:'竹北生活圈',color:'#7cb342',city:'zb'},
 zbCounty:{name:'縣治精華段',color:'#1e88c7',city:'zb'},
 zbHsr:{name:'高鐵豪宅段',color:'#d32f2f',city:'zb'},
 hcTech:{name:'竹科產業帶',color:'#5e4bb0',city:'hc'},
 hcUni:{name:'大學學區',color:'#8e5aa8',city:'hc'},
 hcGuan:{name:'關新生活圈',color:'#d9488b',city:'hc'},
 hcCity:{name:'風城市中心',color:'#ef7d1a',city:'hc'},
 sea:{name:'新竹海線',color:'#4db6ac',city:'out'},
 hill:{name:'新竹山線',color:'#a1783f',city:'out'},
 north:{name:'北北基桃',color:'#546e9a',city:'out'},
 east:{name:'東部後山',color:'#2e9e6b',city:'out'},
 kp:{name:'高屏',color:'#c9a400',city:'out'},
 south:{name:'嘉南平原',color:'#c0673a',city:'out'},
 mid:{name:'中彰',color:'#7a8b2f',city:'out'},
 miaoli:{name:'苗栗科技走廊',color:'#b0605f',city:'out'}};
const L=(id,name,short,group,tier,price,rent,build,icon,note)=>({id,type:'land',name,short,group,tier,price,rent,build,icon,note});
const S=(id,name,price,icon,note)=>({id,type:'station',name,short:name,price,rent:6000,icon,note,tier:'shop',city:id==='hsr'?'zb':'hc'});
const X=(id,type,name,icon,note)=>({id,type,name,short:name,icon,note});
ZK.BOARD=[
X('go','go','起點','go','竹北溫暖的家。每次經過領薪水、繳生活費；剛好停在這裡再多領 5,000。'),
L('night','竹北夜市','竹北夜市','zbLife','shop',14000,1300,7000,'lantern','排雞排的人龍，就是最準的景氣指標。'),
L('zbhome','竹北一般住宅區','竹北住宅區','zbLife','home',16000,1500,8000,'house','「現在不買，明年更貴」——房仲已經講了十五年。'),
X('fate1','fate','命運','fate','抽一張命運卡。'),
L('zbnew','竹北重劃區','竹北重劃區','zbLife','newtown',20000,1900,10000,'crane','去年還是稻田，今年已經是第三期預售。'),
X('boai','school','博愛國小','boai','放學時間，校門口比股東會還熱鬧。停留參加班親會：繳班費 1,000，學力 +1、幸福 +6。大學生來當課輔老師，領 3,000；國小生領獎狀，其他玩家各包 2,000 紅包給他。'),
L('xinfeng','新豐','新豐','sea','home',10000,900,5000,'sea','紅毛港看夕陽，海風免費，房價也還算客氣。'),
L('hukou','湖口','湖口','sea','newtown',12000,1100,6000,'oldst','老街配工業區，通勤族的務實選擇。'),
L('xinpu','新埔','新埔','hill','home',10000,900,5000,'persimmon','九降風一吹，柿餅與地價一起變甜。'),
L('guanxi','關西','關西','hill','home',11000,1000,5500,'mount','仙草、長壽，以及週末塞滿的休旅車。'),
X('ch1','chance','機會','chance','抽一張機會卡。'),
L('taoyuan','桃園','桃園','north','newtown',20000,1900,10000,'plane','飛機從頭上過，房價從腳下漲。'),
{...L('ncu','中央大學','中央大學','hcUni','home',21000,2000,10500,'pine','松樹種滿校園，天文台蓋在海拔 2,862 公尺，真正的「最高學府」。大學生停在這裡免租金，再領獎學金 6,000。'),city:'out'},
L('taipei','台北','台北','north','lux',34000,3400,17000,'tower','同樣的錢，這裡買到的是一間廁所。'),
X('jail','jail','監獄','jail','路過只是探監：送便當 500 元，幸福 +2。'),
L('keelung','基隆','基隆','north','home',15000,1400,7500,'ship','下雨天數比上班天數多，但廟口真的好吃。'),
L('yilan','宜蘭','宜蘭','east','home',14000,1300,7000,'mount','竹科人週末的第二個家，如果雪隧沒塞的話。'),
L('hualien','花蓮','花蓮','east','home',13000,1200,6500,'mount','山和海都有，就是離無塵室很遠。'),
L('taitung','台東','台東','east','home',12000,1100,6000,'balloon','熱氣球升空，血壓下降。'),
X('tax','tax','國稅局','tax','繳交 5,000 元，加上房地產市值 2%、手上現金 3%，上限 40,000。'),
L('pingtung','屏東','屏東','kp','home',12000,1100,6000,'fish','黑鮪魚很貴，但土地還好。'),
L('kaohsiung','高雄','高雄','kp','newtown',22000,2100,11000,'crane','新廠要來了——這句話值三成漲幅。'),
X('lotto','lotto','樂透彩券行','lotto','花 1,000 選一個號碼，每 5 輪開獎一次，沒人中就累積到下一期。國小生不能買，老闆會送一支棒棒糖。'),
L('tainan','台南','台南','south','newtown',22000,2100,11000,'temple','早餐喝牛肉湯，下午看南科建案。'),
L('chiayi','嘉義','嘉義','south','home',13000,1200,6500,'oldst','火雞肉飯的密度，比便利商店還高。'),
L('changhua','彰化','彰化','mid','home',13000,1200,6500,'temple','肉圓派系之爭，比選舉還激烈。'),
L('taichung','台中','台中','mid','shop',26000,2500,13000,'mall','天氣好、路很寬，咖啡廳多到需要地圖。'),
X('rest','rest','湖畔休息區','rest','免費休息：幸福 +8，並獲得一張免租券（最多持有 1 張）。'),
L('miaoli','苗栗','苗栗','miaoli','home',12000,1100,6000,'persimmon','國道旁邊，永遠有一塊地在等你。'),
L('zhunan','竹南','竹南','miaoli','tech',16000,1500,8000,'fab','竹科外溢首站，房東笑得很含蓄。'),
L('toufen','頭份','頭份','miaoli','newtown',17000,1600,8500,'apart','「到園區只要 20 分鐘」（凌晨三點實測）。'),
X('bank','bank','銀行','bank','貴賓理財日：存款加碼 5%，或減免 5% 貸款本金（各上限 8,000）；都沒有就領 3,000 開戶禮。'),
S('tra','新竹火車站',20000,'train','百年車站。擁有車站可收過站費，兩站齊全收得更多。'),
L('hccity','新竹市區','新竹市區','hcCity','shop',24000,2300,12000,'gate','東門城圓環：會開進去的人很多，會開出來的才是在地人。'),
L('bigcity','巨城購物中心','巨城','hcCity','shop',30000,2900,15000,'mall','風城最強的不是風，是週年慶的停車場。'),
X('shop','shop','巨城道具街','shop','用點券買道具卡。停在這裡是定價，其他時候叫外送要多付五成。'),
L('nthu','清華大學','清華大學','hcUni','home',22000,2100,11000,'school','梅竹賽期間，請勿詢問隔壁怎麼走。'),
L('nycu','陽明交通大學','陽明交大','hcUni','tech',24000,2300,12000,'school','畢業證書自帶園區導航功能。'),
L('jinshan','金山街','金山街','hcGuan','shop',25000,2400,12500,'food','工程師的食堂，十二點零三分就沒位子。'),
L('guanxin','關新路','關新路','hcGuan','lux',32000,3200,16000,'apart','園區旁的黃金路段，嬰兒車與電動車並行。'),
L('indus','新竹工業區','新竹工業區','hcTech','tech',26000,2500,13000,'fab','機台不會累，但是輪班的人會。'),
X('police','police','違停檢舉','police','紅線違停被拍照檢舉，直接移送監獄！'),
L('fab','台積電產業區','台積電產業區','hcTech','tech',38000,3800,19000,'chip','護國神山腳下，連便當店都談先進製程。'),
L('park','新竹科學園區','竹科園區','hcTech','tech',42000,4200,21000,'chip','經濟引擎。每位玩家經過或停留都能領專案獎金。'),
X('prize','prize','週年慶轉轉樂','prize','隨機獲得一項獎勵：現金、免費升級券、買地半價券或免租券。'),
L('gov','新竹縣政府','新竹縣政府','zbCounty','county',38000,3800,19000,'gov','辦事順便看建案，效率極高。'),
L('fareast','竹北遠東百貨','竹北遠百','zbCounty','shop',36000,3600,18000,'mall','老公說只逛一下，結果推車裝不下。'),
L('county','縣治特區','縣治特區','zbCounty','county',46000,4700,23000,'apart','綠園道、好學區，以及會讓人沉默的總價。'),
X('road','road','竹北交流道','road','交通建設：付 3,000 元（有車免費）前往棋盤上任一格，經過起點照領薪水。'),
S('hsr','新竹高鐵站',26000,'hsr','明明在竹北，偏偏叫新竹站。'),
L('liujia','六家地區','六家地區','zbHsr','hsr',42000,4200,21000,'oldst','三合院與豪宅，中間只隔一條馬路。'),
L('sheraton','竹北喜來登','竹北喜來登','zbHsr','shop',44000,4400,22000,'hotel','尾牙、婚宴、法說會後聚餐，同一間宴會廳。'),
L('hsrzone','竹北高鐵特區','高鐵特區','zbHsr','hsr',52000,5400,26000,'tower','31 分鐘到台北，30 年還完房貸。'),
L('zblux','竹北高級住宅區','高級住宅區','zbHsr','lux',60000,6400,30000,'villa','社區有泳池、酒窖和交誼廳，就是沒有便宜的管理費。')];
ZK.IDX={};ZK.BOARD.forEach((c,i)=>{c.i=i;ZK.IDX[c.id]=i;if(c.group&&!c.city)c.city=ZK.GROUPS[c.group].city});
for(const g in ZK.GROUPS)ZK.GROUPS[g].lands=ZK.BOARD.filter(c=>c.group===g).map(c=>c.i);
ZK.OWNABLE=ZK.BOARD.filter(c=>c.price).map(c=>c.i);
ZK.LEVELS=['空地','一級住宅','二級住宅','三級住宅','四級住宅','豪宅'];
ZK.RENT_MUL=[1,3,6,10,14,20];
})();
