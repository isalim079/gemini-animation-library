from pathlib import Path
import json, shutil
from copy import deepcopy
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import pyloudnorm as pyln

root = Path.cwd()
dest = root.parents[2] / 'output_video' / 'big_brother' / root.name
stems_dir = dest / 'stems'
stems_dir.mkdir(exist_ok=True, parents=True)
orig = Path('assets/audio')
rows = json.load(open(orig / 'voices.json'))

fps = 30
rate = 48000
total = 6480  # 216.0s = 3m 36s

tl = dict(fps=fps, frames=total, shots=[], events=[], voices=[], captions=[], wave=[])

def shot(f, name, action, light):
    if tl['shots']:
        tl['shots'][-1]['out_frame'] = f
    tl['shots'].append(dict(name=name, in_frame=f, out_frame=total, action=action, light=light))

night_room = 'East desk lamp 2700K warm practical right; north window 6300K cool night fill left; ceiling off.'
day_room = 'North window 5600K soft morning daylight left; east desk lamp off; warm floor bounce.'
screen_night = 'Cool-neutral phone screen on hand; warm 2700K rim on right knuckles; cool shadows.'
screen_day = 'Soft daylight on hand and quilt; clean phone display.'
screen_office = 'Neutral office daylight on hand and desk; clean phone display.'
office_light = 'Soft daylight from office window; neutral overhead ceiling panels; short contact shadows.'

# ACT I — OPENING NIGHT (2:14 AM)
shot(0,    'night',         'Find the one warm window in a quiet American brick apartment building.', 'One warm 2700K window against 6300K night.')
shot(120,  'bed',           'Ethan sits on edge of bed at 2:14 AM with smartphone. Establish room and hands.', night_room)
shot(320,  'profile',       'Right side profile, eyes lowered toward phone.', night_room)
shot(458,  'storage',       'Phone displays Storage Full. Finger taps Manage Storage.', screen_night)
shot(538,  'near_e1',       'Ethan exhales quietly: Seriously?', night_room)
shot(608,  'cleanup',       'Ethan deletes five categories of files; Dad stays untouched.', screen_night)
shot(868,  'phone_photo',   'Ethan lands on a smiling photo of his father.', screen_night)
shot(944,  'near_e2',       'Smallest warm smile: Dad...', night_room)
shot(1020, 'pictures',      'Dad contact: Pictures highlighted.', screen_night)
shot(1060, 'messages',      'Dad contact: Messages highlighted.', screen_night)
shot(1094, 'notes',         'Dad contact: Voice notes highlighted.', screen_night)
shot(1138, 'memory_1',      'Saved summer lake portrait of Dad.', 'Warm late-afternoon sunlight in saved photo.')
shot(1200, 'memory_2',      'Saved backyard grill photo of Dad.', 'Warm golden summer evening light in saved photo.')
shot(1254, 'memory_3',      'Saved fishing boat photo of Dad and young Ethan.', 'Warm afternoon lake light in saved photo.')
shot(1308, 'near_hesitate', 'Ethan hesitates; drawn blink.', night_room)
shot(1392, 'hover_delete',  'Thumb hovers over Delete, pulls back, approaches again; accidentally triggers Voicemail.', screen_night)
shot(1554, 'play_vm',       'Voicemail waveform plays Dad voice.', screen_night)
shot(1612, 'freeze',        'Ethan freezes completely as Dad finishes speaking. Hold 1s in silence.', night_room)
shot(1676, 'listen',        'Close-up on Ethan; tear forms and catches the light.', night_room)
shot(1756, 'tear_drop',     'A single tear lands on the phone screen.', screen_night)
shot(1814, 'cant',          'Ethan whispers: I cant. Soft sniff, hold.', night_room)
shot(1898, 'cancel',        'Finger taps Cancel on Delete sheet; Dad contact remains.', screen_night)
shot(1988, 'chest',         'Ethan closes eyes and holds phone to his chest. Slow pull-back, fade to black.', night_room)

