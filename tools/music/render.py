#!/usr/bin/env python3
"""把 songs.py 的曲子演奏成 MP3，包成遊戲讀得到的 music/*.js。
需要：fluidsynth、ffmpeg、pip install numpy scipy mido，以及 GeneralUser GS 音色庫（https://github.com/mrbumpy409/GeneralUser-GS）
用法：python3 tools/music/render.py 音色庫.sf2 [曲名 曲名 …]      不寫曲名就全部重做
      加 --wav 資料夾 會另外留下 WAV，方便試聽。"""
import sys, os, json, base64, subprocess, tempfile, warnings
import numpy as np, mido
from scipy.io import wavfile
from scipy.signal import lfilter, butter, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import songs
from stings import STINGS
warnings.filterwarnings('ignore')
SR = 44100; PPQ = 480; M0 = .4; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
# 各角色的目標響度（LUFS）、殘響、合唱
ROLE = dict(lead=(-19, 46, 6), lead2=(-23.5, 52, 10), comp=(-27, 32, 12), arp=(-28, 44, 10), pad=(-30, 62, 24), bass=(-24.5, 6, 0), drums=(-25, 24, 0), perc=(-30, 36, 0), hats=(-40, 16, 0), cym=(-34, 30, 0), fx=(-36, 20, 0))


def biquad(f0, q, g=None):
    k = np.tan(np.pi * f0 / SR)
    if g is None:  # 高通
        d = 1 + k / q + k * k; return [1, -2, 1], [1, 2 * (k * k - 1) / d, (1 - k / q + k * k) / d]
    vh = 10 ** (g / 20); vb = vh ** .4996667741545416; d = 1 + k / q + k * k
    return [(vh + vb * k / q + k * k) / d, 2 * (k * k - vh) / d, (vh - vb * k / q + k * k) / d], [1, 2 * (k * k - 1) / d, (1 - k / q + k * k) / d]


def lufs(x):
    b, a = biquad(1681.974450955533, .7071752369554196, 3.999843853973347); y = lfilter(b, a, x, axis=0); b, a = biquad(38.13547087602444, .5003270373238773); y = lfilter(b, a, y, axis=0)
    n = int(.4 * SR); h = n // 4; e = np.cumsum(np.vstack([np.zeros((1, 2)), y ** 2]), axis=0); st = np.arange(0, max(1, len(y) - n), h)
    z = ((e[np.minimum(st + n, len(y))] - e[st]) / n).sum(axis=1); l = -.691 + 10 * np.log10(z + 1e-12); g = z[l > -70]
    if not len(g): return -99
    r = -.691 + 10 * np.log10(g.mean()) - 10; g = z[(l > -70) & (l > r)]; return -.691 + 10 * np.log10(g.mean())


def midi(s, p, passes, total):
    """一個聲部排成 MIDI。passes 是每一遍的起點（拍）與要彈到第幾拍"""
    ch = 9 if p.k.get('drum') else 0; ev = []; add = lambda t, o, m: ev.append((max(0, int(round(t * PPQ))), o, m)); _, rv, cho = ROLE[p.role]
    add(0, 0, mido.Message('control_change', channel=ch, control=0, value=p.bank if ch == 0 else 0)); add(0, 1, mido.Message('program_change', channel=ch, program=p.prog))
    for c, v in ((7, 100), (10, int(64 + p.pan * 1.27)), (91, p.k.get('rev', rv)), (93, p.k.get('cho', cho)), (11, 110)): add(0, 2, mido.Message('control_change', channel=ch, control=c, value=v))
    for off, lo, hi in passes:
        N = sorted([n for n in p.n if lo <= n[0] < hi], key=lambda n: n[0]); last = {}
        for n in N:
            if n[2] in last and last[n[2]][0] + last[n[2]][1] > n[0] - .01: last[n[2]][1] = max(.02, n[0] - last[n[2]][0] - .015)
            last[n[2]] = n = list(n); n.append(off); ev_n.append(n) if (ev_n := p.__dict__.setdefault('_o', [])) is not None else 0
        for c, t, v in p.cc:
            if lo <= t < hi: add(off + t, 3, mido.Message('control_change', channel=ch, control=c, value=int(v)))
        for t, v in p.pb:
            if lo <= t < hi: add(off + t, 3, mido.Message('pitchwheel', channel=ch, pitch=int(max(-8192, min(8191, v * 4096)))))
    for t, d, k, v, off in p.__dict__.pop('_o', []): add(off + t, 5, mido.Message('note_on', channel=ch, note=k, velocity=v)); add(off + t + d, 4, mido.Message('note_off', channel=ch, note=k, velocity=0))
    add(total, 9, mido.Message('control_change', channel=ch, control=7, value=100)); ev.sort(key=lambda e: (e[0], e[1]))
    f = mido.MidiFile(ticks_per_beat=PPQ); tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); now = 0
    for t, _, m in ev: tr.append(m.copy(time=t - now)); now = t
    return f


