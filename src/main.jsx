import React from "react";
import { createRoot } from "react-dom/client";
import CharacterForge from "./CharacterForge.jsx";
createRoot(document.getElementById("root")).render(<CharacterForge/>);

// Register the service worker only when served over http(s) — i.e. the PWA / web build.