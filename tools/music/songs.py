"""全部曲子。原創：menu zhubei city park north campus night lux jail。
台灣傳統民謠改編：hakka（山歌子）miaoli（平板）yilan（丟丟銅仔）east（台東調）south（思想起）plains（牛犁歌）。
公版古典改編：school（西敏寺鐘聲＋兩隻老虎）bank（小史特勞斯）shop（喬普林）lotto（奧芬巴哈）tax（葛利格）hsr（羅西尼）rest（帕海貝爾）win（韓德爾）。"""
from arr import Song
R = lambda a, b: range(a, b + 1)
S = {}


def song(f): S[f.__name__] = f; return f


def fill(s, bars, kit=0, vel=1.):  # 過門
    s.drum(kit, {'snare': '........x.xxx.xx', 'tomh': '....x.x.........', 'tom': '..........x.....', 'toml': '.............x..', 'kick': 'x...x...x...x...'}, bars, vel)


# ─────────────── 原創 ───────────────
@song
def menu():
    A = 'C|Am|Dm G|C G/B|C G/B|Am Em|F G|'
    s = Song('menu', 150, 0, A + 'C G7|' + A + 'C|F|C/E|F|C|Dm7|G7|E7/G#|D7 G7|' + A + 'C G7', seed=3)
    a = "1' - 7 1' 5 - 3 - | 6 - 5 6 3 - 1 - | 2 - 3 4 5 6 5 4 | 3 - - - . 5 6 7 | 1' - 7 1' 2' - 5 - | 1' - 7 6 5 - 3 - | 4 - 6 - 5 4 3 2 | "
    b = "6! . 6 . 6 5 4 5 | 3 - - 5 - - . . | 6! . 6 . 6 5 6 1' | 5 - - - - . . . | 2'! . 2' . 2' 1' 7 1' | 7 - - 5 - - . . | #5 . 7 . 3' . 2' . | 1' - 6 #4 5 5 6 7"
    s.mel('steel', a + "1 - - - . 5 6 7", 1, 1, prog=114, vel=100, pan=-8).mel('steel', a + "1 - - - - . . .", 25, 1, prog=114, vel=98)
    s.mel('glock', a + "1 - - - . . . .", 1, 2, prog=9, vel=62, role='lead2', pan=25, g=-3).mel('glock', a + "1 - - - . 5 6 7", 25, 2, vel=70)
    s.mel('tpt', a + "1 - - - - . . .", 9, prog=56, vel=88, role='lead', pan=10, expr=1, harm=1).mel('tpt', a + "1 - - - . 5 6 7", 25, vel=94, harm=1, expr=1)
    s.mel('flute', b, 17, 1, prog=73, vel=96, role='lead', pan=-15, expr=1).mel('clar', b, 17, 0, prog=71, vel=80, role='lead2', pan=20, expr=1)
    s.mel('horns', "4 - - - 6 - - - | 5 - - - 3 - - - | 4 - - - 1' - - - | 5 - 3 - 5 - 1' - | 4 - - - 6 - - - | 5 - - - 4 - - - | 3 - - - #5 - - - | #4 - - - 5 - - -", 17, 0, prog=60, vel=74, role='pad', pan=-30)
    s.mel('tag', ". . . . . . . . | . . . . . 5 3 5 | . . . . . . . . | . . . . 5 7 2' . | . . . . . . . . | . . . . . 5 6 5 | . . . . . . . . | . . . . 1' 5 1' .", 9, 0, prog=12, vel=88, role='lead2', pan=35)
    s.bass(33, '1..51..5', vel=98)
    s.comp('uke', '..xo..xo..xo..xo', lo=60, prog=24, bank=8, pan=-45, strum=.012, vel=86)
    s.comp('marimba', '1.3.2.4.1.3.2.4.', R(1, 16), lo=60, prog=12, pan=40, role='arp', vel=80).comp('marimba', '1.3.2.4.1.3.2.4.', R(25, 32), lo=60, vel=84)
    s.comp('piano', 'x..x..x.x..x..x.', R(17, 32), lo=55, prog=0, pan=15, vel=74, gate=.55)
    d = {'kick': 'x...x...x...x...', 'rim': '...x..x....x..x.', 'hat': '..x...x...x...x.', 'shaker': 'xoxoxoxoxoxoxoxo', 'copen': '......xx......xx', 'cmute': '..x.......x.....'}
    s.drum(0, d, R(1, 8), skip=[8]).drum(0, {**d, 'clap': '....x.......x...'}, R(9, 32), skip=[16, 24, 32])
    fill(s, [8, 16, 24, 32]); s.drum(0, {'crash': 'x...............'}, [1, 9, 17, 25])
    return s


@song
def zhubei():
    c = 'C|G/B|Am7|Em7|F|C/E|Dm7|G7|C|G/B|Am7|Em7|F|C/E|Dm7 G7|C'
    s = Song('zhubei', 126, -5, c, seed=5)
    m1 = "3 - 5 3 - 2 1 . | 2 - 5 2 - 1 7, . | 1 - 3 1 - 7, 6, . | 7, - 2 5, - 7, 3 . | 4 - 6 4 - 3 1 . | 3 - 5 1' - 7 5 . | 6 - 5 4 - 3 2 . | 5 - - - . 5 6 7"
    m2 = "1' - 7 5 - 3 5 . | 7 - 6 5 - 2 5 . | 6 - 5 3 - 1 3 . | 5 - 3 2 - 7, 2 . | 4 - 5 6 - 1' 6 . | 5 - 1' 3' - 2' 1' . | 2' - 1' 6 5 - 7 2' | 1' - - - - . . ."
    s.mel('flute', m1, 1, 1, prog=73, vel=98, expr=1, pan=-8).mel('flute', m2, 9, 1, vel=102, expr=1)
    s.mel('mar', m2, 9, 0, prog=12, vel=78, role='lead2', pan=30)
    s.mel('ans', ". . . . . . . . | . . . . . . 5 2' | . . . . . . . . | . . . . . . 5 7 | . . . . . . . . | . . . . . . 5 1' | . . . . . . . . | . . . . . . . .", 1, 1, prog=11, vel=80, role='lead2', pan=38)
    s.comp('gtr', 'x...o.x...x.o.x.', lo=52, prog=25, pan=-42, strum=.014, vel=84).comp('piano', '1.2.3.4.3.2.3.4.', lo=60, prog=0, pan=28, role='arp', vel=74)
    s.pad('str', R(9, 16), lo=55, prog=49, vel=64)
    s.bass(35, '1.....5.1...5.8.', vel=98)
    d = {'kick': 'x.....x.x.......', 'hat': 'x.o.x.o.x.o.x.o.', 'tamb': '....o.......o...'}
    s.drum(0, {**d, 'rim': '....x.......x...'}, R(1, 8), .9, skip=[8]).drum(0, {**d, 'snare': '....x.......x...', 'shaker': 'oxoxoxoxoxoxoxox'}, R(9, 16), .92, skip=[16])
    fill(s, [8, 16], vel=.8); s.drum(0, {'crash2': 'x...............'}, [1, 9], .8)
    return s


