# Phase 41 – photorealistic apparatus identity and environment redesign

## 41.1 audit (baseline: cd4dcf89edc084ba237525491a5632706d71fcf0)

- 24 GCSE physical questions, nine live apparatus builders; eight builders use a similar rectangular base. All stations use a 0.65 × 0.65 × 1.05 m pedestal irrespective of experiment. Live apparatus groups sit at 1.10 m and turn towards the player. The shared dark framed canvas monitors repeat similar shapes and typography. Current geometry is mostly runtime primitives, not detailed Blender models. Existing Blender assets are mostly passive scenery and cannot simply replace live interactive objects.
- 11 classic station investigations plus initial power circuit are separate guided interfaces. Keep them working while updating their scenery.
- Five environments already have independent layout modules (space, bio, chem, blackout, tomb); laboratory/ocean/climate use the same scaled base grid. Even independent layouts retain six rooms around a central passage. Redesign these incrementally rather than assuming all eight are identical.
- Current graphics profiles: low 33 ms frame interval, standard 16 ms, high uncapped with shadows. Asset loader rejects GLBs above 4 MB and caches up to 24 MB. These are ceilings, not measured FPS.
- Shared browser/server collision geometry and stable station IDs must be maintained. Do not change question readings, correct answers, scoring or access gates during visual changes. Keep moving parts and raycast targets registered; maintain guided fallback and keyboard/touch controls.

## Individual design inventory

