// Phase 41.1 design contracts. Target envelopes are metres (width, depth, total height);
// they describe intended future installations, not current collision geometry.
export const apparatusDesigns=Object.freeze(Object.fromEntries([
  [
    "aqa-lab-0",
    "biology",
    "compound-microscope",
    "clinical split bench",
    [
      1.25,
      0.72,
      1.88
    ],
    [
      "binocular microscope",
      "slide carrier",
      "objective turret",
      "focus knobs",
      "eyepieces",
      "LED illuminator"
    ],
    "Circular optical field with calibrated reticle",
    "Left-side microscope, right-side slide preparation tray"
  ],
  [
    "aqa-lab-1",
    "chemistry",
    "acid-indicator-rack",
    "asymmetric wet bench",
    [
      1.2,
      0.68,
      1.52
    ],
    [
      "borosilicate tubes",
      "dropper bottle",
      "tube rack",
      "waste dish",
      "printed pH card"
    ],
    "Printed colour scale beside sample; no floating monitor",
    "Rack at back left, sample at front centre, waste at right"
  ],
  [
    "aqa-lab-3",
    "physics",
    "displacement-balance",
    "split measurement bench",
    [
      1.4,
      0.75,
      1.65
    ],
    [
      "digital balance",
      "graduated cylinder",
      "metal specimen",
      "graduation decals",
      "sample tray"
    ],
    "Separate balance LCD and physical cylinder scale",
    "Balance left, tall cylinder right, specimen between"
  ],
  [
    "aqa-space-0",
    "engineering",
    "thruster-test-stand",
    "bolted vertical test frame",
    [
      1.6,
      0.85,
      1.95
    ],
    [
      "thruster nozzle",
      "load cell",
      "cargo module",
      "steel mounting brackets",
      "shielded cables"
    ],
    "Load-cell numeric display and force-vector plate",
    "Suspended thruster over cargo fixture, side instrumentation"
  ],
  [
    "aqa-space-2",
    "engineering",
    "solar-array-meter",
    "folded inclined array",
    [
      1.6,
      0.9,
      1.85
    ],
    [
      "solar cells",
      "hinged array",
      "DC power meter",
      "mounting struts",
      "cable connectors"
    ],
    "Inset power and elapsed-time readouts; energy trace",
    "Inclined panel dominates left, meter at right"
  ],
  [
    "aqa-space-6",
    "physics",
    "motion-telemetry-track",
    "long rail",
    [
      2,
      0.65,
      1.6
    ],
    [
      "linear rails",
      "sensor cart",
      "optical gates",
      "measurement ruler",
      "logger"
    ],
    "Velocity-time graph on separate low logger",
    "Horizontal track, logger at near end"
  ],
  [
    "aqa-bio-0",
    "biology",
    "cell-imaging-microscope",
    "clean culture workstation",
    [
      1.35,
      0.8,
      1.92
    ],
    [
      "trinocular microscope",
      "sealed slide box",
      "petri dishes",
      "culture tray",
      "pipette"
    ],
    "Circular cell view with morphology key",
    "Microscope right, culture samples left, clinical worktop"
  ],
  [
    "aqa-bio-2",
    "biology",
    "enzyme-water-bath",
    "recessed thermostatic bath",
    [
      1.25,
      0.72,
      1.55
    ],
    [
      "stainless water bath",
      "tube rack",
      "thermometer",
      "sample vials",
      "digital thermostat"
    ],
    "Bath thermostat and paired reaction observation",
    "Recessed bath with vial rack behind, controls on front"
  ],
  [
    "aqa-bio-3",
    "biology",
    "osmosis-weighing",
    "three-zone specimen bench",
    [
      1.5,
      0.75,
      1.54
    ],
    [
      "precision balance",
      "pure-water beaker",
      "salt-solution beaker",
      "blotting pad",
      "specimen"
    ],
    "Balance LCD and before/after specimen record",
    "Wet sample zone separated from dry weighing zone"
  ],
  [
    "aqa-chem-1",
    "chemistry",
    "alkali-titration-test",
    "reagent shelf workbench",
    [
      1.35,
      0.75,
      1.78
    ],
    [
      "dropper pipette",
      "tall reagent rack",
      "sample tube",
      "spill tray",
      "pH reference"
    ],
    "Bench-mounted colour reference strip",
    "Reagent shelf at rear; sample in lowered front spill tray"
  ],
  [
    "aqa-chem-6",
    "chemistry",
    "temperature-rate-rig",
    "clamped reaction stand",
    [
      1.45,
      0.75,
      1.88
    ],
    [
      "conical flask",
      "water bath",
      "retort stand",
      "clamp",
      "thermometer",
      "stopwatch"
    ],
    "Physical stopwatch and temperature gauges",
    "Tall stand left, bath central, timing module right"
  ],
  [
    "aqa-chem-7",
    "chemistry",
    "paper-chromatography",
    "vertical solvent chamber",
    [
      1.15,
      0.65,
      1.86
    ],
    [
      "glass jar",
      "solvent",
      "paper suspension",
      "pencil baseline",
      "ink applicator",
      "lid"
    ],
    "Actual paper spots and solvent-front ruler",
    "Tall central glass vessel; small preparation shelf offset left"
  ],
  [
    "aqa-blackout-0",
    "physics",
    "electromagnetic-lifting-rig",
    "industrial open frame",
    [
      1.45,
      0.8,
      1.9
    ],
    [
      "copper winding",
      "iron core",
      "paperclips",
      "current meter",
      "bench PSU",
      "binding posts"
    ],
    "Analog ammeter plus lifted-object counter",
    "Overhead coil; clip tray below; power supply on side"
  ],
  [
    "aqa-blackout-4",
    "physics",
    "series-circuit-board",
    "horizontal terminal board",
    [
      1.45,
      0.72,
      1.55
    ],
    [
      "resistors",
      "banana sockets",
      "switch",
      "wires",
      "resistance labels",
      "isolated supply"
    ],
    "Physical circuit and resistor markings; integrated status lights",
    "Two resistor banks across sloped panel"
  ],
  [
    "aqa-blackout-5",
    "engineering",
    "motor-dynamometer",
    "floor-mounted motor console",
    [
      1.7,
      0.9,
      1.8
    ],
    [
      "motor housing",
      "cooling fins",
      "shaft",
      "coupling",
      "guard",
      "power meter"
    ],
    "Industrial meter face and energy/time graph",
    "Motor on low mounting bed; meter on raised side column"
  ],
  [
    "aqa-tomb-0",
    "physics",
    "ray-box-optical-bench",
    "long low optical bench",
    [
      1.75,
      0.72,
      1.5
    ],
    [
      "ray box",
      "glass block",
      "angle protractor",
      "optical rail",
      "laser aperture"
    ],
    "Ray path drawn directly on protractor board",
    "Low horizontal light path on field survey table"
  ],
  [
    "aqa-tomb-2",
    "physics",
    "stone-haul-track",
    "extended stone track",
    [
      2.1,
      0.76,
      1.48
    ],
    [
      "stone block",
      "force gauge",
      "rope",
      "track ruler",
      "pulley"
    ],
    "Force gauge and engraved distance marks",
    "Long stone track with offset pulling point"
  ],
  [
    "aqa-tomb-3",
    "physics",
    "artefact-displacement",
    "field sampling bench",
    [
      1.48,
      0.8,
      1.75
    ],
    [
      "portable balance",
      "graduated cylinder",
      "stone artefact",
      "specimen crate",
      "brush"
    ],
    "Portable scale and cylinder graduation markings",
    "Crate on left, cylinder on separate raised platform"
  ],
  [
    "aqa-ocean-1",
    "chemistry",
    "marine-water-test",
    "sealed sampling tray",
    [
      1.35,
      0.76,
      1.63
    ],
    [
      "sample bottle",
      "test tube",
      "marine dropper",
      "drain tray",
      "water-resistant pH card"
    ],
    "Water-resistant pH colour strip and sample ID",
    "Inset tray with marine sample bottle behind"
  ],
  [
    "aqa-ocean-2",
    "engineering",
    "sediment-density-scanner",
    "rugged split instrument",
    [
      1.55,
      0.8,
      1.76
    ],
    [
      "sediment core",
      "sealed sample tray",
      "balance",
      "calibrated volume scanner",
      "gasketed housing"
    ],
    "Separate mass display and volume scan readout",
    "Rugged balance left; scanner gantry right"
  ],
  [
    "aqa-ocean-5",
    "engineering",
    "marine-pump-energy",
    "piped pump skid",
    [
      1.75,
      0.92,
      1.87
    ],
    [
      "centrifugal pump",
      "inlet pipe",
      "outlet pipe",
      "flanges",
      "pressure housing",
      "power meter"
    ],
    "Inset marine control panel and energy trace",
    "Asymmetric pipework loops around pump; meter on bulkhead"
  ],
  [
    "aqa-climate-1",
    "engineering",
    "infrared-gas-analyser",
    "upright analyser rack",
    [
      1.42,
      0.78,
      1.94
    ],
    [
      "infrared sensor",
      "sample port",
      "gas cell",
      "tubing",
      "vented enclosure"
    ],
    "Wide absorption spectrum with wavelength axis",
    "Rack-mounted analyser above removable sampling module"
  ],
  [
    "aqa-climate-2",
    "physics",
    "ice-density-sensor",
    "insulated sample bench",
    [
      1.48,
      0.82,
      1.66
    ],
    [
      "ice sample",
      "insulated tray",
      "precision scale",
      "volume scanner",
      "temperature probe"
    ],
    "Mass readout and measured volume display",
    "Cold sample tray at left, shielded scanner right"
  ],
  [
    "aqa-climate-5",
    "engineering",
    "polar-heater-energy",
    "vertical thermal test cabinet",
    [
      1.45,
      0.85,
      1.98
    ],
    [
      "heating element",
      "vent grille",
      "ceramic supports",
      "insulation casing",
      "power meter"
    ],
    "Thermostat-style meter and cumulative energy trace",
    "Heater in tall guarded housing; meter recessed below"
  ]
].map(([id,family,asset,layout,envelope,components,display,composition])=>[id,Object.freeze({family,asset,layout,envelope:Object.freeze(envelope),components:Object.freeze(components),display,composition})])));
export const classicDesigns=Object.freeze(Object.fromEntries([
  [
    "microscope",
    "Clinical optical bench",
    "Microscope, slide carrier, objective turret"
  ],
  [
    "indicator",
    "Wet test rack",
    "Test tubes, dropper, printed pH scale"
  ],
  [
    "moments",
    "Freestanding beam balance",
    "Pivot, calibrated beam, hanging masses"
  ],
  [
    "density",
    "Split mass/volume bench",
    "Balance, graduated cylinder, specimen"
  ],
  [
    "equation",
    "Reaction preparation bench",
    "Molecular model pieces, reaction tray"
  ],
  [
    "graph",
    "Radiation measurement console",
    "Detector, timer, count-rate plot"
  ],
  [
    "osmosis",
    "Membrane test bench",
    "Specimens, beakers, precision balance"
  ],
  [
    "separation",
    "Filtration and evaporation stand",
    "Funnel, filter paper, evaporating basin"
  ],
  [
    "energy",
    "Power measurement rig",
    "Meter, power source, load"
  ],
  [
    "variables",
    "Fair-test planning desk",
    "Method card, sample trays, control labels"
  ],
  [
    "spectrum",
    "Optical analyser",
    "Light source, optical assembly, wavelength scale"
  ],
  [
    "power",
    "Circuit repair panel",
    "Isolator, cell, switch, resistor terminals"
  ]
].map(([id,layout,components])=>[id,Object.freeze({layout,components})])));
export const roomDesigns=Object.freeze(Object.fromEntries([
  [
    "lab",
    "shared scaled grid",
    "Island benches and linked preparation rooms",
    "Central research island, wet chemistry alcove, glass-fronted control room"
  ],
  [
    "space",
    "independent six-compartment layout",
    "Connected spacecraft modules",
    "Narrow transfer tube, offset airlocks, engineering equipment bays"
  ],
  [
    "bio",
    "independent unequal clinical wings",
    "Containment and decontamination suite",
    "Clean corridor, gowning vestibule, separate specimen rooms"
  ],
  [
    "chem",
    "independent analytical wings",
    "Fume-hood and island-bench laboratory",
    "Separated reagent store, wet work zones, safety checkpoint"
  ],
  [
    "blackout",
    "independent industrial halls",
    "Turbine hall and switchgear gallery",
    "Large equipment hall, fenced switchgear, elevated-looking service gallery on one walkable level"
  ],
  [
    "tomb",
    "independent pillar and gallery layout",
    "Irregular archaeological passage network",
    "Offset chambers, stone niches, excavation platforms"
  ],
  [
    "ocean",
    "shared scaled grid",
    "Subsea pressure-module station",
    "Linked pressure modules, curved-looking bulkheads, observation and pump bays"
  ],
  [
    "climate",
    "shared scaled grid",
    "Polar field research station",
    "Insulated cabins, utility corridor, sampling and heater room"
  ]
].map(([id,baseline,target,composition])=>[id,Object.freeze({baseline,target,composition})])));
export const visualBudgets=Object.freeze({assetBytes:4000000,cacheBytes:24000000,activeTriangles:45000,activeDrawCalls:90,maxTextureSize:1024,minimumPassage:1.2,targetSchoolFPS:30});