@song
def city():
    c = 'M|a|d|G7|e|a|d G7|C6|M|Am7|d|Fm6|M|a|Dm7 G7|C6'
    c = '|'.join(' '.join({'M': 'CM7', 'a': 'A7', 'd': 'Dm7', 'e': 'Em7'}.get(x, x) for x in b.split()) for b in c.split('|'))
    s = Song('city', 120, -2, c, seed=7)
    m = "5 - - 3 - - 5 - | 5 - - 3 #1 - - - | 4 - - 2 - - 4 - | 4 - - 2 7, - - - | 2 - 3 - 5 - 7 - | 6 - 5 - 3 - #1 - | 2 - 4 - 6 - 5 4 | 3 - - - - - . . | 5 - - 3 - - 5 - | 1' - - 7 5 - 3 - | 6 - - 4 - - 6 - | 2' - - 1' b6 - 4 - | 3 - 5 - 7 - 1' - | 7 - 6 - 5 - 3 - | 4 - 3 2 5 - 4 2 | 1 - - - - - . ."
    s.mel('sax', m, 1, 1, prog=64, vel=92, expr=1, pan=-6)
    s.mel('fl', "|".join(m.split('|')[8:]), 9, 1, prog=73, vel=74, role='lead2', expr=1, pan=22)
    s.mel('vib', ". . . . . . 7 5 | . . . . . . . . | . . . . . . 1' 6 | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . 5 1' 3' - - . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . 3' 1' 6 5 - . .", 1, 1, prog=11, vel=78, role='lead2', pan=36)
    s.comp('gtr', 'x..x..x...x..x..|..x..x...x..x...', lo=52, prog=24, pan=-35, vel=84, gate=.7, strum=.008).comp('ep', 'x...........x...', lo=55, prog=4, pan=25, vel=66, role='pad', cap=3, gate=.95)
    s.bass(32, '1-----5.5-----1.', vel=100)
    s.drum(40, {'kick': 'x.....x.x.....x.', 'rim': 'x..x..x...x..x..', 'shaker': 'xoxoxoxoxoxoxoxo', 'hat': '..o...o...o...o.'}, vel=.86)
    s.drum(40, {'tri': '..x.....x.......'}, [4, 8, 12, 16], .5)
    return s


@song
def park():
    c = 'Am|F|C|G/B|Am|F|Dm|E7|F|G7|Em7|Am|F|G7|Am|E7'
    s = Song('park', 128, -5, c, seed=11)
    r = "6, . 3! . 2 3 . 1 | 1 . 2 1 . 6, . . | 5, . 3! . 2 3 . 5 | 2 . 3 2 . 7, . . | 6, . 3! . 2 3 . 6 | 6 . 5 . 4 . 1 . | 2 . 3 4 . 6 . 4 | 3 . #5 . 7 . 2' ."
    l = "6 - - - 5 - 4 - | 5 - - - 4 - 2 - | 5 - - 3 - - 7, - | 1 - - - - - 2 3 | 4 - - - 3 - 1 - | 2 - - - 5 - 7 - | 6 - - - - - - - | #5 - - - 3 - - -"
    s.mel('sq', r, 1, 1, prog=80, bank=12, vel=92, pan=-5).mel('saw', l, 9, 1, prog=81, vel=88, expr=1, pan=0)
    s.comp('seq', '1536273815362738', lo=57, prog=90, pan=30, role='arp', vel=78, gate=.5).comp('seq2', '..1...3...2...4.', lo=69, prog=98, bank=1, pan=-38, role='arp', vel=74, gate=.5)
    s.comp('stab', 'x..x..x.........|x..x..x...x.x...', R(1, 8), lo=57, prog=62, pan=-20, vel=76, gate=.5); s.pad('pad', R(9, 16), lo=55, prog=89, vel=74)
    s.bass(38, '1.1.8.1.1.8.1.8.', vel=100, gate=.7)
    d = {'kick': 'x...x...x...x...', 'ohat': '..x...x...x...x.', 'hat': 'x.oxx.oxx.oxx.ox'}
    s.drum(24, {**d, 'clap': '....x.......x..o'}, R(1, 16), .9, skip=[8, 16]).drum(24, {'kick': 'x...x...x.x.x.xx', 'snare': '....x..xx.xxxxxx', 'hat': 'x.oxx.oxx.oxx.ox'}, [8, 16], .85)
    s.drum(0, {'wbh': '...x......x..x..', 'wbl': '......x.........'}, R(1, 16), .8, name='factory', role='perc', pan=45); s.drum(24, {'crash': 'x...............'}, [1, 9], .8)
    return s


@song
def north():
    c = 'FM7|G|Em7|Am7|Dm7|G7|CM7|C7|FM7|G|Em7|Am7|Dm7|G7sus4 G7|CM7|C6 C7'
    c = c.replace('G7sus4', 'Dm7/G')
    s = Song('north', 112, 3, c, seed=13)
    m = ". 6 5 6 - 5 3 . | . 5 4 5 - 4 2 . | . 3 5 7 - 5 3 . | 6 - - - . 5 6 1' | 2' - 1' 6 - 4 - . | 7 - 6 5 - 2 - . | 3 - - 5 - - 7 - | 1' - - - . . . . | 1' - 7 6 - 5 3 . | 7 - 6 5 - 4 2 . | 5 - 3 7, - 3 5 . | 6 - - 1' - - 3' - | 2' - - 1' 6 - 4 . | 2' - 7 5 - 4 2 . | 1 - - 2 - - 3 - | 1 - - - - - . ."
    s.mel('sax', m, 1, 0, prog=65, vel=94, expr=1, pan=-5)
    s.mel('br', ". . . . . . . . | . . . . . . . . | . . . . . . . . | . . 1'* 1' . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 5* 5* . b7 1' . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 5* 5* . b7 1' .", 1, 0, prog=61, vel=92, role='lead2', pan=18)
    s.comp('ep', 'x..x....x...x.x.|..x..x....x..x..', lo=48, prog=4, bank=8, pan=25, vel=84, gate=.7).comp('gtr', '.oxo.oxo.oxo.xo.', lo=60, prog=28, bank=8, pan=-42, vel=82, gate=.35)
    s.pad('str', R(9, 16), lo=60, prog=50, vel=60, pan=10)
    s.bass(36, '1..1..8.1.5..8a.|1..1..8...1.5.a.', vel=102, gate=.75)
    s.drum(8, {'kick': 'x..x..x...x..o..', 'snare': '....x..o.o..x...', 'hat': 'xoxoxoxoxoxoxoxo', 'ohat': '..............x.'}, skip=[8, 16], vel=.92)
    s.drum(8, {'kick': 'x..x..x...x..x..', 'snare': '....x..o..xxxoxx', 'hat': 'xoxoxoxo........'}, [8, 16], .92); s.drum(0, {'cabasa': 'xoxoxoxoxoxoxoxo'}, name='cab', role='perc', pan=35)
    return s