| Question | Asset family / unique asset | Layout | Target envelope (W × D × H m) | Equipment and display |
|---|---|---|---|---|
| aqa-lab-0 | biology / compound-microscope | clinical split bench | 1.25 × 0.72 × 1.88 | binocular microscope, slide carrier, objective turret, focus knobs, eyepieces, LED illuminator; Circular optical field with calibrated reticle. Left-side microscope, right-side slide preparation tray. |
| aqa-lab-1 | chemistry / acid-indicator-rack | asymmetric wet bench | 1.2 × 0.68 × 1.52 | borosilicate tubes, dropper bottle, tube rack, waste dish, printed pH card; Printed colour scale beside sample; no floating monitor. Rack at back left, sample at front centre, waste at right. |
| aqa-lab-3 | physics / displacement-balance | split measurement bench | 1.4 × 0.75 × 1.65 | digital balance, graduated cylinder, metal specimen, graduation decals, sample tray; Separate balance LCD and physical cylinder scale. Balance left, tall cylinder right, specimen between. |
| aqa-space-0 | engineering / thruster-test-stand | bolted vertical test frame | 1.6 × 0.85 × 1.95 | thruster nozzle, load cell, cargo module, steel mounting brackets, shielded cables; Load-cell numeric display and force-vector plate. Suspended thruster over cargo fixture, side instrumentation. |
| aqa-space-2 | engineering / solar-array-meter | folded inclined array | 1.6 × 0.9 × 1.85 | solar cells, hinged array, DC power meter, mounting struts, cable connectors; Inset power and elapsed-time readouts; energy trace. Inclined panel dominates left, meter at right. |
| aqa-space-6 | physics / motion-telemetry-track | long rail | 2 × 0.65 × 1.6 | linear rails, sensor cart, optical gates, measurement ruler, logger; Velocity-time graph on separate low logger. Horizontal track, logger at near end. |
| aqa-bio-0 | biology / cell-imaging-microscope | clean culture workstation | 1.35 × 0.8 × 1.92 | trinocular microscope, sealed slide box, petri dishes, culture tray, pipette; Circular cell view with morphology key. Microscope right, culture samples left, clinical worktop. |
| aqa-bio-2 | biology / enzyme-water-bath | recessed thermostatic bath | 1.25 × 0.72 × 1.55 | stainless water bath, tube rack, thermometer, sample vials, digital thermostat; Bath thermostat and paired reaction observation. Recessed bath with vial rack behind, controls on front. |
| aqa-bio-3 | biology / osmosis-weighing | three-zone specimen bench | 1.5 × 0.75 × 1.54 | precision balance, pure-water beaker, salt-solution beaker, blotting pad, specimen; Balance LCD and before/after specimen record. Wet sample zone separated from dry weighing zone. |
| aqa-chem-1 | chemistry / alkali-titration-test | reagent shelf workbench | 1.35 × 0.75 × 1.78 | dropper pipette, tall reagent rack, sample tube, spill tray, pH reference; Bench-mounted colour reference strip. Reagent shelf at rear; sample in lowered front spill tray. |
| aqa-chem-6 | chemistry / temperature-rate-rig | clamped reaction stand | 1.45 × 0.75 × 1.88 | conical flask, water bath, retort stand, clamp, thermometer, stopwatch; Physical stopwatch and temperature gauges. Tall stand left, bath central, timing module right. |
| aqa-chem-7 | chemistry / paper-chromatography | vertical solvent chamber | 1.15 × 0.65 × 1.86 | glass jar, solvent, paper suspension, pencil baseline, ink applicator, lid; Actual paper spots and solvent-front ruler. Tall central glass vessel; small preparation shelf offset left. |
| aqa-blackout-0 | physics / electromagnetic-lifting-rig | industrial open frame | 1.45 × 0.8 × 1.9 | copper winding, iron core, paperclips, current meter, bench PSU, binding posts; Analog ammeter plus lifted-object counter. Overhead coil; clip tray below; power supply on side. |
| aqa-blackout-4 | physics / series-circuit-board | horizontal terminal board | 1.45 × 0.72 × 1.55 | resistors, banana sockets, switch, wires, resistance labels, isolated supply; Physical circuit and resistor markings; integrated status lights. Two resistor banks across sloped panel. |
| aqa-blackout-5 | engineering / motor-dynamometer | floor-mounted motor console | 1.7 × 0.9 × 1.8 | motor housing, cooling fins, shaft, coupling, guard, power meter; Industrial meter face and energy/time graph. Motor on low mounting bed; meter on raised side column. |
| aqa-tomb-0 | physics / ray-box-optical-bench | long low optical bench | 1.75 × 0.72 × 1.5 | ray box, glass block, angle protractor, optical rail, laser aperture; Ray path drawn directly on protractor board. Low horizontal light path on field survey table. |
| aqa-tomb-2 | physics / stone-haul-track | extended stone track | 2.1 × 0.76 × 1.48 | stone block, force gauge, rope, track ruler, pulley; Force gauge and engraved distance marks. Long stone track with offset pulling point. |
| aqa-tomb-3 | physics / artefact-displacement | field sampling bench | 1.48 × 0.8 × 1.75 | portable balance, graduated cylinder, stone artefact, specimen crate, brush; Portable scale and cylinder graduation markings. Crate on left, cylinder on separate raised platform. |
| aqa-ocean-1 | chemistry / marine-water-test | sealed sampling tray | 1.35 × 0.76 × 1.63 | sample bottle, test tube, marine dropper, drain tray, water-resistant pH card; Water-resistant pH colour strip and sample ID. Inset tray with marine sample bottle behind. |
| aqa-ocean-2 | engineering / sediment-density-scanner | rugged split instrument | 1.55 × 0.8 × 1.76 | sediment core, sealed sample tray, balance, calibrated volume scanner, gasketed housing; Separate mass display and volume scan readout. Rugged balance left; scanner gantry right. |
| aqa-ocean-5 | engineering / marine-pump-energy | piped pump skid | 1.75 × 0.92 × 1.87 | centrifugal pump, inlet pipe, outlet pipe, flanges, pressure housing, power meter; Inset marine control panel and energy trace. Asymmetric pipework loops around pump; meter on bulkhead. |
| aqa-climate-1 | engineering / infrared-gas-analyser | upright analyser rack | 1.42 × 0.78 × 1.94 | infrared sensor, sample port, gas cell, tubing, vented enclosure; Wide absorption spectrum with wavelength axis. Rack-mounted analyser above removable sampling module. |
| aqa-climate-2 | physics / ice-density-sensor | insulated sample bench | 1.48 × 0.82 × 1.66 | ice sample, insulated tray, precision scale, volume scanner, temperature probe; Mass readout and measured volume display. Cold sample tray at left, shielded scanner right. |
| aqa-climate-5 | engineering / polar-heater-energy | vertical thermal test cabinet | 1.45 × 0.85 × 1.98 | heating element, vent grille, ceramic supports, insulation casing, power meter; Thermostat-style meter and cumulative energy trace. Heater in tall guarded housing; meter recessed below. |

