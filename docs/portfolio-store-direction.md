# Portfolio Store — production direction

## Preservation and release
- `archive/original-editorial-2026` preserves the original main tree at the moment of branching. Do not alter or delete it.
- `development/portfolio-store` is the redesign branch. Main stays unchanged pending review, testing and release approval.
- Release replaces the homepage only after the full content migration and acceptance tests. Restore the original via a new revert/restoration PR sourced from the archive branch; avoid force-pushing main.

## Experience
A late-night independent VHS store: warm tungsten lighting, walnut shelving, cream paper, restrained neon cherry and teal, handcrafted props, subtle movement. Use detailed environments and a minimal interface.
- Permanent top-level navigation: Store, Projects, About & skills. Contact/resume become a clearly named action once publication details are reviewed.
- Open directly inside the store; no compulsory loading, camera ride, sound, walking or puzzles.
- A curated shelf with directly selectable tapes; project detail shows synopsis, role, stack, challenges, outcomes and verified links.
- Keep search and category filtering in the catalogue, not the main scene.
- Optional camera navigation, inspection, CRT, after-hours and audio. Never required to see content.
- Mobile: large tap targets, compact header, accessible text, scrollable catalogue and no mandatory landscape.
- Accessible HTML is the primary content layer. The 3D scene progressively enhances it, with reduced motion and WebGL-disabled fallback.

## Content and safety
Use verified public project descriptions and qualifications from the existing portfolio. Eight current project titles have been confirmed. Add Cycle Almanac and Ink & Whiskers only after verifying their project descriptions and links. Do not republish personal contact details; review time-sensitive graduation, availability, and experience statements before launch.

## Acceptance gates
Keyboard navigation, focus management, mobile portrait/landscape, desktop browser, no-WebGL fallback, reduced motion, no broken project links, complete content parity, actual GPU/device testing and performance audit. Do not claim visual parity with the concept until verified.
