/* =====================================================================
   TOUCHLINE — Football Manager-Inspired Player Role & Duty Database
   Defines positional roles, valid duties, dynamic phase offsets,
   tactical contributions, and individual player instructions.
   ===================================================================== */
window.Touchline = window.Touchline || {};

window.Touchline.DUTY_META = {
  def: { key: "def", label: "Defend", short: "D", color: "#38bdf8" },
  sup: { key: "sup", label: "Support", short: "S", color: "#22c55e" },
  att: { key: "att", label: "Attack", short: "A", color: "#f59e0b" }
};

window.Touchline.PLAYER_INSTRUCTIONS = [
  { id: "stayWider", label: "Stay Wider" },
  { id: "sitNarrower", label: "Sit Narrower" },
  { id: "getForward", label: "Offensive / Get Forward" },
  { id: "holdPosition", label: "Anchoring / Hold" },
  { id: "defensive", label: "Defensive (Stay Back)" },
  { id: "counterTarget", label: "Counter Target" },
  { id: "deepLine", label: "Deep Line" },
  { id: "tackleHarder", label: "Tackle Harder" },
  { id: "markTighter", label: "Tight Marking" },
  { id: "takeRisks", label: "Take More Risks" }
];

// eFootball-style position slot switching options per pitch band
window.Touchline.POSITION_OPTIONS = {
  GK: ["GK"],
  CB: ["CB", "DMF", "LB", "RB"],
  LB: ["LB", "LWB", "LMF", "CB"],
  RB: ["RB", "RWB", "RMF", "CB"],
  LWB: ["LWB", "LB", "LMF", "LW"],
  RWB: ["RWB", "RB", "RMF", "RW"],
  DM: ["DM", "CM", "CB", "CAM"],
  CM: ["CM", "DM", "CAM", "LM", "RM"],
  CAM: ["CAM", "CM", "SS", "ST"],
  LM: ["LM", "LW", "LWB", "CM"],
  RM: ["RM", "RW", "RWB", "CM"],
  LW: ["LW", "LM", "SS", "ST"],
  RW: ["RW", "RM", "SS", "ST"],
  SS: ["SS", "ST", "CAM", "LW", "RW"],
  ST: ["ST", "SS", "CAM", "LW", "RW"]
};

window.Touchline.getPositionOptions = function (pos) {
  const key = (pos || "CM").toUpperCase();
  return window.Touchline.POSITION_OPTIONS[key] || ["CM", "DM", "CAM", "ST", "CB"];
};

/**
 * Role categories map loosely to vertical/horizontal pitch regions.
 * attShift / defShift are { dx, dy } offsets in normalized pitch coordinates (0..100).
 * dx is mirrored automatically when player sits on the right half (x > 50) for roles
 * flagged with mirrorX: true (e.g., inverted roles tuck INSIDE toward x = 50!).
 */
