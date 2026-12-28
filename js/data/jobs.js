/* 職業與家庭消費資料 */
(()=>{const ZK=globalThis.ZK=globalThis.ZK||{};
// sens：薪水受科技業景氣影響的程度；其餘倍率由引擎套用
ZK.JOBS={
 ic:{name:'IC 設計工程師',cash:180000,salary:21000,expense:6000,sens:1.5,bonus:1.5,skill:'獎金與分紅卡 1.5 倍',risk:'薪水受景氣影響更大'},
 process:{name:'半導體製程工程師',cash:180000,salary:19000,expense:5000,sens:1,overtime:4000,skill:'擲出雙重點數時領加班費 4,000',risk:'被叫去值班時多付 3,000 交通費'},
 equip:{name:'設備工程師',cash:180000,salary:18000,expense:5000,sens:1,build:.85,repair:.5,oncall:3000,skill:'建設費 85 折、維修費減半',risk:'擲出 4 點以下，半夜被叫回廠，付 3,000'},
 boss:{name:'科技公司主管',cash:180000,salary:28000,expense:12000,sens:1.4,credit:1.5,dividend:2,skill:'貸款額度 1.5 倍、股利加倍',risk:'生活開銷高，景氣差時薪水大減'},
 wife:{name:'竹科太太',cash:190000,salary:19000,expense:7000,sens:.8,zbBuy:.88,cashback:.3,family:1.2,skill:'竹北買地 88 折、家庭消費回饋 30%',risk:'家庭支出類事件多付 20%'},
 invest:{name:'房地產投資客',cash:205000,salary:11000,expense:5000,sens:.4,sell:.95,rent:1.1,loanRate:.02,tax:1.5,skill:'租金多收 10%、賣地可拿回 95%',risk:'貸款利率 +2%、稅金 1.5 倍'},
 office:{name:'一般上班族',cash:195000,salary:15500,expense:3000,sens:0,gov:2,tax:.5,raise:.5,skill:'薪水不受景氣影響、補助加倍、稅金減半',risk:'加薪幅度只有別人的一半'}};
// 角色台詞：付租、收租、買地、蓋房、入獄、被道具打到、走運、破產
ZK.QUIPS={
 ic:{rent:['這筆支出沒有寫在規格書裡。','我的 RSU 還沒解鎖耶。'],income:['被動收入，驗證通過。','這個訊號，乾淨。'],buy:['先 tape-out 再說！','地段對，時序就對。'],build:['加一層，良率更高。'],jail:['我還有會要開……'],hit:['這是誰提的 bug？'],lucky:['一次就過！'],broke:['重新投片，要多少錢？']},
 process:{rent:['連無塵衣都還沒脫，就要付錢？','大夜津貼，再見。'],income:['良率百分之百。','這班沒有白輪。'],buy:['房間要全黑窗簾，我白天睡。','離園區近，少開十分鐘。'],build:['往上疊，跟製程一樣。'],jail:['裡面可以補眠嗎？'],hit:['我才剛交班……'],lucky:['今天機台沒有叫我！'],broke:['我回去睡了，別打給我。']},
 equip:{rent:['這租金，該調機了。','收據給我，我要報帳。'],income:['運轉正常。','定期保養，定期收租。'],buy:['管線我自己拉就好。','這地基，扎實。'],build:['螺絲鎖緊一點。'],jail:['我手機可以帶進去嗎？'],hit:['又是半夜出事！'],lucky:['一次修好，收工！'],broke:['連板手都要賣了。']},
 boss:{rent:['從部門聚餐費扣。','這個我們會後再討論。'],income:['這季財測，上修。','大家辛苦了，我收下。'],buy:['這個案子，我簽了。','先占位，再談綜效。'],build:['資源給你，下週看成果。'],jail:['幫我改成視訊會議。'],hit:['是誰核准的？'],lucky:['一切都在規劃之中。'],broke:['我想多花時間陪家人。']},
 wife:{rent:['這個月的下午茶沒了……','先記在老公帳上。'],income:['剛好，百貨週年慶。','房客真有禮貌。'],buy:['學區內，先買再說。','這間採光比上一間好。'],build:['廚房要中島，沒得商量。'],jail:['我只是停一下下！'],hit:['是誰？我要在社區群組公告。'],lucky:['我就說要去拜拜吧。'],broke:['老公，我們聊一下。']},
 invest:{rent:['小錢，當作交朋友。','這租金行情，我記住了。'],income:['睡覺也在賺。','這就叫現金流。'],buy:['地段、地段、還是地段。','我看好你，這塊地。'],build:['拉皮之後，價格翻倍。'],jail:['我律師五分鐘就到。'],hit:['市場上果然沒有朋友。'],lucky:['風向，在我這邊。'],broke:['槓桿開太大了……']},
 office:{rent:['便當要改吃一個禮拜的泡麵。','等等，我找零錢。'],income:['真的是給我的嗎？','比加薪還快。'],buy:['媽，我買房了！','頭期款，存了十年。'],build:['一磚一瓦，都是加班費。'],jail:['會影響考績嗎？'],hit:['為什麼是我……'],lucky:['終於輪到我了！'],broke:['明天還是要打卡。']}};
// 家庭消費：cost 花費、happy 幸福度、其他效果由引擎處理
ZK.FAMILY=[
 {id:'cafe',name:'咖啡廳消費',cost:800,happy:3,note:'坐三小時點一杯，還是覺得很賺。'},
 {id:'dine',name:'餐廳聚餐',cost:2500,happy:6,note:'訂位比搶高鐵票還難。'},
 {id:'mall',name:'百貨公司購物',cost:4000,happy:8,mall:1,note:'滿三千送三百，湊著湊著就一萬。'},
 {id:'lux',name:'精品消費',cost:14000,happy:18,mall:1,asset:7000,note:'「這是投資，會保值。」保值一半，計入其他資產。'},
 {id:'cram',name:'小孩補習費',cost:5000,happy:4,edu:1,note:'學力 +1。教室外的停車場就是社交圈。'},
 {id:'art',name:'才藝班',cost:4500,happy:6,edu:1,note:'學力 +1。鋼琴、圍棋、程式，還有直排輪。'},
 {id:'school',name:'私立學校學費',cost:15000,happy:10,edu:4,note:'學力 +4。制服比爸爸的西裝還貴。'},
 {id:'trip',name:'家庭旅遊',cost:9000,happy:15,note:'去日本六天，拍了兩千張照片。'},
 {id:'car',name:'家庭汽車',cost:32000,happy:22,car:26000,note:'交流道免費通行。車價每圈折舊 15%。'},
 {id:'service',name:'汽車保養',cost:2500,happy:3,needCar:1,note:'下一次汽車維修事件免費。'},
 {id:'fee',name:'預繳社區管理費',cost:3000,happy:4,note:'下次結算免收社區管理費。'},
 {id:'deco',name:'房屋裝潢',cost:8000,happy:8,needHouse:1,note:'市值最高的自有住宅增值 10%。'}];
})();
