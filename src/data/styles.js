/* =====================================================================
   TOUCHLINE — Tactical Styles, Mentalities & Instruction Definitions
   ===================================================================== */
window.Touchline = window.Touchline || {};

window.Touchline.MENTALITIES = [
  { val: 1, key: "vdef", label: "VERY DEFENSIVE", cls: "active-def", hint: "Maximum caution. Sit deep, absorb pressure, protect the box at all costs." },
  { val: 2, key: "def", label: "DEFENSIVE", cls: "active-def", hint: "Prioritize compact shape and low-risk clearances while springing selective counters." },
  { val: 3, key: "caut", label: "CAUTIOUS", cls: "active-def", hint: "Measured risk. Keep defenders tucked behind the ball before probing patiently." },
  { val: 4, key: "bal", label: "BALANCED", cls: "active-bal", hint: "Adaptable rhythm mixing safe circulation with opportunistic forward runs." },
  { val: 5, key: "pos", label: "POSITIVE", cls: "active-bal", hint: "Encourages forward runs, higher risk passes, and proactive pressing." },
  { val: 6, key: "att", label: "ATTACKING", cls: "active-att", hint: "Aggressive territory gain, faster tempo, and higher commitment in the final third." },
  { val: 7, key: "vatt", label: "VERY ATTACKING", cls: "active-vatt", hint: "All-out siege mentality. Throw numbers into the box and accept major counter risk." }
];

window.Touchline.INSTRUCTION_LABELS = {
  width: ["Much Narrower", "Narrower", "Balanced", "Wider", "Much Wider"],
  directness: ["Much Shorter", "Shorter", "Balanced", "More Direct", "Much More Direct"],
  tempo: ["Much Lower", "Lower", "Balanced", "Higher", "Much Higher"],
  defLine: ["Much Lower", "Lower", "Standard", "Higher", "Much Higher"],
  engageLine: ["Low Block", "Mid Block", "High Press"],
  pressing: ["Much Less", "Less", "Balanced", "More Often", "Much More Often"],
  gkDist: ["Roll Out", "Short to CBs", "Mixed", "Flanks / Long", "Target Forward"]
};

window.Touchline.DEFAULT_INSTRUCTIONS = {
  mentality: 5,
  // In Possession
  width: 3,
  directness: 2,
  tempo: 4,
  playOut: true,
  overlapL: false,
  overlapR: true,
  underlapL: true,
  underlapR: false,
  workIntoBox: true,
  earlyCrosses: false,
  shootOnSight: false,
  expressive: false,
  focusFlanks: false,
  focusMiddle: false,
  // Transition
  counterPress: true,
  regroup: false,
  counterAttack: true,
  holdShape: false,
  gkDist: 1,
  // Out of Possession
  engageLine: 2,
  defLine: 4,
  pressing: 4,
  preventGk: true,
  stepUp: true,
  trapOutside: true,
  trapInside: false
};

