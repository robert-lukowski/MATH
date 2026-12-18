"""Run an isolated copy of the complete course in headless Chrome without AWS."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
import subprocess
import tempfile
import shutil

ROOT = Path(__file__).resolve().parents[1]


def write(target):
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    source = source.replace('<script src="./config.js"></script>', '')
    reset = []
    for k in ('algebra3d-progress-1', 'mf-practice-v1'):
        isolated = "'test-" + k + "-'+innerWidth"
        source = source.replace("'" + k + "'", isolated)
        reset.append(f"localStorage.removeItem({isolated})")
    source = source.replace("'use strict'\n", "'use strict'\n" + "\n".join(reset) + "\n", 1)
    main, suffix = source.rsplit('</script>',1)
    script = (ROOT / 'tests' / 'smoke.js').read_text(encoding='utf-8')
    target.write_text(main + "\n;\n" + script + "\n</script>" + suffix, encoding='utf-8')


def run():
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    if not chrome:
        raise SystemExit('Install Chrome or Chromium before running this test.')
    with tempfile.TemporaryDirectory() as work:
        root = Path(work) / 'site'
        root.mkdir()
        write(root / 'test.html')
        handler = partial(SimpleHTTPRequestHandler, directory=str(root))
        with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                # A headless window may clamp its width to 500 px. Use a frame
                # with an explicit CSS width and assert the actual viewport.
                for width in (320,375,1280):
                    (root / 'index.html').write_text(f"""<!doctype html><meta charset="utf-8">
<body><iframe width="{width}" height="900" src="test.html"
 onload="document.body.innerText=this.contentDocument.body.innerText"></iframe></body>""",
                        encoding='utf-8')
                    result = subprocess.run([chrome, '--headless', '--disable-gpu', '--no-sandbox',
                        '--user-data-dir='+str(Path(work)/f'profile-{width}'), '--dump-dom',
                        '--disable-background-networking', f'http://127.0.0.1:{server.server_port}/'],
                        capture_output=True, timeout=90, text=True, check=True)
                    body = result.stdout.rsplit('<body>',1)[-1].split('</body>')[0].strip()
                    print(body[:500])
                    if not body.endswith('Errors 0') or not body.startswith(f'{width}px / 26 lessons'):
                        raise SystemExit('Course smoke test failed')
            finally:
                server.shutdown()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', type=Path)
    args = parser.parse_args()
    if args.preview:
        write(args.preview)
    else:
        run()
