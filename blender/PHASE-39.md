# Phase 39 — human character improvements

First implementation: more detailed procedural facial geometry (jaw, cheeks, eyes, pupils, brows, ears, nose, lips), coat lapels, pockets, buttons and fingers. NPC motion uses opposing limbs, body roll, torso twist, and a gait cycle tied to actual patrol displacement. Speech follows the existing voice opening signal, with seeded blinking, head movement, subtle gestures, breathing and mission-mood expressions. Reduced motion disables nonessential animations. Existing cast, dialogue, route and multiplayer logic remain in place.

These are stylised original procedural Three.js humans, not photorealistic Blender characters. Existing Blender suit assets are retained for teammates. Remaining work: original sculpted/skinned Blender human models, authored locomotion and expression clips, visual inspection, live voice and browser regression tests, and production deployment verification. No external model or face licenses are introduced.

Tests: `test/character-motion.test.js` exercises pure animation targets and accessibility behavior; run `npm test`, `npm run build`, and existing browser smoke scripts before release.
