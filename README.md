# Editor Profiles

Editor profiles and user settings for VS Code and Cursor — common project types, ready to import.

| Tool    | Contents                                 | Documentation                    |
| ------- | ---------------------------------------- | -------------------------------- |
| VS Code | `code/profiles/`, `code/settings.json`   | [code/README.md](code/README.md) |
| Cursor  | `cursor/profiles/`, `cursor/settings.json` | [cursor/README.md](cursor/README.md) |

Shared profile content lives in `src/`. Generated `.code-profile` files and user settings are committed so they can be imported without running the generator.

## Usage

**VS Code profiles:** `Ctrl+Shift+P` → **Profiles: Import Profile** → select a file from `code/profiles/`.

**VS Code user settings:** Apply [code/settings.json](code/settings.json) via `Ctrl+Shift+P` → **Preferences: Open User Settings (JSON)**.

**Cursor profiles:** `Ctrl+Shift+P` → **Profiles: Import Profile** → select a file from `cursor/profiles/`.

**Cursor user settings:** Apply [cursor/settings.json](cursor/settings.json) via `Ctrl+Shift+P` → **Preferences: Open User Settings (JSON)**.

## Generate profiles

Edit `src/base.json`, `src/stacks/`, `src/editors/`, or `src/extensions.json`, then regenerate:

```
node scripts/generate-profiles.mjs
```

Check that committed outputs match the source files:

```
node scripts/generate-profiles.mjs --check
```