@song
def campus():
    c = 'C|F|C|G|C|F|G|C|Am|F|C|G|Am|F|C G|C'
    s = Song('campus', 132, 2, c, seed=17)
    m = "1 1 2 3 - 5 3 . | 4 - 3 4 - 6 - . | 5 - 3 1 - 2 3 . | 2 - - - - . 5, . | 1 1 2 3 - 5 6 . | 6 - 1' 6 - 5 4 . | 5 - 4 3 2 - 7, . | 1 - - - - . . ."
    b = "6 - 6 1' - 6 5 . | 6 - 4 6 - 5 4 . | 5 - 5 1' - 5 3 . | 5 - - - - 3 4 5 | 6 - 6 1' - 2' 3' . | 2' - 1' 6 - 4 6 . | 5 - 3 - 2 - 5 - | 1' - - - - . . ."
    s.mel('harm', m, 1, 1, prog=22, vel=92, expr=1, pan=-6).mel('whistle', b, 9, 1, prog=78, vel=94, expr=1, pan=-6).mel('harm', b, 9, 0, vel=74)
    s.comp('pick', '1.3.2.4.1.3.2.4.', lo=50, prog=25, pan=-38, role='arp', vel=88, gate=1.4).comp('strum', 'x...x.xo..x.x.xo', R(5, 16), lo=55, prog=25, bank=8, pan=40, strum=.012, vel=80)
    s.mel('ans', ". . . . . . . . | . . . . . . . 6 | . . . . . . . . | . . 5 7 2' . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 1' 5 3 5 1' .", 1, 0, prog=16, bank=25, vel=80, role='lead2', pan=30)
    s.bass(33, '1...5...1...5.a.', vel=96); s.pad('acc', R(9, 16), lo=57, prog=21, vel=56, pan=12)
    s.drum(0, {'kick': 'x.......x.x.....', 'clap': '....x.......x...', 'tamb': 'o.x.o.x.o.x.o.x.'}, R(1, 8), .85, skip=[8]).drum(0, {'kick': 'x.......x.x.....', 'snare': '....x.......x...', 'clap': '....o.......o...', 'tamb': 'o.x.o.x.o.x.o.x.', 'hat': 'x.x.x.x.x.x.x.x.'}, R(9, 16), .88, skip=[16])
    fill(s, [8, 16], vel=.78)
    return s


@song
def night():
    c = 'Am|Am|C|G|Am|Dm|Em|Am|Am|C|Dm|Em Am|C|Dm|G Em|Am'
    s = Song('night', 140, 0, c, seed=19)
    m = "6! . 6 5 6 . 3 . | 5 3 2 3 5 . 6 . | 1'! . 1' 6 1' . 5 . | 6 5 3 5 2 - - . | 3! . 5 . 6 . 1' . | 2' . 1' 6 5 . 6 . | 5 3 2 3 5 . 3 . | 6/ - - - - . . . "
    b = "3'! . 2' 3' . 2' 1' 6 | 1' . 6 1' . 6 5 3 | 2 . 3 5 . 3 2 1 | 3 - - . 6 - - . | 1' . 2' 3' . 5' 3' . | 2' . 1' 6 . 5 6 . | 5 . 3 5 2 . 3 . | 6, - - - - . . ."
    s.mel('suona', m, 1, 0, prog=111, vel=88, pan=-5, expr=1, g=-2).mel('dizi', b, 9, 0, prog=73, vel=100, expr=1, pan=-8).mel('suona', b, 13 - 4, 0, vel=60)
    s.mel('koto', m, 1, 0, prog=107, vel=84, role='lead2', pan=32).mel('koto', b, 9, -1, vel=88)
    s.mel('call', ". . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . 5 6 1' | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 3' 1' 6 5 6 .", 1, 0, prog=105, vel=88, role='lead2', pan=-35)
    s.comp('org', '..x...x...x...x.', lo=57, prog=17, pan=20, vel=78, gate=.4).comp('gtr', 'x..x..x.x..x..x.', R(9, 16), lo=52, prog=27, pan=-30, vel=76, gate=.45)
    s.bass(37, '1..1..5.1..1..a.', vel=102, gate=.7)
    d = {'kick': 'x...x...x...x...', 'snare': '....x.......x..o', 'wbh': 'x.xxx.xxx.xxx.xx', 'ohat': '..x...x...x...x.', 'cow': 'x.......x.......'}
    s.drum(16, d, vel=.88, skip=[8, 16]); s.drum(16, {'kick': 'x...x...x...x...', 'tomh': 'xx.x............', 'tom': '....xx.x........', 'toml': '........xx.x....', 'snare': '............xxxx'}, [8, 16], .9)
    s.drum(48, {'china': 'x...............', 'splash': '........x.......'}, [1, 5, 9, 13], .55, name='cym', role='perc'); s.mel('taiko', "1, . . 1, . . 1, .", 1, -1, prog=116, vel=88, role='perc')
    for b_ in range(2, 17): s.mel('taiko', "1, . . 1, . . 1, .", b_, -1, vel=86)
    return s


@song
def lux():
    c = 'CM7|CM7|FM7|Fm6|Em7|A7|Dm7|G7|CM7|CM7|FM7|Fm6|Em7|A7|Dm7 G7|C6'
    s = Song('lux', 104, 5, c, seed=23)
    m = "5 - - - 3 - 5 - | 7 - - - - - 5 - | 6 - - - 4 - 6 - | 1' - - - b6 - 4 - | 5 - - - 3 - 2 - | 3 - - - #1 - 6, - | 2 - 4 - 6 - 1' - | 7 - - - 6 - 5 - | 5 - - - 3 - 5 - | 1' - 7 - 5 - 3 - | 6 - - - 1' - 3' - | 2' - - - 1' - b6 - | 5 - 7 - 2' - 5 - | #1' - - - 5 - 3 - | 4 - 6 - 5 - 2 - | 1 - - - - - - ."
    q = m.split('|')
    s.mel('vib', '|'.join(q[:8]), 1, 0, prog=11, vel=94, pan=-6, legato=1.1).mel('flute', '|'.join(q[8:]), 9, 0, prog=73, vel=92, expr=1, pan=-6).mel('vib', '|'.join(q[8:]), 9, -1, vel=70)
    s.mel('harp', ". . . . . . . . | . . 3 5 7 2' 5' . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . 5 7 2' 4' 5' . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . 1 3 5 6 1' 3' 5'", 1, 0, prog=46, vel=74, role='lead2', pan=36)
    s.comp('gtr', 'x...x..x..x..x..|..x..x..x...x...', lo=52, prog=24, pan=-34, vel=82, gate=.75, strum=.006); s.pad('str', lo=57, n=4, prog=49, vel=52, pan=14)
    s.bass(32, '1-----5.5-----1.', vel=98)
    s.drum(40, {'kick': 'x.....x.x.....x.', 'rim': '...x..x...x...x.', 'shaker': 'xoooxoooxoooxooo', 'ride': 'o...o...o...o...'}, vel=.74)
    return s


@song
def jail():
    s = Song('jail', 84, -3, 'C7|C7|C7|C7|F7|F7|C7|C7|G7|F7|C7|G7', seed=29)
    r = "1 - b3 4 - b3 1 - - . . ."; t = ". . 5, b7, - 5, 1 - - - - ."
    m = [r, "5/ - b7 5 - 4 b3 - 1 . . .", r, t, r, "5/ - b7 5 - 4 b3 - 1 . . .", r, t, "2/ - 2 4 - 2 7, - 5, . . .", "1 - 1 b3 - 1 6, - 4, . . .", "1 - b3 4 #4 5 - - b7 5 - 4", "b3 - 1 2 - 7, 5, - - . . ."]
    s.mel('harp', '|'.join(m), 1, 1, prog=22, vel=96, expr=1, pan=-6)
    s.mel('gtr', '|'.join(['. . . . . . . . 5 b7 - 5', '. . . . . . . . . . . .'] * 6), 1, 0, prog=26, vel=78, role='lead2', pan=32)
    s.comp('jazz', '...x.x...x.x', lo=52, prog=26, pan=30, vel=76, gate=.6)
    s.bass(32, '1..3..5..6..|1..3..5.56..', vel=100, gate=.9)
    s.drum(40, {'kick': 'x.....x.....', 'snare': '...x.....x..', 'ride': 'x..x.xx..x.x', 'pedal': '...x.....x..'}, vel=.8)
    s.drum(0, {'cow': '...o.....o..'}, name='cup', role='perc', pan=-40, vel=.7)  # 敲鐵杯
    return s


