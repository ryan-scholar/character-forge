# Character Forge

A desktop **D&D 5e (2024 rules / SRD 5.2)** character builder, sheet, and combat companion — with homebrew import. Built with React + Vite, packaged as a Windows desktop app with Electron, and set up to **update itself automatically**.

## Features

- Step-by-step character creation wizard (class, species, background, abilities, spells, equipment, details)
- Full character sheet with level-up, short/long rest, and a combat mode
- Compendium browser
- Homebrew support — import custom species, backgrounds, feats, subclasses, and spells (Aurora Builder XML or JSON packs)
- Saves characters locally on your machine (kept across app updates)

## How updates work

You don't reinstall to get updates. Each time you (or Claude) publish a new version:

1. A version tag (e.g. `v1.1.0`) is pushed to this repo.
2. GitHub automatically builds a fresh Windows installer and attaches it to a **Release**.
3. The installed app checks this repo on launch, quietly downloads the new version, and installs it when you next close the app.

## Shipping a new version (quick guide)

1. Make the changes (or ask Claude to).
2. Bump the `"version"` in `package.json` (e.g. `1.0.0` → `1.1.0`).
3. Create a new tag/release on GitHub named `v<version>` (e.g. `v1.1.0`).
4. Wait a few minutes — the **Actions** tab shows the build. When it finishes, the new installer is on the **Releases** page and existing apps auto-update.

## First install

Go to the [Releases page](https://github.com/ryan-scholar/character-forge/releases), download the latest `Character-Forge-Setup-x.x.x.exe`, and run it. Windows may show a SmartScreen warning the first time (because the app isn't code-signed) — click **More info → Run anyway**.

## Running it on your own machine (for development)

Requires [Node.js](https://nodejs.org) 20+.

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the web version at http://localhost:5173
npm run electron   # open it as a desktop window (run alongside npm run dev)
npm run dist       # build a local installer into the release/ folder
```

## Project layout

```
character-forge/
├─ src/                 # the React app (CharacterForge.jsx is the whole UI)
├─ public/              # web manifest + service worker (PWA bits)
├─ electron/            # desktop wrapper (main process + preload)
├─ homebrew/            # bundled homebrew packs (Weaveshaper, Xelial)
├─ build/              # app icon
├─ .github/workflows/   # the auto-build-and-release pipeline
├─ index.html
├─ package.json         # dependencies + Electron build/publish config
└─ vite.config.mjs
```

## Licensing

Game rules content is from the **System Reference Document 5.2**, © Wizards of the Coast, used under **CC-BY-4.0**. Application code is for Christian Family Centre's homebrew campaign use.