## Classic equipment

| Station | Layout | Apparatus |
|---|---|---|
| microscope | Clinical optical bench | Microscope, slide carrier, objective turret |
| indicator | Wet test rack | Test tubes, dropper, printed pH scale |
| moments | Freestanding beam balance | Pivot, calibrated beam, hanging masses |
| density | Split mass/volume bench | Balance, graduated cylinder, specimen |
| equation | Reaction preparation bench | Molecular model pieces, reaction tray |
| graph | Radiation measurement console | Detector, timer, count-rate plot |
| osmosis | Membrane test bench | Specimens, beakers, precision balance |
| separation | Filtration and evaporation stand | Funnel, filter paper, evaporating basin |
| energy | Power measurement rig | Meter, power source, load |
| variables | Fair-test planning desk | Method card, sample trays, control labels |
| spectrum | Optical analyser | Light source, optical assembly, wavelength scale |
| power | Circuit repair panel | Isolator, cell, switch, resistor terminals |

## Environment direction

| Room | Current layout | New architectural direction | Key differences |
|---|---|---|---|
| lab | shared scaled grid | Island benches and linked preparation rooms | Central research island, wet chemistry alcove, glass-fronted control room |
| space | independent six-compartment layout | Connected spacecraft modules | Narrow transfer tube, offset airlocks, engineering equipment bays |
| bio | independent unequal clinical wings | Containment and decontamination suite | Clean corridor, gowning vestibule, separate specimen rooms |
| chem | independent analytical wings | Fume-hood and island-bench laboratory | Separated reagent store, wet work zones, safety checkpoint |
| blackout | independent industrial halls | Turbine hall and switchgear gallery | Large equipment hall, fenced switchgear, elevated-looking service gallery on one walkable level |
| tomb | independent pillar and gallery layout | Irregular archaeological passage network | Offset chambers, stone niches, excavation platforms |
| ocean | shared scaled grid | Subsea pressure-module station | Linked pressure modules, curved-looking bulkheads, observation and pump bays |
| climate | shared scaled grid | Polar field research station | Insulated cabins, utility corridor, sampling and heater room |

## Implementation contracts

- Original Blender assets must use metric dimensions, applied transforms, named moving components and pivots, authored PBR materials, bevels and weighted normals. Export GLB with textures embedded; use deterministic generation, manifest hashes and asset verification. Do not bake sample motion or fixed answer text into meshes.
- Distinct physical readouts: integrate values into actual scales, meters, paper and lenses wherever possible. Keep the accessible HUD separate from decorative displays.
- Proposed per-active-apparatus budgets: 45k triangles, 90 draw calls, textures up to 1024², <4 MB per GLB, 24 MB loader cache. Target 30 FPS on representative school hardware; profile before claiming performance.
- Preserve at least 1.2 m usable passage in redesigned areas and prove reachability with shared collision/navigation tests. Existing pedestal envelopes remain until Phase 41.6/41.8.
- Baseline screenshots are generated for all 24 active apparatus in a consistent styled WebGL fixture and uploaded to GitHub Actions. This is an isolated render, not a claim of photorealism or a full room inspection. Record geometry and rendering metrics to compare with future asset packs.

## Delivery order

41.2 biology; 41.3 chemistry; 41.4 physics; 41.5 engineering/environment; 41.6 station placement and footprints; 41.7 independent displays; 41.8 architecture and navigation; 41.9 PBR materials; 41.10 animations; 41.11 lighting; 41.12 optimisation; 41.13 testing/deployment.

## 41.2a: interactive biology equipment geometry

