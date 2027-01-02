"""Exercise the export boundary entirely offline, with no learner or game checkout."""
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory
import unittest

unpack = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'scripts/verify-preview.py'))['unpack']


class PinnedInputs(unittest.TestCase):
    def test_exports_the_commit_and_rejects_missing_assets_and_lookalikes(self):
        with TemporaryDirectory() as work:
            root = Path(work)
            repo = root / 'repo'
            repo.mkdir()

            def git(*args):
                return subprocess.check_output(['git', *args], cwd=repo, text=True).strip()

            git('init', '-q', '--object-format=sha1')
            (repo / 'sample.js').write_text('reviewed')
            git('add', 'sample.js')
            tree = git('write-tree')
            commit = git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid',
                         'commit-tree', tree, '-m', 'Fixture')
            (repo / 'sample.js').write_text('changed working copy')
            unpack(repo, commit, root / 'ok', ['sample.js'])
            self.assertEqual((root / 'ok/sample.js').read_text(), 'reviewed')
            with self.assertRaisesRegex(ValueError, 'missing'):
                unpack(repo, commit, root / 'wrong', ['absent.js'])
            for name, pin in [('short', commit[:7]), ('tree', tree)]:
                with self.subTest(name=name), self.assertRaisesRegex(ValueError, 'commit'):
                    unpack(repo, pin, root / name, ['sample.js'])


if __name__ == '__main__':
    unittest.main()
