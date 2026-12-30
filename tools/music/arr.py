"""編曲工具：旋律用簡譜寫，伴奏由和弦和節奏型產生，最後變成每件樂器各一份 MIDI。
旋律的寫法（以小節線 | 分開，一小節寫幾個字就等分成幾份）：
  1-7 音級；' 高八度，, 低八度；# b 升降；- 延長；. 休止；( ) 把一份再等分；[135] 同時發聲
  音後面加 ! 重音、* 短音、/ 由下往上滑音、~ 前面加裝飾音
和弦一律用 C 大調寫，key 是整首移幾個半音。節奏型一個字是一份，x 普通、X 重、o 輕、. 或 - 讓前一個音繼續響、_ 停掉。
音長＝到下一個音的距離（最多 cap 拍）× gate。"""
import re, random
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
DEG = [0, 2, 4, 5, 7, 9, 11]
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'M7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9),
        'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'sus4': (0, 5, 7), '7sus4': (0, 5, 7, 10), 'aug': (0, 4, 8),
        '9': (0, 4, 10, 14), 'M9': (0, 4, 11, 14), 'm9': (0, 3, 10, 14), 'add9': (0, 4, 7, 14), '5': (0, 7, 12), '7b9': (0, 4, 10, 13)}
DR = dict(kick=36, kick2=35, snare=38, snare2=40, rim=37, clap=39, hat=42, pedal=44, ohat=46, ride=51, bell=53, crash=49, crash2=57, splash=55, china=52,
          tamb=54, cow=56, tomh=50, tom=47, toml=45, tomf=43, bongoh=60, bongol=61, cmute=62, copen=63, clow=64, timh=65, timl=66, agoh=67, agol=68, cabasa=69,
          maracas=70, whistle=72, guiro=73, guirol=74, claves=75, wbh=76, wbl=77, cuicam=78, cuica=79, trim=80, tri=81, shaker=82, jingle=83, belltree=84, casta=85, surdom=86, surdo=87)
VEL = {'X': 114, 'x': 94, 'o': 66, ',': 44}
# 沙鈴、鈸這類「沙沙」的樂器自動分到另一個聲部，錄的時候音量壓得比鼓低，不然整首歌背景都是滋滋聲
HATS = set('hat pedal ohat ride bell tamb cabasa maracas shaker tri jingle guiro guirol'.split()); CYM = set('crash crash2 splash china belltree'.split())


def pc(n):
    return (STEP[n[0]] + n.count('#') - n.count('b')) % 12


def chord(t):
    m = re.fullmatch(r"([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?", t)
    assert m and m[2] in QUAL, '看不懂的和弦 ' + t
    return dict(root=pc(m[1]), iv=QUAL[m[2]], bass=pc(m[3]) if m[3] else pc(m[1]), name=t)


