# Source

Persistent project record. This file is the single source of truth for the whole project — not chat history, not summaries. Any agent in any chat reads and updates this file. Keep it accurate.

## Overview

A public collection of editor profiles and user settings for VS Code and Cursor. Each profile bundles extensions, settings, and keybindings tuned for a specific kind of project — Laravel, Flutter, frontend, Node, Python, and others.

The goal is to give developers a ready-made starting point instead of rebuilding the same editor setup on every machine or project. Users clone or download the repo and import what they need; nothing runs or installs from here automatically.

## Current focus

Keep generated VS Code and Cursor profiles accurate and documented for each supported project type.

## Stack

| Layer      | Choice | Notes |
| ---------- | ------ | ----- |
| Language   | JSON, Node.js | Source JSON in `src/`; generator is a Node stdlib script |
| Framework  | —      | No application runtime |
| Database   | —      | — |
| Hosting    | —      | Static files in a public repository |

## Repository layout

```
/
├── README.md                 # Entry point and import instructions
├── SOURCE.md                 # Persistent project record
├── src/                      # Hand-edited profile source
│   ├── base.json             # Shared settings, universal extensions, keybindings
│   ├── extensions.json       # Extension catalog (display names, Cursor UUIDs)
│   ├── stacks/               # One file per profile stack
│   └── editors/              # Cursor and VS Code overlays
├── scripts/
│   └── generate-profiles.mjs # Writes committed profile and settings files
├── code/                     # Generated VS Code profiles and user settings
│   ├── profiles/             # Nine .code-profile files
│   ├── settings.json         # Base user settings (all profiles)
│   └── README.md             # Profile documentation
└── cursor/                   # Generated Cursor IDE profiles and user settings
    ├── profiles/             # Nine .code-profile files
    ├── settings.json         # Base user settings (all profiles)
    └── README.md             # Profile documentation
```

## Commands

| Task     | Command |
| -------- | ------- |
| Install  | Clone repo; import profiles via VS Code / Cursor UI |
| Generate | `node scripts/generate-profiles.mjs` |
| Check    | `node scripts/generate-profiles.mjs --check` |
| Dev      | Edit files under `src/`, then generate |
| Test     | `node scripts/generate-profiles.mjs --check` |
| Lint     | — |
| Build    | `node scripts/generate-profiles.mjs` |

## Configuration

Profiles are imported via `Ctrl+Shift+P` → **Profiles: Import Profile**. VS Code user settings are applied from `code/settings.json`. Cursor user settings are applied from `cursor/settings.json`.

No environment variables or secrets. Generated profile files are self-contained JSON. Edit `src/` rather than the generated `.code-profile` files.

## Architecture

Shared source in `src/` generates two editor trees with the same nine profile names:

- **`code/`** — VS Code profiles using the full Microsoft marketplace, including remote development extensions where relevant.
- **`cursor/`** — Cursor profiles using Open VSX–compatible extensions, extension UUIDs for reliable import, and settings adapted for Cursor's runtime.

The generator merges `src/base.json`, a stack file, and an editor overlay. Profile settings layer on top of user settings; profile wins on conflicts. Extensions are isolated per profile.

## Conventions

- Profile names: Default, Laravel, Flutter, Android, iOS, Frontend, ReactNative, Node, Python.
- Documentation describes what each profile provides.
- One consolidated README per editor (`code/README.md`, `cursor/README.md`).
- Generated outputs stay committed so users can import without running Node.

## Constraints

- Reference-only: users copy or import what they need.
- Cursor profiles must remain importable without Microsoft-proprietary extensions.

## External services

- VS Code Marketplace / Open VSX (extensions referenced inside profile files)

## Decisions

- **Separate trees per editor** — VS Code and Cursor profiles are generated independently because extension availability and import behavior differ between the two.
- **Nine profiles by project type** — one catch-all (Default) plus stack-specific profiles cover the common workflows this collection targets. Android and iOS are native-only; Flutter covers Dart.
- **User settings as a base layer** — `code/settings.json` and `cursor/settings.json` hold shared editor preferences; profile-specific settings override where they conflict.
- **Generated profiles from shared source** — `src/base.json`, `src/stacks/`, and `src/editors/` are the hand-edited source of truth. `scripts/generate-profiles.mjs` writes both editor trees so universal extensions and base settings cannot drift.
- **Container Tools replaces Docker** — every profile installs `ms-azuretools.vscode-containers` and not `ms-azuretools.vscode-docker`.
- **Laravel Pint, PHPStan, and Pest Test Explorer** — Laravel profiles format PHP with Pint at PHP 8.4. Cursor uses PHPUnit & Pest Test Explorer because Better PHPUnit is not on Open VSX; VS Code also keeps Better PHPUnit.

## Deferred

- Review whether `code/settings.json` still contains keys that no longer apply to this collection.