# ─────────────── 台灣傳統民謠 ───────────────
@song
def hakka():  # 新竹客家山歌子：只用 la do mi 幾個音，尾音常落在 la
    c = 'Am|Am Em|Am|Am G|Am C|Am|E7|Am Em|Am|Am Em|Am|Am G|Am|C G|F G|Am'
    s = Song('hakka', 108, 0, c, seed=31)
    v1 = "3 6 - - 3 6 - 3 | (#1 3)(3 1) 6, - 3 6 6 3 | 6, 1 - (3 1) 6, - - . | . . . . . . . ."
    v2 = "3 - - 6 6 - 3 - 6, - 1 - - - 3 - | 6 (6 1') 6 . 6 3 (6 1') 3' | #5 6 - #5 3 - - . | . . . . . . . ."
    v3 = "6 - 3 - 6 - - 3 6 - 6 - - - 3 - | 3 (#1 3) 6, - 3 6 6 3 | 6, 1 - (3 1) 6, - - . | . . . . . . . ."
    s.mel('dizi', v1.replace("3 6 - - 3", "3~ 6/ - - 3", 1), 1, 1, prog=73, vel=96, expr=1, pan=-6).mel('hu', v2, 5, 0, prog=110, vel=94, expr=1, pan=4).mel('dizi', v3, 9, 1, vel=98).mel('hu', v3, 9, 0, vel=70)
    f = ". . . . . . . . | . . . . . . . . | . . . . . . . . | 6 5 3 5 2 3 1 2 | . . . . . . . . | . . . . . . . . | . . . . . . . . | 3 5 6 1' 6 5 3 2 | . . . . . . . . | . . . . . . . . | . . . . . . . . | 6 5 3 5 2 3 5 3 | 6 . 1' 6 5 . 6 . | 5 3 5 6 5 3 2 . | 1' . 6 1' 2' . 1' 6 | 6 - - - . . . ."
    s.mel('yangqin', f, 1, 0, prog=15, vel=92, role='lead2', pan=28, legato=1.2).mel('dizi', "6 . 1' 6 5 . 6 . | 5 3 5 6 5 3 2 . | 1' . 6 1' 2' . 1' 6 | 6 - - - - - . .", 13, 1, vel=92)
    s.comp('ruan', '1.3.2.3.4.3.2.3.', lo=50, prog=24, pan=-34, role='arp', vel=86, gate=1.2).comp('yq2', '..x...x...x.x.x.', R(5, 16), lo=60, n=3, prog=15, pan=36, vel=70, gate=.5)
    s.bass(32, '1.....5.1...5...', vel=96); s.pad('str', R(5, 16), lo=55, prog=49, vel=54)
    s.drum(0, {'wbh': 'x..x..x.x..x..x.', 'wbl': '....x.......x...', 'kick': 'x.......x.......', 'shaker': 'o.x.o.x.o.x.o.x.'}, R(1, 4), .8).drum(0, {'wbh': 'x..x..x.x..x..x.', 'kick': 'x.....x.x.......', 'rim': '....x.......x...', 'shaker': 'oxoxoxoxoxoxoxox', 'tamb': '....o.......o...'}, R(5, 16), .82)
    s.drum(48, {'splash': 'x...............'}, [4, 8, 12, 16], .4, name='cym', role='perc')
    return s


@song
def miaoli():  # 新竹苗栗客家平板，配上鄉村樂的斑鳩琴
    c = 'C|G Am|C|C G7|C Am|F C|Am G|C|C G|F C|G F|Am F|C|Am C|C G7|C G7'
    s = Song('miaoli', 126, -5, c, seed=37)
    m = ["5 (5 6) 6 5 6 (2 3) 5 -", "5 (2 3) 2 6, 6 (6 3) 5 6", "3 5 3 2 1 - - -", ". . . . . . . .", "3 3 5 3 3 (2 3)(6, 1) 6,", "6, - - - 5, - - .", "3 - 3 - 3 - - 6, 5, - 5, 6, 7, - - 6,", "5, - - - - - . .",
         "3 (3 5) 6 5 2 (2 3)(5 5) 6", "1 - - 6, 5 - 3 -", "5 - 2 3 2 - - 3 1 - - - 6, - . .", "6 (3 5) 3 5 1 (2 3)(6, 1) 6,", "5, - - - - - . .", "1' 6 1' 3 5 (5 6) 1' (6 3)", "5 - - - - - . .", ". . . . . . . ."]
    s.mel('fiddle', '|'.join(m), 1, 1, prog=110, vel=94, expr=1, pan=-8)
    s.mel('flute', '|'.join(m[8:]), 9, 2, prog=72, vel=66, role='lead2', pan=20)
    f = [". . . . . . . ."] * 16; f[3] = "1' 6 5 3 5 6 1' ."; f[7] = "1 2 3 5 6 5 3 2"; f[12] = ". . 5 6 1' 6 5 3"; f[15] = "3' 2' 1' 6 5 6 7 5"
    s.mel('mando', '|'.join(f), 1, 1, prog=25, bank=16, vel=90, role='lead2', pan=34)
    s.comp('banjo', '1324132413241324', lo=55, prog=105, pan=36, role='arp', vel=82, gate=.8).comp('gtr', '..x...x...x...x.', lo=52, prog=25, pan=-38, strum=.012, vel=84, gate=.6)
    s.bass(32, '1...5...1...5...', vel=100)
    s.drum(40, {'kick': 'x...x...x...x...', 'snare': 'oxXxoxXxoxXxoxXx'}, vel=.72).drum(0, {'tamb': '....o.......o...'}, name='tamb', role='perc', pan=-25)
    return s


@song
def yilan():  # 宜蘭調丟丟銅仔，火車節奏
    c = 'C|C G|F C|G Dm|C Dm|F G7|G7 C|C G7|' * 2
    s = Song('yilan', 138, 5, c.strip('|'), seed=41)
    m = ["5 - 6 - 5 6 5 4", "5 (6 6) 5 4 5 . 4 2", "1 1 2 4 1 - - -", "2 - 5 - 2 4 4 2", "5 - - 4 5 - - 4 2 - 4 - 4 - 2 -", "1 (1 1) 1 1 2 4 2 1", "5 - - 2 1 - - -", ". . . . . . . ."]
    s.mel('acc', '|'.join(m), 1, 0, prog=21, vel=96, pan=-8, expr=1).mel('fl', '|'.join(m), 9, 1, prog=73, vel=96, pan=8, expr=1).mel('acc', '|'.join(m), 9, 0, vel=84)
    f = [". . . . . . . ."] * 8; f[2] = ". . . . . 1' 6 5"; f[7] = "1' . 6 5 4 2 5 ."
    s.mel('xyl', '|'.join(f + f), 1, 1, prog=13, vel=88, role='lead2', pan=32)
    for b in (8, 16):  # 汽笛
        t = (b - 1) * 4; s.hit('steam', t + .0, .7, [72, 77, 81], 78, prog=79, role='lead2', pan=-30).hit('steam', t + 1.0, 1.6, [72, 77, 81], 84)
    s.comp('gtr', '..x...x...x...x.', lo=57, prog=25, pan=38, strum=.01, vel=84, gate=.45).comp('banjo', '1.3.2.3.1.3.2.3.', R(9, 16), lo=60, prog=105, pan=-36, role='arp', vel=76)
    s.bass(32, '1...5...1...5...', vel=102)
    d = {'snare': 'XoxxXoxxXoxxXoxx', 'kick': 'x.......x.......'}
    s.drum(40, d, vel=.8).drum(0, {'wbh': 'x.x...x.x.x...x.', 'cabasa': 'x.ooX.oox.ooX.oo'}, name='perc', role='perc', pan=25).drum(0, {'snare': '....x.......x...', 'kick': 'x...x...x...x...', 'ohat': '..x...x...x...x.'}, R(9, 16), .8, name='kit2')
    return s


