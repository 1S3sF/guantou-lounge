"""Render an original 96-second felt-piano ambient loop; no external samples."""
from pathlib import Path
import subprocess
import tempfile
import wave
import numpy as np
import imageio_ffmpeg

SAMPLE_RATE = 32000
DURATION_SECONDS = 96
BAR_SECONDS = 4
RANDOM_SEED = 27


def add_note(track, note, start):
    indices = (int(start * SAMPLE_RATE) + np.arange(len(note))) % len(track)
    np.add.at(track, indices, note)


def make_piano(midi_note, velocity):
    timeline = np.arange(int(7 * SAMPLE_RATE)) / SAMPLE_RATE
    frequency = 440 * 2 ** ((midi_note - 69) / 12)
    voice = np.zeros_like(timeline)
    for harmonic, weight in [(1, 1), (2, .25), (3, .09), (4, .035)]:
        decay = np.exp(-timeline * (.55 + .23 * harmonic))
        voice += weight * decay * np.sin(2 * np.pi * frequency * harmonic * timeline)
    envelope = (1 - np.exp(-timeline * 90)) * np.minimum(1, (7 - timeline) / .5)
    return velocity * voice * envelope


def render_loop():
    track = np.zeros(DURATION_SECONDS * SAMPLE_RATE)
    chords = [(48, 55, 59, 64), (45, 52, 55, 60), (41, 48, 52, 57), (43, 50, 55, 59),
              (48, 55, 60, 64), (45, 52, 59, 64), (41, 48, 55, 60), (43, 50, 57, 62)]
    melodies = [(76, 79, 74), (72, 76, 71), (69, 72, 76), (71, 74, 67),
                (76, 72, 79), (71, 76, 72), (69, 67, 72), (74, 71, 67)]
    rng = np.random.default_rng(RANDOM_SEED)
    for bar in range(24):
        start = bar * BAR_SECONDS
        chord = chords[bar % len(chords)]
        for index, pitch in enumerate(chord):
            add_note(track, make_piano(pitch, .105), start + index * .18)
        for index, pitch in enumerate(melodies[bar % len(melodies)]):
            if bar % 8 == 7 and index == 2:
                continue
            add_note(track, make_piano(pitch, .13 + rng.uniform(-.015, .015)), start + [.6, 2.05, 3.15][index])
        timeline = np.arange(6 * SAMPLE_RATE) / SAMPLE_RATE
        envelope = np.sin(np.pi * np.minimum(timeline / 6, 1)) ** 2
        pad = sum(np.sin(2 * np.pi * (440 * 2 ** ((pitch - 69) / 12)) * timeline) for pitch in chord)
        add_note(track, pad * envelope * .013, start - 1)
    # Circular delay tails preserve continuity across the loop boundary.
    left = track.copy()
    right = track.copy()
    for index in range(1, 23):
        gain = .13 * np.exp(-index / 7)
        left += np.roll(track, int((.11 + index * .081) * SAMPLE_RATE)) * gain
        right += np.roll(track, int((.15 + index * .087) * SAMPLE_RATE)) * gain
    stereo = np.column_stack([left, right])
    return stereo / np.max(np.abs(stereo)) * .72


def main():
    output = Path(__file__).resolve().parents[1] / 'public' / 'audio' / 'leave-a-light.mp3'
    output.parent.mkdir(parents=True, exist_ok=True)
    samples = render_loop()
    with tempfile.TemporaryDirectory() as directory:
        source = Path(directory) / 'ambient.wav'
        with wave.open(str(source), 'wb') as audio_file:
            audio_file.setnchannels(2)
            audio_file.setsampwidth(2)
            audio_file.setframerate(SAMPLE_RATE)
            audio_file.writeframes((samples * 32767).astype('<i2').tobytes())
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-v', 'error', '-i', str(source),
                        '-codec:a', 'libmp3lame', '-b:a', '128k', str(output)], check=True)
    print(f'Rendered {DURATION_SECONDS}s stereo original loop: {output.stat().st_size} bytes')


if __name__ == '__main__':
    main()