Four GCSE biology stations now have distinct runtime instrument geometry: two differently arranged binocular/trinocular microscopes with curved cast arms, objective turrets, mechanical stages, focus wheels and circular optical views; a recessed enamel water bath with integral thermostat and reagent vials; and separate wet/dry osmosis areas with an integrated balance LCD, hollow beakers and a specimen tray. Introduced shared rounded manufactured edges, material finishes and hollow lathed vessels. Existing actions, target IDs, scientific models and HUD controls are preserved. The existing station collision footprint remains unchanged until the layout phase. A Blender 4.x reference generator is included, but its GLB output has not been generated or integrated into the live simulation; current geometry is procedural Three.js, not photorealistic Blender output. CI and before/after screenshot inspection are pending. Existing Phase 41.1 baseline artifact will remain tied to its original commit.

## 41.3a: distinct live chemistry workstations

Replaced the three indicator workstations with different wet-bench, raised reagent shelf and marine tray arrangements, labelled reagent bottles, hollow glass test tube, waste vessel, pipette and a bench-mounted printed pH comparison card. Added a clamped conical flask reaction-rate rig with separate stopwatch and thermometer readouts; replaced the chromatography monitor with a tall developing chamber, paper suspension clip, pencil, ink bottle, solvent scale and physically visible dye spots. Gas analysis remains unchanged until engineering overhaul. Shared PBR material/rounded geometry helpers remain independently disposable. All existing scientific procedure models and HUD controls are unchanged. New geometry is procedural Three.js, not generated Blender GLBs; photorealism, screenshot review and release checks remain outstanding. The Phase 41.1 baseline workflow passed; biology workflow was still running at this commit.

## 41.4a: physics instrument and mechanical rig overhaul

Biology full CI passed (46683898081). Chemistry individual apparatus browser fixtures passed; overall CI was still running when this stage began. Reworked the electromagnet into a steel lifting gantry with continuous copper winding, bent-wire clips, PSU and numeric ammeter; the series circuit into a low terminal board with actual wire routes, resistor colour bands, printed values and isolation switch. Replaced the tomb work-done station with a measured track, rope, stone and separate force gauge; optics has a low angled readout and glass block; density experiments have separate mass LCD and volume scale/readout, hollow cylinders and room-specific samples; space motion uses wheeled cart, rail and optical gates. The data logger's other engineering variants and thruster remain for 41.5. This is procedural runtime geometry, not photorealistic Blender exports. Current collision footprints are retained pending the layout redesign. Existing model/scoring APIs are unchanged; CI and screenshot review are required.

## 41.5a: engineering chassis and Blender export workflow

Six engineering investigations now use distinct authored metric chassis: solar array mount, motor dynamometer, piped marine pump, insulated heater cabinet, thruster test frame and infrared analyser rack. Live readouts, movable couplings, cargo, simulated heat and sensor placement remain controlled by their existing scientific models. The shared engineering-shells.json specification drives both the rounded Three.js fallback and real Blender 4.x GLB export; the runtime loads the authored GLB in its original coordinates, substitutes only passive shell geometry and safely disposes a late-arriving model after closing. Added a GitHub Actions Blender generation workflow and optional Windows batch file; verified pack hashes/size are checked when generated models are committed. Blender is not installed in the assistant container; the generation job has been configured but its output has not yet been verified or committed. The six live fallback designs are implemented; photoreal asset inspection, collision enlargement and deployment remain outstanding.

## 41.6a: differentiated physical workstations and shared footprints

Replaced identical pedestal meshes throughout all eight environments with purpose-built clinical/wet/split benches, long track tables, terminal boards, vertical frames, industrial cabinets, field platforms and instrument consoles. All 88 station centres and stable IDs are preserved. The shared layout decorator grows each collision footprint conservatively against existing furniture, walls and other stations, reducing dimensions where necessary. Both browser movement and authoritative server collision checks use the same rectangle; all nine active apparatus handlers use the shared worktop height. Added tests for all 24 design assignments, 88 station footprints and full-gates-open reachability, while retaining existing gated mission escape tests. This is station furniture rather than a complete architectural redesign. Apparatus itself is still compact pending further integration of the target envelopes. The first Blender generation run failed because Ubuntu Blender 4.0.2 lacked NumPy; the generation workflow now installs python3-numpy and enables auto smooth when supported. New CI and generated pack inspection are pending.

