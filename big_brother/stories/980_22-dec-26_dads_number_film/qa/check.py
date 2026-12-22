from pathlib import Path
import json, hashlib, subprocess as sp
import numpy as np
import soundfile as sf

base = Path.cwd()
dest = base.parents[2] / 'output_video' / 'big_brother' / base.name
tl = json.loads(Path('timeline.json').read_text())

masters = {}
audio_hashes = {}

for name in ['Dads_Number_4K.mp4', 'Dads_Number_4K_open.mp4', 'Dads_Number_1080p.mp4', 'Dads_Number_1080p_open.mp4']:
    p = dest / name
    assert p.exists(), f'Missing {p}'
    probe = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(p)]))
    # Full decode check
    sp.check_call(['ffmpeg', '-v', 'error', '-xerror', '-i', str(p), '-f', 'null', '-'])
    # Loudness via ebur128
    ebur = sp.check_output(['ffmpeg', '-hide_banner', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'], stderr=sp.STDOUT).decode()
    lufs = peak = lra = None
    for line in ebur.splitlines():
        s = line.strip()
        if s.startswith('I:') and 'LUFS' in s:
            lufs = float(s.split()[1])
        elif s.startswith('Peak:') and 'dBFS' in s:
            peak = float(s.split()[1])
        elif s.startswith('LRA:') and 'LU' in s:
            lra = float(s.split()[1])
    # Audio hash
    pcm = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-vn', '-f', 's16le', '-ac', '2', '-ar', '48000', '-'])
    ah = hashlib.sha256(pcm).hexdigest()
    audio_hashes[name] = ah

    vstream = next(s for s in probe['streams'] if s['codec_type'] == 'video')
    astream = next(s for s in probe['streams'] if s['codec_type'] == 'audio')
    masters[name] = dict(
        path=str(p),
        sha256=hashlib.sha256(p.read_bytes()).hexdigest(),
        format=probe['format'],
        video=dict(width=vstream['width'], height=vstream['height'], nb_frames=int(vstream['nb_frames']),
                   r_frame_rate=vstream['r_frame_rate'], pix_fmt=vstream['pix_fmt'], codec=vstream['codec_name']),
        audio=dict(codec=astream['codec_name'], sample_rate=int(astream['sample_rate']), channels=int(astream['channels'])),
        lufs=lufs, true_peak_dbtp=peak, lra_lu=lra, audio_pcm_sha256=ah
    )
    print(f'{name}: {vstream["width"]}x{vstream["height"]} {vstream["nb_frames"]}f LUFS={lufs} peak={peak}')

# Verify stem sum matches Mix.wav
mix, sr = sf.read(dest / 'Mix.wav', dtype='float64')
stem_sum = np.zeros_like(mix)
for sname in ('Narration', 'Dialogue', 'Foley_SFX', 'Music', 'Ambience'):
    sx, _ = sf.read(dest / 'stems' / f'{sname}.wav', dtype='float64')
    stem_sum += sx
err = float(np.abs(mix - stem_sum).max())
print('Stem sum max error:', err)
print('Audio hashes match:', len(set(audio_hashes.values())) == 1)

report = dict(
    frames=tl['frames'],
    fps=tl['fps'],
    duration_s=tl['frames'] / tl['fps'],
    stem_sum_peak_error=err,
    audio_tracks_identical=len(set(audio_hashes.values())) == 1,
    masters=masters,
    captions=dict(
        srt=str(dest / 'Dads_Number.en-US.srt'),
        vtt=str(dest / 'Dads_Number.en-US.vtt'),
        cue_count=len(tl['captions'])
    )
)
Path('qa/decode.json').write_text(json.dumps(report, indent=2))
