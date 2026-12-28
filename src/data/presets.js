/* =====================================================================
   TOUCHLINE — Verified Tactical Presets
   Real-world reference tactics with sources and dates.
   Each preset is verified against public reporting; unverified items are
   flagged rather than guessed.
   ===================================================================== */
window.Touchline = window.Touchline || {};

window.Touchline.COACH_PRESETS = [
  {
    id: "man-city-2022-23",
    name: "Man City 2022/23 Treble (Guardiola)",
    formationId: "3-2-4-1",
    styleId: "verticalTiki",
    players: [
      // GK
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      // Back 3 (Stones steps into midfield in possession)
      { id: 2, num: 2, pos: "CB", x: 68, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 32, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 50, y: 79, role: "BPD", duty: "def", pi: [] },
      // Double pivot (Rodri + Stones when in possession)
      { id: 5, num: 8, pos: "CM", x: 38, y: 63, role: "BBM", duty: "sup", pi: ["getForward"] },
      { id: 6, num: 16, pos: "DM", x: 62, y: 63, role: "DLP", duty: "def", pi: ["holdPosition"] },
      // Attacking midfield / half-spaces (Gündoğan, De Bruyne)
      { id: 7, num: 10, pos: "CAM", x: 50, y: 42, role: "AP", duty: "att", pi: [] },
      { id: 8, num: 17, pos: "CAM", x: 68, y: 42, role: "SS", duty: "att", pi: ["getForward"] },
      // Flanks (Grealish, Bernardo Silva)
      { id: 9, num: 10, pos: "LW", x: 18, y: 30, role: "IF", duty: "sup", pi: ["sitNarrower"] },
      { id: 10, num: 20, pos: "RW", x: 82, y: 30, role: "W", duty: "sup", pi: ["stayWider"] },
      // Striker (Haaland)
      { id: 11, num: 9, pos: "ST", x: 50, y: 18, role: "TF", duty: "att", pi: ["counterTarget"] }
    ],
    instructions: {
      mentality: 5, width: 2, directness: 2, tempo: 4,
      playOut: true, overlapL: false, overlapR: false, underlapL: true, underlapR: true,
      workIntoBox: true, earlyCrosses: false, shootOnSight: false, expressive: true,
      focusFlanks: false, focusMiddle: true,
      counterPress: true, regroup: false, counterAttack: true, holdShape: false, gkDist: 1,
      engageLine: 2, defLine: 4, pressing: 4, preventGk: true, stepUp: true,
      trapOutside: false, trapInside: true
    },
    notes: "Stones steps into midfield as DLP alongside Rodri when in possession, creating a 3-2-4-1. Haaland as Target Forward pins the back line.",
    sources: [
      { title: "The Times — Tactics that landed Manchester City the Treble", url: "https://www.thetimes.com/sport/football/article/manchester-city-tactics-treble-champions-league-3pkt0z3x2", date: "2023-06-11" },
      { title: "UEFA Technical Report — UCL 2022/23 Part One", url: "https://editorial.uefa.com/resources/0282-185d226d2e4a-000e3c8aa053-1000/ucl_technical_report_part_one_2022-23.pdf", date: "2023-06" },
      { title: "The Analyst — How John Stones' Hybrid Role Defines Manchester City's Build-Up", url: "https://theanalyst.com/eu/2023/06/john-stones-centre-midfield-centre-back-hybrid-role", date: "2023-06-02" },
      { title: "Coaches' Voice — Manchester City 2022/23: How Pep Guardiola masterminded the treble", url: "https://learning.coachesvoice.com/cv/manchester-city-pep-guardiola-treble-tactics-haaland", date: "2023-06" },
      { title: "The Guardian — The season of Stones: how Barnsley Beckenbauer sparked City's surge", url: "https://www.theguardian.com/football/2023/jun/02/the-season-of-stones-how-barnsley-beckenbauer-sparked-citys-surge", date: "2023-06-02" }
    ],
    verifiedDate: "2024-06-20"
  },
  {
    id: "france-2026",
    name: "France 2026 (Deschamps)",
    formationId: "4-2-3-1",
    styleId: "control",
    players: [
      // GK
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      // Back 4
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "WB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      // Double pivot
      { id: 6, num: 8, pos: "DM", x: 39, y: 63, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 14, pos: "DM", x: 61, y: 63, role: "BWM", duty: "sup", pi: [] },
      // Attacking midfield
      { id: 8, num: 11, pos: "CAM", x: 50, y: 42, role: "AM", duty: "sup", pi: [] },
      // Flanks
      { id: 9, num: 10, pos: "LW", x: 18, y: 28, role: "IF", duty: "att", pi: ["stayWider"] },
      { id: 10, num: 7, pos: "RW", x: 82, y: 28, role: "W", duty: "sup", pi: ["stayWider"] },
      // Striker (Mbappe)
      { id: 11, num: 9, pos: "ST", x: 50, y: 18, role: "AF", duty: "att", pi: ["counterTarget"] }
    ],
    instructions: {
      mentality: 4, width: 3, directness: 3, tempo: 4,
      playOut: true, overlapL: false, overlapR: false, underlapL: false, underlapR: false,
      workIntoBox: false, earlyCrosses: true, shootOnSight: false, expressive: false,
      focusFlanks: true, focusMiddle: false,
      counterPress: true, regroup: false, counterAttack: true, holdShape: false, gkDist: 3,
      engageLine: 1, defLine: 3, pressing: 3, preventGk: false, stepUp: false,
      trapOutside: true, trapInside: false
    },
    notes: "Deschamps' France: compact 4-4-2 mid-block out of possession, 4-2-3-1 in possession. Mbappe roams from number 9 position.",
    sources: [
      { title: "BBC Sport — World Cup 2026: Didier Deschamps finding balance in superstar squad", url: "https://bbc.co.uk/sport/football/articles/cg53ggg03nno", date: "2026-06-10" },
      { title: "BeIN Sports — France Possible Lineup to Face Iraq in the FIFA World Cup 2026", url: "https://beinsports.com/en-us/soccer/fifa-world-cup-2026/articles/france-possible-lineup-to-face-iraq-in-the-fifa-world-cup-2026-2026-06-22", date: "2026-06-22" },
      { title: "SportsDocHub — France at the 2026 World Cup: a tactical breakdown", url: "https://sportsdochub.com/explained/france-at-the-2026-world-cup-a-tactical-breakdown", date: "2026-06" },
      { title: "Tactical Football Analysis — Didier Deschamps Tactics At France - World Cup 2026", url: "https://tacticalfootballanalysis.com/didier-deschamps-tactics-france-2026-world-cup-tactical-analysis", date: "2026-06" },
      { title: "The Half Spaces — France Tactics at World Cup 2026: How Deschamps Builds the Machine", url: "https://thehalfspaces.com/articles/france-deschamps-tactics-world-cup-2026", date: "2026-06" }
    ],
    verifiedDate: "2026-06-22"
  }
];

// Helper to load a preset by ID
window.Touchline.getPresetById = function(id) {
  return (window.Touchline.COACH_PRESETS || []).find(p => p.id === id) || null;
};

// Helper to find preset by name (fuzzy match)
window.Touchline.findPresetByName = function(name) {
  const lower = (name || "").toLowerCase();
  return (window.Touchline.COACH_PRESETS || []).find(p =>
    p.name.toLowerCase().includes(lower) || p.id.toLowerCase().includes(lower)
  ) || null;
};