## 41.7a: independent schematics and device displays

Phase 41.6's new footprint reachability and themed escape tests passed, but the older full multiplayer escape test still planned routes using legacy pedestal geometry. Updated it to use the authoritative scenario layout and assert the actual server position reached each object. This retains the full multiplayer escape and team-isolation checks. Replaced guided-panel title-pattern illustrations with 24 explicitly authored labelled diagrams, one for every GCSE practical, and added coverage tests. Replaced the four engineering energy displays with individual solar, motor, pump and thermal instrument compositions; motion keeps the velocity-time chart. Engineering Blender generation run 46687830252 succeeded, producing six checksum-verified GLBs (artifact 15509612927). The pack is generated but not yet committed to public/models/engineering-apparatus; live code retains procedural fallback. Full CI and visual review remain required.

## 41.8a: independent research facility architecture

Phase 41.7 full CI passed (46845996478). The user committed all six Blender engineering GLBs and the manifest in 53ccfc0e; asset-pack CI remains in progress. Replaced the former shared scaled-grid layout for ocean and climate with separate metric layouts: an asymmetric 32 × 24 m subsea facility with pressure transfer partitions and pump/sample bays, and a 30 × 28 m polar facility with offset cabins and utility corridor partitions. Added two laboratory preparation/storage islands and internal screen partitions while retaining legacy puzzle positions for classic/exploration compatibility. Explicit room bounds, door geometry and authoritative collision rectangles are shared by client/server; renderer uses the actual corridor edges and named Blender furniture assets. Added architectural invariants to existing gated mission, all-station navigation, equipment and mystery tests. The other five existing themed floor plans are retained for subsequent refinement. Tests and screenshot review are pending; no production validation yet.

## 41.9a: equipment surface finishes and live Blender verification

Added deterministic 128 × 128 shared roughness/height textures for brushed steel, ceramic, moulded plastics, rubber and stone. The material factory applies them to active instrument geometry, station furniture and untextured engineering Blender chassis, preserving existing authored textures. Shared texture ownership avoids disposal on apparatus close; low graphics disables new bump/roughness maps, standard/high retain them. Transparent glass and liquids now use dielectric MeshPhysicalMaterial highlights and clearcoat, retaining alpha ordering for nested glass and sample colours; no expensive full transmission/refraction pass is enabled. Added a moving meniscus on the displacement cylinder. Updated the 24-view screenshot fixture with an environment reflection map and explicit load/substitution assertions for each of the six committed Blender shells. Existing full architecture unit tests and build passed, browser regression ongoing when work began. New test suite and visual review pending; this is improved PBR realism, not a verified photorealistic render.

## 41.10a: responsive apparatus motion

Phase 41.8 and 41.9 full CI passed, including all six live Blender substitution checks. Added visual-only transform interpolation for every world practical handler, retargeting from the current visible pose and settling exactly on the model target. Existing frame loop drives all motion; no timers or changes to scientific evidence. Includes slide and microscope stage travel, density sample/meniscus, osmosis specimen, clip lifting, switch motion, optical changes, motion cart, cargo and chromatography. Added pipette squeeze/falling drop cue, rotating motor/pump coupling and a restrained simulated thruster flame pulse. Reduced motion snaps to final pose and disables ambient motion. Disposal stops updates. Added regression tests for interpolation, retargeting and reduced motion. Actual browser animation and production verification remain pending.

## 41.11a: distinct room lighting and active instrument task light

Phase 41.10 CI caught an incorrect microscope stage-glass mesh assignment (the string name was stored in the variable); corrected it while preserving the new animation. Eight room-specific ceiling fixture silhouettes (panel, diffuser, strip, rail, guarded industrial, lantern, bulkhead, sealed) now replace the repeated light box. Each room has a six-zone lighting colour/gain profile and scenario-specific key-light direction. Crisis dimming blends with each zone rather than resetting all lights to the same colour. A single reusable, non-shadow-casting neutral task spotlight illuminates the active apparatus and switches off on close, retaining legible sample colours. No extra shadow maps, no flicker, and no scientific state changes. Added fixture/lighting profile tests. CI and screenshot inspection pending; Phase 41.10 requires regression confirmation.

