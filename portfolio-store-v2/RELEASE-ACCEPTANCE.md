# Portfolio Store 2.9 — Release acceptance record

Status: draft, not approved for production.

## Verified evidence
- Build 47744893506 (2.8): Chromium WebGL smoke tests at 1440x900, 390x844, 320x700, 844x390; 494 static meshes in 14 material batches; reported renderer calls 1235 cinematic / 417 efficient (not FPS).
- All 12 browser/viewport fallback tests passed with WebGL disabled, across Chromium, Firefox and WebKit.
- axe WCAG 2/2.1 A/AA automated findings: zero on the three audited fallback views. Not a full accessibility certification.
- Missing authored-model and no-WebGL fallback, sound opt-in, manual/reduced motion and core interactions passed.
- 2.9 baked AO and camera update still requires its own passing build and new screenshots.
- 2.8 screenshots inspected: 390px navigation fits, but labels overlapped the tape in inspection. Fix committed and regression check added. Artistic quality remains stylized/procedural in parts; not equivalent to a fully handcrafted reference scene.
- The archived v1 workflow has a known viewport failure; do not interpret that result as a failure of the independent v2 job, or conceal it.

## Manual acceptance gates
- [ ] Inspect latest 2.9 actual desktop and mobile screenshot artifacts, including entrance, night, tape front/back, physical television, terminal and no-WebGL view.
- [ ] On actual iPhone Safari and Android Chrome: load on cellular/Wi-Fi, orbit, pinch, select a tape, rotate, insert/eject, return to navigation. Check heat, responsiveness and battery impact; no claim of 60fps.
- [ ] On desktop Chrome, Firefox and Safari: validate actual WebGL rendering, object selection, camera reset, and context-loss fallback.
- [ ] Keyboard, screen reader, reduced motion, 200% zoom and audio opt-in checks. All professional content available through direct navigation.
- [ ] Confirm professional credentials/dates and project destination links before public launch.
- [ ] Approve visual direction and deployment explicitly.

## Proposed production rollout (not executed)
The current root index.html is still the original editorial portfolio. The Vite bundle is generated in CI and is not present as a ready-to-serve production folder in the source tree. Merging source files alone does not publish a working v2 homepage.
After explicit approval and acceptance: configure a GitHub Pages artifact build from the approved main commit, generate the Blender GLB and AO PNG, build Vite with relative base, place the compiled site at the publication root, retain the old editorial portfolio separately if desired, and verify production links and assets. Confirm existing Pages configuration before changing it. Preserve archive/original-editorial-2026 and archive/portfolio-store-v1; rollback by restoring the prior Pages configuration and publishing the archived original root. Never merge or deploy as part of this draft acceptance pass.
