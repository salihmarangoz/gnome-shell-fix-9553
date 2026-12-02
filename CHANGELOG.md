# Changelog

All notable changes to this extension. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Versions are the `version-name` in `metadata.json`, shown under Settings →
About. Add changes under **Unreleased** as you make them;
`make release VERSION=x.y` turns that section into a dated release.

## [Unreleased]

## [0.0.2] - 2026-12-02

### Changed

- Read the screen shield's public `locked` and `active` properties instead of
  its private fields, so the extension relies on three private parts of GNOME
  Shell instead of five. No change in behavior.

## [0.0.1] - 2026-12-02

### Added

- Turn the display off when a locked session goes idle after a manual lock
  whose fade to black was interrupted by input
  ([gnome-shell#9553](https://gitlab.gnome.org/GNOME/gnome-shell/-/work_items/9553)).