window.Touchline.TACTICAL_STYLES = {
  gegenpress: {
    id: "gegenpress",
    name: "Gegenpress",
    desc: "Win the ball back within 6 seconds of losing it with high engagement, intense tempo, and vertical bursts.",
    instructions: {
      mentality: 5, width: 3, directness: 3, tempo: 4,
      playOut: true, overlapL: false, overlapR: true, underlapL: true, underlapR: false,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: false,
      focusFlanks: false, focusMiddle: false,
      counterPress: true, regroup: false, counterAttack: true, holdShape: false, gkDist: 1,
      engageLine: 2, defLine: 4, pressing: 5, preventGk: true, stepUp: true,
      trapOutside: true, trapInside: false
    }
  },
  tikiTaka: {
    id: "tikiTaka",
    name: "Tiki-Taka",
    desc: "Patient short-passing dominance, narrow triangles, high defensive compression, and suffocating possession control.",
    instructions: {
      mentality: 5, width: 2, directness: 1, tempo: 2,
      playOut: true, overlapL: false, overlapR: false, underlapL: true, underlapR: true,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: true,
      focusFlanks: false, focusMiddle: true,
      counterPress: true, regroup: false, counterAttack: false, holdShape: true, gkDist: 1,
      engageLine: 2, defLine: 4, pressing: 4, preventGk: true, stepUp: true,
      trapOutside: false, trapInside: true
    }
  },
  verticalTiki: {
    id: "verticalTiki",
    name: "Vertical Tiki-Taka",
    desc: "Crisp short buildup accelerating sharply into central half-spaces once a line is broken.",
    instructions: {
      mentality: 5, width: 2, directness: 2, tempo: 4,
      playOut: true, overlapL: false, overlapR: false, underlapL: true, underlapR: true,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: true,
      focusFlanks: false, focusMiddle: true,
      counterPress: true, regroup: false, counterAttack: true, holdShape: false, gkDist: 1,
      engageLine: 2, defLine: 4, pressing: 4, preventGk: false, stepUp: true,
      trapOutside: false, trapInside: true
    }
  },
  control: {
    id: "control",
    name: "Control Possession",
    desc: "Measured build-up and safe territorial circulation designed to minimize opposition counter-attacks.",
    instructions: {
      mentality: 4, width: 3, directness: 2, tempo: 2,
      playOut: true, overlapL: false, overlapR: false, underlapL: false, underlapR: false,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: false,
      focusFlanks: false, focusMiddle: false,
      counterPress: true, regroup: false, counterAttack: false, holdShape: true, gkDist: 1,
      engageLine: 1, defLine: 3, pressing: 3, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    }
  },
  counter: {
    id: "counter",
    name: "Fluid Counter-Attack",
    desc: "Compact mid-block absorbing pressure before exploding into vacated space with direct vertical transitions.",
    instructions: {
      mentality: 3, width: 3, directness: 4, tempo: 4,
      playOut: false, overlapL: false, overlapR: false, underlapL: false, underlapR: false,
      workIntoBox: false, earlyCrosses: true, shootOnSight: false, expressive: false,
      focusFlanks: true, focusMiddle: false,
      counterPress: false, regroup: true, counterAttack: true, holdShape: false, gkDist: 3,
      engageLine: 1, defLine: 2, pressing: 2, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    }
  },
  catenaccio: {
    id: "catenaccio",
    name: "Catenaccio / Low Block",
    desc: "Ultra-disciplined deep defensive shell protecting the box, frustrating rivals, and hunting set-pieces & breaks.",
    instructions: {
      mentality: 2, width: 1, directness: 4, tempo: 2,
      playOut: false, overlapL: false, overlapR: false, underlapL: false, underlapR: false,
      workIntoBox: false, earlyCrosses: true, shootOnSight: false, expressive: false,
      focusFlanks: false, focusMiddle: false,
      counterPress: false, regroup: true, counterAttack: true, holdShape: false, gkDist: 4,
      engageLine: 0, defLine: 1, pressing: 1, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    }
  },
  wingPlay: {
    id: "wingPlay",
    name: "Wing Play",
    desc: "Maximize attacking width with overlapping full-backs, rapid switches, and relentless deliveries into the penalty area.",
    instructions: {
      mentality: 5, width: 5, directness: 3, tempo: 4,
      playOut: true, overlapL: true, overlapR: true, underlapL: false, underlapR: false,
      workIntoBox: false, earlyCrosses: true, shootOnSight: false, expressive: false,
      focusFlanks: true, focusMiddle: false,
      counterPress: false, regroup: true, counterAttack: true, holdShape: false, gkDist: 3,
      engageLine: 1, defLine: 3, pressing: 3, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    }
  },
  routeOne: {
    id: "routeOne",
    name: "Route One / Direct",
    desc: "Bypass midfield traps completely with fast vertical balls toward a physical striker and aggressive second-ball pressing.",
    instructions: {
      mentality: 4, width: 4, directness: 5, tempo: 5,
      playOut: false, overlapL: false, overlapR: false, underlapL: false, underlapR: false,
      workIntoBox: false, earlyCrosses: true, shootOnSight: true, expressive: false,
      focusFlanks: false, focusMiddle: false,
      counterPress: false, regroup: true, counterAttack: true, holdShape: false, gkDist: 4,
      engageLine: 1, defLine: 2, pressing: 3, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    }
  },
  quickCounter: {
    id: "quickCounter",
    name: "Quick Counter (eFootball)",
    desc: "High defensive line, relentless pressing, and lightning vertical bursts into space the instant the ball is won.",
    instructions: {
      mentality: 6, width: 3, directness: 4, tempo: 5,
      playOut: true, overlapL: false, overlapR: false, underlapL: true, underlapR: true,
      workIntoBox: false, earlyCrosses: false, shootOnSight: false, expressive: false,
      focusFlanks: false, focusMiddle: true,
      counterPress: true, regroup: false, counterAttack: true, holdShape: false, gkDist: 3,
      engageLine: 2, defLine: 4, pressing: 5, preventGk: true, stepUp: true,
      trapOutside: true, trapInside: false
    }
  },
  possessionGame: {
    id: "possessionGame",
    name: "Possession Game (eFootball)",
    desc: "Fluid short triangles where every player moves into nearby support angles to patiently carve open low blocks.",
    instructions: {
      mentality: 5, width: 3, directness: 1, tempo: 2,
      playOut: true, overlapL: false, overlapR: false, underlapL: true, underlapR: true,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: true,
      focusFlanks: false, focusMiddle: false,
      counterPress: true, regroup: false, counterAttack: false, holdShape: true, gkDist: 1,
      engageLine: 2, defLine: 4, pressing: 4, preventGk: true, stepUp: true,
      trapOutside: false, trapInside: true
    }
  }
};

window.Touchline.DEFAULT_GAME_STATES = [
  {
    id: "chasing",
    name: "Chasing a Goal (75'+)",
    trigger: "Trailing late",
    badge: "RISK HIGH",
    badgeCls: "badge-risk",
    summary: "Very high line, aggressive pressing, faster tempo, and extra overlaps to flood the box.",
    patch: { mentality: 6, tempo: 5, defLine: 5, engageLine: 2, pressing: 5, counterPress: true, regroup: false, earlyCrosses: true, overlapL: true, overlapR: true }
  },
  {
    id: "protect",
    name: "Protecting a Lead (80'+)",
    trigger: "Up by 1 goal",
    badge: "SOLID",
    badgeCls: "badge-info",
    summary: "Drop line, regroup swiftly, slow tempo, hold shape, and kill transition space.",
    patch: { mentality: 2, tempo: 2, defLine: 2, engageLine: 0, pressing: 2, counterPress: false, regroup: true, counterAttack: false, holdShape: true, workIntoBox: true }
  },
  {
    id: "tenMen",
    name: "vs 10 Men (Break Block)",
    trigger: "Man advantage",
    badge: "DOMINATE",
    badgeCls: "badge-good",
    summary: "Stretch width wide, circulate patiently, work ball into box, and trap opponents inside.",
    patch: { mentality: 6, width: 5, directness: 1, tempo: 3, workIntoBox: true, playOut: true, focusFlanks: true, counterPress: true, regroup: false, defLine: 4 }
  }
];