# TITLE SEQUENCE
shot(2144, 'title',         'Dad voicemail waveform resolves into gold rule under DAD’S NUMBER.', 'Graphic on near-black #050709.')

# ACT II — MORNING & AMERICAN COMMUTE
shot(2310, 'day_ext',       'Same American brick apartment building in soft morning sunlight.', 'Low golden morning sun from left, cool sky fill.')
shot(2394, 'wake',          'Ethan wakes in morning daylight, looks toward phone on bedside table.', day_room)
shot(2472, 'wake_check',    'Phone in morning light: Dad contact still there.', screen_day)
shot(2536, 'wake_smile',    'Small quiet morning smile on pillow.', day_room)
shot(2606, 'feet',          'Both bare feet plant on the oak floor beside bed.', 'Morning window stripes across floor.')
shot(2678, 'bathroom',      'Hallway view of running bathroom faucet.', 'Soft morning daylight and warm bathroom fixture.')
shot(2758, 'crosswalk',     'Ethan waits at an ordinary American residential crosswalk.', 'Crisp low morning sun from left, long shadows right.')
shot(2856, 'bus',           'Ethan rides an American city transit bus looking out the window.', 'Bright daylight from bus window left.')

# ACT III — WORK SUCCESS
shot(2970, 'office_sup',    'Supervisor compliments Ethan at his desk.', office_light)
shot(3042, 'office_e',      'Ethan smiles modestly: Thanks.', office_light)
shot(3106, 'office_desk',   'Alone at desk, Ethan picks up his phone.', office_light)
shot(3172, 'office_phone',  'Dad contact: finger approaches Call button, stops and withdraws.', screen_office)
shot(3290, 'office_liked',  'Ethan quietly says: You wouldve liked this.', office_light)

# ACT IV — JOB INTERVIEW & REJECTION
shot(3386, 'lobby',         'Ethan waits in a quiet corporate lobby, takes a steady breath.', 'Soft afternoon daylight from tall left windows.')
shot(3476, 'int_q1',        'Interviewer asks about Ethans recent work.', office_light)
shot(3558, 'int_a1',        'Ethan answers calmly about small projects and development tasks.', office_light)
shot(3714, 'int_q2',        'Interviewer asks about Ethans biggest strength.', office_light)
shot(3794, 'int_a2',        'Ethan answers: I learn quickly, and I like figuring things out.', office_light)
shot(3928, 'int_q3',        'Interviewer thanks him: Well be in touch.', office_light)
shot(4012, 'int_a3',        'Ethan thanks him: Thank you for your time.', office_light)
shot(4088, 'exit',          'Ethan stands outside the office building in late afternoon sun, hopeful.', 'Low warm afternoon sun from right.')
shot(4178, 'rejection',     'Blue-hour bedroom; phone vibrates in Ethans hand.', 'Fading blue dusk left; warm 2700K desk lamp right.')
shot(4262, 'mail',          'Email on phone: Weve decided to move forward with another candidate.', screen_night)
shot(4390, 'jaw',           'Profile close-up: jaw tight, composed disappointment.', night_room)
shot(4478, 'loss_phone',    'Dad contact: finger approaches Call button, stops and withdraws.', screen_night)
shot(4602, 'advice',        'Ethan quietly says: I couldve used your advice.', night_room)
shot(4712, 'chair',         'Quiet hold on the empty desk chair under the warm lamp.', night_room)

# ACT V — MOTHER'S CALL (WEEKEND MORNING)
shot(4812, 'mom_ring',      'Incoming call from Mom; finger taps Accept.', screen_day)
shot(4908, 'mom_wide',      'Ethan sits on bed in weekend morning light talking with Mom.', day_room)
shot(5094, 'mom_ask',       'Mom grows quieter and asks: You still keep his number?', day_room)
shot(5200, 'mom_dad',       'Ethan looks at Dad contact while Mom stays on speaker.', screen_day)
shot(5274, 'mom_close',     'Ethan answers: It feels like home is still one tap away. Silence.', day_room)
shot(5434, 'mom_smile',     'Mom says softly: Then keep home. Ethan smiles: Okay, Mom.', day_room)

