# Regulus HTML Export

Export any note as a **single, self-contained HTML file** — no internet, no asset folder, no external dependencies. Open it anywhere, share it with anyone.

Works on **desktop and mobile**, including a native share sheet on iOS.

*[한국어](README.ko.md)*

| Preview before anything is written | The exported file, opened in a browser |
|---|---|
| ![Export preview popup inside Obsidian](docs/preview-modal.png) | ![An exported page rendered in a browser](docs/exported-page.png) |

## Features

- **Everything in one file** — images are embedded as data URIs, Mermaid diagrams are pre-rendered to static SVG, syntax highlighting is bundled as CSS. The file opens offline, forever.
- **Preview before you export** — running the command opens a preview popup first. Nothing is written to disk until you choose an action; close the popup and nothing is left behind.
- **Light / dark theme toggle** built into the exported page.
- **Resume reading** — the exported page saves your scroll position in browser storage and asks whether to resume when reopened. If progress storage fails, a Retry / Cancel prompt lets readers try again or continue reading. This works best when reopening the same file in the same browser profile; `file://` storage behavior varies by browser and may be unavailable.
- **Responsive full-width layout** adapts to narrow phones and wide screens without a fixed content width cap.
- **Collapsible document outline** opens from the page header, follows all note headings, supports expand/collapse all, and scrolls to briefly highlighted headings.
- **Interactive Mermaid diagrams** open in an offline viewer with wheel, drag, and pinch navigation; double-click or double-tap resets the view.
- **One-click code copy** buttons on every code block.
- **Obsidian syntax support** — callouts, wikilinks, task lists, highlights, tables, and frontmatter (rendered as a metadata chip bar).
- **Your CSS snippets come along — but only the ones that apply.** If a note's look comes from a snippet (a card layout, a badge, a styled table), that CSS is bundled too. A snippet is included only when its selectors actually match the rendered note, so notes that use none stay exactly as small as before. Put `html-export-css: false` in a note's frontmatter to opt out, or `html-export-css: [my-snippet]` to force one in.
- **Print-friendly** — printing an exported page always uses the light palette.
- **Bilingual UI** — follows your Obsidian language setting (English / Korean).

## Usage

1. Open a note, then run **Export to Regulus HTML** from:
   - the command palette,
   - the file explorer / tab context menu, or
   - the editor context menu.
2. Check the preview in the popup.
3. Pick an action. The buttons shown depend on what your device supports:

| Platform | Actions |
|---|---|
| Windows / macOS / Linux | **Download** — starts a browser-managed download; the browser chooses the download location |
| iOS / iPadOS | **Share** — hands the file to the native share sheet (AirDrop, Messages, Files, …) |
| Android | **Save to shared folder** — writes to `Download/Regulus HTML/` and copies the path, so you can open and share it from your file manager |

### Additional commands

| Command | Description |
|---|---|
| Diagnose export options | Shows which export capabilities this device provides |
| Clean up exported HTML in the vault | Moves HTML files created by older versions of this plugin into the vault trash |

## Why the exported controls sometimes don't appear

Some viewers — the iOS Files preview, simple HTML viewer apps — don't run JavaScript. In those viewers the exported page is fully readable, but the theme, outline, and copy controls are hidden on purpose, so you never see a button that does nothing. Open the same file in a regular browser and everything works.

## Limitations

- On Android, the Obsidian app does not expose a native share sheet to plugins, so the plugin saves to a shared folder instead.
- Fonts are not embedded (embedding CJK fonts would add 1–2 MB per file). The page uses [Pretendard](https://github.com/orioncactus/pretendard) if installed, otherwise your system fonts.
- Internal wikilinks are kept as styled text — they have nowhere to point outside your vault.

## What the plugin touches

The community directory scan flags the capabilities below. Here is what each one is for.

| Capability | Why |
|---|---|
| **Filesystem outside the vault / downloads** | On desktop, the plugin creates a self-contained HTML `Blob` and triggers a standard browser download; the browser manages the destination. It does not use Node.js or Electron APIs. On Android, the Capacitor `Filesystem` bridge writes to `Download/Regulus HTML/` when you choose the shared-folder action. |
| **Clipboard** | Write only, never read. The saved path is copied so you can paste it into a file manager, and the diagnostics command copies its report. |
| **Local storage** | The plugin stores nothing. It reads the app's own language setting as a fallback when the locale isn't otherwise available. The exported page uses `localStorage` for its theme and reading progress, but that runs in the exported file — not inside Obsidian. Browser behavior for local `file://` pages varies, so progress may not persist in every browser or after moving the file. |
| **Reading your CSS snippets** | Read only, at export time, from `<vault>/.obsidian/snippets/`. Only snippets you have enabled are considered, and only the ones whose selectors match the note being exported are copied into that file. `@import` rules and non-`data:` `url()` references are stripped so the result stays self-contained. Nothing is written back, and no other part of your config is read. |

Nothing is sent anywhere: the plugin makes no network requests, and an exported file has no external references.

## Installation

**From the community plugin directory** (once approved): Settings → Community plugins → Browse → search "Regulus HTML Export".

**With BRAT**: add `trevorwe252-arch/Obsidian-Single-HTML-Export` in [BRAT](https://github.com/TfTHacker/obsidian42-brat).

**Manually**: download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/trevorwe252-arch/Obsidian-Single-HTML-Export/releases) into `<vault>/.obsidian/plugins/regulus-html-export/`.

## Development

The plugin is a single plain-JavaScript file — no build step. Clone the repo, edit `main.js`, then copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/regulus-html-export/` and reload the plugin.

Two platform notes for contributors:

- Desktop export uses the standard browser download API; no Node.js or Electron modules are required.
- Android file access uses the Capacitor `Filesystem` bridge exposed by the Obsidian mobile app, feature-detected at runtime. When it's absent the plugin degrades to preview-only.
## Acknowledgements

This plugin bundles or references the following third-party work. The same notices are embedded in every exported HTML file.

- [Lucide](https://lucide.dev) (ISC) — inline SVG icons. © Lucide Icons and Contributors; Feather-derived icons © Cole Bemis (MIT).
- [jelly-ui](https://jelly-ui.com) (MIT) — the design token and component vocabulary the exported page follows.
- [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL 1.1) — referenced by name via `local()`, not embedded.

Syntax highlighting reuses the Prism token classes Obsidian emits, and Mermaid diagrams are rendered by Obsidian's own engine — neither library is bundled.

## License

Distributed under the [MIT License](LICENSE). This derivative is based on [DDEOK's original Single HTML Export](https://github.com/DDEOK/Obsidian-Single-HTML-Export); the original copyright notice is retained in the licence file.