window.Touchline.ROLES = {
  // === GOALKEEPERS ===
  GK: {
    id: "GK", name: "Goalkeeper", abbr: "GK", cat: "GK",
    duties: ["def"],
    desc: "Traditional shot-stopper prioritizing safe distribution and staying close to the goal line.",
    keyAttrs: ["Reflexes", "Handling", "Aerial Reach", "Positioning"],
    attShift: { dx: 0, dy: 0 }, defShift: { dx: 0, dy: 1 },
    mods: { restDef: 0.4, buildup: -0.4, sweep: -0.9, def: 0.5 }
  },
  SK: {
    id: "SK", name: "Sweeper Keeper", abbr: "SK", cat: "GK",
    duties: ["def", "sup", "att"],
    desc: "Actively sweeps behind a high defensive line to neutralize through balls and acts as an extra buildup option.",
    keyAttrs: ["Rushing Out", "First Touch", "Passing", "One on Ones"],
    attShift: { dx: 0, dy: -5 }, defShift: { dx: 0, dy: -2.5 },
    mods: { restDef: 0.7, buildup: 0.9, sweep: 1.4, poss: 0.6, press: 0.3 }
  },

  // === CENTRAL DEFENDERS ===
  CD: {
    id: "CD", name: "Central Defender", abbr: "CD", cat: "CB",
    duties: ["def"],
    desc: "Balanced defender focused on stopping attacks, marking tightly, and playing simple clearing passes.",
    keyAttrs: ["Tackling", "Marking", "Heading", "Positioning"],
    attShift: { dx: 0, dy: -4 }, defShift: { dx: 0, dy: 1.5 },
    mods: { restDef: 1.15, def: 1.1, buildup: 0.1, aerial: 0.8 }
  },
  BPD: {
    id: "BPD", name: "Ball-Playing Defender", abbr: "BPD", cat: "CB",
    duties: ["def"],
    desc: "Comfortable carrying into space and breaking opposition pressing lines with ambitious vertical passes.",
    keyAttrs: ["Passing", "Composure", "Vision", "Tackling"],
    attShift: { dx: 0, dy: -6.5 }, defShift: { dx: 0, dy: 1.5 },
    mods: { restDef: 1.0, def: 0.75, buildup: 1.25, poss: 0.8, trans: 0.7, risk: 0.4 }
  },
  NCB: {
    id: "NCB", name: "No-Nonsense CB", abbr: "NCB", cat: "CB",
    duties: ["def"],
    desc: "Safety-first stopper who clears danger immediately rather than risking possession near the box.",
    keyAttrs: ["Strength", "Jumping", "Bravery", "Tackling"],
    attShift: { dx: 0, dy: -2 }, defShift: { dx: 0, dy: 2.5 },
    mods: { restDef: 1.25, def: 1.25, buildup: -0.9, poss: -0.7, aerial: 1.0 }
  },
  WCB: {
    id: "WCB", name: "Wide Centre-Back", abbr: "WCB", cat: "CB",
    duties: ["def", "sup", "att"],
    mirrorX: true,
    desc: "Covers wide channels in a back three and steps forward to overlap or deliver passes into the half-space.",
    keyAttrs: ["Pace", "Stamina", "Passing", "Tackling"],
    attShift: { dx: -4.5, dy: -6.5 }, defShift: { dx: -2, dy: 1 },
    mods: { restDef: 1.05, width: 0.65, buildup: 0.85, trans: 0.5, def: 0.85 }
  },
  LIB: {
    id: "LIB", name: "Libero", abbr: "LIB", cat: "CB",
    duties: ["sup", "att"],
    desc: "Steps cleanly out of the back line into midfield during possession to form an extra pivot or box midfield.",
    keyAttrs: ["First Touch", "Passing", "Composure", "Anticipation"],
    attShift: { dx: 0, dy: -18 }, defShift: { dx: 0, dy: 1.5 },
    mods: { restDef: 0.4, buildup: 1.3, poss: 1.2, press: 0.3, risk: 0.75, def: -0.3 }
  },

  // === FULL-BACKS & WING-BACKS ===
  FB: {
    id: "FB", name: "Full-Back", abbr: "FB", cat: "FB",
    duties: ["def", "sup", "att"],
    mirrorX: true,
    desc: "Reliable wide defender balancing defensive solidity with measured overlapping support in midfield.",
    keyAttrs: ["Tackling", "Positioning", "Stamina", "Crossing"],
    attShift: { dx: -2, dy: -11 }, defShift: { dx: 1.5, dy: 2 },
    mods: { restDef: 0.95, width: 0.65, def: 0.9, buildup: 0.5 }
  },
  IFB: {
    id: "IFB", name: "Inverted Full-Back", abbr: "IFB", cat: "FB",
    duties: ["def"],
    mirrorX: true,
    desc: "Tucks inside alongside the centre-backs in possession to create a rock-solid back-three rest defense.",
    keyAttrs: ["Marking", "Concentration", "Passing", "Positioning"],
    attShift: { dx: 14, dy: -3 }, defShift: { dx: 1.5, dy: 2 },
    mods: { restDef: 1.35, width: -0.65, def: 1.15, buildup: 0.9, poss: 0.4 }
  },
  IWB: {
    id: "IWB", name: "Inverted Wing-Back", abbr: "IWB", cat: "FB",
    duties: ["def", "sup", "att"],
    mirrorX: true,
    desc: "Drifts centrally into midfield during possession to overload the pivot and prevent counter-attacks.",
    keyAttrs: ["Decisions", "Passing", "Off the Ball", "Work Rate"],
    attShift: { dx: 20, dy: -16 }, defShift: { dx: 1.5, dy: 1.5 },
    mods: { restDef: 0.85, width: -0.95, halfSpace: 0.8, buildup: 1.15, poss: 1.25, def: 0.2 }
  },
  WB: {
    id: "WB", name: "Wing-Back", abbr: "WB", cat: "FB",
    duties: ["def", "sup", "att"],
    mirrorX: true,
    desc: "Patrols the entire flank, stretching opponents horizontally and delivering crosses from high positions.",
    keyAttrs: ["Stamina", "Work Rate", "Crossing", "Pace"],
    attShift: { dx: -3.5, dy: -22 }, defShift: { dx: 1, dy: 2 },
    mods: { restDef: 0.35, width: 1.35, att: 0.8, trans: 0.8, press: 0.5, def: -0.15 }
  },
  CWB: {
    id: "CWB", name: "Complete Wing-Back", abbr: "CWB", cat: "FB",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Ultra-offensive attacking outlet who roams the flank aggressively with license to cut in or hit the byline.",
    keyAttrs: ["Dribbling", "Acceleration", "Crossing", "Stamina"],
    attShift: { dx: -4, dy: -31 }, defShift: { dx: 0.5, dy: -1 },
    mods: { restDef: -0.25, width: 1.5, att: 1.35, trans: 1.0, box: 0.5, def: -0.75, risk: 0.85 }
  },

  // === DEFENSIVE MIDFIELDERS ===
  DM: {
    id: "DM", name: "Defensive Midfielder", abbr: "DM", cat: "DM",
    duties: ["def", "sup"],
    desc: "Screens the back four, breaks up central progression, and offers a calm passing angle behind play.",
    keyAttrs: ["Positioning", "Anticipation", "Tackling", "Passing"],
    attShift: { dx: 0, dy: -7 }, defShift: { dx: 0, dy: 3.5 },
    mods: { restDef: 1.15, def: 1.05, buildup: 0.8, poss: 0.65 }
  },
  ANC: {
    id: "ANC", name: "Anchor", abbr: "ANC", cat: "DM",
    duties: ["def"],
    desc: "Disciplined holding sentinel who rarely leaves the central zone in front of the centre-backs.",
    keyAttrs: ["Positioning", "Concentration", "Tackling", "Decisions"],
    attShift: { dx: 0, dy: -2 }, defShift: { dx: 0, dy: 5 },
    mods: { restDef: 1.45, def: 1.35, buildup: 0.4, att: -0.5, poss: 0.3 }
  },
  HB: {
    id: "HB", name: "Half-Back", abbr: "HB", cat: "DM",
    duties: ["def"],
    desc: "Drops directly between the centre-backs in possession, releasing both full-backs high up the pitch.",
    keyAttrs: ["Marking", "Positioning", "Passing", "Bravery"],
    attShift: { dx: 0, dy: 8 }, defShift: { dx: 0, dy: 4 },
    mods: { restDef: 1.55, def: 1.2, buildup: 1.05, att: -0.6, poss: 0.55 }
  },
  DLP: {
    id: "DLP", name: "Deep-Lying Playmaker", abbr: "DLP", cat: "DM",
    duties: ["def", "sup"],
    desc: "Orchestrates tempo from deep with line-breaking diagonal switches and press-resistant passing.",
    keyAttrs: ["Vision", "Passing", "Composure", "First Touch"],
    attShift: { dx: 0, dy: -7 }, defShift: { dx: 0, dy: 2.5 },
    mods: { restDef: 0.85, buildup: 1.45, poss: 1.4, creativity: 1.2, def: 0.25 }
  },
  BWM: {
    id: "BWM", name: "Ball-Winning Mid", abbr: "BWM", cat: "CM",
    duties: ["def", "sup"],
    desc: "Relentless destroyer who hunts down ball carriers aggressively to force turnovers high up the field.",
    keyAttrs: ["Aggression", "Work Rate", "Tackling", "Stamina"],
    attShift: { dx: 0, dy: -8 }, defShift: { dx: 0, dy: -2 },
    mods: { restDef: 0.55, press: 1.45, def: 0.85, poss: -0.25, risk: 0.45 }
  },
  VOL: {
    id: "VOL", name: "Segundo Volante", abbr: "VOL", cat: "DM",
    duties: ["sup", "att"],
    desc: "Dynamic vertical runner from deep midfield who arrives late in the box while still contributing defensively.",
    keyAttrs: ["Off the Ball", "Stamina", "Finishing", "Tackling"],
    attShift: { dx: 0, dy: -22 }, defShift: { dx: 0, dy: 2 },
    mods: { restDef: 0.35, box: 0.95, att: 1.05, trans: 1.15, def: 0.2 }
  },

  // === CENTRAL MIDFIELDERS ===
  CM: {
    id: "CM", name: "Central Midfielder", abbr: "CM", cat: "CM",
    duties: ["def", "sup", "att"],
    desc: "Adaptable midfielder connecting defense and attack with balanced spacing and intelligent passing.",
    keyAttrs: ["Decisions", "Passing", "Work Rate", "Stamina"],
    attShift: { dx: 0, dy: -11 }, defShift: { dx: 0, dy: 3 },
    mods: { restDef: 0.6, buildup: 0.8, poss: 0.85, def: 0.55, att: 0.45 }
  },
  BBM: {
    id: "BBM", name: "Box-to-Box Mid", abbr: "BBM", cat: "CM",
    duties: ["sup"],
    desc: "High-engine dynamo covering both penalty areas, supporting attacks late and recovering relentlessly.",
    keyAttrs: ["Stamina", "Work Rate", "Off the Ball", "Tackling"],
    attShift: { dx: 0, dy: -18 }, defShift: { dx: 0, dy: 2.5 },
    mods: { restDef: 0.3, box: 0.7, att: 0.75, trans: 1.2, press: 0.95, def: 0.5 }
  },
  MEZ: {
    id: "MEZ", name: "Mezzala", abbr: "MEZ", cat: "CM",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Drifts into the half-space channel to create devastating 3v2 wide overloads and burst into the box.",
    keyAttrs: ["Dribbling", "Acceleration", "Off the Ball", "Vision"],
    attShift: { dx: -11, dy: -19 }, defShift: { dx: 0, dy: 1 },
    mods: { restDef: -0.1, halfSpace: 1.4, att: 1.1, box: 0.8, creativity: 0.8, def: -0.35 }
  },
  CAR: {
    id: "CAR", name: "Carrilero", abbr: "CAR", cat: "CM",
    duties: ["sup"],
    mirrorX: true,
    desc: "Shuttler who protects the wide half-space behind advancing wing-backs and recycles possession cleanly.",
    keyAttrs: ["Work Rate", "Teamwork", "Positioning", "Passing"],
    attShift: { dx: -7, dy: -9 }, defShift: { dx: -5, dy: 3 },
    mods: { restDef: 0.95, def: 0.85, poss: 0.8, width: 0.35, att: 0.05 }
  },
  AP: {
    id: "AP", name: "Advanced Playmaker", abbr: "AP", cat: "AM",
    duties: ["sup", "att"],
    desc: "Primary creative hub finding pockets between the lines to unlock compact blocks with killer passes.",
    keyAttrs: ["Vision", "Passing", "First Touch", "Technique"],
    attShift: { dx: 0, dy: -12 }, defShift: { dx: 0, dy: 1 },
    mods: { restDef: -0.15, creativity: 1.55, poss: 1.25, att: 0.95, halfSpace: 0.8, def: -0.45 }
  },

  // === WIDE / ATTACKING MIDFIELDERS ===
  W: {
    id: "W", name: "Winger", abbr: "W", cat: "WIDE",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Hugs the touchline to isolate full-backs 1v1, stretch the defense wide, and supply crisp crosses.",
    keyAttrs: ["Pace", "Dribbling", "Crossing", "Acceleration"],
    attShift: { dx: -4.5, dy: -11 }, defShift: { dx: -1, dy: 10 },
    mods: { width: 1.6, att: 0.9, trans: 0.9, box: 0.2, restDef: -0.2 }
  },
  IW: {
    id: "IW", name: "Inverted Winger", abbr: "IW", cat: "WIDE",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Starts wide before cutting diagonally inside onto the stronger foot to combine or shoot from half-spaces.",
    keyAttrs: ["Dribbling", "Vision", "Acceleration", "Long Shots"],
    attShift: { dx: 12, dy: -10 }, defShift: { dx: 0, dy: 9 },
    mods: { width: 0.25, halfSpace: 1.25, creativity: 0.95, att: 1.0, box: 0.65, poss: 0.55 }
  },
  IF: {
    id: "IF", name: "Inside Forward", abbr: "IF", cat: "WIDE",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Direct goal threat attacking the channel between CB and FB, surging into the box as a second striker.",
    keyAttrs: ["Finishing", "Acceleration", "Off the Ball", "Dribbling"],
    attShift: { dx: 17, dy: -14 }, defShift: { dx: 2, dy: 8 },
    mods: { width: -0.45, halfSpace: 1.15, box: 1.4, att: 1.35, trans: 1.1, def: -0.45 }
  },
  WP: {
    id: "WP", name: "Wide Playmaker", abbr: "WP", cat: "WIDE",
    duties: ["sup", "att"],
    mirrorX: true,
    desc: "Drifts inside from the touchline into midfield pockets to dictate rhythm and slide runners behind.",
    keyAttrs: ["Vision", "Passing", "Composure", "Flair"],
    attShift: { dx: 18, dy: -8 }, defShift: { dx: 0, dy: 10 },
    mods: { width: -0.4, halfSpace: 1.1, creativity: 1.35, poss: 1.3, att: 0.6, box: 0.1 }
  },
  WM: {
    id: "WM", name: "Wide Midfielder", abbr: "WM", cat: "WIDE",
    duties: ["def", "sup", "att"],
    mirrorX: true,
    desc: "Disciplined flank operator tracking back reliably while supporting build-up and crossing from midfield.",
    keyAttrs: ["Work Rate", "Teamwork", "Stamina", "Crossing"],
    attShift: { dx: -2, dy: -10 }, defShift: { dx: 0, dy: 7 },
    mods: { width: 0.95, def: 0.85, restDef: 0.55, press: 0.6, att: 0.35 }
  },
  AM: {
    id: "AM", name: "Attacking Midfielder", abbr: "AM", cat: "AM",
    duties: ["sup", "att"],
    desc: "Operates between opposition midfield and defense to link play, press the pivot, and crash the box.",
    keyAttrs: ["Off the Ball", "First Touch", "Passing", "Finishing"],
    attShift: { dx: 0, dy: -8 }, defShift: { dx: 0, dy: 4 },
    mods: { att: 0.95, box: 0.85, creativity: 1.0, press: 0.8, halfSpace: 0.65, def: -0.3 }
  },
  SS: {
    id: "SS", name: "Shadow Striker", abbr: "SS", cat: "AM",
    duties: ["att"],
    desc: "Explosive secondary goalscorer darting beyond a dropping striker into space vacated by centre-backs.",
    keyAttrs: ["Off the Ball", "Finishing", "Acceleration", "Anticipation"],
    attShift: { dx: 0, dy: -17 }, defShift: { dx: 0, dy: 2 },
    mods: { att: 1.35, box: 1.55, trans: 1.2, press: 0.9, poss: -0.2, def: -0.5 }
  },
  ENG: {
    id: "ENG", name: "Enganche", abbr: "ENG", cat: "AM",
    duties: ["sup"],
    desc: "Stationary classic #10 who stays pinned in the pocket as a pivot point for runners moving around him.",
    keyAttrs: ["Vision", "Passing", "Technique", "Composure"],
    attShift: { dx: 0, dy: -3 }, defShift: { dx: 0, dy: 2 },
    mods: { creativity: 1.6, poss: 1.3, att: 0.8, press: -0.8, trans: -0.4, def: -0.65 }
  },

  // === STRIKERS ===
  AF: {
    id: "AF", name: "Advanced Forward", abbr: "AF", cat: "ST",
    duties: ["att"],
    desc: "Spearheads the attack on the shoulder of the last defender, constantly threatening space in behind.",
    keyAttrs: ["Acceleration", "Finishing", "Off the Ball", "Dribbling"],
    attShift: { dx: 0, dy: -5 }, defShift: { dx: 0, dy: 4 },
    mods: { att: 1.4, box: 1.5, trans: 1.35, press: 0.65, buildup: -0.3 }
  },
  P: {
    id: "P", name: "Poacher", abbr: "P", cat: "ST",
    duties: ["att"],
    desc: "Pure penalty-box finisher focused on occupying centre-backs and converting chances inside six yards.",
    keyAttrs: ["Finishing", "Anticipation", "Off the Ball", "Composure"],
    attShift: { dx: 0, dy: -6 }, defShift: { dx: 0, dy: 2 },
    mods: { att: 1.35, box: 1.75, buildup: -0.9, poss: -0.65, press: -0.5 }
  },
  TF: {
    id: "TF", name: "Target Forward", abbr: "TF", cat: "ST",
    duties: ["sup", "att"],
    desc: "Physical focal point winning aerial duels, holding up direct balls, and laying off for late runners.",
    keyAttrs: ["Jumping", "Strength", "Heading", "Balance"],
    attShift: { dx: 0, dy: -1 }, defShift: { dx: 0, dy: 4 },
    mods: { att: 1.0, box: 1.3, aerial: 1.7, trans: 0.75, buildup: 0.35 }
  },
  DLF: {
    id: "DLF", name: "Deep-Lying Forward", abbr: "DLF", cat: "ST",
    duties: ["sup", "att"],
    desc: "Drops into midfield pockets to link play, pull centre-backs out of shape, and release wide runners.",
    keyAttrs: ["First Touch", "Passing", "Strength", "Vision"],
    attShift: { dx: 0, dy: 8 }, defShift: { dx: 0, dy: 5 },
    mods: { att: 0.85, box: 0.7, buildup: 1.15, poss: 1.15, creativity: 1.05 }
  },
  F9: {
    id: "F9", name: "False Nine", abbr: "F9", cat: "ST",
    duties: ["sup"],
    desc: "Unconventional #9 dropping very deep to overload midfield and create chaos for inside forwards to exploit.",
    keyAttrs: ["Dribbling", "Passing", "Vision", "Decisions"],
    attShift: { dx: 0, dy: 14 }, defShift: { dx: 0, dy: 6 },
    mods: { att: 0.6, box: 0.25, buildup: 1.35, poss: 1.45, creativity: 1.35, press: 0.45 }
  },
  PF: {
    id: "PF", name: "Pressing Forward", abbr: "PF", cat: "ST",
    duties: ["def", "sup", "att"],
    desc: "First line of defense who relentlessly closes down centre-backs and triggers high turnovers.",
    keyAttrs: ["Work Rate", "Aggression", "Stamina", "Anticipation"],
    attShift: { dx: 0, dy: -3 }, defShift: { dx: 0, dy: 1.5 },
    mods: { att: 1.05, box: 1.1, press: 1.65, trans: 1.0, def: 0.35 }
  },
  CF: {
    id: "CF", name: "Complete Forward", abbr: "CF", cat: "ST",
    duties: ["sup", "att"],
    desc: "All-round elite striker able to stretch in behind, hold up play, link with midfield, and finish inside the box.",
    keyAttrs: ["Finishing", "Dribbling", "Strength", "Off the Ball"],
    attShift: { dx: 0, dy: -2 }, defShift: { dx: 0, dy: 4 },
    mods: { att: 1.45, box: 1.35, buildup: 0.7, creativity: 0.8, trans: 1.0, aerial: 0.8 }
  }
};