@song
def east():  # 台東調，太平洋邊慢慢搖
    c = 'Am7|FM7 CM7|Em7 FM7|G Am7|Am7 FM7|CM7 Em7|CM7 FM7|G Am7|' * 2
    s = Song('east', 86, -5, c.strip('|'), seed=43)
    m = ["6, 6, - (1 2) 3 - - 2", "1 6, 1 2 3 - - -", "5, 3, - (3, 5,) 6, - - 1", "2 3 (1 2)(1 5,) 6, - - -", "3 3 - (3 5) 6 - - 5", "3 2 1 2 3 - - -", "5, 3, - (3, 5,) 6, - - 1", "2 3 (1 2)(1 5,) 6, - - ."]
    s.mel('pan', '|'.join(m), 1, 2, prog=75, vel=100, pan=-6, expr=1).mel('gt', '|'.join(m), 9, 2, prog=26, bank=8, vel=98, pan=4, expr=1).mel('pan', '|'.join([". . . . . . . ."] * 4 + m[4:]), 9, 1, vel=80)
    s.mel('vib', ". . . . . . 3' 5' | . . . . . . . . | . . . . . . . . | . . . . . 5 6 1' | . . . . . . . . | . . . . . . 7 5 | . . . . . . . . | . . . . . 1' 6 5", 1, 1, prog=11, vel=66, role='lead2', pan=36).mel('vib', ". . . . . . 3' 5' | . . . . . . . . | . . . . . . . . | . . . . . 5 6 1' | . . . . . . . . | . . . . . . 7 5 | . . . . . . . . | . . . . . 1' 6 5", 9, 1, vel=66)
    s.comp('uke', '1.3.24.31.3.24.3', lo=57, prog=24, pan=-36, role='arp', vel=88, gate=1.3).comp('ep', 'x.......x.....__', cap=2, lo=55, prog=4, pan=26, vel=62, role='pad'); s.pad('str', R(9, 16), lo=60, prog=49, vel=50)
    s.bass(35, '1-----.51---..5.', vel=98)
    s.drum(40, {'kick': 'x.....o.x.......', 'rim': '....x.......x...', 'shaker': 'x.ooxoooxoooxooo'}, vel=.78).drum(0, {'copen': '..........x...x.', 'cmute': '...x..x.........'}, name='cong', role='perc', pan=-28)
    for b in range(0, 16, 4): s.hit('sea', b * 4, 15.8, 60, 96, prog=122, role='fx')
    return s


@song
def south():  # 恆春思想起，配墾丁的雷鬼
    c = 'C G|G C|C Am|Am F|C G|C|C G|Dm Am|G|Am F|C G|C|C G|Am F|C G|C'
    s = Song('south', 94, 0, c, seed=47)
    m = ["5 2 1' (6 1') 2'/ - - 3'", "5 - 2 - 3' (2' 3') 2' 1'", "6 - - 1' 5 - 3 5 6 - - - - - - -", "6 - 1' 6 1' (2' 3') 2' (1' 6)", "5 5 - 1' (6 1')(6 5) 2 (2 3)", "5/ - - - - - . .", "5 (6 1') 6 5 2 - 1' 3'", "2' - - 3' 2' 1' 6 1' 6 - - - 5 - 6 5", "2/ - - - - - . .", "6 - 1' 6 1' (2' 3') 2' (1' 6)", "5 5 - 1' (6 1')(6 5) 2 3", "5/ - - - - - . ."]
    s.mel('hu', '|'.join(m), 1, 0, prog=110, vel=96, pan=-4, expr=1)
    f = [". . . . . . . ."] * 16; f[5] = ". . 1 2 3 5 6 5"; f[8] = ". . 2 3 5 6 5 3"; f[11] = ". . 5 6 1' 6 5 3"; f[12] = "5 . 6 5 2 . 3 5"; f[13] = "6 . 1' 6 5 6 3 5"; f[14] = "1' . 6 5 2 3 5 6"; f[15] = "5 - - - . 3 2 3"
    s.mel('yue', '|'.join(f), 1, 0, prog=106, vel=94, role='lead2', pan=28).mel('flute', '|'.join(f[12:]), 13, 1, prog=73, vel=82, role='lead', pan=-10, expr=1)
    s.comp('skank', '....x.......x...|....x.......x.x.', lo=57, prog=27, pan=-34, vel=88, gate=.35, strum=.006).comp('org', '..x.xx....x.xx..', lo=60, prog=17, pan=32, vel=68, gate=.4)
    s.bass(33, '1..1..3.5...3.5.|1..1..3.5...5.6.', vel=104, gate=.75)
    s.drum(8, {'kick': '........x.......', 'rim': '........x.......', 'hat': 'x.xox.xox.xox.xo'}, vel=.85, skip=[6, 12]).drum(8, {'kick': '........x.......', 'rim': '........x.......', 'hat': 'x.xox.xo........', 'timh': '..........xx.x..', 'timl': '..............xx'}, [6, 12], .85)
    s.drum(0, {'bongoh': '..x...x...x..x..', 'bongol': '...x.......x....'}, name='bong', role='perc', pan=-22)
    return s


