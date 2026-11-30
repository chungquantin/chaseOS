#!/usr/bin/env python3
"""Low-poly landscape film: one scene per spec, 1920x1080, PS1 look.

    python3 .agents/film/build.py <scene>.lowpoly.json [--snap 1.0,2.0,4.0]

Each spec picks its own template (an HTML file next to the spec). The VO file
listed in the spec is baked into the final mp4; the render runs for its length.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT  = HERE.parents[0] / 'kit'
sys.path.insert(0, str(KIT))
import anim  # reuse helpers

W, H, FPS = 1920, 1080, 30


def check_setup():
    anim.check_setup(three=True)


def ffprobe_dur(p):
    return anim.duration(p)


def prepare(template, spec, dur, vo_path, work):
    if work.exists(): shutil.rmtree(work)
    work.mkdir(parents=True)
    html = Path(template).read_text()
    data = json.dumps(spec, ensure_ascii=False).replace('</', '<\\/')
    (work / 'index.html').write_text(
        html.replace('__SPEC__', data).replace('__DURATION__', f'{dur:.3f}')
    )
    for f in (KIT / 'fonts').glob('*.woff2'):
        anim.link(f, work / 'fonts' / f.name)
    anim.link(KIT / 'vendor' / 'gsap.min.js', work / 'vendor' / 'gsap.min.js')
    t = KIT / 'node_modules' / 'three'
    anim.link(t / 'build' / 'three.module.js', work / 'vendor' / 'three' / 'three.module.js')
    for rel in ['environments/RoomEnvironment.js']:
        anim.link(t / 'examples' / 'jsm' / rel, work / 'vendor' / 'three' / 'addons' / rel)
    if vo_path is not None and vo_path.exists():
        anim.link(vo_path, work / 'vo.mp3')


def render(work, out):
    out = Path(out)
    if out.exists(): out.unlink()
    silent = work.parent / (out.stem + '.silent.mp4')
    if silent.exists(): silent.unlink()
    print(f'rendering {out.name} (silent, {W}x{H}@{FPS}) ...', flush=True)
    r = anim.hyperframes(
        'render', work, '-o', silent, '--fps', FPS, '-q', 'high',
    )
    if not silent.exists():
        sys.exit(f'render failed:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}')
    print('\n'.join(l.strip() for l in r.stdout.splitlines() if 'rendered in' in l))

    vo = work / 'vo.mp3'
    if vo.exists():
        subprocess.run(
            ['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', vo,
             '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
             '-shortest', out],
            check=True,
        )
        silent.unlink()
    else:
        silent.rename(out)


def snapshots(work, times, out_dir):
    r = anim.hyperframes(
        'snapshot', work, '--at', ','.join(f'{t:g}' for t in times),
    )
    shots = sorted((work / 'snapshots').glob('frame-*.png'))
    if not shots:
        sys.exit(f'snapshot failed:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}')
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in shots:
        shutil.copy(f, out_dir / f.name)
    print(f'wrote {len(shots)} snapshots to {out_dir}')


def sheet(video, out, n=6):
    tw, th = 480, 270
    rate = n / ffprobe_dur(video)
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-i', video,
         '-vf', f'fps={rate:.5f},scale={tw}:{th},tile={n}x1',
         '-frames:v', '1', out],
        check=True,
    )


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        sys.exit('usage: build.py <scene>.lowpoly.json [--snap 1.0,2.0]')
    spec_path = Path(a[0]).resolve()
    snap = None
    if '--snap' in a:
        snap = [float(x) for x in a[a.index('--snap') + 1].split(',')]
    check_setup()
    spec = json.loads(spec_path.read_text())
    template = (spec_path.parent / spec['template']).resolve()
    vo_path = (spec_path.parent / spec['vo']).resolve() if spec.get('vo') else None
    dur = float(spec.get('duration') or ffprobe_dur(vo_path))
    out = Path(spec.get('out') or spec_path.with_suffix('.mp4'))
    if not out.is_absolute(): out = spec_path.parent / out
    work = spec_path.parent / '.work' / out.stem
    prepare(template, spec, dur, vo_path, work)
    if snap:
        snapshots(work, snap, out.with_suffix('.snaps'))
        return
    render(work, out)
    sh = out.with_suffix('.sheet.jpg')
    sheet(out, sh)
    print(f'done: {out}\nsheet: {sh}')


if __name__ == '__main__':
    main()