## 41.12a: measured rendering optimisation

Phase 41.11 full CI passed (46866841372). Inspected its 24-view contact sheet and metrics; previous isolated apparatus range was 1,588–19,446 triangles and 13–63 draw calls, with all six Blender models loaded. Replaced excess small rounded-box/cylinder/torus tessellation with detail-aware geometry (low/standard/high creation profiles), batched static station furniture by matching material and shadow flags while preserving raycast interaction, and removed/disposed passive procedural shells immediately after successful Blender substitution. Static fallback geometry is excluded from animation snapshots. The baseline screenshot test now uses the actual station furniture and checks every practical against the original 45k triangle/90 draw-call budget, plus a low-mode pass against standard triangle counts. Added geometry, batching, raycast and all-88-station draw-budget tests. Hardware FPS and full-room screenshot sign-off remain outstanding; the baseline test is a headless isolated rig measurement, not proof of school laptop FPS. New CI pending.

## 41.13a: final release verification

Phase 41.12 passed 166 unit tests, production build and the apparatus/browser checks preceding the performance gate. The visual baseline captured the 24 standard views, but a missing visualBudgets import prevented the new budget assertions and low-mode pass from running. Corrected the import without relaxing the thresholds. Vercel's production alias was READY for a9ff4f498a6b5c3ec8034644813f0513d2992c6f before this correction. Final CI and deployment commit verification remain required; actual classroom laptop FPS remains a manual acceptance check.

## 42.1: bench-fitted apparatus installations

Phase 41.13 production was READY at 391a272346275e0d1512f46c1c41dcb8a9f0756f, with final CI still running when this follow-up began. All nine world handlers now mount their interactive rigs using bench-specific measured bounds and a reserved envelope for moving components. The visual scale is capped at 1.48 and constrained by width, depth, height and facing angle; compact benches may require a reduction instead of an enlargement. Physics/evidence remains in local simulation coordinates, no station collision changes. Engineering Blender and procedural shells share the same parent transform. Added bounds and facing tests across all 88 stations and 16 viewing angles, plus visual baseline instrumentation to report actual scale. New CI/visual review pending; this is a spatial presentation improvement, not a claim that every rig is larger.

## 42.2a: Blender biology casings

Phase 41 final regression passed (46874788817). Replaced the old non-integrated biology reference export with four static, authored-origin GLB shell designs. Cast microscope bases/arms, head seams and fasteners, water-bath rim and supports, and osmosis wet/dry tray surfaces are generated using Blender bevels and material batches; selected passive fallback meshes are replaced only after a successful validated load. All moving/registered controls, specimen, liquid and readouts remain unchanged. New generation workflow uploads the four files plus manifest, and existing CI checks model integrity and live substitutions when the pack is installed. Generation and full regression are pending. Models are not yet committed or visually verified.

## 42.3a: chemistry casings and automated model publishing

Phase 42.2 fallback integration CI passed. Dedicated biology export still running at inspection. Added five distinct static Blender chemistry shells: acid rack, raised alkali rack, marine sample tray, retort/clamp stand and chromatography suspension mount. Live dropper, samples, liquids, displays and registered controls are unchanged. Shared local origins preserve installation geometry and animation. Dedicated combined generation/publish workflow builds both packs, checks manifest hashes and GLB structures, commits only the two verified asset folders if main still matches the authoring commit, and triggers a read-only full regression after completion. No force push. Automatic publish uses the repository-scoped Actions token; if repository permissions or branch protection prevent it, use the verified artifact instead. Browser fixtures assert all five live chemistry substitutions when installed. Generation, auto-publication, regression and production visual inspection pending.

## 42.4a: Blender physics apparatus

