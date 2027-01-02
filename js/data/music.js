/* 每個地方放哪一首歌：只有資料。
   name 曲名、from 出處、at 在哪裡聽到、cells 對應的格子編號（見 board.js）；once 是只放一次的短曲。
   樂譜在 tools/music/songs.py，聲音檔在 music/ */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{};
ZK.TUNES={
 menu:{name:'竹北歡迎光臨',from:'原創',at:'主選單、選角色、大廳'},
 zhubei:{name:'豆子埔溪散步',from:'原創',at:'起點、竹北住宅區、重劃區、縣政府',cells:'go zbhome fate1 zbnew gov'},
 night:{name:'雞排還要等多久',from:'原創',at:'竹北夜市',cells:'night'},
 school:{name:'上課鐘與兩隻老虎',from:'西敏寺鐘聲、法國童謠',at:'博愛國小',cells:'boai'},
 lux:{name:'泳池畔的管理費',from:'原創',at:'遠百、縣治特區、六家、喜來登、高鐵特區、高級住宅區',cells:'fareast county liujia sheraton hsrzone zblux'},
 hsr:{name:'威廉泰爾序曲',from:'羅西尼',at:'新竹高鐵站、竹北交流道',cells:'hsr road'},
 park:{name:'機台不會累',from:'原創',at:'新竹工業區、台積電、竹科園區',cells:'indus fab park'},
 city:{name:'圓環開不出來',from:'原創',at:'新竹市區、巨城、金山街、關新路',cells:'hccity bigcity jinshan guanxin'},
 campus:{name:'松樹下的早八',from:'原創',at:'中央大學、清華大學、陽明交大',cells:'ncu nthu nycu'},
 hakka:{name:'山歌子',from:'客家民謠',at:'新豐、湖口、新埔、關西',cells:'xinfeng hukou xinpu guanxi ch1'},
 miaoli:{name:'平板',from:'客家民謠',at:'苗栗、竹南、頭份',cells:'miaoli zhunan toufen'},
 north:{name:'國道一號往北',from:'原創',at:'桃園、台北、基隆',cells:'taoyuan taipei keelung'},
 yilan:{name:'丟丟銅仔',from:'宜蘭民謠',at:'宜蘭、新竹火車站',cells:'yilan tra'},
 east:{name:'台東調',from:'恆春民謠',at:'花蓮、台東',cells:'hualien taitung'},
 south:{name:'思想起',from:'恆春民謠',at:'屏東、高雄',cells:'pingtung kaohsiung'},
 plains:{name:'牛犁歌',from:'台灣民謠',at:'台南、嘉義、彰化、台中',cells:'tainan chiayi changhua taichung'},
 bank:{name:'藍色多瑙河',from:'小約翰・史特勞斯',at:'銀行，打開銀行視窗時也會播',cells:'bank'},
 shop:{name:'The Entertainer',from:'史考特・喬普林',at:'巨城道具街，買道具時也會播',cells:'shop'},
 lotto:{name:'康康舞曲',from:'奧芬巴哈《天堂與地獄》',at:'樂透彩券行、週年慶轉轉樂',cells:'lotto prize'},
 tax:{name:'山魔王的宮殿',from:'葛利格《皮爾金》',at:'國稅局',cells:'tax'},
 jail:{name:'反省藍調',from:'原創',at:'監獄、違停檢舉',cells:'jail police'},
 rest:{name:'卡農',from:'帕海貝爾',at:'湖畔休息區',cells:'rest'},
 win:{name:'看哪，英雄歸來',from:'韓德爾',at:'結算畫面'},
 fate:{name:'命運交響曲',from:'貝多芬',at:'自己抽命運卡',once:1},
 chance:{name:'拆禮物',from:'原創',at:'自己抽機會卡',once:1},
 award:{name:'模範生請上台',from:'韓德爾',at:'國小生在博愛國小領獎',once:1},
 broke:{name:'觸技曲',from:'巴哈',at:'有人破產',once:1},
 crown:{name:'風水輪流轉',from:'原創',at:'總資產第一名換人',once:1},
 fallen:{name:'皇冠還我',from:'原創',at:'自己的第一名被超過',once:1}};
ZK.TUNE_AT={};for(const k in ZK.TUNES)for(const c of(ZK.TUNES[k].cells||'').split(' ').filter(Boolean))ZK.TUNE_AT[c]=k;
})();