def ramp(c, t0, a, t1, b):
    """控制值一格一格慢慢變。一次跳很多格的話，長音中途會有喀一聲"""
    n = abs(b - a); return [(c, t0 + (t1 - t0) * i / n, a + (b - a) * i // n) for i in range(1, n + 1)]


TOK = re.compile(r"\(|\)|\[[^\]]*\]|[#b]*[1-7][',]*|-|\.")
MARK = re.compile(r"[!*/~]*")


class Part:
    def __init__(s, name, prog, bank, role, pan, **k):
        s.name, s.prog, s.bank, s.role, s.pan, s.n, s.cc, s.pb, s.k = name, prog, bank, role, pan, [], [], [], k


class Song:
    def __init__(s, id, bpm, key, chords, beats=4, swing=0, seed=1):
        s.id, s.bpm, s.key, s.beats, s.swing, s.parts, s.rnd = id, bpm, key, beats, swing, {}, random.Random(seed)
        s.intro = 0   # 前奏長度（拍），只播一次
        s.ch = []     # (開始拍, 長度, 和弦)
        bars = [b.split() for b in chords.replace('\n', '|').split('|') if b.strip()]
        for i, b in enumerate(bars):
            d = beats / len(b)
            for j, t in enumerate(b):
                if t == '%': s.ch.append((i * beats + j * d, d, s.ch[-1][2]))
                else: s.ch.append((i * beats + j * d, d, chord(t)))
        s.bars = len(bars); s.len = s.bars * beats

    def at(s, t):
        t = t % s.len
        for a, d, c in s.ch:
            if a - 1e-6 <= t < a + d - 1e-6: return c
        return s.ch[-1][2]

    def next(s, t):
        t = t % s.len
        for i, (a, d, c) in enumerate(s.ch):
            if a - 1e-6 <= t < a + d - 1e-6: return s.ch[(i + 1) % len(s.ch)][2]
        return s.ch[0][2]

    def part(s, name, prog=0, bank=0, role='comp', pan=0, **k):
        if name not in s.parts: s.parts[name] = Part(name, prog, bank, role, pan, **k)
        return s.parts[name]

    def _sw(s, t):  # 搖擺：後半拍往後推
        if not s.swing: return t
        b = int(t // 1); f = t - b; m = .5 + s.swing / 6
        return b + (f / .5 * m if f < .5 else m + (f - .5) / .5 * (1 - m))

    def add(s, p, t, d, n, v, hum=.006):
        a = s._sw(t); e = s._sw(t + d); j = s.rnd.uniform(-hum, hum) * s.bpm / 60
        p.n.append([a + j, max(.03, e - a), int(n), max(1, min(127, int(v + s.rnd.uniform(-4, 4))))])

    def deg(s, t, oct=0):
        m = re.match(r"([#b]*)([1-7])([',]*)", t)
        return 60 + s.key + DEG[int(m[2]) - 1] + m[1].count('#') - m[1].count('b') + 12 * (m[3].count("'") - m[3].count(',') + oct)

    def mel(s, name, text, bar=1, oct=0, vel=96, legato=.94, role='lead', prog=0, bank=0, pan=0, harm=0, beats=None, pick=0, **k):
        """旋律。harm=1 會在下方加一個和弦音當和聲；bar 是從第幾小節開始"""
        p = s.part(name, prog, bank, role, pan, **k); beats = beats or s.beats; out = []; t0 = (bar - 1) * s.beats - pick
        for bi, b in enumerate([x for x in text.replace('\n', '|').split('|') if x.strip()]):
            toks = []; i = 0; b = b.strip()
            while i < len(b):
                if b[i].isspace(): i += 1; continue
                m = TOK.match(b, i); assert m, f'{s.id}/{name} 第 {bar+bi} 小節看不懂：{b[i:]}'
                i = m.end(); q = m[0]; mk = ''
                if q not in '()-.': mm = MARK.match(b, i); mk = mm[0]; i = mm.end()
                toks.append((q, mk))
            cells = []; g = None
            for q in toks:
                if q[0] == '(': g = []
                elif q[0] == ')': cells.append(g); g = None
                elif g is not None: g.append(q)
                else: cells.append([q])
            n = len(cells); assert n in (1, 2, 3, 4, 6, 8, 12, 16, 24), f'{s.id}/{name} 第 {bar+bi} 小節有 {n} 份'
            u = beats / n
            for ci, c in enumerate(cells):
                w = u / len(c)
                for k2, (q, mk) in enumerate(c):
                    t = t0 + bi * beats + ci * u + k2 * w
                    if q == '-':
                        if out: out[-1][1] = t + w - out[-1][0]
                    elif q != '.':
                        ns = re.findall(r"[#b]*[1-7][',]*", q); out.append([t, w, [s.deg(x, oct) for x in ns], mk])
        for t, d, ns, mk in out:
            v = vel + (14 if '!' in mk else 0) + (4 if abs(t % s.beats) < 1e-6 else 0); dd = d * (.42 if '*' in mk else legato)
            for n in ns:
                s.add(p, t, dd, n, v, .004)
                if harm: s.add(p, t, dd, s.under(n, t), v - 16, .004)
            if '~' in mk: s.add(p, t - .09, .085, ns[-1] + (2 if (ns[-1] - s.key) % 12 in (0, 2, 5, 7, 9) else 1), v - 18, 0)
            if '/' in mk: p.pb += [(t - .01, -1.0)] + [(t + .15 * i / 16, i / 16 - 1) for i in range(1, 17)]
            if k.get('expr') and dd * 60 / s.bpm > .32:
                L = dd; p.cc += [(1, t, 0), (11, t, 100)] + ramp(1, t + min(.25, L * .2), 0, t + min(.8, L * .7), 46) + ramp(11, t, 100, t + L * .35, 118) + ramp(11, t + L * .5, 118, t + L * .92, 98)
            elif k.get('expr'): p.cc += [(1, t, 0), (11, t, 110)]
        return s

    def under(s, n, t):  # 比旋律低三度以上、最靠近的和弦音
        c = s.at(t + .01); T = [(c['root'] + s.key + i) % 12 for i in c['iv'][:3]]
        return next(q for q in range(n - 3, n - 13, -1) if q % 12 in T)

    def voicing(s, c, lo, n, prev):
        tones = [(c['root'] + s.key + i) % 12 for i in c['iv']]
        if len(tones) > n: tones = [q for j, q in enumerate(tones) if j != 2][:n] if len(c['iv']) == 4 else tones[:n]
        best = None
        for st in range(lo, lo + 12):
            v = []; x = st
            for q in range(st, st + 26):
                if q % 12 in tones and len(v) < n and (q % 12) not in [w % 12 for w in v]: v.append(q)
            while len(v) < n: v.append(v[len(v) - len(tones)] + 12)
            cost = sum(abs(a - b) for a, b in zip(v, prev)) if prev else abs(sum(v) / len(v) - (lo + 8))
            if best is None or cost < best[0]: best = (cost, v)
        return best[1]

    def _grid(s, pat, bars, skip=()):
        cyc = [x.replace(' ', '') for x in pat.split('|')]
        for i, b in enumerate(b for b in bars if b not in skip):
            q = cyc[(b - bars[0]) % len(cyc)]; u = s.beats / len(q)
            for j, ch in enumerate(q):
                if ch in '.-_': continue
                k = j + 1
                while k < len(q) and q[k] in '.-': k += 1
                yield (b - 1) * s.beats + j * u, (k - j) * u, ch

    def comp(s, name, pat, bars=None, lo=55, n=4, vel=80, gate=.8, cap=1., strum=0, role='comp', prog=0, bank=0, pan=0, skip=(), **k):
        """和弦伴奏：x X o 整個和弦，1-4 分解和弦的第幾個音，5-8 高八度"""
        p = s.part(name, prog, bank, role, pan, **k); prev = None; bars = list(bars or range(1, s.bars + 1)); last = None
        for t, d, ch in s._grid(pat, bars, skip):
            d = min(d, cap); c = s.at(t + .01)
            if c is not last: v = s.voicing(c, lo, n, prev); prev = v; last = c
            if ch.isdigit():
                i = int(ch) - 1; q = v[i % len(v)] + 12 * (i // len(v)); s.add(p, t, d * gate, q, vel)
            else:
                up = strum and int(round(t * 4)) % 4 == 2; o = v[::-1] if up else v
                for i, q in enumerate(o): s.add(p, t + i * strum, d * gate, q, vel + (VEL[ch] - 94) * .7 - (6 if up else 0))
        return s

    def pad(s, name, bars=None, lo=55, n=3, vel=70, **k):
        k.setdefault('role', 'pad'); p = s.part(name, k.pop('prog', 48), k.pop('bank', 0), k.pop('role'), k.pop('pan', 0), **k); prev = None; bars = bars or range(1, s.bars + 1)
        for a, d, c in s.ch:
            if int(a // s.beats) + 1 in bars:
                v = s.voicing(c, lo, n, prev); prev = v
                for q in v: s.add(p, a, d * .985, q, vel, .002)
        return s

    def bass(s, prog, pat, bars=None, vel=96, gate=.88, cap=1.6, lo=33, bank=0, skip=(), name='bass', role='bass', **k):
        """1 根音 5 五度 3 三度 6 六度 7 七度 8 高八度 4 低五度；a 半音靠近下一個和弦；b 用和弦指定的低音"""
        p = s.part(name, prog, bank, role, 0, **k); bars = list(bars or range(1, s.bars + 1))
        for t, d, ch in s._grid(pat, bars, skip):
            d = min(d, cap); c = s.at(t + .01); f = lambda q: lo + (q + s.key - lo) % 12; r = f(c['bass'] if ch in '1b8' else c['root']); iv = c['iv']
            third = next((i for i in iv if i in (3, 4, 5)), 4); fif = next((i for i in iv if i in (6, 7, 8)), 7); sev = next((i for i in iv if i in (9, 10, 11)), 9)
            if ch in '1b': n = r
            elif ch == '8': n = r + 12
            elif ch == '5': n = f(c['root']) + fif
            elif ch == '4': n = f(c['root']) + fif - 12
            elif ch == '3': n = f(c['root']) + third
            elif ch == '6': n = f(c['root']) + 9
            elif ch == '7': n = f(c['root']) + sev
            elif ch == 'a': n = f(s.next(t)['bass']) - 1
            else: raise ValueError(ch)
            if n < 28: n += 12
            s.add(p, t, d * gate, n, vel + (6 if abs(t % s.beats) < 1e-6 else 0), .003)
        return s

    def drum(s, kit, pats, bars=None, vel=1., skip=(), name='drums', role='drums', pan=0, **k):
        bars = list(bars or range(1, s.bars + 1))
        for key, pat in pats.items():
            p = s.part(name + '_hat', kit, 128, 'hats', pan, drum=True) if key in HATS else s.part(name + '_cym', kit, 128, 'cym', pan, drum=True) if key in CYM else s.part(name, kit, 128, role, pan, drum=True, **k)
            for t, d, ch in s._grid(pat, bars, skip): s.add(p, t, .12, DR[key], VEL[ch] * vel, .003 if key.startswith('kick') else .006)
        return s

    def hit(s, name, t, d, notes, vel=90, **k):
        """單獨的音：t 是第幾拍（從 0 算），音用 MIDI 編號"""
        p = s.part(name, k.pop('prog', 0), k.pop('bank', 0), k.pop('role', 'fx'), k.pop('pan', 0), **k)
        for n in ([notes] if isinstance(notes, int) else notes): s.add(p, t, d, n, vel, 0)
        return s
