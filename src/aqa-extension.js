import {extraGCSE,extraKS3} from './aqa-variety.js';
import {newRooms} from './new-rooms.js';
// Original room-specific extension bank; tier labels represent eligibility, not grade predictions.
export const ks3Rows={
  "lab": [
    [
      0,
      "B",
      "cells",
      "Which part of a cell controls its activities?",
      "Nucleus",
      "Cell wall",
      "Vacuole",
      "Cytoplasm",
      "The nucleus contains genetic information."
    ],
    [
      1,
      "C",
      "chemical",
      "Which pH represents a neutral solution?",
      "7",
      "1",
      "14",
      "3",
      "Neutral solutions have pH 7."
    ],
    [
      2,
      "C",
      "quantitative",
      "What happens to atoms during a chemical reaction?",
      "They rearrange",
      "They vanish",
      "They become energy",
      "They grow",
      "Atoms are rearranged."
    ],
    [
      3,
      "P",
      "particle",
      "Which state has particles close together that can flow?",
      "Liquid",
      "Solid",
      "Gas",
      "Vacuum",
      "Liquid particles can move past each other."
    ],
    [
      4,
      "B",
      "cells",
      "Which structure controls what enters and leaves a cell?",
      "Cell membrane",
      "Cell wall",
      "Nucleus",
      "Chloroplast",
      "The cell membrane regulates movement."
    ],
    [
      5,
      "P",
      "energy",
      "Which energy store does food have?",
      "Chemical",
      "Magnetic",
      "Elastic",
      "Gravitational",
      "Food stores chemical energy."
    ],
    [
      6,
      "P",
      "waves",
      "What is the unit of frequency?",
      "Hertz",
      "Metres",
      "Newtons",
      "Joules",
      "Frequency is measured in hertz."
    ],
    [
      7,
      "W",
      "practical",
      "Why repeat an experiment?",
      "Check consistency",
      "Change every variable",
      "Guarantee accuracy",
      "Avoid measuring",
      "Repeats help identify anomalous results."
    ]
  ],
  "space": [
    [
      0,
      "P",
      "forces",
      "What is the unit of force?",
      "Newton",
      "Joule",
      "Watt",
      "Volt",
      "Force is measured in newtons."
    ],
    [
      1,
      "B",
      "bioenergetics",
      "Which gas do humans breathe in for respiration?",
      "Oxygen",
      "Helium",
      "Methane",
      "Carbon dioxide",
      "Aerobic respiration uses oxygen."
    ],
    [
      2,
      "P",
      "energy",
      "What is the original source of energy for solar panels?",
      "Sunlight",
      "Wind",
      "Fuel",
      "Gravity",
      "Solar panels transfer energy from sunlight."
    ],
    [
      3,
      "P",
      "particle",
      "Which state of matter fills its container?",
      "Gas",
      "Solid",
      "Liquid only",
      "All solids",
      "Gas particles spread throughout the container."
    ],
    [
      4,
      "B",
      "bioenergetics",
      "Which gas do plants take in for photosynthesis?",
      "Carbon dioxide",
      "Helium",
      "Nitrogen",
      "Hydrogen",
      "Carbon dioxide is a reactant in photosynthesis."
    ],
    [
      5,
      "P",
      "energy",
      "Which device transfers electrical energy to thermal energy?",
      "Heater",
      "Mirror",
      "Spring",
      "Compass",
      "A heater transfers energy electrically."
    ],
    [
      6,
      "P",
      "forces",
      "A trolley travels 20 m in 5 s. What is its speed?",
      "4 m/s",
      "25 m/s",
      "100 m/s",
      "15 m/s",
      "Speed = distance divided by time."
    ],
    [
      7,
      "P",
      "waves",
      "Which can travel through empty space?",
      "Light",
      "Sound",
      "Water waves",
      "Vibrations of a string",
      "Light travels through a vacuum."
    ]
  ],
  "bio": [
    [
      0,
      "B",
      "cells",
      "Which cell structure contains chlorophyll?",
      "Chloroplast",
      "Nucleus",
      "Ribosome",
      "Cell membrane",
      "Chlorophyll absorbs light."
    ],
    [
      1,
      "B",
      "infection",
      "Which is a microorganism?",
      "Bacterium",
      "Leaf",
      "Heart",
      "Bone",
      "Bacteria are microorganisms."
    ],
    [
      2,
      "B",
      "organisation",
      "What do digestive enzymes help do?",
      "Break down food",
      "Make bones longer",
      "Pump blood",
      "Store air",
      "Enzymes catalyse digestion."
    ],
    [
      3,
      "B",
      "cells",
      "What is diffusion?",
      "Net movement from high to low concentration",
      "Movement only upwards",
      "Movement of solids only",
      "Movement requiring a pump",
      "Particles spread down a concentration gradient."
    ],
    [
      4,
      "B",
      "bioenergetics",
      "Where does aerobic respiration occur in most animal cells?",
      "Mitochondria",
      "Cell wall",
      "Chloroplast",
      "Vacuole",
      "Mitochondria are adapted for aerobic respiration."
    ],
    [
      5,
      "B",
      "organisation",
      "Which organ pumps blood?",
      "Heart",
      "Lung",
      "Stomach",
      "Brain",
      "The heart pumps blood."
    ],
    [
      6,
      "B",
      "bioenergetics",
      "What do plants make during photosynthesis?",
      "Glucose",
      "Salt",
      "Nitrogen",
      "Sand",
      "Photosynthesis produces glucose."
    ],
    [
      7,
      "B",
      "inheritance",
      "What carries inherited information?",
      "DNA",
      "Water",
      "Starch",
      "Salt",
      "DNA carries genetic information."
    ]
  ],
  "chem": [
    [
      0,
      "C",
      "atomic",
      "What is an element made of?",
      "One type of atom",
      "Only mixtures",
      "Two compounds",
      "Water molecules",
      "An element contains one type of atom."
    ],
    [
      1,
      "C",
      "chemical",
      "What colour does blue litmus become in acid?",
      "Red",
      "Blue",
      "Green",
      "White",
      "Acids turn blue litmus red."
    ],
    [
      2,
      "C",
      "bonding",
      "What happens to particles when a solid melts?",
      "They move past each other",
      "They disappear",
      "They stop moving",
      "They become larger atoms",
      "Particles gain energy and can move past each other."
    ],
    [
      3,
      "C",
      "atomic",
      "Which particles have a negative charge?",
      "Electrons",
      "Protons",
      "Neutrons",
      "All atoms",
      "Electrons are negatively charged."
    ],
    [
      4,
      "C",
      "chemical",
      "What is made when an acid reacts with an alkali?",
      "Salt and water",
      "Only oxygen",
      "Only hydrogen",
      "Sand",
      "Neutralisation produces salt and water."
    ],
    [
      5,
      "C",
      "energy",
      "What does a temperature rise suggest in a reaction?",
      "Energy transferred to surroundings",
      "No energy transfer",
      "All particles stop",
      "Mass disappears",
      "A temperature rise can indicate an exothermic reaction."
    ],
    [
      6,
      "C",
      "rates",
      "Which usually makes a reaction faster?",
      "Higher temperature",
      "Lower temperature",
      "Less contact",
      "Removing reactants",
      "Higher temperature generally increases reaction rate."
    ],
    [
      7,
      "C",
      "analysis",
      "Which separates insoluble sand from water?",
      "Filtration",
      "Freezing",
      "Magnetism",
      "Burning",
      "Filtration retains insoluble particles."
    ]
  ],
  "blackout": [
    [
      0,
      "P",
      "magnetism",
      "Which material is attracted strongly to a magnet?",
      "Iron",
      "Wood",
      "Glass",
      "Plastic",
      "Iron is magnetic."
    ],
    [
      1,
      "P",
      "electricity",
      "Which material is a good electrical conductor?",
      "Copper",
      "Rubber",
      "Plastic",
      "Glass",
      "Copper conducts electricity."
    ],
    [
      2,
      "P",
      "forces",
      "What does friction usually do to a moving object?",
      "Opposes motion",
      "Always speeds it up",
      "Removes its mass",
      "Makes it weightless",
      "Friction acts against relative motion."
    ],
    [
      3,
      "P",
      "electricity",
      "What measures current?",
      "Ammeter",
      "Thermometer",
      "Ruler",
      "Balance",
      "An ammeter measures current."
    ],
    [
      4,
      "P",
      "electricity",
      "What happens to a lamp when its only series switch opens?",
      "It goes out",
      "It doubles in brightness",
      "It changes colour",
      "It becomes a battery",
      "The open switch breaks the circuit."
    ],
    [
      5,
      "P",
      "energy",
      "What is the unit of energy?",
      "Joule",
      "Ampere",
      "Volt",
      "Metre",
      "Energy is measured in joules."
    ],
    [
      6,
      "P",
      "energy",
      "Which transfer is useful for a lamp?",
      "Light",
      "Sound",
      "Motion",
      "Chemical storage",
      "A lamp is designed to provide light."
    ],
    [
      7,
      "P",
      "waves",
      "Which surface reflects light best?",
      "Smooth mirror",
      "Black felt",
      "Rough soil",
      "Cardboard",
      "A smooth mirror produces specular reflection."
    ]
  ],
  "tomb": [
    [
      0,
      "P",
      "waves",
      "What is reflection?",
      "Light bouncing off a surface",
      "Light being created",
      "Sound stopping",
      "Water freezing",
      "Reflection changes the direction of light at a surface."
    ],
    [
      1,
      "C",
      "analysis",
      "Which separates large stones from sand?",
      "Sieving",
      "Evaporation",
      "Melting",
      "Condensation",
      "A sieve separates particles by size."
    ],
    [
      2,
      "P",
      "forces",
      "Which simple machine can help lift a load?",
      "Lever",
      "Thermometer",
      "Beaker",
      "Battery",
      "A lever can provide mechanical advantage."
    ],
    [
      3,
      "P",
      "particle",
      "What does mass measure?",
      "Amount of matter",
      "Temperature",
      "Speed",
      "Brightness",
      "Mass is measured in kilograms."
    ],
    [
      4,
      "P",
      "energy",
      "Which store increases when an object is lifted?",
      "Gravitational potential",
      "Chemical",
      "Nuclear",
      "Magnetic",
      "Lifting increases gravitational potential energy."
    ],
    [
      5,
      "P",
      "energy",
      "Which store increases when an elastic band stretches?",
      "Elastic potential",
      "Chemical",
      "Nuclear",
      "Magnetic",
      "Stretching stores elastic potential energy."
    ],
    [
      6,
      "P",
      "waves",
      "Which unit measures time?",
      "Second",
      "Newton",
      "Joule",
      "Watt",
      "Time is measured in seconds."
    ],
    [
      7,
      "C",
      "analysis",
      "What happens when water evaporates from salt solution?",
      "Salt remains",
      "Salt disappears",
      "Water turns into salt",
      "Salt becomes oxygen",
      "Dissolved salt remains when water evaporates."
    ]
  ]
};
export const extensionRows={
  "lab": {
    "F": [
      [
        2,
        "C",
        "quantitative",
        "A sealed reaction starts with 25 g of reactants. What is the product mass?",
        "25 g",
        "50 g",
        "0 g",
        "12.5 g",
        "Mass is conserved."
      ],
      [
        5,
        "P",
        "energy",
        "Which energy store decreases as a battery discharges?",
        "Chemical",
        "Gravitational",
        "Elastic",
        "Nuclear",
        "The chemical store decreases."
      ]
    ],
    "H": [
      [
        2,
        "C",
        "quantitative",
        "What is the amount in moles of 18 g of water (Mr 18)?",
        "1 mol",
        "18 mol",
        "0.5 mol",
        "324 mol",
        "Amount = mass / relative formula mass."
      ],
      [
        6,
        "P",
        "atomic",
        "Which radiation is most strongly ionising?",
        "Alpha",
        "Beta",
        "Gamma",
        "Radio",
        "Alpha radiation has the greatest ionising power."
      ]
    ],
    "FT": [
      [
        2,
        "C",
        "analysis",
        "What colour is the flame test for potassium ions?",
        "Lilac",
        "Yellow",
        "Crimson",
        "Green",
        "Potassium produces a lilac flame."
      ]
    ],
    "HT": [
      [
        4,
        "B",
        "infection",
        "Why can monoclonal antibodies target particular cells?",
        "They bind to specific antigens",
        "They destroy all cells",
        "They are all antibiotics",
        "They are identical to viruses",
        "Their binding sites recognise specific antigens."
      ]
    ]
  },
  "space": {
    "F": [
      [
        1,
        "B",
        "bioenergetics",
        "What gas is released during photosynthesis?",
        "Oxygen",
        "Nitrogen",
        "Hydrogen",
        "Methane",
        "Oxygen is a product."
      ],
      [
        4,
        "B",
        "cells",
        "Which organelle is the site of aerobic respiration?",
        "Mitochondrion",
        "Chloroplast",
        "Cell wall",
        "Nucleus",
        "Aerobic respiration occurs in mitochondria."
      ]
    ],
    "H": [
      [
        5,
        "P",
        "energy",
        "A 120 W heater is 80% efficient. What is its useful output power?",
        "96 W",
        "150 W",
        "24 W",
        "200 W",
        "Useful power = 0.8 × 120."
      ],
      [
        7,
        "P",
        "waves",
        "Why does a light ray bend when it enters glass?",
        "Its speed changes",
        "Its frequency becomes zero",
        "Its mass increases",
        "It becomes sound",
        "Refraction is caused by a change in speed."
      ]
    ],
    "FT": [
      [
        1,
        "P",
        "space",
        "What force keeps a satellite in orbit?",
        "Gravity",
        "Friction",
        "Air resistance",
        "Electrostatic attraction",
        "Gravity provides the inward force."
      ]
    ],
    "HT": [
      [
        7,
        "P",
        "space",
        "What changes as a satellite travels at constant speed in a circular orbit?",
        "Velocity direction",
        "Mass",
        "Speed",
        "Gravitational constant",
        "Velocity changes direction continuously."
      ]
    ]
  },
  "bio": {
    "F": [
      [
        1,
        "B",
        "infection",
        "Which pathogen causes measles?",
        "Virus",
        "Bacterium",
        "Fungus",
        "Protist",
        "Measles is caused by a virus."
      ],
      [
        5,
        "B",
        "organisation",
        "What are lipids broken down into?",
        "Fatty acids and glycerol",
        "Amino acids",
        "Glucose only",
        "Starch",
        "Lipases digest lipids."
      ]
    ],
    "H": [
      [
        4,
        "B",
        "bioenergetics",
        "Why is lactic acid produced in muscles during vigorous exercise?",
        "Insufficient oxygen for aerobic respiration",
        "Too much oxygen",
        "Photosynthesis increases",
        "Glucose is absent",
        "Anaerobic respiration occurs when oxygen supply is insufficient."
      ],
      [
        7,
        "B",
        "inheritance",
        "Two heterozygous parents Aa and Aa have a child. Chance of aa?",
        "25%",
        "0%",
        "50%",
        "100%",
        "One of four equally likely genotype combinations is aa."
      ]
    ],
    "FT": [
      [
        1,
        "B",
        "infection",
        "Which structure provides a physical barrier against pathogens entering a leaf?",
        "Waxy cuticle",
        "Red blood cell",
        "Antibody",
        "Root hair",
        "The waxy cuticle is a physical plant defence."
      ]
    ],
    "HT": [
      [
        7,
        "B",
        "homeostasis",
        "What is the role of ADH in the kidney?",
        "Increase water reabsorption when water is scarce",
        "Stop glucose filtration",
        "Increase blood glucose",
        "Break down urea",
        "ADH increases water reabsorption by kidney tubules."
      ]
    ]
  },
  "chem": {
    "F": [
      [
        0,
        "C",
        "bonding",
        "Why does solid sodium chloride not conduct electricity?",
        "Its ions cannot move freely",
        "It has no ions",
        "Its atoms are all gases",
        "It has no mass",
        "Ions are fixed in a lattice."
      ],
      [
        4,
        "C",
        "chemical",
        "Which gas is produced when zinc reacts with dilute hydrochloric acid?",
        "Hydrogen",
        "Oxygen",
        "Carbon dioxide",
        "Nitrogen",
        "Metals react with acids to release hydrogen."
      ]
    ],
    "H": [
      [
        2,
        "C",
        "quantitative",
        "What mass is 0.5 mol of carbon dioxide (Mr 44)?",
        "22 g",
        "88 g",
        "44 g",
        "0.011 g",
        "Mass = amount × Mr."
      ],
      [
        5,
        "C",
        "energy",
        "Bond breaking requires 400 kJ and bond making releases 600 kJ. Overall energy change?",
        "−200 kJ",
        "+200 kJ",
        "+1000 kJ",
        "−1000 kJ",
        "Energy change = 400 − 600 = −200 kJ."
      ]
    ],
    "FT": [
      [
        0,
        "C",
        "analysis",
        "What colour is the flame test for lithium ions?",
        "Crimson",
        "Lilac",
        "Yellow",
        "Green",
        "Lithium gives a crimson flame."
      ]
    ],
    "HT": [
      [
        5,
        "C",
        "quantitative",
        "A 0.2 mol/dm³ solution has volume 250 cm³. Amount of solute?",
        "0.05 mol",
        "50 mol",
        "0.8 mol",
        "0.2 mol",
        "Convert to 0.25 dm³ then multiply by concentration."
      ]
    ]
  },
  "blackout": {
    "F": [
      [
        1,
        "P",
        "electricity",
        "Which device measures potential difference?",
        "Voltmeter",
        "Ammeter",
        "Balance",
        "Thermometer",
        "A voltmeter measures potential difference."
      ],
      [
        3,
        "P",
        "electricity",
        "A 12 V supply drives 2 A. What is the resistance?",
        "6 Ω",
        "24 Ω",
        "14 Ω",
        "0.17 Ω",
        "R = V / I."
      ]
    ],
    "H": [
      [
        2,
        "P",
        "forces",
        "A 2 kg object changes velocity from 3 to 7 m/s. Change in momentum?",
        "8 kg m/s",
        "14 kg m/s",
        "4 kg m/s",
        "20 kg m/s",
        "Change in momentum = mass × change in velocity."
      ],
      [
        6,
        "P",
        "electricity",
        "A 4 Ω resistor carries 3 A. What power is dissipated?",
        "36 W",
        "12 W",
        "16 W",
        "7 W",
        "P = I²R = 9 × 4."
      ]
    ],
    "FT": [
      [
        1,
        "P",
        "forces",
        "A lever turns around which point?",
        "Pivot",
        "Centre of a battery",
        "Electrical terminal",
        "Focal point",
        "A pivot is the point about which a lever turns."
      ]
    ],
    "HT": [
      [
        6,
        "P",
        "magnetism",
        "An ideal transformer has 200 primary turns and 800 secondary turns. Input 12 V. Output?",
        "48 V",
        "3 V",
        "12 V",
        "96 V",
        "Vs/Vp = Ns/Np."
      ]
    ]
  },
  "tomb": {
    "F": [
      [
        1,
        "C",
        "analysis",
        "What does pure water leave after complete evaporation?",
        "No dissolved solid",
        "Salt always",
        "Sand",
        "Sugar",
        "Pure water has no dissolved solid to recover."
      ],
      [
        5,
        "P",
        "energy",
        "Which energy store decreases as a falling object speeds up?",
        "Gravitational potential",
        "Chemical",
        "Nuclear",
        "Elastic",
        "Gravitational potential energy decreases."
      ]
    ],
    "H": [
      [
        4,
        "P",
        "energy",
        "A 2 kg object moves at 6 m/s. What is its kinetic energy?",
        "36 J",
        "12 J",
        "72 J",
        "6 J",
        "Ek = 0.5mv²."
      ],
      [
        6,
        "P",
        "atomic",
        "A sample activity drops from 96 to 12 Bq in 9 hours. Half-life?",
        "3 hours",
        "9 hours",
        "4.5 hours",
        "1 hour",
        "Three halvings take nine hours."
      ]
    ],
    "FT": [
      [
        1,
        "C",
        "analysis",
        "A white precipitate forms when acidified silver nitrate is added to a halide solution. Which ion is present?",
        "Chloride",
        "Bromide",
        "Iodide",
        "Sulfate",
        "Silver chloride is white."
      ]
    ],
    "HT": [
      [
        6,
        "P",
        "forces",
        "A perpendicular 20 N force acts 0.3 m from a pivot. Moment?",
        "6 Nm",
        "60 Nm",
        "20.3 Nm",
        "0.015 Nm",
        "Moment = force × perpendicular distance."
      ]
    ]
  }
};

for(const [id,r] of Object.entries(newRooms)){ks3Rows[id]=r.ks3.map((row,i)=>[i,...row]);extensionRows[id]=r.ext;}

for(const id of Object.keys(extraGCSE)){extensionRows[id].F.push(...extraGCSE[id]);ks3Rows[id].push(...extraKS3[id]);}