@song
def plains():  # 牛犁歌：每小節兩拍；牛鈴當然不能少
    v = 'Am|F|Am|C|Am|Dm G|Am|F|Am|Am|C Em|Am'; r = 'Am|G|F|Am|Dm|C Em|F|Em|Am|G|Am|Am E7'
    s = Song('plains', 132, 2, '|'.join([v, r, v, r]), beats=2, seed=53)
    m1 = "6, - 1 6, | 1 - 2 1 | 6, - - . | 3 5 3 2 | 1 6, 3 - | 2 - - 3 | 6, - 1 6, | 1 - 2 1 | 6, - - . | 6, 1 6, 2 | 1 6, 5, 3, | 6, - - ."
    m2 = "6, 2 1 6, | 1 - 2 1 | 6, - - . | 3 5 3 2 | 1 6, 3 - | 2 - - 3 | 6, - 1 6, | 1 - 2 1 | 6, - - . | 6, 1 6, 2 | 1 6, 5, 3, | 6, - - ."
    rf = "6, - 3 - | 2 3 2 6, | 1 - 2 1 | 6, - - . | 6, 1 6, 2 | 1 6, 5, 3, | 6, 1 6, 5, | 3, . 3, . | 6, - 3, 5, | 6, - 5, 1 | 6, - - - | - - . ."
    s.mel('suona', m1, 1, 1, prog=111, vel=84, pan=-6, expr=1, g=-2).mel('tpt', rf, 13, 1, prog=56, vel=92, pan=6, expr=1, harm=1).mel('flute', m2, 25, 2, prog=72, vel=84, pan=-6, expr=1).mel('suona', rf, 37, 1, vel=84).mel('tpt', rf, 37, 1, vel=80)
    s.mel('call', ". . . . | . . . . | . (6 1')(2' 1') 6 | . . . . | . . . . | . . . . | . . . . | . . . . | . (6 1')(2' 1') 6 | . . . . | . . . . | . (3 5)(6 5) 3", 1, 0, prog=105, vel=88, role='lead2', pan=32).mel('call', ". . . . | . . . . | . (6 1')(2' 1') 6 | . . . . | . . . . | . . . . | . . . . | . . . . | . (6 1')(2' 1') 6 | . . . . | . . . . | . (3 5)(6 5) 3", 25, 0, vel=88)
    s.comp('org', '..x...x.', lo=57, prog=17, pan=28, vel=80, gate=.4).comp('gtr', 'x..x..x.', lo=52, prog=27, pan=-34, vel=80, gate=.45, strum=.006)
    s.bass(33, '1.8.1.8.', vel=102, gate=.6)
    s.drum(0, {'kick': 'x...x...', 'snare': '....x...', 'ohat': '..x...x.', 'hat': 'x...x...', 'cow': 'x.x.xx.x'}, vel=.85, skip=[12, 24, 36, 48]).drum(0, {'kick': 'x...x...', 'snare': 'x.xxx.xx', 'tomh': '.x......', 'cow': 'x...x...'}, [12, 24, 36, 48], .85); s.drum(0, {'crash': 'x.......'}, [1, 13, 25, 37], .75)
    return s


# ─────────────── 公版古典 ───────────────
@song
def school():  # 上課鐘（西敏寺鐘聲）進場，接兩隻老虎輪唱
    s = Song('school', 126, 0, 'C|C|C|C|C|C|C G7 C C|C G7 C C|' * 2 + 'F|C|G7|C|F|C|G7|C G7', seed=59)
    s.intro = 18
    for i, d in enumerate("3 1 2 5, 5, 2 3 1".split()): s.mel('bell', d + " . . .", 1, 1, prog=14, vel=104, role='lead', pan=0, pick=18 - i * 2 - (1 if i > 3 else 0), beats=4, legato=2.4)
    t = "1 - 2 - 3 - 1 - | 1 - 2 - 3 - 1 - | 3 - 4 - 5 - - - | 3 - 4 - 5 - - - | 5 6 5 4 3 - 1 - | 5 6 5 4 3 - 1 - | 1 - 5, - 1 - - . | 1 - 5, - 1 - - ."
    w = [x for x in t.split('|')]
    s.mel('rec', t, 1, 1, prog=74, vel=98, pan=-14).mel('glo', '|'.join(w[:6]), 3, 1, prog=9, vel=78, role='lead2', pan=30).mel('bsn', '|'.join(w[:4]), 5, -1, prog=70, vel=96, role='lead2', pan=-30)
    s.mel('glo', t, 9, 1, vel=84).mel('rec', '|'.join(w[:6]), 11, 1, vel=92).mel('bsn', '|'.join(w[:4]), 13, -1, vel=96)
    s.mel('rec', "6 - 6 6 1' - 6 - | 5 - 5 3 5 - - . | 4 - 4 4 3 - 2 - | 3 - 5 - 1' - - . | 6 - 6 6 1' - 6 - | 5 - 5 3 1 - 3 - | 2 - 3 4 3 - 2 - | 1 - - - . . . .", 17, 1, vel=98).mel('glo', "6 - 6 6 1' - 6 - | 5 - 5 3 5 - - . | 4 - 4 4 3 - 2 - | 3 - 5 - 1' - - . | 6 - 6 6 1' - 6 - | 5 - 5 3 1 - 3 - | 2 - 3 4 3 - 2 - | 1 - - - . . . .", 17, 1, vel=66)
    s.comp('toy', '..x...x...x...x.', lo=60, n=3, prog=8, pan=22, vel=82, gate=.5).comp('piz', '1...3...2...3...', lo=55, prog=45, pan=-26, role='arp', vel=84)
    s.bass(58, '1.......5.......', vel=88, gate=.45)
    s.drum(0, {'kick': 'x.......x.......', 'snare': '....x..o....x.oo', 'tri': 'x...............', 'casta': '..o...o...o...o.'}, vel=.72)
    return s


@song
def bank():  # 藍色多瑙河
    c = 'C|C|C|C|C|C|C|G7|G7|G7|G7|G7|G7|G7|G7|C|C|C|C|C7|C7|C7|C7|F|Dm|Dm|D7/F#|C/G|C/G|Dm7|G7|C'
    s = Song('bank', 176, 2, c, beats=3, seed=61)
    a = "1 3 5|5 - .|. . .|. . 1|1 3 5|5 - .|. . .|. . 7,|7, 2 6|6 - .|. . .|. . 7,|7, 2 6|6 - .|. . .|. . 1|1 3 5|1' - .|. . .|. . 1|1 3 5|1' - .|. . .|. . 2|2 4 6|6 - -|- #4 5|3' - -|- 1' 3'|3' - 2'|6 - 5|1' . 1"
    e = ". . .|. . [3'5']|[3'5'] . [1'3']|[1'3'] . .|. . .|. . [3'5']|[3'5'] . [2'4']|[2'4'] . .|. . .|. . [4'6']|[4'6'] . [2'4']|[2'4'] . .|. . .|. . [4'6']|[4'6'] . [1'3']|[1'3'] . .|. . .|. . [5'1'']|[5'1''] . [3'5']|[3'5'] . .|. . .|. . [5'1'']|[5'1''] . [4'6']|[4'6'] . .|. . .|. . .|. . .|. . .|. . .|. . .|. . .|. . ."
    s.mel('vln', a, 1, 0, prog=48, vel=100, pan=-12, expr=1).mel('cello', a, 1, -1, prog=42, vel=78, role='lead2', pan=20, expr=1).mel('fl', '|'.join(a.split('|')[24:]), 25, 1, prog=73, vel=78, role='lead2', pan=10, expr=1)
    s.mel('ans', e, 1, 0, prog=73, vel=88, role='lead2', pan=26, legato=.6).mel('ans2', e, 1, 0, prog=46, vel=86, role='lead2', pan=34, legato=.8)
    s.comp('pah', '....x...x...', lo=57, n=3, prog=45, pan=-24, vel=86, gate=.5).comp('hn', '....x...x...', lo=55, n=3, prog=60, pan=-30, vel=66, gate=.5)
    s.bass(43, '1...........|5...........', vel=94, gate=.7); s.drum(48, {'tri': 'x...........|............'}, vel=.45, role='perc')
    return s


