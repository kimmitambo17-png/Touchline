/* =====================================================================
   TOUCHLINE — Extended Formation Presets
   Curated shapes that build on the custom-formation parser. The parser
   handles the heavy lifting (lines, coordinates, roles, shirts) and each
   entry below adds identity, a default style and a few hand-tuned details.
   ===================================================================== */
window.Touchline = window.Touchline || {};

(function () {
  const TL = window.Touchline;
  const byId = (players, id) => players.find(p => p.id === id);

  const EXTRA_FORMATIONS = [
    {
      id: "4-3-3-false9",
      name: "4-3-3 False 9",
      family: "Back 4",
      realWorld: "Man City / Spain",
      summary: "The centre-forward drops between the lines to drag a centre-back out of shape and open the half-spaces for two inside forwards.",
      defaultStyle: "possessionGame",
      shape: "4-3-3",
      tweak(players) {
        byId(players, 10).role = "F9";
        byId(players, 10).duty = "sup";
        byId(players, 9).role = "IF";
        byId(players, 9).duty = "att";
        byId(players, 11).role = "W";
        byId(players, 11).duty = "sup";
        byId(players, 11).pi = ["stayWider"];
      }
    },
    {
      id: "4-3-3-direct-wings",
      name: "4-3-3 Direct Wingers",
      family: "Back 4",
      realWorld: "Wing Play / Klopp",
      summary: "Stretch the pitch instantly and attack the full-backs 1v1. Wingers stay high and wide while the striker pins both centre-backs.",
      defaultStyle: "wingPlay",
      shape: "4-3-3",
      options: { width: 1.06 },
      tweak(players) {
        byId(players, 9).pos = "LW";
        byId(players, 9).role = "W";
        byId(players, 9).duty = "att";
        byId(players, 9).pi = ["stayWider"];
        byId(players, 10).role = "PF";
        byId(players, 10).duty = "att";
        byId(players, 11).pos = "RW";
        byId(players, 11).role = "W";
        byId(players, 11).duty = "att";
        byId(players, 11).pi = ["stayWider"];
      }
    },
    {
      id: "4-1-2-1-2-narrow",
      name: "4-1-2-1-2 Narrow Diamond",
      family: "Back 4",
      realWorld: "Juventus / eFootball Diamond",
      summary: "A compact central diamond with an anchor, two shuttlers, a creator and two strikers. Dominates the middle but asks full-backs for width.",
      defaultStyle: "verticalTiki",
      shape: "4-1-2-1-2",
      tweak(players) {
        byId(players, 6).role = "ANC";
        byId(players, 6).duty = "def";
        byId(players, 6).pi = ["holdPosition"];
        byId(players, 9).role = "AP";
        byId(players, 9).duty = "sup";
        byId(players, 10).role = "DLF";
        byId(players, 10).duty = "sup";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "4-1-3-1-1-shadow-striker",
      name: "4-1-3-1-1 Shadow Striker",
      family: "Back 4",
      realWorld: "eFootball / Inter",
      summary: "An anchor shields the back four while a shadow striker attacks the box from deep, running beyond the centre-forward on quick counters.",
      defaultStyle: "quickCounter",
      shape: "4-1-3-1-1",
      tweak(players) {
        byId(players, 6).role = "ANC";
        byId(players, 6).duty = "def";
        byId(players, 6).pi = ["holdPosition"];
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "4-2-3-1-narrow-amf",
      name: "4-2-3-1 Narrow 3 AMF",
      family: "Back 4",
      realWorld: "eFootball / Bayern",
      summary: "Three central attacking midfielders overload the space between the lines. The narrow band is ideal for quick one-twos and late box arrivals.",
      defaultStyle: "possessionGame",
      shape: "4-2-3-1",
      options: { width: 0.72 },
      tweak(players) {
        // Keep natural width from the full-backs while the four attacking
        // players squeeze into the central channels.
        const lb = byId(players, 2);
        lb.pos = "LB";
        lb.x = 14;
        lb.y = 74;
        lb.role = "FB";
        lb.duty = "sup";
        const rb = byId(players, 5);
        rb.pos = "RB";
        rb.x = 86;
        rb.y = 74;
        rb.role = "FB";
        rb.duty = "sup";
        byId(players, 8).role = "AM";
        byId(players, 8).duty = "sup";
        byId(players, 9).role = "AP";
        byId(players, 9).duty = "att";
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
      }
    },
    {
      id: "4-2-2-2-wide-box",
      name: "4-2-2-2 Wide Box",
      family: "Back 4",
      realWorld: "Wide 4-2-2-2 / Red Bull",
      summary: "The two attacking midfielders hold the touchlines, turning the narrow box into a vertical 4-2-4 in possession with two strikers occupying the centre-backs.",
      defaultStyle: "wingPlay",
      shape: "4-2-2-2",
      tweak(players) {
        const lm = byId(players, 8);
        lm.pos = "LM";
        lm.x = 18;
        lm.y = 39;
        lm.role = "W";
        lm.duty = "sup";
        lm.pi = ["stayWider"];
        const rm = byId(players, 9);
        rm.pos = "RM";
        rm.x = 82;
        rm.y = 39;
        rm.role = "W";
        rm.duty = "sup";
        rm.pi = ["stayWider"];
      }
    },
    {
      id: "4-2-1-2-1-twin-amf",
      name: "4-2-1-2-1 Twin AMF",
      family: "Meta / Asymmetric",
      realWorld: "eFootball / 4-2-1-2-1",
      summary: "A double pivot screens two advanced playmakers who drift into the half-spaces behind a lone striker. Central overloads arrive in waves.",
      defaultStyle: "quickCounter",
      shape: "4-2-1-2-1",
      tweak(players) {
        byId(players, 8).role = "CM";
        byId(players, 8).duty = "sup";
        byId(players, 9).role = "AP";
        byId(players, 9).duty = "att";
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "4-2-1-3-asymmetric",
      name: "4-2-1-3 Asymmetric Overlap",
      family: "Meta / Asymmetric",
      realWorld: "eFootball / Attacking Full-Back",
      summary: "The left-back pushes into midfield while the left winger hugs the touchline. The right-back tucks in to form a temporary back three behind the double pivot.",
      defaultStyle: "quickCounter",
      shape: "4-2-1-3",
      tweak(players) {
        const lb = byId(players, 2);
        lb.pos = "LB";
        lb.x = 12;
        lb.y = 62;
        lb.role = "WB";
        lb.duty = "att";
        lb.pi = ["stayWider"];
        const lw = byId(players, 9);
        lw.pos = "LW";
        lw.x = 10;
        lw.y = 30;
        lw.role = "W";
        lw.duty = "sup";
        lw.pi = ["stayWider"];
        const rb = byId(players, 5);
        rb.pos = "RB";
        rb.role = "IWB";
        rb.duty = "def";
        rb.pi = ["sitNarrower"];
      }
    },
    {
      id: "4-3-1-2-wide-diamond",
      name: "4-3-1-2 Wide Diamond",
      family: "Back 4",
      realWorld: "Wide Diamond / Sampdoria",
      summary: "A diamond midfield stretched toward the touchlines. The wide shuttlers provide natural width while the #10 links with two mobile strikers.",
      defaultStyle: "wingPlay",
      shape: "4-3-1-2",
      options: { width: 1.15 }
    },
    {
      id: "3-4-1-2",
      name: "3-4-1-2",
      family: "Back 3",
      realWorld: "Atalanta / Inter",
      summary: "Wing-backs provide the width, two central midfielders control the middle, and a free playmaker connects with a strike partnership.",
      defaultStyle: "control",
      shape: "3-4-1-2",
      tweak(players) {
        const lwb = byId(players, 5);
        lwb.pos = "LWB";
        lwb.role = "WB";
        lwb.duty = "sup";
        const rwb = byId(players, 8);
        rwb.pos = "RWB";
        rwb.role = "WB";
        rwb.duty = "sup";
      }
    },
    {
      id: "3-5-1-1",
      name: "3-5-1-1 Counter",
      family: "Back 3",
      realWorld: "eFootball / Counter",
      summary: "A five-man midfield with flying wing-backs, a second striker dropping between the lines, and one forward ready to sprint in behind.",
      defaultStyle: "counter",
      shape: "3-5-1-1",
      tweak(players) {
        const lwb = byId(players, 5);
        lwb.pos = "LWB";
        lwb.role = "WB";
        lwb.duty = "sup";
        const rwb = byId(players, 9);
        rwb.pos = "RWB";
        rwb.role = "WB";
        rwb.duty = "sup";
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "3-2-3-2",
      name: "3-2-3-2 Narrow",
      family: "Back 3",
      realWorld: "eFootball / 3-2-3-2",
      summary: "A double pivot protects three centre-backs while three narrow creators support two strikers. Central overloads arrive from every angle.",
      defaultStyle: "possessionGame",
      shape: "3-2-3-2",
      tweak(players) {
        byId(players, 8).role = "AP";
        byId(players, 8).duty = "att";
        byId(players, 10).role = "DLF";
        byId(players, 10).duty = "sup";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "3-3-3-1",
      name: "3-3-3-1 High Press",
      family: "Back 3",
      realWorld: "eFootball / High Press",
      summary: "Three dynamic bands of three behind a lone forward. The midfield trio squeezes the ball aggressively and feeds three runners at once.",
      defaultStyle: "gegenpress",
      shape: "3-3-3-1",
      tweak(players) {
        byId(players, 11).role = "PF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "3-2-1-4",
      name: "3-2-1-4 All-Out Wing",
      family: "Meta / Asymmetric",
      realWorld: "eFootball / All-Out Attack",
      summary: "Four forwards pin the entire back line while a lone playmaker and double pivot try to feed them. High risk, huge rewards.",
      defaultStyle: "quickCounter",
      shape: "3-2-1-4",
      tweak(players) {
        byId(players, 8).role = "W";
        byId(players, 8).duty = "att";
        byId(players, 8).pi = ["stayWider"];
        byId(players, 9).role = "AF";
        byId(players, 9).duty = "att";
        byId(players, 10).role = "AF";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "W";
        byId(players, 11).duty = "att";
        byId(players, 11).pi = ["stayWider"];
      }
    },
    {
      id: "3-3-2-2",
      name: "3-3-2-2 Brazilian Box",
      family: "Back 3",
      realWorld: "Brazil / 1982",
      summary: "A central midfield trio feeds two second strikers behind a front two. Positional rotations create a box midfield in possession.",
      defaultStyle: "verticalTiki",
      shape: "3-3-2-2",
      tweak(players) {
        byId(players, 8).role = "SS";
        byId(players, 8).duty = "att";
        byId(players, 9).role = "SS";
        byId(players, 9).duty = "att";
        byId(players, 10).role = "AF";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "DLF";
        byId(players, 11).duty = "sup";
      }
    },
    {
      id: "5-2-3",
      name: "5-2-3 Direct",
      family: "Back 5",
      realWorld: "eFootball / 5-2-3",
      summary: "Five defenders absorb pressure, two central midfielders launch the break, and a front three attacks immediately with width and pace.",
      defaultStyle: "quickCounter",
      shape: "5-2-3",
      tweak(players) {
        byId(players, 9).role = "W";
        byId(players, 9).duty = "att";
        byId(players, 9).pi = ["stayWider"];
        byId(players, 11).role = "W";
        byId(players, 11).duty = "att";
        byId(players, 11).pi = ["stayWider"];
        byId(players, 10).role = "AF";
        byId(players, 10).duty = "att";
      }
    },
    {
      id: "5-3-1-1",
      name: "5-3-1-1 Low Block",
      family: "Back 5",
      realWorld: "Catenaccio / eFootball",
      summary: "A deep back five with a compact midfield three, a second striker and one outlet forward. Built to defend the box and launch quick counters.",
      defaultStyle: "catenaccio",
      shape: "5-3-1-1",
      tweak(players) {
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    },
    {
      id: "5-2-1-1-1",
      name: "5-2-1-1-1 Deep Block",
      family: "Back 5",
      realWorld: "eFootball / Deep Counter",
      summary: "An ultra-deep five-back with two holding midfielders and three separated attacking bands. Defends the centre, then hits the front man directly.",
      defaultStyle: "catenaccio",
      shape: "5-2-1-1-1",
      tweak(players) {
        byId(players, 10).role = "SS";
        byId(players, 10).duty = "att";
        byId(players, 11).role = "AF";
        byId(players, 11).duty = "att";
      }
    }
  ];

  const built = EXTRA_FORMATIONS.map(spec => {
    const result = TL.buildCustomFormation(spec.shape, spec.options || {});
    if (!result || result.error) {
      console.warn(`Touchline: could not build extra formation ${spec.id}`, result && result.error);
      return null;
    }
    const players = result.players;
    if (spec.tweak) spec.tweak(players);
    return {
      id: spec.id,
      name: spec.name,
      family: spec.family,
      realWorld: spec.realWorld,
      summary: spec.summary,
      defaultStyle: spec.defaultStyle,
      players
    };
  }).filter(Boolean);

  TL.FORMATIONS.push(...built);
})();
