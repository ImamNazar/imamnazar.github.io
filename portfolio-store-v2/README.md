# Portfolio Store 2.0 — A World of Stories
This is a separate prototype, not a release. The original editorial site remains on main and archive/original-editorial-2026; the first Portfolio Store is preserved on archive/portfolio-store-v1 (including the known failing narrow-viewport test).
## Run
Node 22: npm install, npm run dev; npm run build for a relative-path static bundle.
## Current scope
Three.js cutaway scene, original procedural geometry and CanvasTexture signage, orbit controls, raycast targets, GSAP camera transitions, direct accessible HTML navigation, ten migrated project records and eight skill categories, optional screening and rental collection. No external artwork or copied reference assets. No analytics or backend. Audio, full original profile content, full v1 screening playback, physical tape inspection and terminal are not yet migrated. A Blender-authored asset generator now supplies the marquee, curved awning, projector, CRT and deck. The remaining architecture is still a procedural blockout. Baked lightmaps and complete custom architecture remain outstanding.

## Generate the editable art and optimized delivery asset
Install Blender 4.x, then from this directory run:
```sh
mkdir -p art/generated public/models
blender -b -t 2 --python-exit-code 1 --python art/build_storefront.py -- art/generated/storefront.glb
cp art/generated/storefront.glb public/models/
npm run build
```
The workflow retains storefront-source.blend and storefront.glb as downloadable artifacts. GLB loading replaces only the relevant fallback geometry after successful parsing; missing models leave the procedural version intact. The Blender generation is not yet visually verified.
## Acceptance gates
Inspect actual rendered screenshots; verify original handcrafted asset production and art direction; implement accessible equivalent of all v1 interactions; verify source links, content and credentials; real device and cross-browser tests; measured performance; approve root deployment and rollback. Do not merge or deploy until approved.

## 2.3 cinematic and diegetic interface
Desktop uses a low-resolution planar reflector on the exposed sidewalk, in addition to prefiltered environment lighting and bloom. Compact viewports omit the extra reflection pass. Original canvas-generated phosphor textures display the active screening chapter and staff/checkout data on actual scene meshes. The optional Watch on store TV mode exposes accessible chapter controls without a modal; full case studies remain in HTML. These are project text presentations, not recorded videos. Full baked lighting, custom interior art and verified real-device performance are still outstanding.

## 2.4 physical VHS interactions
All ten project records have individually raycastable VHS jackets on a two-tier display. Original front, spine and back textures are generated from the archived project data. Select a visible tape or use Inspect physical tape in a case study. The inspection view supports drag rotation and accessible rotate/flip controls, opening the complete case study or loading its chapter overview onto the physical CRT. Insert/eject updates the rendered deck state; the cartridge is a simplified model and there is no insertion animation yet. Missing WebGL retains all ten text case studies. The new interaction paths require browser and visual verification.

## 2.5 living world
The authored projector reel pieces are re-parented to two axles, the cat has a short procedural patrol and stepping cycle, and deck insertion interpolates the cartridge position. Reduced-motion and manual pause stop ambient movement. Original synthesized sound is muted by default; enabling requires a user gesture, and hidden tabs are muted. Two optional physical discoveries are also reachable through the accessible staff profile, with local-only discovery progress. These new paths are awaiting CI and visual verification; this is not a full rigged animation or recorded soundscape.

## 2.7 Collector's Edition visual pass
Reviewed actual 2.5 browser screenshots (desktop and mobile). Refined entrance camera elevation, toned down lighting exposure, added three original fictional film posters and a patterned runner, decorative bench and props, replaced the rectangular reflector with an irregular puddle silhouette, and separated the mobile scene status from the navigation dock. New smoke checks gate navigation overlap and utility overflow. These refinements are not yet visually verified. True baked lightmaps and fully custom architecture remain outstanding.

## 2.8 performance and release audit
Batch repeated static floor, pavement and shelving boxes by material using InstancedMesh, retaining individual project tapes, animated props and replacement model meshes. Compact viewports use 512px directional shadow maps and a lower ambient update cadence; desktop retains its cinematic renderer. Browser tests now enforce a static batch count and measured draw-call budgets, and reproduce the 320px scene-status regression. A separate Chromium/Firefox/WebKit audit runs the catalogue and professional features with WebGL intentionally disabled, with axe WCAG 2/2.1 A/AA findings collected on Chromium. This is not a full cross-browser GPU or real-device benchmark. Baked lightmaps are not implemented. Current changes await CI and visual acceptance; preserve both archive branches and do not deploy until explicitly approved.

## 2.9 Director's Cut
Reviewed actual 2.7 renders. The entrance camera now approaches from a more open side of the cutaway, the background uses original day/night atmospheric gradients, and the planar puddle reflection is softened. `art/bake_floor_ao.py` produces a deterministic grayscale floor ambient-occlusion texture by cosine-weighted hemisphere ray tests against simplified static architectural occluders. It is generated in CI, loaded as a multiply overlay, and replaces the previous contact-shadow decals only after a successful load. The missing-texture fallback stays operational. This is an offline AO bake, not full global-illumination or direct-light baking. Full visual validation, GPU measurements on real devices, cross-browser checks and explicit release approval remain required. The production root is unchanged.
