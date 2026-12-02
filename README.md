# GNOME Shell Fix 9553

A GNOME Shell extension that works around
[GNOME Shell issue #9553](https://gitlab.gnome.org/GNOME/gnome-shell/-/work_items/9553):
after a manual lock, the display never turns off if the mouse or keyboard was
touched right after locking.

## The problem

1. Lock the screen with Super+L or with Lock in the system menu.
2. Move the mouse or press a key within about a second.
3. Leave the computer alone.

The lock screen fades to black after the idle delay, but the display stays
powered on with its backlight lit until you unlock. Anything that decides
when to suspend from the display state also sees the screen as in use.

While it happens, the session is locked but the screen saver is not active.
You can check it over SSH:

```sh
gdbus call --session --dest org.gnome.ScreenSaver --object-path /org/gnome/ScreenSaver \
    --method org.gnome.ScreenSaver.GetActive          # (false,)
loginctl show-session <session> -p LockedHint         # LockedHint=yes
```

If your SSH shell has no session bus, set
`DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus` first.
`loginctl list-sessions` shows the desktop session's number.

## How it works

After a manual lock, GNOME Shell marks the lock screen active only when its
short fade to black finishes, and input during that fade cancels the fade.
When the session later goes idle, the long fade to black runs, but its
handler stops early because the lock screen is already shown. The lock screen
never becomes active, so gnome-settings-daemon never turns the display off.
The issue explains the details.

This extension listens for the end of that idle fade. If the session is
locked, the lock screen is shown and it is still not active, the extension
marks it active, which is what GNOME Shell does after an uninterrupted lock.
gnome-settings-daemon then turns the display off.

- It has a single signal handler and does nothing until an idle fade ends. It
  uses no timers, polling or files.
- It does nothing when the bug did not happen.
- It runs on the lock screen too (session mode `unlock-dialog`), because that
  is where the fix is needed. It does not touch authentication or unlocking.
- When it fixes a lock, it writes one line to the journal:
  `journalctl -o cat /usr/bin/gnome-shell | grep 9553`
- Besides the screen shield's public `locked` and `active`, it uses three
  private parts of it (`_longLightbox`, `_lockScreenState`, `_setActive`),
  checked in the GNOME Shell 46, 47, 48, 49 and 50 sources.

Remove it once GNOME Shell fixes #9553.

## Requirements

GNOME Shell 46 to 50. Tested on GNOME Shell 50.1 (Ubuntu 26.04, Wayland).

## Installation

### From extensions.gnome.org

Not available. I have decided not to upload this extension to
[extensions.gnome.org](https://extensions.gnome.org). Its
[review guidelines](https://gjs.guide/extensions/review-guidelines/review-guidelines.html)
say:

> Extensions must not be AI-generated. While it is **not** prohibited to use
> AI as a learning aid or a development tool (i.e. code completions),
> extension developers should be able to justify and explain the code they
> submit, within reason.

This extension was written by an AI coding assistant (see
[AI Disclosure](#ai-disclosure)), so it does not belong there. It is only
distributed from this repository.

### From GitHub releases

Download the latest release and install it:

```sh
wget https://github.com/salihmarangoz/gnome-shell-fix-9553/releases/latest/download/gnome-shell-fix-9553@salihmarangoz.github.io.shell-extension.zip
gnome-extensions install --force gnome-shell-fix-9553@salihmarangoz.github.io.shell-extension.zip
```

### From source

Needs Node.js and npm (the extension is written in TypeScript).

```sh
git clone https://github.com/salihmarangoz/gnome-shell-fix-9553.git
cd gnome-shell-fix-9553
make install
```

### Enable it

GNOME Shell loads new extensions only at login, so log out and back in once.
Then enable it:

```sh
gnome-extensions enable gnome-shell-fix-9553@salihmarangoz.github.io
```

## Development

```sh
make build      # tsc + metadata.json and LICENSE into build/
make pack       # build dist/*.zip
make install    # install locally (log out and in for new code)
make lint       # shexli (the extensions.gnome.org static analyzer)
make release VERSION=x.y   # version + changelog + lint, then tag vx.y and push
```

Pushing a `v*` tag makes GitHub Actions publish the release zip.

## AI Disclosure

This extension was written with substantial help from an AI coding assistant.
[Claude Code](https://claude.com/claude-code) (Anthropic, model Claude Opus 5.5)
found the bug, generated the code and this README from the maintainer's
instructions. The maintainer reviews and tests every change. Because the code
is AI-generated, the extension is not published on extensions.gnome.org (see
[Installation](#installation)).

## Disclaimer

This extension is provided as is, without any warranty (see the
[MIT License](LICENSE)). Use it at your own risk.

## License

[MIT](LICENSE)
