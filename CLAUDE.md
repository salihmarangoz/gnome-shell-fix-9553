# CLAUDE.md

GNOME Shell extension (`gnome-shell-fix-9553@salihmarangoz.github.io`) that
works around [gnome-shell#9553](https://gitlab.gnome.org/GNOME/gnome-shell/-/work_items/9553):
a manual lock whose short fade is interrupted by input never becomes active,
so the display is never turned off. License: MIT.

Distributed from GitHub only, not on extensions.gnome.org (EGO does not accept
AI-generated extensions, see README → Installation). The code still follows
the EGO review guidelines.

Keep project knowledge in this repo: rules here, the user-facing explanation
in `README.md`, changes in `CHANGELOG.md`.

## Language

TypeScript, not JavaScript (maintainer's choice). The source is
`src/extension.ts`; `tsc` compiles it to `build/` and the zip is packed from
there. Never edit `build/` or add hand-written `.js` files.

## Commands

```sh
make build      # tsc + static files into build/
npm run check   # type-check only
make pack       # build dist/*.zip
make install    # install locally (log out and in for new code)
make lint       # shexli (EGO static analyzer), keep it clean
make release VERSION=x.y   # version + changelog + lint, then tag vx.y and push;
                           # GitHub Actions publishes the release zip
```

Developer machine: GNOME Shell 50 on Wayland (Ubuntu 26.04). New code needs a
log out and in. Logs: `journalctl -f -o cat /usr/bin/gnome-shell`.

## Rules

- Keep the fix as small as the bug: one `notify::active` handler on the
  screen shield's long lightbox. No timers, polling, file or network IO.
- Touch only the private ScreenShield members listed in `README.md` → How it
  works. Before adding a GNOME version to `shell-version`, check in that
  version's `js/ui/screenShield.js` that they still exist and behave the same.
- The extension runs in the `unlock-dialog` session mode. Never touch
  authentication, the unlock dialog or anything that could unlock the session.
- Write minimal, plain code: no defensive `try`/`catch`, no unused helpers, no
  comments that narrate the code. Log only when the fix is applied.
- `shell-version` lists only released GNOME versions that shexli accepts.
- Add every user-visible change to the Unreleased section of `CHANGELOG.md`.
  Change the version only with `make release VERSION=x.y`.
- When gnome-shell#9553 is fixed upstream, stop listing the fixed versions
  and say so in the README.
- Keep the AI Disclosure section in `README.md` accurate.
