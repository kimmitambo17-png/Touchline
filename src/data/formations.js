/* =====================================================================
   TOUCHLINE — Tactical Formations Library (Classic, Modern & eFootball)
   Extra curated presets live in formations-extra.js (loaded after this file).
   + Custom Formation String Parser (e.g., "4-1-2-1-2", "3-2-4-1", "4213")
   Coordinates: x = 0 (left) .. 100 (right), y = 0 (att goal) .. 100 (def goal)
   ===================================================================== */
window.Touchline = window.Touchline || {};

window.Touchline.FORMATIONS = [
  // === BACK 4 ===
  {
    id: "4-3-3-dm",
    name: "4-3-3 DM Wide",
    family: "Back 4",
    realWorld: "Liverpool / Barcelona / Man City",
    summary: "Modern positional-play standard offering natural triangles, a dedicated holding pivot, and relentless pressing angles.",
    defaultStyle: "gegenpress",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "WB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "IWB", duty: "sup", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 63, role: "DM", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 8, pos: "CM", x: 33, y: 50, role: "BBM", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CM", x: 67, y: 50, role: "MEZ", duty: "att", pi: ["getForward"] },
      { id: 9, num: 11, pos: "LW", x: 17, y: 30, role: "IF", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "RW", x: 83, y: 30, role: "W", duty: "sup", pi: ["stayWider"] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 20, role: "PF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-2-1-3",
    name: "4-2-1-3 (eFootball Meta)",
    family: "Meta / Asymmetric",
    realWorld: "eFootball Meta / Real Madrid",
    summary: "Double pivot anchors the transition while an AMF feeds a blistering front three for lethal Quick Counter attacks.",
    defaultStyle: "quickCounter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "def", pi: ["holdPosition"] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "WB", duty: "sup", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 39, y: 63, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 8, pos: "DM", x: 61, y: 63, role: "BWM", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 50, y: 42, role: "AP", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 17, y: 27, role: "IF", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "RW", x: 83, y: 27, role: "IW", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 18, role: "AF", duty: "att", pi: ["counterTarget"] }
    ]
  },
  {
    id: "4-1-2-3",
    name: "4-1-2-3 Twin AMF",
    family: "Meta / Asymmetric",
    realWorld: "eFootball Attacking / Pep 4-3-3",
    summary: "Single holding anchor beneath twin attacking midfielders creates relentless central vertical passing lanes into a front three.",
    defaultStyle: "possessionGame",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "IWB", duty: "def", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 8, pos: "CAM", x: 34, y: 42, role: "AM", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 66, y: 42, role: "SS", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 15, y: 26, role: "W", duty: "sup", pi: ["stayWider"] },
      { id: 10, num: 7, pos: "RW", x: 85, y: 26, role: "IF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 18, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-2-3-1",
    name: "4-2-3-1 Wide",
    family: "Back 4",
    realWorld: "Real Madrid / Bayern / Arsenal",
    summary: "Balanced double pivot secures central transitions while a creative #10 links seamlessly with wingers and striker.",
    defaultStyle: "control",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "WB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: ["holdPosition"] },
      { id: 6, num: 6, pos: "DM", x: 39, y: 63, role: "DLP", duty: "def", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 61, y: 63, role: "BWM", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 50, y: 40, role: "AP", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 16, y: 37, role: "IF", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "RW", x: 84, y: 37, role: "IW", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 19, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-2-2-2",
    name: "4-2-2-2 Narrow AM",
    family: "Meta / Asymmetric",
    realWorld: "RB Leipzig / eFootball Meta",
    summary: "Lethal central box of twin DMs and twin AMFs feeding two strikers for dizzying one-two combinations.",
    defaultStyle: "quickCounter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 75, role: "WB", duty: "att", pi: ["stayWider"] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 75, role: "WB", duty: "sup", pi: ["stayWider"] },
      { id: 6, num: 6, pos: "DM", x: 39, y: 63, role: "ANC", duty: "def", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 61, y: 63, role: "DLP", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 33, y: 40, role: "AP", duty: "sup", pi: [] },
      { id: 9, num: 7, pos: "CAM", x: 67, y: 40, role: "SS", duty: "att", pi: [] },
      { id: 10, num: 11, pos: "ST", x: 39, y: 20, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 21, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "4-1-3-2",
    name: "4-1-3-2 Direct Central",
    family: "Meta / Asymmetric",
    realWorld: "eFootball Meta / Brazil Classics",
    summary: "Packs central attacking talent behind two strikers with one disciplined anchor shielding counter-attacks.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 11, pos: "LM", x: 16, y: 46, role: "WM", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 50, y: 41, role: "AM", duty: "att", pi: [] },
      { id: 9, num: 7, pos: "RM", x: 84, y: 46, role: "W", duty: "sup", pi: [] },
      { id: 10, num: 19, pos: "ST", x: 39, y: 20, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 22, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "4-3-2-1",
    name: "4-3-2-1 Christmas Tree",
    family: "Back 4",
    realWorld: "AC Milan Ancelotti / PSG",
    summary: "Three central midfielders secure the engine room while twin #10s weave intricate passes behind a lone striker.",
    defaultStyle: "verticalTiki",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 75, role: "WB", duty: "att", pi: ["stayWider"] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 75, role: "WB", duty: "sup", pi: ["stayWider"] },
      { id: 6, num: 8, pos: "CM", x: 31, y: 56, role: "CAR", duty: "sup", pi: [] },
      { id: 7, num: 6, pos: "DM", x: 50, y: 59, role: "DLP", duty: "def", pi: [] },
      { id: 8, num: 14, pos: "CM", x: 69, y: 56, role: "BBM", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 35, y: 37, role: "AP", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "CAM", x: 65, y: 37, role: "SS", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 19, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "4-4-2",
    name: "4-4-2 Flat",
    family: "Back 4",
    realWorld: "Atletico Madrid / Leicester 2016",
    summary: "Iconic two banks of four delivering unrivaled lateral compactness, simple passing angles, and lethal twin-striker counters.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 83, y: 77, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 17, y: 77, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 11, pos: "LM", x: 15, y: 50, role: "WM", duty: "sup", pi: [] },
      { id: 7, num: 6, pos: "CM", x: 39, y: 52, role: "BWM", duty: "def", pi: [] },
      { id: 8, num: 8, pos: "CM", x: 61, y: 52, role: "CM", duty: "sup", pi: [] },
      { id: 9, num: 7, pos: "RM", x: 85, y: 50, role: "W", duty: "att", pi: [] },
      { id: 10, num: 10, pos: "ST", x: 39, y: 22, role: "DLF", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 20, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-4-2-diamond",
    name: "4-4-2 Diamond",
    family: "Back 4",
    realWorld: "AC Milan Ancelotti / Real Madrid 2024",
    summary: "Hyper-dominant central overload with four midfielders and two forwards, relying on full-backs for all natural width.",
    defaultStyle: "verticalTiki",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 75, role: "WB", duty: "att", pi: ["stayWider"] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 75, role: "WB", duty: "att", pi: ["stayWider"] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 8, pos: "CM", x: 32, y: 52, role: "CAR", duty: "sup", pi: [] },
      { id: 8, num: 14, pos: "CM", x: 68, y: 52, role: "MEZ", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 50, y: 38, role: "AP", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "ST", x: 38, y: 20, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 62, y: 21, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "4-4-1-1",
    name: "4-4-1-1 Shadow #10",
    family: "Back 4",
    realWorld: "Classic Premier League / Counter",
    summary: "Compact two banks of four with a roving #10 dropping into pockets between midfield and attack to link breaks.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 11, pos: "LM", x: 15, y: 51, role: "WM", duty: "sup", pi: [] },
      { id: 7, num: 6, pos: "CM", x: 39, y: 54, role: "BWM", duty: "def", pi: [] },
      { id: 8, num: 8, pos: "CM", x: 61, y: 54, role: "DLP", duty: "sup", pi: [] },
      { id: 9, num: 7, pos: "RM", x: 85, y: 51, role: "W", duty: "sup", pi: [] },
      { id: 10, num: 10, pos: "CAM", x: 50, y: 34, role: "SS", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 18, role: "TF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "4-1-4-1",
    name: "4-1-4-1 Mid Block",
    family: "Back 4",
    realWorld: "Tough Away Sides / Positional Blocks",
    summary: "Extremely hard to break down centrally with a deep #6 sitting beneath a flat four-man midfield curtain.",
    defaultStyle: "control",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: [] },
      { id: 7, num: 11, pos: "LM", x: 15, y: 47, role: "WM", duty: "sup", pi: [] },
      { id: 8, num: 8, pos: "CM", x: 38, y: 48, role: "BBM", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CM", x: 62, y: 48, role: "AP", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "RM", x: 85, y: 47, role: "W", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 20, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-3-1-2",
    name: "4-3-1-2 Narrow",
    family: "Back 4",
    realWorld: "Serie A Classics / RB Leipzig",
    summary: "Intense central combinations between a #10 and twin strikers; thrives on quick one-twos and high central pressing.",
    defaultStyle: "verticalTiki",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 75, role: "WB", duty: "att", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 75, role: "WB", duty: "sup", pi: [] },
      { id: 6, num: 8, pos: "CM", x: 31, y: 55, role: "CAR", duty: "sup", pi: [] },
      { id: 7, num: 6, pos: "CM", x: 50, y: 58, role: "DLP", duty: "def", pi: [] },
      { id: 8, num: 14, pos: "CM", x: 69, y: 55, role: "BBM", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 50, y: 37, role: "AP", duty: "sup", pi: [] },
      { id: 10, num: 11, pos: "ST", x: 38, y: 20, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 62, y: 21, role: "PF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-5-1",
    name: "4-5-1 Control",
    family: "Back 4",
    realWorld: "Classic Cup Ties / Midfield Suffocation",
    summary: "Packs five across the middle third to win every second ball, frustrate technical teams, and keep defensive spacing ironclad.",
    defaultStyle: "control",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 11, pos: "LM", x: 13, y: 49, role: "W", duty: "sup", pi: [] },
      { id: 7, num: 8, pos: "CM", x: 32, y: 53, role: "BBM", duty: "sup", pi: [] },
      { id: 8, num: 6, pos: "CM", x: 50, y: 56, role: "ANC", duty: "def", pi: [] },
      { id: 9, num: 10, pos: "CM", x: 68, y: 53, role: "AP", duty: "sup", pi: [] },
      { id: 10, num: 7, pos: "RM", x: 87, y: 49, role: "WM", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 20, role: "TF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-2-4",
    name: "4-2-4 Heavy Metal",
    family: "Back 4",
    realWorld: "Brighton / All-Out Chasing Game State",
    summary: "Four attackers pin the entire back line and suffocate short build-up, trading midfield security for sheer firepower.",
    defaultStyle: "gegenpress",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "sup", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 38, y: 61, role: "BWM", duty: "def", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 62, y: 61, role: "DLP", duty: "sup", pi: [] },
      { id: 8, num: 11, pos: "LW", x: 15, y: 24, role: "W", duty: "att", pi: [] },
      { id: 9, num: 7, pos: "RW", x: 85, y: 24, role: "IF", duty: "att", pi: [] },
      { id: 10, num: 10, pos: "ST", x: 39, y: 19, role: "DLF", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 18, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "4-1-1-4",
    name: "4-1-1-4 All-Out Siege",
    family: "Meta / Asymmetric",
    realWorld: "eFootball Chasing / Hyper Offense",
    summary: "Four forwards overload the box supported by an aggressive AMF and lone anchor — explosive when chasing a game late.",
    defaultStyle: "gegenpress",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 2, pos: "RB", x: 84, y: 76, role: "IFB", duty: "def", pi: ["holdPosition"] },
      { id: 3, num: 4, pos: "CB", x: 62, y: 79, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 38, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LB", x: 16, y: 76, role: "FB", duty: "def", pi: [] },
      { id: 6, num: 6, pos: "DM", x: 50, y: 64, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 10, pos: "CAM", x: 50, y: 43, role: "AP", duty: "att", pi: [] },
      { id: 8, num: 11, pos: "LW", x: 15, y: 24, role: "W", duty: "att", pi: [] },
      { id: 9, num: 20, pos: "ST", x: 38, y: 18, role: "AF", duty: "att", pi: [] },
      { id: 10, num: 9, pos: "ST", x: 62, y: 19, role: "PF", duty: "att", pi: [] },
      { id: 11, num: 7, pos: "RW", x: 85, y: 24, role: "IF", duty: "att", pi: [] }
    ]
  },

  // === BACK 3 ===
  {
    id: "3-2-4-1",
    name: "3-2-4-1 Box Midfield",
    family: "Back 3",
    realWorld: "Man City / Arsenal / Barcelona",
    summary: "Modern positional juggernaut creating a 3-2 rest defense and a central box of four to overwhelm opposition pivots.",
    defaultStyle: "tikiTaka",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 80, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 3, pos: "CB", x: 75, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "DM", x: 38, y: 64, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 6, num: 8, pos: "DM", x: 62, y: 64, role: "DLP", duty: "sup", pi: [] },
      { id: 7, num: 11, pos: "LM", x: 11, y: 42, role: "W", duty: "sup", pi: ["stayWider"] },
      { id: 8, num: 10, pos: "CAM", x: 37, y: 39, role: "AP", duty: "sup", pi: [] },
      { id: 9, num: 20, pos: "CAM", x: 63, y: 39, role: "AM", duty: "att", pi: ["getForward"] },
      { id: 10, num: 7, pos: "RM", x: 89, y: 42, role: "W", duty: "att", pi: ["stayWider"] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 19, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "3-4-2-1",
    name: "3-4-2-1",
    family: "Back 3",
    realWorld: "Leverkusen / Chelsea / Sporting CP",
    summary: "Compact back three with wing-backs stretching the pitch while twin #10s devastate the opposition half-spaces.",
    defaultStyle: "verticalTiki",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 80, role: "WCB", duty: "sup", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 75, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LWB", x: 11, y: 58, role: "WB", duty: "att", pi: ["stayWider"] },
      { id: 6, num: 2, pos: "RWB", x: 89, y: 58, role: "WB", duty: "sup", pi: ["stayWider"] },
      { id: 7, num: 8, pos: "CM", x: 39, y: 58, role: "DLP", duty: "sup", pi: [] },
      { id: 8, num: 14, pos: "CM", x: 61, y: 58, role: "VOL", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 34, y: 36, role: "AM", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "CAM", x: 66, y: 36, role: "SS", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 19, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "3-5-2",
    name: "3-5-2",
    family: "Back 3",
    realWorld: "Inter Milan / Juventus / Atalanta",
    summary: "Twin strikers pin both centre-backs while a midfield trio and bombing wing-backs dominate transitions.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 26, y: 79, role: "WCB", duty: "sup", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 74, y: 79, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LWB", x: 11, y: 52, role: "WB", duty: "att", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 89, y: 52, role: "WB", duty: "sup", pi: [] },
      { id: 7, num: 20, pos: "DM", x: 50, y: 56, role: "DLP", duty: "def", pi: [] },
      { id: 8, num: 8, pos: "CM", x: 32, y: 49, role: "BBM", duty: "sup", pi: [] },
      { id: 9, num: 23, pos: "CM", x: 68, y: 49, role: "MEZ", duty: "att", pi: [] },
      { id: 10, num: 10, pos: "ST", x: 39, y: 22, role: "DLF", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 19, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "3-1-4-2",
    name: "3-1-4-2 Anchor",
    family: "Back 3",
    realWorld: "Nagelsmann / eFootball Meta",
    summary: "Dedicated holding anchor sits cleanly over the back three, freeing two attacking interiors and wing-backs.",
    defaultStyle: "verticalTiki",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 75, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 16, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 6, num: 3, pos: "LM", x: 11, y: 48, role: "WM", duty: "sup", pi: ["stayWider"] },
      { id: 7, num: 8, pos: "CM", x: 36, y: 46, role: "MEZ", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CM", x: 64, y: 46, role: "AP", duty: "att", pi: [] },
      { id: 9, num: 2, pos: "RM", x: 89, y: 48, role: "W", duty: "att", pi: ["stayWider"] },
      { id: 10, num: 11, pos: "ST", x: 39, y: 21, role: "DLF", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 19, role: "AF", duty: "att", pi: [] }
    ]
  },
  {
    id: "3-4-3",
    name: "3-4-3 Flat",
    family: "Back 3",
    realWorld: "Chelsea Conte / Aggressive Wing Play",
    summary: "Wide front three combined with attacking wing-backs floods both flanks with 2v1 overlaps and early balls into the box.",
    defaultStyle: "wingPlay",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 75, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LWB", x: 11, y: 55, role: "WB", duty: "att", pi: [] },
      { id: 6, num: 8, pos: "CM", x: 39, y: 56, role: "DLP", duty: "sup", pi: [] },
      { id: 7, num: 14, pos: "CM", x: 61, y: 56, role: "BWM", duty: "def", pi: [] },
      { id: 8, num: 2, pos: "RWB", x: 89, y: 55, role: "WB", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 20, y: 26, role: "IF", duty: "att", pi: [] },
      { id: 10, num: 9, pos: "ST", x: 50, y: 20, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 7, pos: "RW", x: 80, y: 26, role: "IW", duty: "sup", pi: [] }
    ]
  },
  {
    id: "3-3-1-3",
    name: "3-3-1-3 Bielsa Press",
    family: "Meta / Asymmetric",
    realWorld: "Marcelo Bielsa / Ajax Cruyff",
    summary: "Diamond midfield engine behind a devastating front three — extreme man-oriented pressing and nonstop verticality.",
    defaultStyle: "gegenpress",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "att", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 26, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 80, role: "LIB", duty: "sup", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 74, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "DM", x: 26, y: 57, role: "CAR", duty: "sup", pi: [] },
      { id: 6, num: 8, pos: "DM", x: 50, y: 60, role: "DLP", duty: "def", pi: [] },
      { id: 7, num: 2, pos: "DM", x: 74, y: 57, role: "CAR", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 50, y: 40, role: "AP", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 15, y: 25, role: "W", duty: "att", pi: ["stayWider"] },
      { id: 10, num: 9, pos: "ST", x: 50, y: 18, role: "PF", duty: "att", pi: [] },
      { id: 11, num: 7, pos: "RW", x: 85, y: 25, role: "IF", duty: "att", pi: [] }
    ]
  },
  {
    id: "3-2-2-3",
    name: "3-2-2-3 Classic WM",
    family: "Back 3",
    realWorld: "Classic Arsenal / Modern Inverted Hybrid",
    summary: "Timeless geometric balance forming a defensive W of five and attacking M of five to conquer both penalty boxes.",
    defaultStyle: "possessionGame",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 24, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 80, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 76, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 8, pos: "DM", x: 37, y: 63, role: "ANC", duty: "def", pi: [] },
      { id: 6, num: 14, pos: "DM", x: 63, y: 63, role: "DLP", duty: "sup", pi: [] },
      { id: 7, num: 10, pos: "CAM", x: 35, y: 40, role: "AP", duty: "sup", pi: [] },
      { id: 8, num: 20, pos: "CAM", x: 65, y: 40, role: "AM", duty: "att", pi: [] },
      { id: 9, num: 11, pos: "LW", x: 14, y: 24, role: "W", duty: "att", pi: [] },
      { id: 10, num: 9, pos: "ST", x: 50, y: 18, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 7, pos: "RW", x: 86, y: 24, role: "W", duty: "att", pi: [] }
    ]
  },
  {
    id: "3-6-1",
    name: "3-6-1 Total Overload",
    family: "Back 3",
    realWorld: "Guardiola / Heavy Possession Control",
    summary: "Suffocates opponents with six midfielders starving the ball away before slipping late runners behind a pinned back line.",
    defaultStyle: "tikiTaka",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 75, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 3, pos: "LM", x: 11, y: 51, role: "W", duty: "sup", pi: ["stayWider"] },
      { id: 6, num: 16, pos: "DM", x: 38, y: 63, role: "ANC", duty: "def", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 62, y: 63, role: "DLP", duty: "sup", pi: [] },
      { id: 8, num: 10, pos: "CAM", x: 35, y: 39, role: "AP", duty: "sup", pi: [] },
      { id: 9, num: 20, pos: "CAM", x: 65, y: 39, role: "SS", duty: "att", pi: [] },
      { id: 10, num: 2, pos: "RM", x: 89, y: 51, role: "W", duty: "sup", pi: ["stayWider"] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 19, role: "F9", duty: "sup", pi: [] }
    ]
  },

  // === BACK 5 ===
  {
    id: "5-3-2",
    name: "5-3-2 Low Block",
    family: "Back 5",
    realWorld: "Classic Italian / Tournament Underdogs",
    summary: "Three centre-backs plus two defensive wing-backs create an impenetrable box shield designed to spring rapid counter-attacks.",
    defaultStyle: "catenaccio",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 3, pos: "LWB", x: 12, y: 73, role: "WB", duty: "def", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 30, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 50, y: 82, role: "NCB", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "CB", x: 70, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 88, y: 73, role: "WB", duty: "sup", pi: [] },
      { id: 7, num: 8, pos: "CM", x: 33, y: 55, role: "BWM", duty: "def", pi: [] },
      { id: 8, num: 6, pos: "CM", x: 50, y: 58, role: "DLP", duty: "def", pi: [] },
      { id: 9, num: 10, pos: "CM", x: 67, y: 55, role: "BBM", duty: "sup", pi: [] },
      { id: 10, num: 11, pos: "ST", x: 39, y: 24, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 26, role: "TF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "5-2-2-1",
    name: "5-2-2-1 Counter",
    family: "Back 5",
    realWorld: "Tuchel Chelsea / eFootball LBC",
    summary: "Iron back five plus double pivot unlocks two nimble #10s to slice open high lines on rapid transitions.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "def", pi: [] },
      { id: 2, num: 3, pos: "LWB", x: 12, y: 72, role: "WB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 30, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "CB", x: 70, y: 80, role: "WCB", duty: "def", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 88, y: 72, role: "WB", duty: "sup", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 39, y: 58, role: "DLP", duty: "def", pi: [] },
      { id: 8, num: 14, pos: "DM", x: 61, y: 58, role: "BWM", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 35, y: 37, role: "AP", duty: "att", pi: [] },
      { id: 10, num: 7, pos: "CAM", x: 65, y: 37, role: "SS", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 20, role: "AF", duty: "att", pi: ["counterTarget"] }
    ]
  },
  {
    id: "5-2-1-2",
    name: "5-2-1-2 LBC Meta",
    family: "Back 5",
    realWorld: "eFootball Long Ball Counter",
    summary: "Extremely compact low-block shell launching direct vertical triangles through a central #10 into twin speedsters.",
    defaultStyle: "counter",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 3, pos: "LWB", x: 12, y: 73, role: "WB", duty: "def", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 30, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 50, y: 82, role: "BPD", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "CB", x: 70, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 88, y: 73, role: "WB", duty: "sup", pi: [] },
      { id: 7, num: 8, pos: "DM", x: 39, y: 58, role: "ANC", duty: "def", pi: [] },
      { id: 8, num: 14, pos: "DM", x: 61, y: 58, role: "DLP", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CAM", x: 50, y: 39, role: "AP", duty: "att", pi: [] },
      { id: 10, num: 11, pos: "ST", x: 38, y: 20, role: "AF", duty: "att", pi: ["counterTarget"] },
      { id: 11, num: 9, pos: "ST", x: 62, y: 21, role: "PF", duty: "att", pi: [] }
    ]
  },
  {
    id: "5-4-1",
    name: "5-4-1 Fortress",
    family: "Back 5",
    realWorld: "Defensive Lockdowns / Mourinho Finals",
    summary: "Maximum vertical and horizontal congestion denying both central and wide spaces; ideal for protecting a fragile lead.",
    defaultStyle: "catenaccio",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 3, pos: "LWB", x: 12, y: 74, role: "FB", duty: "def", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 31, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 50, y: 82, role: "NCB", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "CB", x: 69, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 88, y: 74, role: "FB", duty: "def", pi: [] },
      { id: 7, num: 11, pos: "LM", x: 17, y: 53, role: "WM", duty: "def", pi: [] },
      { id: 8, num: 8, pos: "CM", x: 39, y: 55, role: "BWM", duty: "def", pi: [] },
      { id: 9, num: 14, pos: "CM", x: 61, y: 55, role: "CM", duty: "def", pi: [] },
      { id: 10, num: 7, pos: "RM", x: 83, y: 53, role: "WM", duty: "sup", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 50, y: 25, role: "PF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "5-1-2-2",
    name: "5-1-2-2 Shield",
    family: "Back 5",
    realWorld: "Classic Cup Final Spoiler",
    summary: "Five defenders plus an anchor make Zone 14 unplayable while twin strikers hunt counter opportunities.",
    defaultStyle: "catenaccio",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "GK", duty: "def", pi: [] },
      { id: 2, num: 3, pos: "LWB", x: 12, y: 73, role: "WB", duty: "sup", pi: [] },
      { id: 3, num: 4, pos: "CB", x: 30, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 4, num: 5, pos: "CB", x: 50, y: 82, role: "CD", duty: "def", pi: [] },
      { id: 5, num: 6, pos: "CB", x: 70, y: 80, role: "CD", duty: "def", pi: [] },
      { id: 6, num: 2, pos: "RWB", x: 88, y: 73, role: "WB", duty: "sup", pi: [] },
      { id: 7, num: 16, pos: "DM", x: 50, y: 65, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 8, num: 8, pos: "CM", x: 34, y: 47, role: "BBM", duty: "sup", pi: [] },
      { id: 9, num: 10, pos: "CM", x: 66, y: 47, role: "AP", duty: "sup", pi: [] },
      { id: 10, num: 11, pos: "ST", x: 39, y: 21, role: "AF", duty: "att", pi: [] },
      { id: 11, num: 9, pos: "ST", x: 61, y: 22, role: "DLF", duty: "sup", pi: [] }
    ]
  },
  {
    id: "3-3-4",
    name: "3-3-4 Hyper Attack",
    family: "Meta / Asymmetric",
    realWorld: "Late Desperation / 1950s Brazil",
    summary: "Throws four forwards directly across the opposition back four while three defenders survive in 1v1 duels behind.",
    defaultStyle: "gegenpress",
    players: [
      { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "att", pi: [] },
      { id: 2, num: 4, pos: "CB", x: 25, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 3, num: 5, pos: "CB", x: 50, y: 81, role: "BPD", duty: "def", pi: [] },
      { id: 4, num: 6, pos: "CB", x: 75, y: 79, role: "WCB", duty: "def", pi: [] },
      { id: 5, num: 8, pos: "DM", x: 30, y: 56, role: "BWM", duty: "def", pi: [] },
      { id: 6, num: 16, pos: "DM", x: 50, y: 60, role: "ANC", duty: "def", pi: ["holdPosition"] },
      { id: 7, num: 10, pos: "DM", x: 70, y: 56, role: "DLP", duty: "sup", pi: [] },
      { id: 8, num: 11, pos: "LW", x: 14, y: 24, role: "W", duty: "att", pi: [] },
      { id: 9, num: 20, pos: "ST", x: 38, y: 18, role: "AF", duty: "att", pi: [] },
      { id: 10, num: 9, pos: "ST", x: 62, y: 19, role: "TF", duty: "att", pi: [] },
      { id: 11, num: 7, pos: "RW", x: 86, y: 24, role: "IF", duty: "att", pi: [] }
    ]
  }
];

