"""一次性的短樂句：fate 命運（貝多芬）、chance 機會、award 模範生領獎（韓德爾）、broke 破產（巴哈）、
crown 新首富登場、fallen 第一名被搶走。最後兩段的第一小節是鋪陳，第二小節第一拍（1.429 秒）對準皇冠落地的畫面（js/ui.js 的 HIT）"""
from arr import Song
STINGS = {}


def sting(f): STINGS[f.__name__] = f; return f


@sting
def fate():
    s = Song('fate', 108, 3, 'Am|Am', seed=101); m = ". 3! 3! 3! 1! - - - | - - . . . . . ."
    for n, pr, o, pan in (('vln', 48, 1, -15), ('vla', 48, 0, 15), ('cel', 42, -1, 20), ('hn', 60, 0, -25), ('br', 61, 0, 10)): s.mel(n, m, 1, o, prog=pr, vel=112, pan=pan, role='lead')
    s.mel('timp', ". . . . 1, 1, 1, 1, | . . . . . . . .", 1, -1, prog=47, vel=108, role='bass'); s.drum(48, {'kick': '.x.x.x.xX.......|................', 'crash': '........x.......|................'}, name='d', role='drums')
    return s


@sting
def chance():
    s = Song('chance', 132, 0, 'C9|C6', seed=103)
    s.mel('harp', "5, 1 2 3 5 6 1' 2' 3' 5' 6' 1'' 2'' 3'' 5'' . | . . . . . . . . . . . . . . . .", 1, 0, prog=46, vel=98, legato=2.5, role='lead')
    s.mel('bell', ". . . . . . . . | [1''3''5''] - - . . . . .", 1, 0, prog=9, vel=100, role='lead2', legato=1.5); s.mel('piz', ". . . . . . . . | 5* 1'* . . . . . .", 1, 0, prog=45, vel=96, role='lead2'); s.drum(48, {'tri': '................|x...............', 'belltree': 'x...............|................'}, role='perc')
    return s


@sting
def award():
    s = Song('award', 120, -5, 'C|C|G7 G7 G7 C|G', seed=107); a = "5 - - - 3 - - 4 | 5 - - - 1 - - - | 2 3 4 5 4 - 3 - | 3 - - - 2 - - -"
    s.mel('tpt', a, 1, 1, prog=56, vel=104, expr=1, harm=1, pan=-8).mel('hn', "1 - - - 1 - - - | 3 - - - 3 - - - | 7, - - - 1 - - - | 1 - - - 7, - - -", 1, 1, prog=60, vel=80, role='pad', pan=20)
    s.bass(58, '1.......5.......', vel=94, gate=.8); s.drum(48, {'snare': 'x..xx.x.x..xx.xx', 'kick': 'x.......x.......', 'crash': 'x...............|................|................|x...............'}, vel=.8)
    return s


@sting
def broke():
    s = Song('broke', 80, 5, 'Am|Am', beats=4, seed=109)
    m = "3 2 3 - - - - - - - . . . . . . | 2 1 7, 6, #5, - - - 6, - - - - - - -"
    s.mel('o1', m, 1, 1, prog=19, vel=112, role='lead', legato=1).mel('o2', m, 1, 0, prog=19, bank=8, vel=110, role='lead', pan=10, legato=1).mel('o3', m, 1, -1, prog=19, vel=104, role='lead2', pan=-10, legato=1)
    return s


RISE = "5,* 5,* 5,* 1* 1* 1* {3}* {3}* {3}* 5* 5* 5*"   # 兩段共用的鋪陳：三連音一路往上爬


@sting
def crown():
    s = Song('crown', 168, -5, 'C/G|C C F C|F F G7 G7|C', seed=113); m = RISE.replace('{3}', '3') + "|1'! - - 7 6 - 5 -|4 - 6 - 5 - 7 -|1'! - - - - - . ."
    s.mel('tpt', m, 1, 1, prog=56, vel=106, expr=1, harm=1, pan=-10).mel('tbn', m, 1, 0, prog=57, vel=98, pan=14, role='lead2')
    s.mel('hn', ". . . . . . . .|[135] - - - [146] - [135] -|[146] - - - [5,7,24] - - -|[135]! - - - - - . .", 1, 1, prog=61, vel=92, role='pad', pan=4, g=4)
    s.mel('choir', ". . . . . . . .|[351'] - - - [461'] - [351'] -|[461'] - - - [572'] - - -|[351'] - - - - - . .", 1, 1, prog=52, vel=96, role='pad', g=2)
    s.mel('harp', "5, 6, 7, 1 2 3 4 5 6 7 1' 2' 3' 4' 5' 7'|1'' . . . . . . . . . . . . . . .", 1, 1, prog=46, vel=92, legato=2, role='lead2', pan=-25)
    s.mel('glo', ". . . . . . . .|[1'3'5'] - - - . . . .|. . . . . . . .|1' 3' 5' 1'' - - . .", 1, 1, prog=9, vel=84, role='lead2', pan=25, g=-5)
    s.mel('timp', "5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,|1 . . . . . 1 . 4, . . . 1 . . .|4, . . . 4, . . . 5, . . . 5, . 5, .|1 . . . . . . . . . . . . . . .", 1, 0, prog=47, vel=104, role='bass')
    s.bass(58, '_...............|1...1...1...1...|1...1...1...1...|1...............', vel=96, gate=.8, cap=2.5)
    s.drum(48, {'snare': ',,,,ooooxxxxXXXX|X...x.x.x...x.x.|X...x.x.x.x.xxxx|X...............', 'kick': '................|X.......x.......|x.......x.......|X...............', 'crash': '................|X...............|................|X...............'}, vel=.84)
    return s


@sting
def fallen():
    s = Song('fallen', 168, 0, 'Cm/G|Cm Cdim7|Cm', seed=127); up = RISE.replace('{3}', 'b3') + '|. . . .|. . . .'
    s.mel('piz', up, 1, 0, prog=45, vel=98, role='lead2', g=3).mel('bsn', up, 1, 0, prog=70, vel=94, role='lead2', pan=15)
    s.mel('mute', ". . . .|b3'/ 2'/ b2'/ 1'/|- - . .", 1, 0, prog=59, vel=108, expr=1, pan=-12, legato=.9).mel('tbn', ". . . .|1'/ 7/ b7/ 6/|- - . .", 1, 0, prog=57, vel=110, expr=1, pan=12, legato=.9)
    for n in ('mute', 'tbn'): s.parts[n].pb += [(8.3 + .1 * i, -2 * (i / 14) ** 1.6) for i in range(1, 15)]   # 最後一聲往下滑，像洩氣的皮球
    s.mel('tuba', ". . . .|1 . 5, .|1 . . 1,", 1, -1, prog=58, vel=104, role='bass')
    s.drum(0, {'snare': ',,,,,,,,oooooooo|................|................', 'kick': '................|x...............|................', 'wbl': '................|................|............X...', 'splash': '................|................|............x...'}, vel=.8)
    return s