def play(sf, f, n):
    with tempfile.TemporaryDirectory() as d:
        f.save(d + '/a.mid'); open(d + '/a.cfg', 'w').write('interp 7\n')  # 取樣內插用最高品質
        subprocess.run(['fluidsynth', '-niq', '-g', '0.35', '-r', str(SR), '-o', 'synth.midi-bank-select=gs', '-o', 'synth.reverb.room-size=0.42', '-o', 'synth.reverb.damp=0.35', '-o', 'synth.reverb.width=0.9', '-o', 'synth.reverb.level=0.55', '-o', 'synth.chorus.level=1.2', '-f', d + '/a.cfg',
                        '-T', 'wav', '-O', 'float', '-F', d + '/a.wav', sf, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x = wavfile.read(d + '/a.wav')[1].astype(np.float32)
    return x[:n] if len(x) >= n else np.vstack([x, np.zeros((n - len(x), 2), np.float32)])


# 會一直響的簧片、弓弦、銅管、電子音色；高頻太多聽起來就是持續的吱吱聲，所以標準比彈撥樂器嚴
LONG = {*range(16, 24), *range(40, 45), *range(48, 72), *range(80, 96), 109, 110, 111}


def shelf(x, f0, g):
    """把 f0 以上的高頻整片升降 g dB"""
    A = 10 ** (g / 40); w = 2 * np.pi * f0 / SR; c = np.cos(w); q = np.sin(w) / 2 * np.sqrt(2) * 2 * np.sqrt(A)
    b = [A * (A + 1 + (A - 1) * c + q), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - q)]; a = [A + 1 - (A - 1) * c + q, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - q]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


def soften(x, p):
    """每個聲部先修掉刺耳的高頻：鈸和沙鈴切掉 8.5 kHz 以上，其他樂器的高頻（5 kHz 以上）占比太高就往下壓"""
    if p.role in ('hats', 'cym'): return sosfilt(butter(2, 8500, fs=SR, output='sos'), x, axis=0)
    if p.k.get('drum'): return shelf(x, 6000, -4)
    P = np.abs(np.fft.rfft(x.mean(axis=1))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); r = 10 * np.log10(P[f >= 5000].sum() / (P.sum() + 1e-12) + 1e-9); lim, most = (-25, -11) if p.prog in LONG else (-20, -7)
    return shelf(x, 4200, max(most, lim - r)) if r > lim else x


# 音色平衡：量出各頻段的比例，往這條目標曲線靠近，讓每首歌接起來亮度差不多。2 kHz 以上只減不加，免得把雜音推上來
TONE = [(35, -17), (110, -7), (320, -7), (1000, -4.5), (3200, -12), (7700, -24)]; EDGE = [20, 60, 200, 500, 2000, 5000, 12000]


def tone(x):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); P = (np.abs(X) ** 2).sum(axis=1); T = P.sum(); g = []
    for (c, t), a, b in zip(TONE, EDGE, EDGE[1:]): g.append(np.clip((t - 10 * np.log10(P[(f >= a) & (f < b)].sum() / T + 1e-9)) * .5, *((-4, 4) if c < 2000 else (-6, 0))))
    k = np.interp(np.log(np.maximum(f, 1)), np.log([c for c, _ in TONE]), g); return np.fft.irfft(X * 10 ** (k / 20)[:, None], len(x), axis=0)


def master(x, target):
    x = sosfilt(butter(2, 46, 'hp', fs=SR, output='sos'), x, axis=0); x = sosfilt(butter(6, 15000, fs=SR, output='sos'), x, axis=0); x = x * 10 ** ((target - lufs(x)) / 20)
    # 限制器：先看 3 毫秒，超過上限就平順地壓低
    c = 10 ** (-1.5 / 20); pk = np.abs(x).max(axis=1); w = int(.003 * SR); from_ = np.lib.stride_tricks.sliding_window_view(np.pad(pk, (0, w - 1)), w).max(axis=1); g = np.minimum(1, c / np.maximum(from_, 1e-9))
    a = np.exp(-1 / (.08 * SR)); r = np.empty_like(g); q = 1.
    for i in range(len(g)): q = min(g[i], a * q + (1 - a)); r[i] = q
    k = np.hanning(w); k /= k.sum(); r = np.convolve(r, k, 'same'); return x * np.minimum(r, 1)[:, None], float((r < .98).mean())