Added nine static, authored-origin shells for electromagnet, circuit, four density environments, optics, work/force track and motion photogates. Passive structural parts only are replaced; connected wires, live indicators, measurement controls, specimens, carts and moving parts remain procedural. Corrected displayed refraction beam height to intersect the glass. The verified combined publication workflow now generates all 18 Phase 42 shells across biology, chemistry and physics, checks each manifest and publishes only generated assets when the authoring commit is still current. Browser baseline checks nine physics substitutions whenever installed. Full exported-pack visual review and regression remain pending; no claim that new assets are already published.

## 42.5: live apparatus close-up inspection

All 18 new biology, chemistry and physics Blender assets published automatically in 864b8dea; full post-publication CI passed (46878952021). Added an optional close-up view for all nine practical handlers. The existing renderer draws the actual live rig against a neutral background with dedicated lights using an independent orbit camera. Player coordinates, collision checks, multiplayer heartbeat, timer and evidence remain unchanged. Pointer drag, scroll zoom, direct click on registered visible control meshes and keyboard-accessible orbit/zoom/reset buttons; Escape returns to room view before leaving the apparatus. Closing/solving/pausing the practical clears inspection. Added camera limits test and actual gameplay inspection entry/orbit/zoom/exit regression. New CI and rendered inspection review pending.

## 42.6: apparatus operating sounds

All nine practical handlers now report neutral sound cues derived from actual before/after simulation state. Procedural filtered noise and short tones model pipette droplets, mechanical adjustment, switches, specimen handling, liquid movement, recording, reaction bubbles, tracks and simulated thruster operation. Motor, pump and heater use distinct quiet continuous loops while the simulated device is running. Closing, recording, resetting, muting, opening a modal or hiding the tab stops the loop. Existing master sound toggle, volume and director ducking remain in control; sound stays opt-in. No external services or downloaded samples, no scientific correctness cues. Added state-to-sound and loop transition tests. Actual listening review and full regression pending.

## 42.7a: distinct environmental infrastructure

Phase 42.5 inspection CI passed; Phase 42.6 audio checks completed successfully. Added eight thematic upper side-wall systems across the six compartments in each environment: ventilation ducts, filtration grilles, extraction pipework, spacecraft conduits, industrial busbar enclosures, stone relief carving, pressure pipes and insulated polar services. Each deterministic plan stays above 2.30 m, avoiding floor collision, windows, experimental targets and additional lights. Geometry is instanced by shape/material with at most six added draw calls per scenario before culling, no additional shadow maps. Added geometry/bounds and render-batch regression tests. Full CI and visual review of the new scenery pending.

## 43.1a: evolving local emergencies

Phase 42 full automated validation passed at 9935bca (177 tests, all 24 installed Blender rigs, eight multiplayer scenarios). Phase 43.1 builds on the existing crisis and repair protocol rather than adding another timer or failure rule. Four deterministic fault sources per scenario now derive status from the authoritative existing investigation prerequisites and repair activation; progress reduces local stress, activation extinguishes it, and classic non-repair missions clear faults automatically when requirements are met. Two batched overhead status meshes show orange/amber/green fault state; the existing particle cloud is redistributed to uncleared local sites, bounded by the existing quality budget. Room lighting follows the local fault stress instead of globally tinting every compartment. Paused, reduced-motion, low-quality and opt-out behaviour is preserved. HUD reports faults cleared and ready-for-activation system. Added deterministic geometry, state transitions and particle-limit tests. New CI and actual gameplay visual review pending.

## 43.2a: searchable environmental storage

Added three scenario-specific shallow wall-mounted storage sites per environment (24 planned), enabled in equipment or mystery missions. Deterministic placement checks existing collisions, gear, story sites and approach clearance. Animated hinged doors reveal readable optional scientific records, which must be opened before collection and are saved in shared team state and notebook. Server checks proximity and room membership through the existing action validator. No mandatory puzzle, score, deadline or collision changes. Added deterministic placement and immutable transition tests. Full CI and actual storage interaction review pending.

## 43.3a: linked practical evidence reviews

