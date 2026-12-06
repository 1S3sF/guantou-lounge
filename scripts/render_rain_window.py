"""ReelForge: one continuous 12-second, 3-bar rain-window scene at 60 BPM."""
import os
import sys
from pathlib import Path

SKILL_PATH = Path(os.environ.get('REELFORGE_HOME', Path.home() / '.codex/skills/reelforge'))
sys.path.insert(0, str(SKILL_PATH))
from reelforge import Project, Scene

ROOT_PATH = Path(__file__).resolve().parents[1]
LOOP_SECONDS = 12


class RainWindow(Scene):
    post = dict(bloom=.35, threshold=1., grain=.008, vignette=.25, ca=0., exposure=1.15)

    def setup(self, engine):
        self.shader = (ROOT_PATH / 'scripts/scene_assets/rain-window.glsl').read_text(encoding='utf-8')

    def render(self, engine, seconds, framebuffer):
        engine.fs(self.shader, framebuffer, {'uTime': seconds % LOOP_SECONDS}, clear=(0, 0, 0, 1))


project = Project('rain_window', size=(1280, 720), fps=30, duration=LOOP_SECONDS,
                  bpm=60, subframes=2, loop=True,
                  out_dir=str(ROOT_PATH / 'runtime_logs/rain_window'))
project.add(RainWindow(), 0, LOOP_SECONDS)
project.music_file(str(ROOT_PATH / 'public/audio/leave-a-light.mp3'), bpm_hint=60)

if __name__ == '__main__':
    project.cli()
