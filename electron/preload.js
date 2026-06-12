// Preload script. Kept intentionally minimal — the app stores everything in the
// renderer's own localStorage, which Electron persists per-app across updates.
// Exposed here only as a safe place to add bridges later if ever needed.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("desktop", {
  isElectron: true,
});
