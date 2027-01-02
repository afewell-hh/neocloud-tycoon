"""Build the approved two-source preview and exercise the assembled game on loopback."""
import argparse
import functools
import json
import os
from pathlib import Path
import re
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from tempfile import TemporaryDirectory
from threading import Thread

GAME = Path(__file__).resolve().parents[1]
ROUTES = """route return market turnover pool kite-first growth order turnaround
            attachment telemetry panel report rollback retire""".split()


def run(*args, cwd=GAME, env=None, output=False):
    proc = subprocess.run(args, cwd=cwd, env=env, check=True, text=True,
                          stdout=subprocess.PIPE if output else None)
    if output:
        return proc.stdout.strip()


def unpack(repo, pin, target, required):
    if not re.fullmatch('[0-9a-f]{40}', pin):
        raise ValueError(f'Expected a full commit for {target.name}')
    kind = run('git', '--no-replace-objects', 'cat-file', '-t', pin, cwd=repo, output=True)
    if kind != 'commit':
        raise ValueError(f'Expected commit for {target.name}, found {kind}')
    target.mkdir()
    archive = target.with_suffix('.tar')
    run('git', '--no-replace-objects', 'archive', '--format=tar', '-o', archive, pin, cwd=repo)
    run('tar', '-xf', archive, cwd=target)
    missing = [name for name in required if not (target / name).is_file()]
    if missing:
        raise ValueError(f'{target.name} {pin} missing {missing}')
    print(f'{target.name} {pin}', flush=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(args, work):
    release = json.loads((GAME / 'app/release.json').read_text())
    inputs = json.loads((GAME / 'app/inputs.json').read_text())
    astro, companion = work / 'astro', work / 'companion'
    # Check the two releases separately. A combined checkout could mask a wrong pin.
    unpack(args.learning, release['astro'], astro, ['package-lock.json', 'scripts/browser.mjs'])
    unpack(args.learning, release['companion'], companion, inputs['companion'].values())
    chrome = Path(os.environ.get('CHROME_BIN', '')).expanduser().resolve()
    if not chrome.is_file() or not os.access(chrome, os.X_OK):
        raise SystemExit('Export CHROME_BIN with the path to a Chrome or Chromium executable')
    env = dict(os.environ, TMPDIR=str(work), ASTRO_TELEMETRY_DISABLED='1',
               CHROME_PATH=str(chrome), CHROME_BIN=str(chrome),
               NODE_PATH=str(astro / 'node_modules'))
    run('npm', 'ci', '--no-audit', '--no-fund', *(['--offline'] if args.offline else []),
        cwd=astro, env=env)
    run('npm', 'run', 'check', cwd=astro, env=env)
    run('node', '--test', *sorted((GAME / 'test').glob('*.test.cjs')),
        *sorted((GAME / 'scenarios/001').glob('*.test.js')), env=env)
    sources = (astro / 'dist', companion)
    run('node', 'scripts/check-source-build.cjs', *sources, env=env)
    site = Path(run('node', 'scripts/build-site.cjs', *sources, env=env, output=True))
    web = work / 'web'
    web.mkdir()
    (web / 'neocloud-tycoon').symlink_to(site, target_is_directory=True)
    handler = functools.partial(QuietHandler, directory=str(web))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        base = f'http://127.0.0.1:{server.server_port}/neocloud-tycoon/'
        env['ROUTE_URL'] = base
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            run('node', '--test', '--test-concurrency=2',
                *(f'docs/discovery/{route}-ui.test.cjs' for route in ROUTES), env=env)
            run('npm', 'run', 'browser', '--', base + 'engineering/', cwd=astro, env=env)
        finally:
            server.shutdown()
            thread.join()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('learning', type=Path, help='Trusted local Learning clone with both pins')
    parser.add_argument('--offline', action='store_true', help='Use only the local npm cache')
    with TemporaryDirectory(prefix='tycoon-preview-') as directory:
        verify(parser.parse_args(), Path(directory))