window.Touchline.getRolesForZone = function (posLabel) {
  const p = (posLabel || "").toUpperCase();
  if (p === "GK") return ["GK", "SK"];
  if (p.includes("CB") || p === "SW") return ["CD", "BPD", "NCB", "WCB", "LIB"];
  if (p === "LB" || p === "RB") return ["FB", "WB", "IWB", "IFB", "CWB"];
  if (p === "LWB" || p === "RWB") return ["WB", "CWB", "IWB", "FB"];
  if (p.includes("DM") || p === "CDM") return ["DM", "ANC", "HB", "DLP", "BWM", "VOL"];
  if (p === "LM" || p === "RM") return ["WM", "W", "IW", "WP", "IF"];
  if (p === "LW" || p === "RW" || p === "LAM" || p === "RAM" || p === "LWF" || p === "RWF") return ["W", "IW", "IF", "WP", "AP"];
  if (p.includes("CM")) return ["CM", "BBM", "MEZ", "CAR", "AP", "DLP", "BWM"];
  if (p === "CAM" || p === "AM" || p === "AMF") return ["AM", "AP", "SS", "ENG", "CM"];
  if (p === "SS") return ["SS", "DLF", "F9", "AP", "AM", "AF"];
  return ["AF", "PF", "DLF", "F9", "TF", "P", "CF"];
};

window.Touchline.inferPositionLabel = function (x, y, isGk) {
  if (isGk || y > 86) return "GK";
  const left = x < 26;
  const right = x > 74;
  const wide = left || right;
  const side = left ? "L" : right ? "R" : "";

  if (y >= 72) return wide ? `${side}B` : "CB";
  if (y >= 61) return wide ? `${side}WB` : "DM";
  if (y >= 46) return wide ? `${side}M` : "CM";
  if (y >= 29) return wide ? `${side}W` : "CAM";
  return wide ? `${side}W` : "ST";
};
