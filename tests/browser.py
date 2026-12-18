"""Run an isolated copy of the complete course in headless Chrome without AWS."""
from pathlib import Path
import argparse
import subprocess
import tempfile
import shutil

ROOT = Path(__file__).resolve().parents[1]
def write(target):
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    source = source.replace('<script src="./config.js"></script>', '')
    for k in ('algebra3d-progress-1', 'mf-practice-v1'):
        source = source.replace("'" + k + "'", "'test-" + k + "-'+innerWidth")
    main, suffix = source.rsplit('</script>',1)
    script = (ROOT / 'tests' / 'smoke.js').read_text(encoding='utf-8')
    target.write_text(main + "\n;\n" + script + "\n</script>" + suffix, encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', type=Path)
    args = parser.parse_args()
    if args.preview:
        write(args.preview)
    else:
        chrome = shutil.which('google-chrome') or shutil.which('chromium')
        with tempfile.TemporaryDirectory() as work:
            page = Path(work)/'test.html'
            write(page)
            for width in (320,375,1280):
                result = subprocess.run([chrome, '--headless', '--disable-gpu', '--no-sandbox',
                    '--user-data-dir='+str(Path(work)/'profile'), '--dump-dom', '--disable-background-networking',
                    f'--window-size={width},900', page.as_uri()], capture_output=True, timeout=90, text=True, check=True)
                body = result.stdout.rsplit('<body>',1)[-1].split('</body>')[0]
                print(body[:500])
                if 'Errors 0 ' not in body or '26 lessons' not in body:
                    raise SystemExit('Course smoke test failed')
