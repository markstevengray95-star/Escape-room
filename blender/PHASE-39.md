# Phase 39 — human character improvements

First implementation: more detailed procedural facial geometry (jaw, cheeks, eyes, pupils, brows, ears, nose, lips), coat lapels, pockets, buttons and fingers. NPC motion uses opposing limbs, body roll, torso twist, and a gait cycle tied to actual patrol displacement. Speech follows the existing voice opening signal, with seeded blinking, head movement, subtle gestures, breathing and mission-mood expressions. Reduced motion disables nonessential animations. Existing cast, dialogue, route and multiplayer logic remain in place.

These are stylised original procedural Three.js humans, not photorealistic Blender characters. Existing Blender suit assets are retained for teammates. Remaining work: original sculpted/skinned Blender human models, authored locomotion and expression clips, visual inspection, live voice and browser regression tests, and production deployment verification. No external model or face licenses are introduced.

Tests: `test/character-motion.test.js` exercises pure animation targets and accessibility behavior; run `npm test`, `npm run build`, and existing browser smoke scripts before release.

## Second implementation — optional Blender human surfaces

Original continuous craniofacial and tailored coat surfaces, with sculpted cheek and eye-socket contours, subtle fabric folds and badge/fastener details. Models use authored metre-scale rig coordinates rather than automatic recentering; the runtime retains eye, lip, eyebrow, hair and limb animation. Per-character skin and coat colours are applied at load time. Existing meshes remain as invisible interaction targets and missing assets retain the visible procedural fallback. Stale scene loads are disposed.

Run **Generate Human Assets.bat** on Windows and commit `public/models/humans/` after verification, or download the generated artifact from the Human character assets workflow and copy its files into that directory. The workflow validates generation without committing binaries automatically. The full skeletal skinning, authored facial blendshapes and photorealistic textures are still outstanding; visual QA requires the generated models.

## Third implementation — weighted limb rig and grounded gait

The committed human head and coat GLBs are now present. Human arms and trousers use continuous runtime-generated weighted meshes, with two-bone skinning across elbows and knees. Shoes have separate ankle pivots. A two-bone inverse-kinematics walking cycle sets stance and swing targets, lowers the pelvis slightly and keeps shoes level. This is a runtime Three.js skeletal rig for limbs, not a full-body authored Blender armature. Existing multiplayer suit models and raycast interaction targets are retained. Added three numerical IK and gait tests. Visual review, full-body Blender skinning, authored facial blendshapes and photorealistic texture work remain open.

## Fourth implementation — procedural character materials

Original deterministic 128×128 skin, hair, fabric and rubber colour/height maps, physically based material settings and subtle micro-relief. The generated head and jacket receive material detail at runtime, including UV projection for custom Blender meshes without UV coordinates. The runtime skinned limbs receive fabric detail. All colours remain specific to each character, and textures own their GPU resources. No network texture downloads or new Blender exports are needed. Four tests cover map generation, UV fallback and material ownership. These are stylised procedural microtextures, not scanned photorealistic skin or authored hair cards. Full-body Blender rigging, facial blendshapes and visual QA remain outstanding.

## Fifth implementation — facial morphs and individual appearance

Stable fictional-character head proportions, four hair silhouettes, iris variation and optional glasses. Three actual runtime relative mouth blendshapes (jaw opening, lip rounding and smile), lower-lip movement, gaze shifts, eyebrow lift and smoother gesture transitions. Speech drives articulation using the existing audio amplitude envelope; it is not phoneme-level lip sync. Reduced-motion controls return facial morphs to rest. Four additional tests cover identity variation, bounded controls and actual Three.js morph weights. No new Blender export is required. Full-body Blender-authored rig and close-up visual review remain outstanding.

## Sixth implementation — connected runtime character armature

NPCs now share one connected hierarchy from pelvis through spine, neck, head, shoulders, elbows, wrists, hips, knees and ankles. Existing Blender surfaces attach to the same rest positions; weighted limb meshes and foot IK remain in use. Spine motion carries the shoulders and head, while independent hip pivots retain ground contact. Conversational poses include torso lean, counter-rotation, shoulder opening and wrist motion. Three tests check rest coordinates, parent propagation and reduced-motion behavior. This is a connected Three.js runtime armature, not yet an authored Blender armature export. The imported head and coat are still separate meshes. No asset regeneration is necessary for the runtime changes.

## Seventh implementation — Blender-authored armature pack

A separate optional generator authors a sixteen-joint full-body skeleton, weighted jacket, continuous sleeves and trousers, and reference head, neck, hands and feet. Exports use the runtime rest coordinates. The browser rebinds the authored garments by joint name to the existing animated skeleton; individual faces, hands and shoes are retained. The existing procedural limbs and Blender coat remain the fallback until the new pack is generated and committed. The verification script checks all named joints and skin attributes. Generate using **Generate Human Rig.bat**, verify, then commit `public/models/human-rig/`. The GitHub workflow also exports an artifact. The generated pack and close-up rendering have not yet been verified; authored animation clips and phoneme alignment remain outstanding.

## Eighth implementation — speech articulation and actual exported rig test

The committed full-body GLB is present. Added an integration test that parses the actual Blender binary, rebinds weighted garments to runtime joints, moves the actor and checks animated positions. Added text-derived viseme timing for prerecorded dialogue using audio duration, with browser word-boundary events when supported. Mouth shape controls combine with the existing amplitude envelope, including closed lips and rounded/open vowels. This remains approximate grapheme-based articulation, not phoneme-aligned audio analysis. No new model export required. Manual close-up review and production verification still outstanding.

## Ninth implementation — dedicated character quality and performance gate

The previous commit passed all GitHub CI steps, including real GLB integration, build, model verification, browser and multiplayer smoke, apparatus, load, reconnection and keyboard tests. The new character-specific browser fixture exercises two visible NPCs with the uploaded rig and with the rig blocked, animates them, checks finite deformed vertex positions, raycast targets, reduced-motion reset and conservative draw-call/triangle budgets, captures screenshots and checks geometry disposal. NPC raycasts now use three simple stable proxy meshes; replaced visual geometry is disposed rather than kept invisible. Screenshots and the new test outcome still require review before visual sign-off; the fixture is not a manual playthrough or real-device benchmark.

## Tenth implementation — regression repair

CI confirmed both rigged and fallback NPC rendering, interaction proxies, reduced-motion reset and resource cleanup. Two-NPC fixture peaks: rigged 120 draw calls / 35,094 triangles; fallback 124 / 32,838. The general regression run failed on teacher resume after reconnect (overlay remained visible). Move network heartbeats out of the render loop to reduce coupling with slow or throttled rendering; explicitly refresh on visibility changes. The reconnection test uses low graphics because it tests network behavior, asserts server phase transitions and emits client/server diagnostics if resume fails. No assertions removed or timeout extended. A fresh full CI pass is required. The screenshot artifact is available for review, but has not been visually inspected in this session.

## Eleventh implementation — screenshot-led visual polish

The heartbeat fix passed the entire CI suite and the exact commit 9347645 is READY in Vercel production. Reviewed both rendered character screenshots from workflow 46642569675. Visible issues: squared shoes, segmented shoulder-to-coat and waist transitions, and a prominent duplicate colour badge. Added rounded shoe/sole/heel forms, shoulder caps and yokes, a waist bridge, cuff detail and removed the redundant human team badge. Added browser checks for the finish pieces and additional conversation screenshots. This improves the existing stylised characters rather than delivering photorealistic humans. New render output and final regression results still require verification.