@song
def shop():  # 演藝人（The Entertainer）
    A = 'C C7|F C|C G7|C|C C7|F C|D7|G G7|C C7|F C|C G7|C|C C7/Bb|F Fm|C/G G7|C'
    B = 'C|C|F|C/G G7|C|C E7|G D7|G G7|C|C|F|F#dim|F F#dim|C/G A7|D7 G7|C'
    s = Song('shop', 88, 0, A + '|' + B, beats=2, seed=67)
    a = "3 1' - 3 1' - 3 1' | - - - - - 1'' 2'' #2'' | 3'' 1'' 2'' 3'' - 7' 2'' - | 1'' - - - - - 2 #2 | 3 1' - 3 1' - 3 1' | - - - - - - 6' 5' | #4' 6' 1'' 3'' - 2'' 1'' 6' | 2'' - - - - - 2 #2 | 3 1' - 3 1' - 3 1' | - - - - - 1'' 2'' #2'' | 3'' 1'' 2'' 3'' - 7' 2'' - | 1'' - - - - - 1'' 2'' | 3'' 1'' 2'' 3'' - 1'' 2'' 1'' | 3'' 1'' 2'' 3'' - 1'' 2'' 1'' | 3'' 1'' 2'' 3'' - 7' 2'' - | 1'' - - - - 3' 4' #4'"
    b = "5' - 6' 5' - 3' 4' #4' | 5' - 6' 5' - 3' 1' 5 | 6 7 1' 2' 3' 2' 1' 2' | 5 3' 4' 5' 6' 5' 3' 4' | 5' - 6' 5' - 3' 4' #4' | 5' - 6' 5' - 5 6 #6 | 7 7 - 7 - 6 #4 2 | 5 - - - - 3' 4' #4' | 5' - 6' 5' - 3' 4' #4' | 5' - 6' 5' - 3' 1' 5 | 6 7 1' 2' 3' 2' 1' 2' | 1' - - - - 5 #4 5 | 1' - 6 1' - 1' 6 1' | 5 1' 3' 5' - 3' 1' 5 | 6 - 1' 3' 2' - 1' - | 1' - - - - - 2 #2"
    s.mel('clar', a, 1, 0, prog=3, vel=94, pan=-8).mel('xyl', a, 1, 0, prog=13, vel=72, role='lead2', pan=26)
    s.mel('clar2', b, 17, 0, prog=71, vel=96, pan=-6, expr=1).mel('clar', b, 17, 0, vel=74)
    s.comp('banjo', '..x...x.', lo=57, prog=105, pan=-34, vel=86, gate=.4).comp('pno', '..x...x.', lo=52, prog=3, pan=20, vel=78, gate=.5)
    s.bass(58, 'b...5...', vel=94, gate=.5, lo=31).drum(40, {'kick': 'x...x...', 'snare': '..x...xo', 'wbh': '.......o', 'splash': 'o.......|........|........|........'}, vel=.7)
    return s


@song
def lotto():  # 天堂與地獄：康康舞
    A = 'C|G7|C|C|G7|G7|C|G7|C|G7|C|C|G7|G7|C G7|C'; B = 'F|F|C|C|G7|G7|C|C7'
    s = Song('lotto', 160, 2, '|'.join([A, B, A]), beats=2, seed=71)
    a = "1! - - - | 2 4 3 2 | 5! - 5 - | 5 6 3 4 | 2! - 2 - | 2 4 3 2 | 1! 1' 7 6 | 5 4 3 2 | 1! - - - | 2 4 3 2 | 5! - 5 - | 5 6 3 4 | 2! - 2 - | 2 4 3 2 | 1 5 2 3 | 1! - . ."
    b = "6 6 6 5 | 6 - 1' - | 5 5 5 4 | 5 - 1' - | 4 4 4 3 | 4 5 6 7 | 1' 5 6 5 | 3 4 5 b7"
    s.mel('tpt', a, 1, 0, prog=56, vel=94, pan=-8).mel('pic', a, 1, 1, prog=72, vel=74, role='lead2', pan=18).mel('xyl', b, 17, 1, prog=13, vel=98, pan=-4, role='lead').mel('cl', b, 17, 0, prog=71, vel=80, role='lead2', pan=20)
    s.mel('vln', a, 25, 1, prog=48, vel=94, pan=-12).mel('tpt', a, 25, 0, vel=92, harm=1).mel('xyl', a, 25, 1, vel=80)
    s.comp('str', '..x...x.', lo=60, n=3, prog=48, pan=26, vel=84, gate=.4).comp('acc', '..x...x.', lo=57, prog=21, pan=-32, vel=76, gate=.4); s.bass(58, '1...5...', vel=98, gate=.5)
    s.drum(0, {'kick': 'x...x...', 'snare': '..x...x.', 'hat': 'x.x.x.x.', 'tamb': '..x...x.'}, vel=.84, skip=[16, 24, 40]).drum(0, {'snare': 'x.xxxxxx', 'kick': 'x...x...'}, [16, 24, 40], .84); s.drum(0, {'crash': 'x.......'}, [1, 9, 17, 25, 33], .7)
    return s


@song
def tax():  # 山魔王的宮殿
    c = 'A5|A5|A5|C|A5|A5|A5|C|E5|E5|E5|E5|A5|A5|A5|C E5'
    s = Song('tax', 138, 2, c, seed=73)
    a = "6,* 7,* 1* 2* 3! 1* 3* . | #2! 7,* #2* . 2! b7,* 2* . | 6,* 7,* 1* 2* 3! 1* 3* 6* | 5* 3* 1* 3* 5! - - ."
    d = "3* #4* #5* 6* 7! #5* 7* . | 1'! #5* 1'* . 7! #5* 7* . | 3* #4* #5* 6* 7! #5* 7* . | 1'! #5* 1'* . 7! - - ."
    s.mel('bsn', a, 1, -1, prog=70, vel=98, pan=-14).mel('piz', a, 1, -1, prog=45, vel=100, pan=16).mel('piz', a, 5, 0, vel=100).mel('bsn', a, 5, 0, vel=92).mel('clar', a, 5, 1, prog=71, vel=82, role='lead2', pan=24)
    s.mel('clar', d, 9, 0, vel=94).mel('piz', d, 9, 0, vel=98).mel('fl', d, 9, 1, prog=72, vel=70, role='lead2', pan=30)
    s.mel('vln', a, 13, 1, prog=48, vel=88, pan=-10).mel('piz', a, 13, 0, vel=100).mel('bsn', a, 13, -1, vel=98).mel('fl', a, 13, 2, vel=72).mel('tbn', a, 13, 0, prog=57, vel=84, role='lead2', pan=10)
    s.comp('chug', '....x.......x...', lo=50, n=2, prog=45, pan=30, vel=80, gate=.4).comp('trem', 'x...............', R(13, 16), cap=4, gate=.97, lo=60, n=3, prog=44, pan=-20, vel=62, role='pad')
    s.bass(43, '1...5...1...5...', vel=98, gate=.5)
    s.drum(48, {'kick': 'x.......x.......', 'wbh': '....o.......o...', 'tri': '..............o.'}, R(1, 8), .7).drum(48, {'kick': 'x...x...x...x...', 'snare': '..o...o...o..ooo', 'wbh': '....x.......x...'}, R(9, 16), .8); s.drum(48, {'crash': 'x...............'}, [9, 13], .7)
    s.mel('timp', "6,, . . . 3,, . . . | 6,, . . . 3,, . . . | 6,, . . . 3,, . . . | 1, . . . 3,, 3,, 3,, .", 13, 0, prog=47, vel=92, role='perc')
    return s