# ACT VI — FINAL NIGHT & EPILOGUE
shot(5608, 'open_edit',     'Night: Ethan opens Dad contact and taps Edit.', screen_night)
shot(5672, 'edit_name',     'Ethan edits Dad to Dad — Home and adds a small house icon.', screen_night)
shot(5832, 'home_smile',    'Ethan looks at the name with a peaceful smile: Home.', night_room)
shot(5912, 'save_home',     'Ethan taps Save; contact confirms Dad — Home.', screen_night)
shot(6002, 'rest',          'Ethan lies down beside the glowing phone and closes his eyes.', night_room)
shot(6138, 'pillow',        'Overhead bedside phone reading Dad — Home. Final narration and fade to black.', night_room)

tracks = {k: np.zeros((total * 1600, 2), dtype='f') for k in ('Narration', 'Dialogue', 'Foley_SFX', 'Music', 'Ambience')}

def read(k):
    f = next(orig.glob(k + '.*'))
    x, sr = sf.read(f, always_2d=True, dtype='float32')
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    return signal.resample_poly(x, rate, sr, axis=0) if sr != rate else x

def fade(x, attack, release):
    for v, d in ((x, attack), (x[::-1], release)):
        n = min(len(x) // 2, round(rate * d))
        if n:
            v[:n] *= np.sin(np.linspace(0, np.pi / 2, n))[:, None] ** 2
    return x

def put(name, x, f, pan=0.0):
    i = round(f * 1600)
    if i >= len(tracks[name]):
        return
    n = min(len(x), len(tracks[name]) - i)
    if n <= 0:
        return
    tracks[name][i:i + n] += x[:n] * np.sqrt([1 - pan, 1 + pan])

def filt(x, cut, mode='lowpass'):
    return signal.sosfilt(signal.butter(2, cut, fs=rate, btype=mode, output='sos'), x, axis=0).astype('f')

meter = pyln.Meter(rate)

# Voice placement: (id, start_frame, word_group_splits)
voice_plan = [
    ('N1',  42,   [3, 7]),
    ('N2',  183,  [2, 6]),
    ('N3',  324,  [5, 10]),
    ('E1',  556,  []),
    ('E2',  962,  []),
    ('N4',  1028, [1, 2]),
    ('N5',  1148, [5, 9]),
    ('E3',  1446, []),
    ('D1',  1536, [3]),
    ('E4',  1828, []),
    ('S1',  2990, []),
    ('E5',  3054, []),
    ('E6',  3304, []),
    ('I1',  3490, [4]),
    ('E7',  3568, [6]),
    ('I2',  3724, [4]),
    ('E8',  3804, [3]),
    ('I3',  3936, [4]),
    ('E9',  4020, []),
    ('E10', 4616, []),
    ('M1',  4920, []),
    ('E11', 4954, []),
    ('M2',  4988, []),
    ('E12', 5032, []),
    ('M3',  5118, []),
    ('E13', 5298, [5]),
    ('M4',  5452, []),
    ('E14', 5528, []),
    ('E15', 5854, []),
    ('N6',  6156, [4]),
    ('N7',  6269, [4]),
]

for k, f, splits in voice_plan:
    v = deepcopy(rows[k])
    v['frame'] = f
    tl['voices'].append(v)
    words = v['words']
    prev = 0
    for stop in splits + [len(words)]:
        grp = [[s, round(a + f / 30, 3), round(b + f / 30, 3)] for s, a, b in words[prev:stop]]
        if grp:
            tl['captions'].append(grp)
        prev = stop
    x = read(v['take'])
    fade(x, 0.005, 0.034)
    if k == 'D1':
        x = filt(filt(x, 195, 'highpass'), 4850)
        power = [np.mean(c ** 2) ** 0.5 for c in np.array_split(x[round(0.09 * rate):round(3.171 * rate)], 88)]
        tl['wave'] = [round(float(val / max(power)) ** 0.55, 3) for val in power]
    elif k.startswith('M'):
        # Mother over speakerphone / handset
        x = filt(filt(x, 220, 'highpass'), 4600)
    else:
        x = filt(x, 14400)

    target_lufs = -18.8 if k.startswith('N') else (-20.0 if k == 'D1' else -20.5 if k.startswith('M') else -19.8)
    loud = meter.integrated_loudness(x)
    if np.isfinite(loud):
        x *= 10 ** ((target_lufs - loud) / 20)
    stem = 'Narration' if k.startswith('N') else 'Dialogue'
    pan = -0.06 if (k == 'D1' or k.startswith('M')) else (-0.08 if k in ('S1', 'I1', 'I2', 'I3') else 0.02)
    put(stem, x, f, pan)
    # Subtle natural room early reflections
    for lag, g, rpan in [(0.021, 0.032, -0.28), (0.043, 0.022, 0.30), (0.076, 0.010, 0.08)]:
        put(stem, filt(x, 2400) * g, f + lag * 30, rpan)

def sound(stem, k, f, seek, dur, db, pan=0.0, cut=11000, hp=60, attack=0.01, release=0.1, tag=None, pitch_num=1, pitch_den=1):
    raw = read(k)
    s0 = round(seek * rate)
    s1 = min(len(raw), round((seek + dur) * rate))
    x = raw[s0:s1].copy()
    if len(x) < 16:
        return
    if pitch_num != pitch_den:
        x = signal.resample_poly(x, pitch_num, pitch_den, axis=0)
    x = filt(filt(x, hp, 'highpass'), cut)
    x = fade(x, attack, release)
    peak = float(abs(x).max())
    if peak < 1e-9:
        return
    x *= 10 ** (db / 20) / peak
    put(stem, x, f, pan)
    nz = np.flatnonzero(abs(x).max(1) > 0.1 * abs(x).max())
    onset = float(nz[0]) / 48.0 if len(nz) else 0.0
    tl['events'].append(dict(frame=f, action=tag or k, stem=stem, source=k, onset_ms=round(onset, 2), sample=1600 * f))

def tile_bed(stem, k, f_start, f_end, db, pan=0.0, cut=6500, hp=60, seek=0.05, seg_dur=9.2, tag=None):
    cur = f_start
    idx = 0
    while cur < f_end:
        rem = (f_end - cur) / 30.0
        d = min(seg_dur, rem + 0.6) if cur + round(seg_dur * 30) < f_end else rem
        if d < 0.25:
            break
        sound(stem, k, cur, seek, d, db, pan, cut, hp, attack=0.55 if idx else 0.7, release=0.75, tag=f'{tag or k} #{idx+1}')
        cur += round((seg_dur - 0.65) * 30)
        idx += 1

# === AMBIENCE ===
# Act I Night (0..2144)
sound('Ambience', 'street', 0, 8.37, 4.4, -29, -0.10, 5900, 60, 0.16, 0.85, tag='Night exterior street')
tile_bed('Ambience', 'street', 110, 2135, -37, -0.26, 1050, 60, seek=20.0, seg_dur=18.0, tag='Night window street')
tile_bed('Ambience', 'room', 110, 2135, -31, 0.14, 6500, 60, seek=0.05, seg_dur=9.5, tag='Night room tone')

# Act II Morning & Commute (2310..2970)
sound('Ambience', 'bird', 2310, 4.0, 15.2, -31, -0.18, 7200, 120, 0.6, 1.0, tag='Morning birds exterior/room')
sound('Ambience', 'street', 2310, 40.0, 15.0, -35, 0.15, 2200, 60, 0.6, 1.0, tag='Morning distant street')
tile_bed('Ambience', 'room', 2394, 2758, -32, 0.10, 6500, 60, seek=0.05, seg_dur=9.0, tag='Morning room tone')
sound('Ambience', 'street', 2758, 52.0, 3.6, -24, 0.0, 6800, 80, 0.25, 0.45, tag='Crosswalk traffic')
sound('Ambience', 'car', 2780, 1.2, 2.8, -28, -0.22, 4200, 60, 0.3, 0.5, tag='Passing car')
sound('Ambience', 'car', 2856, 0.5, 4.0, -25, 0.0, 1800, 45, 0.25, 0.45, tag='City bus engine')

# Act III Office (2970..3386)
tile_bed('Ambience', 'fan', 2970, 3386, -34, 0.0, 2600, 80, seek=2.0, seg_dur=14.0, tag='Office HVAC bed')
tile_bed('Ambience', 'room', 2970, 3386, -32, -0.1, 5500, 60, seek=0.05, seg_dur=9.0, tag='Office room tone')

# Act IV Interview & Rejection (3386..4812)
tile_bed('Ambience', 'room', 3386, 4088, -33, 0.05, 5200, 60, seek=0.05, seg_dur=9.5, tag='Interview room tone')
tile_bed('Ambience', 'fan', 3386, 4088, -36, 0.0, 2200, 80, seek=6.0, seg_dur=14.0, tag='Interview HVAC')
sound('Ambience', 'street', 4088, 62.0, 3.2, -26, 0.12, 6200, 70, 0.2, 0.4, tag='Afternoon street exit')
tile_bed('Ambience', 'room', 4178, 4812, -31, 0.14, 6500, 60, seek=0.05, seg_dur=9.5, tag='Evening room tone')
tile_bed('Ambience', 'street', 4178, 4812, -37, -0.25, 1100, 60, seek=14.0, seg_dur=15.0, tag='Evening window street')

# Act V Weekend Morning (4812..5608)
sound('Ambience', 'bird', 4812, 24.0, 26.8, -33, -0.20, 6800, 140, 0.6, 1.0, tag='Weekend morning birds')
tile_bed('Ambience', 'room', 4812, 5608, -32, 0.12, 6500, 60, seek=0.05, seg_dur=9.5, tag='Weekend room tone')

# Act VI Final Night (5608..6480)
tile_bed('Ambience', 'room', 5608, 6470, -31, 0.14, 6500, 60, seek=0.05, seg_dur=9.5, tag='Final night room tone')
tile_bed('Ambience', 'street', 5608, 6470, -37, -0.25, 1050, 60, seek=28.0, seg_dur=16.0, tag='Final night window street')

# === FOLEY & SFX ===
# Act I
sound('Foley_SFX', 'pick', 514, 0.738, 0.165, -27, -0.04, 5300, 60, 0.001, 0.05, tag='Tap Manage Storage')
sound('Foley_SFX', 'breath', 540, 0.011, 0.72, -28, 0.05, 6500, 80, 0.02, 0.18, tag='Tired exhale')
for idx, tf in enumerate([638, 686, 734, 782, 830]):
    sound('Foley_SFX', 'tap', tf, 0.4 + idx * 0.6, 0.14, -27, -0.03, 5200, 80, 0.002, 0.04, tag=f'Cleanup tap {idx+1}')
sound('Foley_SFX', 'pick', 1536, 0.738, 0.165, -26, -0.04, 5300, 60, 0.001, 0.05, tag='Accidental voicemail tap')
sound('Foley_SFX', 'breath', 1695, 0.011, 0.77, -27, 0.08, 7000, 80, 0.015, 0.19, tag='Quiet breath on tear')
sound('Foley_SFX', 'sniff', 1860, 0.25, 0.55, -29, 0.06, 5400, 120, 0.02, 0.14, tag='Soft sniff')
sound('Foley_SFX', 'pick', 1938, 0.738, 0.165, -27, -0.04, 5300, 60, 0.001, 0.05, tag='Tap Cancel')
sound('Foley_SFX', 'cloth', 2004, 0.4, 0.9, -30, 0.04, 4200, 100, 0.04, 0.25, tag='Phone to chest cloth')
sound('Foley_SFX', 'breath', 2045, 0.011, 0.82, -28, 0.05, 6200, 80, 0.03, 0.22, tag='Long breath')

# Act II
sound('Foley_SFX', 'cloth', 2415, 1.2, 0.85, -30, 0.05, 4200, 100, 0.05, 0.25, tag='Morning sheet rustle')
sound('Foley_SFX', 'cloth', 2615, 2.0, 0.65, -31, 0.05, 4000, 100, 0.04, 0.2, tag='Getting out of bed')
sound('Foley_SFX', 'step0', 2642, 0.0, 0.11, -28, -0.08, 3600, 60, 0.002, 0.03, tag='Step 1')
sound('Foley_SFX', 'step1', 2662, 0.0, 0.11, -28, 0.08, 3600, 60, 0.002, 0.03, tag='Step 2')
sound('Foley_SFX', 'step2', 2682, 0.0, 0.11, -29, -0.06, 3400, 60, 0.002, 0.03, tag='Step 3')
sound('Foley_SFX', 'step3', 2700, 0.0, 0.11, -29, 0.06, 3400, 60, 0.002, 0.03, tag='Step 4')
sound('Foley_SFX', 'water', 2694, 1.0, 2.05, -27, 0.06, 6200, 160, 0.18, 0.35, tag='Bathroom faucet water')
sound('Foley_SFX', 'water', 2858, 5.2, 0.75, -29, -0.15, 4800, 900, 0.04, 0.22, tag='Bus brake hiss')
sound('Foley_SFX', 'turn', 2912, 0.5, 1.5, -31, -0.1, 4600, 220, 0.02, 0.12, tag='Bus turn signal')

# Act III
sound('Foley_SFX', 'cloth', 3120, 3.1, 0.55, -32, 0.05, 4000, 100, 0.03, 0.18, tag='Pick up phone at desk')
sound('Foley_SFX', 'breath', 3352, 0.011, 0.70, -29, 0.05, 6000, 80, 0.02, 0.18, tag='Office quiet exhale')

# Act IV
sound('Foley_SFX', 'cloth', 3408, 0.8, 0.70, -31, 0.0, 4200, 100, 0.04, 0.20, tag='Straighten shirt')
sound('Foley_SFX', 'breath', 3426, 0.011, 0.75, -28, 0.0, 6400, 80, 0.02, 0.18, tag='Pre-interview breath')
sound('Foley_SFX', 'door', 4096, 0.35, 0.85, -28, -0.12, 4800, 80, 0.01, 0.15, tag='Office exit door')
sound('Foley_SFX', 'buzz', 4206, 0.1, 0.65, -24, 0.04, 2600, 90, 0.01, 0.08, tag='Phone vibration email')
sound('Foley_SFX', 'breath', 4668, 0.011, 0.75, -28, 0.05, 6200, 80, 0.02, 0.18, tag='Quiet breath after advice')

# Act V
sound('Foley_SFX', 'ring', 4818, 0.0, 0.29, -24, 0.0, 6500, 160, 0.005, 0.04, tag='Mom incoming ring 1')
sound('Foley_SFX', 'ring', 4852, 0.0, 0.29, -24, 0.0, 6500, 160, 0.005, 0.04, tag='Mom incoming ring 2')
sound('Foley_SFX', 'pick', 4882, 0.738, 0.165, -26, -0.02, 5300, 60, 0.001, 0.05, tag='Tap Accept Mom call')
sound('Foley_SFX', 'breath', 5384, 0.011, 0.75, -28, 0.04, 6200, 80, 0.02, 0.18, tag='Quiet breath after away')

# Act VI
sound('Foley_SFX', 'pick', 5646, 0.738, 0.165, -27, -0.02, 5300, 60, 0.001, 0.05, tag='Tap Edit contact')
for idx, tf in enumerate([5698, 5718, 5736, 5754, 5772, 5796]):
    sound('Foley_SFX', 'tap', tf, 0.2 + idx * 0.5, 0.11, -28, -0.02, 5400, 90, 0.002, 0.03, tag=f'Edit keystroke {idx+1}')
sound('Foley_SFX', 'pick', 5942, 0.738, 0.165, -26, -0.02, 5300, 60, 0.001, 0.05, tag='Tap Save Dad — Home')
sound('Foley_SFX', 'cloth', 6018, 1.5, 0.95, -30, 0.04, 4200, 100, 0.05, 0.25, tag='Pillow settle')
sound('Foley_SFX', 'breath', 6068, 0.011, 0.80, -29, 0.04, 6000, 80, 0.03, 0.22, tag='Peaceful breath')

# === MUSIC (Restrained; strictly out of voicemail, "I can't.", and "Then keep home.") ===
sound('Music', 'resolve', 0,    0.0, 15.05, -23.5, 0.0, 6200, 60, 0.04, 1.4, tag='Opening piano')
sound('Music', 'note',    2156, 0.0, 5.20,  -15.5, 0.0, 6800, 60, 0.02, 1.1, tag='Title single piano note')
sound('Music', 'resolve', 6342, 0.0, 4.45,  -12.5, 0.0, 7100, 60, 0.12, 0.9, tag='Final piano resolution')

# Master leveling to -14.0 LUFS with smooth peak protection (<= -1.5 dBTP)
m = sum(tracks.values())
peak = maximum_filter1d(abs(m).max(1), size=551)
gain = 1.0
for _ in range(12):
    env = uniform_filter1d(np.minimum(gain, 0.72 / (peak + 1e-9)), size=501)
    mixed = m * env[:, None]
    err = -14.0 - meter.integrated_loudness(mixed)
    if abs(err) < 0.015:
        break
    gain *= 10 ** (err / 20)

print(f'Master LUFS: {meter.integrated_loudness(mixed):.2f}, peak: {abs(mixed).max():.4f} ({20*np.log10(max(1e-9, abs(mixed).max())):.2f} dBFS)')
for k, x in tracks.items():
    sf.write(stems_dir / (k + '.wav'), x * env[:, None], rate, subtype='PCM_24')
sf.write(dest / 'Mix.wav', mixed, rate, subtype='PCM_24')

tl['events'].sort(key=lambda e: e['frame'])
Path('timeline.json').write_text(json.dumps(tl, indent=1))
print(f'Shots: {len(tl["shots"])}, Voices: {len(tl["voices"])}, Captions: {len(tl["captions"])}, Events: {len(tl["events"])}')

# Full HH:MM:SS.mmm / HH:MM:SS,mmm formatter (generalized beyond 60s!)
def stamp(sec, ch):
    ms = round(sec * 1000)
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f'{h:02d}:{m:02d}:{s:02d}{ch}{ms:03d}'

for ext, ch in [('vtt', '.'), ('srt', ',')]:
    s = 'WEBVTT\n\n' if ext == 'vtt' else ''
    for i, group in enumerate(tl['captions'], 1):
        s += f'{i}\n{stamp(group[0][1], ch)} --> {stamp(group[-1][2], ch)}\n' + ' '.join(w[0] for w in group) + '\n\n'
    path = Path('captions') / ('Dads_Number.en-US.' + ext)
    path.write_text(s, encoding='utf-8')
    shutil.copy(path, dest)