window.Touchline.getFormationById = function (id) {
  return window.Touchline.FORMATIONS.find(f => f.id === id) || window.Touchline.FORMATIONS[0];
};

/**
 * Parse ANY user-typed formation string (e.g. "4-1-2-1-2", "4213", "3 2 4 1", "1-4-3-3")
 * and synthesize a balanced, playable XI with realistic roles, duties, and coordinates!
 */
window.Touchline.buildCustomFormation = function (rawInput, options = {}) {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const cleaned = String(rawInput || "").trim();
  if (!cleaned) return { error: "Enter a formation like 4-2-1-3 or 3-1-4-2." };

  let nums = [];
  if (/[-,\s/]+/.test(cleaned)) {
    nums = cleaned.split(/[-,\s/]+/).filter(Boolean).map(Number);
  } else if (/^\d+$/.test(cleaned)) {
    nums = cleaned.split("").map(Number);
  } else {
    return { error: "Use numbers separated by dashes, e.g. 4-2-1-3." };
  }

  if (nums.some(n => !Number.isInteger(n) || n < 1 || n > 6)) {
    return { error: "Each line must be a number between 1 and 6." };
  }

  // If user included GK (e.g. "1-4-3-3"), strip leading 1
  if (nums.length >= 3 && nums[0] === 1 && nums.reduce((a, b) => a + b, 0) === 11) {
    nums.shift();
  }

  const total = nums.reduce((a, b) => a + b, 0);
  if (total !== 10) {
    return { error: `Outfield players must add up to 10 (currently ${total}).` };
  }
  if (nums.length < 2 || nums.length > 5) {
    return { error: "Use between 2 and 5 outfield lines (e.g., 4-2-4 or 4-1-2-1-2)." };
  }

  const lineSpacing = clamp(Number(options.spread ?? 1.0), 0.85, 1.15); // 0.85 compact .. 1.15 tall
  const widthScale = clamp(Number(options.width ?? 1.0), 0.6, 1.35);
  const blockShift = clamp(Number(options.shiftY ?? 0), -10, 10); // - pushes the block higher
  const players = [
    { id: 1, num: 1, pos: "GK", x: 50, y: 92, role: "SK", duty: "sup", pi: [] }
  ];

  const yBottom = Math.min(82, 76 + (lineSpacing - 1) * 14);
  const yTop = Math.max(15, 20 - (lineSpacing - 1) * 12);
  const L = nums.length;
  const numsPool = [2, 4, 5, 3, 6, 8, 10, 14, 11, 7, 9];
  let pid = 2;

  for (let li = 0; li < L; li++) {
    const count = nums[li];
    const t = L === 1 ? 0.5 : li / (L - 1); // 0 = back line, 1 = front line
    let baseY = clamp(yBottom - t * (yBottom - yTop) + blockShift, 12, 84);
    const isBackLine = li === 0;
    const isFrontLine = li === L - 1;

    // Smart horizontal spread based on player count & line
    let margin = count >= 5 ? 11 : count === 4 ? 14 : count === 3 ? 22 : count === 2 ? 36 : 50;
    if (isFrontLine && count === 3) margin = 17;
    if (isFrontLine && count === 4) margin = 14;
    if (isBackLine && count === 3) margin = 25;
    if (isBackLine && count === 4) margin = 16;

    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0.5 : i / (count - 1);
      let x = count === 1 ? 50 : Math.round(margin + u * (100 - margin * 2));
      x = clamp(Math.round(50 + (x - 50) * widthScale), 6, 94);
      // Subtle curve: wingers/full-backs slightly higher or deeper
      let y = Math.round(baseY);
      if (isBackLine && count >= 4 && (i === 0 || i === count - 1)) y = Math.max(66, y - 4);
      if (isFrontLine && count >= 3 && (i === 0 || i === count - 1)) y = Math.min(34, y + 6);
      y = clamp(y, 12, 84);

      let pos = window.Touchline.inferPositionLabel(x, y, false);
      let role = window.Touchline.getRolesForZone(pos)[0] || "CM";
      let duty = "sup";

      if (isBackLine) {
        if (count === 3) {
          // Three-at-the-back units are three centre-backs, with the wide
          // defenders stepping out as wide centre-backs.
          pos = "CB";
          role = i === 1 ? "BPD" : "WCB";
          duty = "def";
        } else if (count === 5) {
          pos = i === 0 ? "LWB" : i === count - 1 ? "RWB" : "CB";
          if (i === 0 || i === count - 1) {
            role = "WB";
            duty = "sup";
          } else {
            role = i === 2 ? "BPD" : "CD";
            duty = "def";
          }
        } else if (pos === "CB") {
          role = i === 1 ? "BPD" : "CD";
          duty = "def";
        } else {
          role = count >= 5 ? "WB" : "FB";
          duty = "sup";
        }
      } else if (isFrontLine) {
        if (pos === "ST") {
          role = (count >= 2 && i === 0) ? "DLF" : "AF";
          duty = (count >= 2 && i === 0) ? "sup" : "att";
        } else {
          role = i === 0 ? "IF" : "W";
          duty = "att";
        }
      } else if (baseY >= 58) {
        role = count === 1 ? "ANC" : (i === 0 ? "ANC" : "DLP");
        duty = i === 0 ? "def" : "sup";
      } else if (baseY >= 44) {
        if (pos === "LM" || pos === "RM") { role = "WM"; duty = "sup"; }
        else { role = i === 0 ? "BBM" : (i === count - 1 && count >= 2 ? "MEZ" : "CM"); duty = "sup"; }
      } else {
        if (pos === "CAM") { role = count >= 2 && i === 1 ? "SS" : "AP"; duty = "att"; }
        else { role = "IF"; duty = "att"; }
      }

      players.push({
        id: pid,
        num: numsPool[pid - 2] || pid,
        pos,
        x,
        y,
        role,
        duty,
        pi: []
      });
      pid++;
    }
  }

  return {
    name: nums.join("-"),
    lines: nums.slice(),
    players
  };
};