Phase 43.1 passed full CI. Added eight optional cross-investigation dossiers for standard GCSE missions with mystery, branching or repair enabled. Each dossier links two specific assigned practical question IDs and unlocks at the second station only after both canonical records exist in shared state. Review shows the actual recorded methods and readings, including randomised quantities, requires both conclusions to be selected and verifies them on the server using the stored records. Notebook lists prerequisites and unlocked station. No new mandatory gate, score change or custom/KS3 disruption. Separate sample/run caveats prevent unsupported scientific comparisons. Added eight-scenario state/assignment tests. Final CI and gameplay review pending.

## 43.4a: mission cinematics and emergency transmissions

Phase 43.2 full CI passed. Eight authored mission introduction sequences, optional in solo setup, show the actual environment with a separate camera at the safe spawn location and a slow bounded pan. Introduction is skippable and precedes the solo timer. Existing unique ending beats now render with a separate safe-position camera and unobscured scene backdrop. Emergency escalation and system restoration generate short non-blocking transmissions during gameplay; no interruption to multiplayer movement or shared timer. Reduced-motion and emergency effects settings are respected. Added camera-bound and event-transition tests. New full CI and actual cinematic visual review pending.

## 43.5a: contextual personnel interactions

Phase 43.3 and 43.4 unit/build checks passed at inspection; full browser suites were still running. Upgraded all sixteen existing characters with progress-aware status, evidence and system recovery conversations. Character-specific science and engineering phrasing draws only on actual collected records, solved assigned stations and authoritative repair states. Optional linked reviews are mentioned only after both records are verified. Teachers' guidance-off setting now hides both direct next-step and science-advice topics and blocks direct requests; status remains factual. Expressions reflect successful progress, critical emergencies and restored systems. Existing NPC recorded voices remain supported; newly composed dynamic lines use the existing browser voice fallback, with captions when no suitable voice is available. No new external voice service, answer keys or state changes. Added all-eight-scenario dialogue and teacher guidance regression tests. Full CI and listening/visual checks pending.

## 43.6a: physical repair panels and voice build correction

43.4 and 43.5 main validation passed. Separate Kokoro voice generation failed with int32 versus float ONNX input mismatch; generation script now converts model inputs to declared tensor dtypes using a session adapter. Added 32 scenario-themed fictional repair panels with three interactive component-fitting steps per system. The usual final console opens a schematic panel: select or drag a module into its matching slot, attach a simulated data link and seat a verification token. Each ordered step is checked by the authoritative transition, saved in shared state, and final verification invokes the existing repair transition. Server applies existing control-room proximity checks. Legacy stabilise action remains for compatibility with old clients/tests; new game UI uses step-by-step repairs. No real electrical or machine procedure, new timer or evidence requirement. Added ordered-transition tests across all eight scenarios. New CI, generation and actual pointer/keyboard review pending.

## 43.7a: shared team coordination

Phase 43.6 unit/build checks passed; voice generation progressed past the previous dtype error and full CI was still running. Added a private, advisory team board to the multiplayer notebook: choose an unfinished assigned investigation, mark working/request help/clear, see online teammates' statuses and existing specialties, and review a capped feed of verified discoveries. Server validates structured task IDs and modes, isolates teams, disallows changes while paused/ended, clears completed intents and suppresses offline intents. No free-text chat, score incentives, task locks or answer keys. Added repair-step and linked-review to relevant specialty action recognition. Tests cover independent parallel claims, completed/offline task cleanup, bounded verified feed, team isolation and pause. Full validation pending.

## 43.8a: replay variation

New AQA solo runs and classroom teams receive a bounded replay seed. The seed chooses among prevalidated optional cabinet wall positions within the same compartment and emphasizes one of the four local fault sources. Client sync repositions existing cabinet meshes using the public team seed; the server checks interactions against the identical seeded position. A mission run reference and primary fault are visible in the notebook. No change to core layout, gate dependencies, answer keys, scores, scientific mystery diagnosis, or time limit. Classic/custom sessions keep the original placement; previously assigned missions without a seed remain compatible. Added deterministic seed, cross-scenario placement, unchanged crisis mechanics and team-polling tests. Final full CI, voice-pack generation and visual/manual review pending.