@song
def hsr():  # 威廉泰爾序曲終段：高鐵當然要快
    s = Song('hsr', 152, 4, 'C|C|C|G7|C|C|G7|C|C|C|C|G7|C|C|G7|C|Am|Am|Dm|Dm|G|G7|C|G7|C|C|C|G7|C|C|G7|C G7', beats=2, seed=79)
    a = "5, - 5, 5, 5, - 5, 5, | 1 - 2 - 3 - 5, 5, | 5, - 5, 5, 1 - 3 3 | 2 - 7, - 5, - 5, 5, | 5, - 5, 5, 5, - 5, 5, | 1 - 2 - 3 - 1 3 | 5! - - - - 4 3 2 | 1 - 3 - 1 - "
    b = "3 - 3 3 3 - 3 3 | 6 - 5 - 3 - 3 3 | 4 - 4 4 4 - 4 4 | 6 - 5 - 4 - 4 4 | 5 - 5 5 5 - 5 5 | 7 - 6 - 5 - 4 4 | 3 - 5 - 1' - 7 6 | 5 - 4 - 2 - 5, 5,"
    s.mel('tpt', a + "5, 5,", 1, 0, prog=56, vel=94, pan=-10, legato=.7).mel('vln', a + "5, 5,", 9, 1, prog=48, vel=92, pan=-14, legato=.75).mel('tpt', a + "3 3", 9, 0, vel=78, legato=.7)
    s.mel('vln', b, 17, 0, vel=94, legato=.75).mel('ob', b, 17, 0, prog=68, vel=80, role='lead2', pan=20, legato=.75).mel('vln', a + "5, 5,", 25, 1, vel=94, legato=.75).mel('tpt', a + "5, 5,", 25, 0, vel=96, legato=.7).mel('pic', a + ". .", 25, 2, prog=72, vel=58, role='lead2', pan=26, legato=.7)
    s.comp('hn', 'x.xxx.xx', lo=55, n=3, prog=60, pan=-28, vel=74, gate=.5).comp('str', '..x...x.', lo=60, n=3, prog=48, pan=30, vel=78, gate=.4).comp('syn', '1.2.3.4.', R(9, 32), lo=60, prog=90, pan=36, role='arp', vel=62, gate=.6)
    s.bass(43, '1...5...', vel=98, gate=.5).bass(38, '1.1.1.1.', vel=80, gate=.5, name='bass2', role='bass')
    s.drum(0, {'kick': 'x...x...', 'snare': '..x...x.', 'hat': 'x.xxx.xx'}, vel=.8, skip=[8, 16, 24, 32]).drum(0, {'kick': 'x...x...', 'snare': 'x.xxxxxx'}, [8, 16, 24, 32], .82); s.drum(0, {'crash': 'x.......'}, [1, 9, 17, 25], .7)
    s.mel('timp', '|'.join(["1, . . . 5,, . . ."] * 8), 25, 0, prog=47, vel=88, role='perc')
    return s


@song
def rest():  # 卡農
    s = Song('rest', 72, 2, 'C G|Am Em|F C|F G|' * 3, seed=83)
    s.mel('str', "3' - - - 2' - - - | 1' - - - 7 - - - | 6 - - - 5 - - - | 6 - - - 7 - - -", 1, 0, prog=49, vel=88, role='lead', pan=-10, expr=1).mel('str', "3 - - - 2 - - - | 1 - - - 7, - - - | 6, - - - 5, - - - | 6, - - - 7, - - -", 5, 1, vel=62)
    s.mel('box', "1' 7 1' 1 7, 5 2 3 | 1 1' 7 6 7 3 5 6 | 4 3 2 4 3 2 1 7 | 6 5 4 3 2 4 3 2", 5, 1, prog=10, vel=100, role='lead', pan=0, legato=1.6)
    s.mel('fl', "5' - 3' 4' 5' - 3' 4' 5' 5 6 7 1' 2' 3' 4' | 3' - 1' 2' 3' - 3 4 5 6 5 4 5 1' 7 1' | 6 - 1' 7 6 - 5 4 5 4 3 4 5 6 7 1' | 6 - 1' 7 1' - 7 1' 7 1' 2' 1' 7 1' 6 7", 9, 0, prog=73, vel=90, role='lead', pan=-6, expr=1).mel('str', "5 - - - 5 - - - | 3 - - - 3 - - - | 4 - - - 3 - - - | 4 - - - 5 - - -", 9, 0, vel=58)
    s.comp('harp', '1.2.3.4.5.4.3.2.', lo=50, prog=46, pan=26, role='arp', vel=80, gate=1.6).comp('piano', '1...3...2...3...', R(5, 12), lo=62, prog=0, pan=-28, role='arp', vel=62, gate=1.4)
    s.bass(42, '1.......1.......', vel=80, gate=.96, cap=2, lo=36); s.pad('warm', R(5, 12), lo=57, prog=89, vel=46)
    for b in (0, 24): s.hit('bird', b + 1.5, 5, 64, 60, prog=123, role='fx', pan=-40)
    s.hit('stream', 0, 23.9, 60, 70, prog=122, bank=4, role='fx', pan=20).hit('stream', 24, 23.9, 60, 70)
    return s


@song
def win():  # 頒獎典禮：看哪英雄歸來
    c = 'C|C|G7 G7 G7 C|F G|C|C|F G7|C|C|G C|F C G C|F G|C|F D7|G D7|G G7|C|C|G7 G7 G7 C|F G|C|C|F G7|C'
    s = Song('win', 116, -5, c, seed=89)
    a = "5 - - - 3 - - 4 | 5 - - - 1 - - - | 2 3 4 5 4 - 3 - | 3 - - - 2 - - - | 3 4 5 6 5 - 5 - | 1' - - - 5 - - - | 4 3 2 1 2 - - - | 1 - - - - - . ."
    b = "3 2 3 4 3 - 3 - | 2 - - - 1 - 2 3 | 4 - 3 - 2 - 1 - | 1 - - - 7, - - - | 3 2 3 4 3 - 3 - | 6 - - - #4 - - - | 5 - 6 5 #4 - 3 #4 | 5 - - - - - . ."
    s.mel('tpt', a, 1, 1, prog=56, vel=96, pan=-8, expr=1, harm=1).mel('vln', b, 9, 1, prog=48, vel=94, pan=-10, expr=1).mel('ob', b, 9, 0, prog=68, vel=76, role='lead2', pan=20, expr=1).mel('tpt', a, 17, 1, vel=100, harm=1).mel('vln', a, 17, 2, vel=70)
    s.mel('hn', "1 - - - 1 - - - | 3 - - - 3 - - - | 7, - - - 1 - - - | 1 - - - 7, - - - | 1 - - - 3 - - - | 3 - - - 3 - - - | 1 - - - 7, - - - | 1 - - - - - . .", 1, 1, prog=60, vel=70, role='pad', pan=-26).mel('hn', "1 - - - 1 - - - | 3 - - - 3 - - - | 7, - - - 1 - - - | 1 - - - 7, - - - | 1 - - - 3 - - - | 3 - - - 3 - - - | 1 - - - 7, - - - | 1 - - - - - . .", 17, 1, vel=74)
    s.comp('str', 'x.x.x.x.x.x.x.x.', lo=57, n=3, prog=48, pan=26, vel=72, gate=.6); s.comp('glo', '1...3...2...3...', R(17, 24), lo=76, n=3, prog=9, pan=34, role='arp', vel=58)
    s.bass(58, '1.......5.......', vel=94, gate=.8); s.drum(48, {'snare': 'x..xx.x.x..xx.xx', 'kick': 'x.......x.......'}, vel=.72); s.drum(48, {'crash': 'x...............'}, [1, 9, 17], .8)
    s.mel('timp', '|'.join(["1, . . . 5,, . . 5,,"] * 8), 17, 1, prog=47, vel=92, role='perc')
    return s