def mix(s, sf, target=-17, once=False):
    bt = 60 / s.bpm; I = s.intro; L = s.len; tail = M0 + .6
    if once: passes = [(0, -1e9, 1e9)]; total = L + 3 / bt; n = int((L * bt + 2.2) * SR)
    elif I: passes = [(I, -1e9, 1e9), (I + L, -.2, tail / bt + 2)]; total = I + L + tail / bt; n = int(((I + L) * bt + tail) * SR)
    else: passes = [(0, -.0, 1e9), (L, -.2, 1e9), (2 * L, -.2, tail / bt + 2)]; total = 2 * L + tail / bt; n = int((2 * L * bt + tail) * SR)
    out = np.zeros((n, 2), np.float32); info = {}
    for p in s.parts.values():
        x = soften(play(sf, midi(s, p, passes, total), n), p); l = lufs(x); g = ROLE[p.role][0] + p.k.get('g', 0) - l; out += x * 10 ** (g / 20); info[p.name] = (round(l, 1), round(g, 1))
    if once: y, lim = master(out, target); f = int(.5 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]; return y, 0, 0, info, lim
    y, lim = master(tone(out), target)
    if not I: y = y[int(round(L * bt * SR)):]
    a = I * bt + M0; b = a + L * bt; ia, ib = int(round(a * SR)), int(round(b * SR))  # 循環點；接縫前 0.28 到 0.08 秒交叉淡入循環起點前的聲音
    q0, q1, q2 = int(.28 * SR), int(.08 * SR), int(.12 * SR); w = np.ones(q0 + q2); w[:q0 - q1] = .5 - .5 * np.cos(np.linspace(0, np.pi, q0 - q1)); w = w[:, None]
    y = y[:ib + q2].copy(); y[ib - q0:ib + q2] = y[ib - q0:ib + q2] * (1 - w) + y[ia - q0:ia + q2] * w
    return y, a, a + (ib - ia) / SR, info, lim


def pack(key, y, a, b, out, wav=None):
    # 160 kbps。以前用 64 kbps 省流量，5 kHz 以上的壓縮雜音幾乎一直聽得到（吱吱滋滋的聲音）
    with tempfile.TemporaryDirectory() as d:
        y = np.clip(y, -1, 1).astype(np.float32); wavfile.write(d + '/a.wav', SR, y)
        if wav: os.makedirs(wav, exist_ok=True); wavfile.write(f'{wav}/{key}.wav', SR, y)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', '-compression_level', '0', '-map_metadata', '-1', '-id3v2_version', '0', d + '/a.mp3'], check=True)
        m = open(d + '/a.mp3', 'rb').read()
    os.makedirs(out, exist_ok=True); open(f'{out}/{key}.js', 'w').write(f'ZK.tune({json.dumps(key)},{a:.5f},{b:.5f},"{base64.b64encode(m).decode()}");\n'); return len(m)


def one(arg):
    sf, key, wav = arg; st = key in STINGS; s = (STINGS[key] if st else songs.S[key])(); y, a, b, info, lim = mix(s, sf, -15 if st else -17, st); n = pack(key, y, a, b, os.path.join(ROOT, 'music'), wav)
    return key, round(len(y) / SR, 1), n, round(lufs(y), 1), round(lim * 100, 1), info


if __name__ == '__main__':
    from multiprocessing import Pool
    A = sys.argv[1:]; wav = None
    if '--wav' in A: i = A.index('--wav'); wav = A[i + 1]; del A[i:i + 2]
    keys = A[1:] or list(songs.S) + list(STINGS); T = 0
    with Pool(2) as p:
        for k, sec, n, l, lim, info in p.imap_unordered(one, [(A[0], k, wav) for k in keys]): T += n; print(f'{k:8s} {sec:5.1f} 秒 {n/1024:5.0f} KB  {l} LUFS  壓縮 {lim}%  ', ' '.join(f'{a}{b[1]:+.0f}' for a, b in info.items()), flush=True)
    print(f'共 {len(keys)} 個，{T/1048576:.1f} MB')
