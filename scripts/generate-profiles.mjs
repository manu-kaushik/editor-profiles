#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");

const STACK_ORDER = [
    "Default",
    "Laravel",
    "Flutter",
    "Android",
    "iOS",
    "Frontend",
    "ReactNative",
    "Node",
    "Python",
];

function readJson(relPath) {
    return JSON.parse(fs.readFileSync(path.join(root, relPath), "utf8"));
}

function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function mergeSettings(base, overlay) {
    const result = { ...base };
    for (const [key, value] of Object.entries(overlay ?? {})) {
        if (isPlainObject(value) && isPlainObject(result[key])) {
            result[key] = mergeSettings(result[key], value);
        } else {
            result[key] = value;
        }
    }
    return result;
}

function unique(ids) {
    const seen = new Set();
    const result = [];
    for (const id of ids) {
        const key = id.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(id);
    }
    return result;
}

function formatKeybindings(bindings) {
    const body = bindings
        .map(
            (binding) =>
                `    {\n        "key": ${JSON.stringify(binding.key)},\n        "command": ${JSON.stringify(binding.command)}\n    }`,
        )
        .join(",\n");
    return `// Place your key bindings in this file to override the defaults\n[\n${body}\n]`;
}

function catalogEntry(catalog, id) {
    const entry = catalog[id];
    if (!entry) {
        throw new Error(`Unknown extension id: ${id}`);
    }
    return entry;
}

function buildExtensions(ids, disabledIds, catalog, includeUuid) {
    const disabled = new Set((disabledIds ?? []).map((id) => id.toLowerCase()));
    return ids.map((id) => {
        const entry = catalogEntry(catalog, id);
        const identifier = { id };
        if (includeUuid && entry.uuid) {
            identifier.uuid = entry.uuid;
        }
        const extension = {
            identifier,
            displayName: entry.displayName,
            applicationScoped: false,
        };
        if (disabled.has(id.toLowerCase())) {
            extension.disabled = true;
        }
        return extension;
    });
}

function encodeProfile({ name, settings, extras, keybindings, extensions }) {
    const settingsWrap = { settings: JSON.stringify(settings) };
    for (const key of extras) {
        settingsWrap[key] = settings[key];
    }
    return `${JSON.stringify({
        name,
        settings: JSON.stringify(settingsWrap),
        keybindings: JSON.stringify({
            keybindings: formatKeybindings(keybindings),
            platform: 3,
        }),
        extensions: JSON.stringify(extensions),
    })}\n`;
}

function encodeUserSettings(settings) {
    return `${JSON.stringify(settings, null, 4)}\n`;
}

function loadStacks() {
    return STACK_ORDER.map((file) => readJson(`src/stacks/${file}.json`));
}

function generate() {
    const base = readJson("src/base.json");
    const catalog = readJson("src/extensions.json");
    const editors = [readJson("src/editors/cursor.json"), readJson("src/editors/code.json")];
    const stacks = loadStacks();
    const files = new Map();

    for (const editor of editors) {
        const userSettings = mergeSettings(base.settings, editor.settings);
        for (const key of editor.userSettingsExclude ?? []) {
            delete userSettings[key];
        }
        files.set(editor.settingsPath, encodeUserSettings(userSettings));

        for (const stack of stacks) {
            const settings = mergeSettings(
                mergeSettings(base.settings, editor.settings),
                mergeSettings(stack.settings, editor.stackSettings?.[stack.file] ?? {}),
            );
            const extensionIds = unique([
                ...base.extensions,
                ...(editor.extensions ?? []),
                ...(stack.extensions ?? []),
                ...(editor.stackExtensions?.[stack.file] ?? []),
            ]);
            const extensions = buildExtensions(
                extensionIds,
                stack.disabledExtensions,
                catalog,
                editor.includeUuid,
            );
            const keybindings = [...base.keybindings, ...(editor.keybindings ?? [])];
            const profile = encodeProfile({
                name: stack.name,
                settings,
                extras: editor.profileSettingsExtras ?? [],
                keybindings,
                extensions,
            });
            files.set(`${editor.profilesDir}/${stack.file}.code-profile`, profile);
        }
    }

    return files;
}

function writeOrCheck(files) {
    const stale = [];
    for (const [relPath, contents] of files) {
        const absPath = path.join(root, relPath);
        const current = fs.existsSync(absPath) ? fs.readFileSync(absPath, "utf8") : null;
        if (current === contents) continue;
        if (checkOnly) {
            stale.push(relPath);
            continue;
        }
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, contents);
        console.log(`wrote ${relPath}`);
    }

    if (checkOnly) {
        if (stale.length > 0) {
            console.error("Generated files are stale:");
            for (const relPath of stale) console.error(`  ${relPath}`);
            process.exit(1);
        }
        console.log("Generated files are up to date.");
    }
}

writeOrCheck(generate());
