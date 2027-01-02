# What can we recover from public inputs?

**Decision on [#20](https://github.com/afewell-hh/neocloud-tycoon/issues/20)** · A clean clone can recover the published files. The inspected public source revisions still lack the builder for the current campaign. Copying those files into the build directory first would hide missing inputs.

## Check a snapshot

From the Tycoon checkout containing this checker, use Node 22 or newer and a fresh empty directory. A shallow clone may need to fetch the pinned public Pages commit first. The checker reads the extracted files without executing them. It reports missing, changed and unexpected paths, checks the Studio marker and refuses symlinks.

```sh
pages=fcf74e6a19799c9cbeeb7bb31e02deff4e5ea5ec
out=$(mktemp -d)
git archive "$pages" | tar -x -C "$out"
node scripts/preview-inputs.cjs "$out"
node --test test/*.test.cjs scenarios/001/*.test.js
```

[The output inventory](preview-inputs.json) records SHA-256 over the raw bytes of each regular file in the pinned Pages tree, including the empty `.nojekyll`. It ignores directory timestamps and permissions. Comparing the archive to this record checks preservation only. Keep the old inventory fixed while investigating changes.

## Which files can change?

| Owner | Public evidence | Boundary for the next Studio update |
| --- | --- | --- |
| Studio | [41c9ac8](https://github.com/afewell-hh/neocloud-tycoon-learning/tree/41c9ac8a3321630615e43037ac3dcb5fdebdf596) specifies Node 24, a lockfile and Astro's static base. Run `npm ci` and `npm run check` in that clean source checkout. | The pinned 14 paths under `engineering/` excluding the marker correspond to `dist/`. The staging script adds the full Studio commit plus a newline in `studio-version.txt`. Compare a fresh output tree against the complete staged subtree. Copying over old output can leave unused hashed CSS behind. |
| Tycoon | [Pages tree](https://github.com/afewell-hh/neocloud-tycoon/tree/fcf74e6a19799c9cbeeb7bb31e02deff4e5ea5ec) | Preserve **all 53 files outside** `engineering/` byte for byte. This includes the dual-role home, campaign, practice library, founder, duty desk and Pages marker. The home already links to Engineering. A change here requires separate review. |

The old inventory must flag a new Studio edition. Review every difference before accepting any replacement inventory. The marker alone cannot detect a stale asset. Test both role links, the shift and duty desk under the project path in a browser separately.

### Three carryovers and two more matches

Root `play.js`, `scene.js` and `style.css` each duplicate their `founder/` counterpart. Only `founder/index.html` references those literal names in the reviewed HTML, CSS and JS. This explains the three carryovers in [the earlier comparison](https://github.com/afewell-hh/neocloud-tycoon/issues/14#issuecomment-8218996972). It does not establish that old links can be discarded. Keep them for this update.

Root `figures.js` also matches the founder copy and is directly referenced by the campaign. Root `campus.svg` matches the Studio copy. Neither equality authorizes deleting a file or rewriting another owner's copy.

## What would prove a rebuild?

[Main at e7f7f62](https://github.com/afewell-hh/neocloud-tycoon/tree/e7f7f629adc3195beda8767b46974781d007d95d) includes the historical exercise. [PR #3 at 11b7e4e](https://github.com/afewell-hh/neocloud-tycoon/tree/11b7e4e656b27628a8186e616f83d59881e35f67/kickoff/site) contains the earlier founder prototype. Its HTML, play script and stylesheet differ from the published founder copies. Neither provides the current campaign builder.

Tycoon needs a separately reviewed public source export with the campaign and duty-desk sources, approved assets and scenario inputs, exact toolchain and build commands, and explicit rules for founder files, cache versions and legacy copies. Exclude local history. Have an independent reviewer build from these public inputs plus pinned Studio into an empty directory without reading the Pages files. Only then compare all output against the inventory. A residual difference needs an explanation and review before claiming reproduction. No deployment or source export belongs to this check.
