/* =====================================================================
   TOUCHLINE — Dynamic Spatial Tactical Analysis Engine
   Evaluates real player coordinates, roles, duties & instructions across
   both In-Possession and Out-of-Possession phases.
   ===================================================================== */
window.Touchline = window.Touchline || {};

(function () {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const round = (v) => Math.round(v);

  const ZONE_COLS = ["L Flank", "L Half", "Center", "R Half", "R Flank"];
  const ZONE_ROWS = ["Att Third", "Mid Third", "Def Third"];

  /**
   * Compute dynamic coordinates for a player in "base", "attack" (in poss), or "defend" (out of poss).
   */
  function getEffectivePosition(player, inst, mode) {
    // A hand-placed phase position beats the automatic one.
    const own = mode === "attack" ? player.atk : mode === "defend" ? player.def : null;
    if (own) return { x: own.x, y: own.y };

    if (mode === "base") {
      return { x: player.x, y: player.y };
    }
    const role = window.Touchline.ROLES[player.role] || { attShift: { dx: 0, dy: 0 }, defShift: { dx: 0, dy: 0 } };
    const isGk = player.pos === "GK" || player.id === 1;
    let x = player.x;
    let y = player.y;

    const dutyMult = player.duty === "att" ? 1.25 : player.duty === "def" ? 0.65 : 1.0;
    const mentShift = (inst.mentality - 4) * 2.1; // -6.3 to +6.3 vertical push
    const widthScale = 1 + (inst.width - 3) * 0.085; // horizontal stretch factor
    const pi = new Set(player.pi || []);

    if (mode === "attack") {
      let dx = (role.attShift?.dx || 0);
      let dy = (role.attShift?.dy || 0) * (isGk ? 1 : dutyMult);

      if (role.mirrorX && player.x > 50) dx = -dx;
      if (!isGk) {
        if (pi.has("stayWider")) dx += player.x < 50 ? -6 : 6;
        if (pi.has("sitNarrower")) dx += player.x < 50 ? 7 : -7;
        if (pi.has("getForward")) dy -= 8;
        if (pi.has("holdPosition") || pi.has("defensive")) dy *= 0.2;
        if (pi.has("deepLine")) dy += 10;
        if (inst.overlapL && player.x < 24 && player.y > 60) dy -= 10;
        if (inst.overlapR && player.x > 76 && player.y > 60) dy -= 10;
      }

      x = x + dx;
      y = y + dy - (isGk ? mentShift * 0.35 : mentShift);

      // Apply team attacking width around center line (x = 50)
      if (!isGk) {
        x = 50 + (x - 50) * widthScale;
      }
      // Subtle high defensive line lift for back line
      if (player.y >= 70 && !isGk) {
        y -= (inst.defLine - 3) * 3.8;
      }
    } else {
      // Out of possession
      let dx = (role.defShift?.dx || 0);
      let dy = (role.defShift?.dy || 0);
      if (role.mirrorX && player.x > 50) dx = -dx;

      const engageShift = (inst.engageLine - 1) * -6.5; // high press shifts up (-y)
      const defLineShift = (inst.defLine - 3) * -4.8; // higher line shifts up (-y)

      if (!isGk) {
        // Horizontal compactness out of possession
        x = 50 + (x + dx - 50) * 0.86;
        // Compress vertically based on defensive line & engagement
        if (player.y >= 68) {
          y = player.y + dy + defLineShift;
        } else if (player.y >= 44) {
          y = player.y + dy + (defLineShift * 0.65 + engageShift * 0.4);
        } else {
          y = player.y + dy + engageShift * 0.85;
        }
      } else {
        y = player.y + dy + (defLineShift * 0.45);
      }
    }

    return {
      x: clamp(x, 6, 94),
      y: clamp(y, isGk ? 78 : 7, isGk ? 95 : 88)
    };
  }

  /**
   * Auto-detect formation label from current base coordinates (e.g., "4-3-3 DM").
   */
  function detectFormationName(players) {
    const outfield = players.filter(p => p.pos !== "GK" && p.id !== 1).sort((a, b) => b.y - a.y);
    if (!outfield.length) return "Custom";

    // Simple vertical band clustering (gap > 9.5 units starts a new line)
    const lines = [];
    for (const p of outfield) {
      if (!lines.length) {
        lines.push([p]);
      } else {
        const last = lines[lines.length - 1];
        const avgY = last.reduce((s, q) => s + q.y, 0) / last.length;
        if (Math.abs(avgY - p.y) <= 9.5) {
          last.push(p);
        } else {
          lines.push([p]);
        }
      }
    }

    const counts = lines.map(l => l.length);
    let label = counts.join("-");
    if (label === "4-1-2-3") label = "4-3-3 DM";
    if (label === "4-1-2-2-1") label = "4-3-3 DM";
    if (label === "4-2-1-2-1") label = "4-2-3-1";
    if (label === "4-2-3-1" || label === "4-3-3" || label === "4-4-2") return label;
    if (label === "4-1-2-1-2") label = "4-4-2 Dia";
    if (label === "3-4-2-1" || label === "3-2-4-1") return label;
    return label;
  }

  /**
   * Compute 3x5 spatial zone control matrix for a list of positions.
   */
  function computeZoneGrid(positions) {
    // grid[row][col]: row 0 = Att (0..33), 1 = Mid (33..66), 2 = Def (66..100)
    const grid = [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0]
    ];

    for (const pos of positions) {
      if (pos.isGk) continue;
      for (let r = 0; r < 3; r++) {
        const cy = r * 33.33 + 16.67;
        for (let c = 0; c < 5; c++) {
          const cx = c * 20 + 10;
          const dx = (pos.x - cx) * 0.95;
          const dy = (pos.y - cy) * 0.85;
          const dist = Math.hypot(dx, dy);
          if (dist < 30) {
            grid[r][c] += Math.pow(1 - dist / 30, 1.35) * 1.15;
          }
        }
      }
    }
    return grid;
  }

  /**
   * Build passing lane connections & detect isolated players.
   */
  function computePassingLinks(positions) {
    const links = [];
    const counts = new Map();
    positions.forEach(p => counts.set(p.id, 0));

    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = positions[i];
        const b = positions[j];
        const dist = Math.hypot(a.x - b.x, (a.y - b.y) * 1.15);
        // Ideal passing link range
        if (dist <= 31 && dist >= 7) {
          links.push({
            from: a,
            to: b,
            strength: clamp(1 - dist / 34, 0.2, 1),
            vertical: Math.abs(a.y - b.y) > 13
          });
          counts.set(a.id, counts.get(a.id) + 1);
          counts.set(b.id, counts.get(b.id) + 1);
        }
      }
    }

    const isolatedIds = [];
    for (const p of positions) {
      if (p.isGk) continue;
      if ((counts.get(p.id) || 0) === 0) isolatedIds.push(p.id);
    }

    return { links, isolatedIds };
  }

  /**
   * Full dynamic analysis of the tactic.
   */
  function analyzeTactic(players, inst) {
    const ROLES = window.Touchline.ROLES;
    const basePos = players.map(p => ({ ...p, isGk: p.pos === "GK" || p.id === 1, ...getEffectivePosition(p, inst, "base") }));
    const attPos = players.map(p => ({ ...p, isGk: p.pos === "GK" || p.id === 1, ...getEffectivePosition(p, inst, "attack") }));
    const defPos = players.map(p => ({ ...p, isGk: p.pos === "GK" || p.id === 1, ...getEffectivePosition(p, inst, "defend") }));

    const attGrid = computeZoneGrid(attPos);
    const defGrid = computeZoneGrid(defPos);
    const { links, isolatedIds } = computePassingLinks(attPos);
    const detectedShape = detectFormationName(players);

    // Aggregate role modifiers
    const m = {
      restDef: 0, buildup: 0, sweep: 0, def: 0, att: 0, poss: 0,
      press: 0, trans: 0, width: 0, halfSpace: 0, box: 0,
      creativity: 0, aerial: 0, risk: 0
    };
    let attackDuties = 0, supportDuties = 0, defendDuties = 0;

    for (const p of players) {
      const r = ROLES[p.role];
      if (r && r.mods) {
        const dScale = p.duty === "att" ? 1.18 : p.duty === "def" ? 0.85 : 1;
        for (const k of Object.keys(r.mods)) {
          if (k === "restDef" || k === "def") {
            m[k] += r.mods[k] * (p.duty === "def" ? 1.2 : p.duty === "att" ? 0.72 : 1);
          } else {
            m[k] += r.mods[k] * dScale;
          }
        }
      }
      if (p.pos !== "GK" && p.id !== 1) {
        if (p.duty === "att") attackDuties++;
        else if (p.duty === "sup") supportDuties++;
        else defendDuties++;
      }
      const pi = p.pi || [];
      if (pi.includes("holdPosition")) m.restDef += 0.45;
      if (pi.includes("defensive")) { m.restDef += 0.55; m.def += 0.45; m.att -= 0.25; }
      if (pi.includes("deepLine")) { m.restDef += 0.65; m.def += 0.5; m.buildup += 0.35; }
      if (pi.includes("counterTarget")) { m.trans += 0.75; m.att += 0.35; m.press -= 0.45; }
      if (pi.includes("getForward")) { m.box += 0.35; m.restDef -= 0.35; }
      if (pi.includes("stayWider")) m.width += 0.4;
      if (pi.includes("sitNarrower")) m.halfSpace += 0.35;
      if (pi.includes("tackleHarder")) m.press += 0.25;
      if (pi.includes("markTighter")) m.def += 0.3;
      if (pi.includes("takeRisks")) { m.creativity += 0.35; m.risk += 0.3; }
      if (pi.includes("directPasses")) m.trans += 0.25;
    }

    // Spatial measurements
    const outfieldAtt = attPos.filter(p => !p.isGk);
    const outfieldDef = defPos.filter(p => !p.isGk);
    const xs = outfieldAtt.map(p => p.x);
    const ys = outfieldAtt.map(p => p.y);
    const defYs = outfieldDef.map(p => p.y);

    const spreadX = Math.max(...xs) - Math.min(...xs);
    const spreadY = Math.max(...ys) - Math.min(...ys);
    const defSpreadY = Math.max(...defYs) - Math.min(...defYs);
    const avgLineY = Math.max(...defYs); // deepest outfield defender out of possession

    // Rest defense calculation (players staying behind y >= 55 in attack)
    const restDefBack = outfieldAtt.filter(p => p.y >= 64).length;
    const restDefMid = outfieldAtt.filter(p => p.y >= 47 && p.y < 64).length;
    const restDefCount = restDefBack + restDefMid;
    const buildupShape = `${Math.max(1, restDefBack)}+${restDefMid}`;

    // Frontline & box presence
    const boxAttackers = outfieldAtt.filter(p => p.y <= 34).length;
    const centralMidAtt = outfieldAtt.filter(p => p.x >= 30 && p.x <= 70 && p.y >= 34 && p.y <= 67).length;
    const leftFlankAtt = outfieldAtt.filter(p => p.x < 24 && p.y <= 60).length;
    const rightFlankAtt = outfieldAtt.filter(p => p.x > 76 && p.y <= 60).length;
    const leftDefCover = outfieldDef.filter(p => p.x < 28 && p.y >= 52).length;
    const rightDefCover = outfieldDef.filter(p => p.x > 72 && p.y >= 52).length;
    const hasDoublePivot = outfieldAtt.filter(p => p.x >= 30 && p.x <= 70 && p.y >= 53 && p.y <= 70).length >= 2;
    const hasLonePivot = outfieldAtt.filter(p => p.x >= 32 && p.x <= 68 && p.y >= 54 && p.y <= 70).length === 1;
    const backCountBase = basePos.filter(p => !p.isGk && p.y >= 70).length;
    const midfieldBaseCount = basePos.filter(p => !p.isGk && p.y >= 42 && p.y < 70).length;
    const widthPct = round(clamp((spreadX / 84) * 100, 35, 99));
    const compactnessPct = round(clamp(100 - ((defSpreadY - 24) / 48) * 65, 32, 98));
    const boxPresenceScore = Number(clamp((boxAttackers * 0.65 + m.box * 0.42), 0.5, 6.5).toFixed(1));

    // Line vulnerability check
    const highLineDanger = (inst.defLine - 2) * 1.15 + (inst.mentality - 4) * 0.45 - (m.sweep * 0.9) - (restDefBack >= 3 ? 0.85 : 0);
    const lineRiskLevel = highLineDanger >= 2.2 ? "HIGH" : highLineDanger >= 0.75 ? "MED" : "LOW";

    // Calculate 6 Core Tactical Pillar Ratings (0..100) — calibrated with headroom so edits visibly move scores
    const attackRating = round(clamp(
      43 + m.att * 2.5 + m.box * 1.9 + m.creativity * 1.5 +
      (inst.mentality - 4) * 3.0 + (inst.tempo - 3) * 1.6 +
      (inst.workIntoBox ? 2.5 : 0) + (inst.overlapL || inst.overlapR ? 2.0 : 0) +
      (leftFlankAtt >= 1 && rightFlankAtt >= 1 ? 4.0 : -4) +
      (boxAttackers >= 3 ? 3.5 : -3) +
      (attackDuties >= 3 && attackDuties <= 4 ? 2.5 : attackDuties >= 5 ? 0 : -2),
      35, 93
    ));

    const defenseRating = round(clamp(
      44 + m.def * 2.5 + m.restDef * 1.8 +
      (restDefBack >= 3 ? 6 : restDefBack === 2 ? 1 : -8) +
      (backCountBase >= 5 ? 6 : 0) +
      (restDefCount >= 5 ? 4 : restDefCount === 4 ? 2 : -6) +
      (hasDoublePivot ? 4.0 : 0) +
      (4 - inst.mentality) * 3.4 +
      (inst.regroup ? 5.0 : 0) + (inst.stepUp ? 2 : 0) +
      (inst.defLine <= 2 ? 4.5 : 0) -
      (highLineDanger > 2.2 ? 9 : highLineDanger > 1.2 ? 3 : 0) -
      (midfieldBaseCount <= 2 ? 10 : 0) -
      (leftDefCover === 0 ? 6 : 0) - (rightDefCover === 0 ? 6 : 0),
      32, 94
    ));

    const possessionRating = round(clamp(
      44 + m.poss * 2.6 + m.buildup * 2.0 + m.creativity * 1.5 +
      (3 - inst.directness) * 5.0 +
      (inst.playOut ? 5.5 : -2) + (inst.workIntoBox ? 3 : 0) +
      (inst.holdShape ? 3 : 0) + (centralMidAtt >= 3 ? 4.5 : centralMidAtt <= 1 ? -7 : 0) -
      (midfieldBaseCount <= 2 ? 8 : 0) -
      isolatedIds.length * 6 - (inst.tempo === 5 && inst.directness === 1 ? 5 : 0),
      32, 93
    ));

    const pressingRating = round(clamp(
      48 + m.press * 3.5 +
      (inst.pressing - 3) * 6.5 +
      (inst.engageLine === 2 ? 9 : inst.engageLine === 1 ? 3 : -4) +
      (inst.counterPress ? 8 : -2) +
      (inst.preventGk ? 4 : 0) +
      (inst.defLine - 3) * 3.0 +
      (compactnessPct >= 70 ? 5 : -4) -
      (inst.regroup && inst.engageLine === 2 ? 7 : 0),
      30, 95
    ));

    const transitionRating = round(clamp(
      52 + m.trans * 3.1 +
      (inst.counterAttack ? 8.5 : -2) +
      (inst.directness >= 3 ? 5.5 : -1) +
      (inst.tempo >= 4 ? 4.5 : -1) +
      (inst.regroup && inst.counterAttack ? 5 : 0) +
      (boxAttackers >= 2 && restDefBack >= 2 ? 4 : 0) +
      (inst.gkDist >= 3 ? 3 : 0) +
      (m.restDef >= 4 ? 3 : -3),
      36, 94
    ));

    // Balance rewards duty diversity, symmetry/flank cover, compactness, no contradictions
    const dutySpreadPenalty =
      (attackDuties === 0 ? 10 : attackDuties >= 5 ? 9 : 0) +
      (defendDuties < 2 ? 10 : defendDuties > 7 ? 6 : 0) +
      (supportDuties < 2 ? 5 : 0);
    const contradictionPenalty =
      (inst.playOut && inst.gkDist >= 4 ? 6 : 0) +
      (inst.counterPress && inst.engageLine === 0 ? 6 : 0) +
      (inst.earlyCrosses && inst.workIntoBox ? 4 : 0) +
      (inst.shootOnSight && inst.workIntoBox ? 4 : 0);
    const flankGapPenalty = (leftFlankAtt === 0 ? 6 : 0) + (rightFlankAtt === 0 ? 6 : 0) + (isolatedIds.length * 6);
    const thinMidPenalty = midfieldBaseCount <= 2 ? 8 : 0;

    const balanceRating = round(clamp(
      84 - dutySpreadPenalty - contradictionPenalty - flankGapPenalty - thinMidPenalty +
      (restDefCount >= 4 && restDefCount <= 7 ? 5 : -5) +
      (compactnessPct >= 66 ? 5 : -4) +
      (m.width >= 1.5 ? 3 : -3) +
      (m.halfSpace >= 2 ? 3 : 0),
      30, 94
    ));

    const overall = round(
      attackRating * 0.19 +
      defenseRating * 0.19 +
      possessionRating * 0.16 +
      pressingRating * 0.14 +
      transitionRating * 0.15 +
      balanceRating * 0.17
    );

    // Determine Tactical Archetype Label
    let archetype = "Balanced Positional System";
    if (pressingRating >= 80 && transitionRating >= 72) archetype = "High-Octane Gegenpress";
    else if (possessionRating >= 80 && inst.directness <= 2) archetype = "Positional Possession Machine";
    else if (defenseRating >= 82 && inst.defLine <= 2) archetype = "Iron-Clad Low Block";
    else if (transitionRating >= 78 && inst.mentality <= 4) archetype = "Lethal Vertical Counter";
    else if (attackRating >= 82 && widthPct >= 82) archetype = "Wide Overload Attack";
    else if (centralMidAtt >= 4 && widthPct <= 72) archetype = "Central Box Dominance";
    else if (defenseRating >= 78 && attackRating >= 75) archetype = "Pragmatic All-Rounder";
    else if (attackRating >= 78 && defenseRating < 64) archetype = "Glass-Cannon Offence";

    // Build Dynamic Strengths
    const strengths = [];
    if (restDefCount >= 5 && restDefBack >= 3) {
      strengths.push({
        title: `Locked Rest Defense (${buildupShape})`,
        desc: `${restDefCount} players hold central recovery zones in attack, shutting down opponent counter-attacks before they start.`,
        zone: "Def Third"
      });
    } else if (hasDoublePivot) {
      strengths.push({
        title: "Secure Double Pivot",
        desc: "Two holding midfielders screen Zone 14 effectively and give defenders calm twin passing angles under pressure.",
        zone: "Mid Third"
      });
    }
    if (m.halfSpace >= 2.3) {
      strengths.push({
        title: "Half-Space Overloads",
        desc: "Multiple inverted/mezzala movements flood the corridors between opponent full-backs and centre-backs.",
        zone: "Half-Spaces"
      });
    }
    if (pressingRating >= 76) {
      strengths.push({
        title: "Suffocating High Press",
        desc: "Aggressive trigger press and high engagement force turnovers close to the opponent's penalty area.",
        zone: "Att Third"
      });
    }
    if (boxPresenceScore >= 3.2) {
      strengths.push({
        title: "High Penalty-Box Presence",
        desc: `Consistently puts ~${boxPresenceScore} attackers in scoring areas, maximizing crosses and cut-backs.`,
        zone: "Box"
      });
    }
    if (widthPct >= 80 && leftFlankAtt >= 1 && rightFlankAtt >= 1) {
      strengths.push({
        title: "Full Horizontal Stretch",
        desc: "Both flanks are actively occupied, pulling opposition back lines apart and opening central lanes.",
        zone: "Both Flanks"
      });
    }
    if (compactnessPct >= 74) {
      strengths.push({
        title: "Elite Block Compactness",
        desc: "Tight vertical distance between lines denies space between midfield and defense.",
        zone: "Core Block"
      });
    }
    if (possessionRating >= 76 && isolatedIds.length === 0) {
      strengths.push({
        title: "Fluid Passing Network",
        desc: "Every outfield player has multiple nearby passing triangles, making the team highly press-resistant.",
        zone: "Build-Up"
      });
    }
    if (m.aerial >= 2.0) {
      strengths.push({
        title: "Aerial & Direct Dominance",
        desc: "Strong target presence makes direct escapes and set-pieces genuine match-winning weapons.",
        zone: "Both Boxes"
      });
    }
    if (transitionRating >= 76) {
      strengths.push({
        title: "Explosive Transition Threat",
        desc: "Vertical runners and fast tempo punish opponents the instant possession turns over.",
        zone: "Transitions"
      });
    }
    if (centralMidAtt >= 4) {
      strengths.push({
        title: "Central Numerical Superiority",
        desc: `Packs ${centralMidAtt} players in the engine room to dictate tempo and win second balls.`,
        zone: "Center"
      });
    }

    // Build Dynamic Weaknesses & One-Click Assistant Manager Fixes
    const weaknesses = [];
    const advice = [];

    if (leftFlankAtt === 0) {
      weaknesses.push({
        severity: "high",
        title: "Left Flank Vacated in Attack",
        desc: "No player holds width high on the left touchline, allowing opponents to compress centrally and double-mark.",
        zone: "L Flank"
      });
      const lb = players.find(p => p.x < 30 && p.y >= 55);
      if (lb) {
        advice.push({
          title: `Restore Left Width via ${lb.pos} #${lb.num}`,
          desc: `Switch #${lb.num} to Wing-Back (Support) so someone pins the opposition right-back.`,
          impact: "+Width · +Balance",
          applyType: "role",
          payload: { id: lb.id, role: "WB", duty: "sup" }
        });
      }
    }

    if (rightFlankAtt === 0) {
      weaknesses.push({
        severity: "high",
        title: "Right Flank Vacated in Attack",
        desc: "The right wing lacks an advanced outlet, making your attacks predictable down the opposite side.",
        zone: "R Flank"
      });
      const rb = players.find(p => p.x > 70 && p.y >= 55);
      if (rb) {
        advice.push({
          title: `Restore Right Width via ${rb.pos} #${rb.num}`,
          desc: `Switch #${rb.num} to Wing-Back (Support) to keep the opposition stretched horizontally.`,
          impact: "+Width · +Balance",
          applyType: "role",
          payload: { id: rb.id, role: "WB", duty: "sup" }
        });
      }
    }

    if (highLineDanger >= 2.15) {
      weaknesses.push({
        severity: "high",
        title: "Exposed Space Behind High Line",
        desc: "Your defensive line pushes high without enough sweeping GK coverage or deep rest defense against pacey counters.",
        zone: "Behind CBs"
      });
      const gk = players.find(p => p.pos === "GK" || p.id === 1);
      if (gk && gk.role !== "SK") {
        advice.push({
          title: "Promote GK to Sweeper Keeper (S)",
          desc: "Adds proactive sweeping behind your high back line to smother balls in behind.",
          impact: "+Defense · -Line Risk",
          applyType: "role",
          payload: { id: gk.id, role: "SK", duty: "sup" }
        });
      } else {
        advice.push({
          title: "Drop Defensive Line One Notch",
          desc: "Balances high-press territory with safer recovery margin against long balls.",
          impact: "+Defense · +Balance",
          applyType: "inst",
          payload: { defLine: Math.max(1, inst.defLine - 1) }
        });
      }
    }

    if (restDefBack <= 2 && restDefCount <= 3) {
      weaknesses.push({
        severity: "high",
        title: `Thin Rest Defense (${buildupShape})`,
        desc: `Only ${restDefCount} players hold back during attacks. Losing the ball in midfield exposes you to lethal 3v2 breaks.`,
        zone: "Mid → Def"
      });
      const dm = players.find(p => !p.isGk && p.y >= 48 && p.y <= 70 && p.duty !== "def");
      if (dm) {
        advice.push({
          title: `Anchor #${dm.num} (${dm.pos}) to Protect Counters`,
          desc: `Set #${dm.num} to Defend duty (or Anchor) to lock a solid ${restDefBack >= 2 ? "3+1" : "2+2"} rest defense.`,
          impact: "+Defense · +Balance",
          applyType: "role",
          payload: { id: dm.id, role: dm.pos.includes("DM") ? "ANC" : "DM", duty: "def" }
        });
      }
    }

    if (hasLonePivot && centralMidAtt <= 2) {
      weaknesses.push({
        severity: "med",
        title: "Isolated Lone Pivot",
        desc: "A single deep midfielder can be screen-marked or bypassed in transition by twin #10s or a central triangle.",
        zone: "Zone 14"
      });
      const fb = players.find(p => (p.pos === "LB" || p.pos === "RB") && p.role !== "IWB");
      if (fb) {
        advice.push({
          title: `Invert ${fb.pos} #${fb.num} to Form Double Pivot`,
          desc: `Switch #${fb.num} to Inverted Wing-Back (Support) to reinforce midfield during possession.`,
          impact: "+Possession · +Defense",
          applyType: "role",
          payload: { id: fb.id, role: "IWB", duty: "sup" }
        });
      }
    }

    if (boxAttackers <= 1) {
      weaknesses.push({
        severity: "med",
        title: "Low Penalty-Box Presence",
        desc: "Too few runners arrive inside the 18-yard box, making it easy for back fours to clear crosses and sit deep.",
        zone: "Att Box"
      });
      const att = players.find(p => !p.isGk && p.y >= 26 && p.y <= 56 && p.duty !== "att");
      if (att) {
        advice.push({
          title: `Give #${att.num} (${att.pos}) Attacking Duty`,
          desc: "Adds a reliable second runner crashing the penalty box to finish cut-backs and crosses.",
          impact: "+Attack · +Box Pres.",
          applyType: "duty",
          payload: { id: att.id, duty: "att" }
        });
      }
    }

    if (isolatedIds.length > 0) {
      const isoPlayer = players.find(p => p.id === isolatedIds[0]);
      weaknesses.push({
        severity: "high",
        title: `Isolated Player: #${isoPlayer.num} ${isoPlayer.pos}`,
        desc: "Lacks a nearby passing option in possession — vulnerable to being pressed into turnovers or cut off from play.",
        zone: isoPlayer.pos
      });
      advice.push({
        title: "Tighten Team Width / Add Direct Support",
        desc: "Pulling shape slightly narrower improves passing triangles and stops isolated outlets.",
        impact: "+Possession · +Balance",
        applyType: "inst",
        payload: { width: Math.max(1, inst.width - 1), directness: Math.min(5, inst.directness + 1) }
      });
    }

    if (inst.counterPress && inst.engageLine === 0) {
      weaknesses.push({
        severity: "med",
        title: "Conflicting Press Instructions",
        desc: "Counter-Pressing conflicts with a Low Block — players waste energy stepping up before the line retreats.",
        zone: "Shape"
      });
      advice.push({
        title: "Align Transition to Regroup",
        desc: "Pairs naturally with a low block to snap straight back into compact defensive banks.",
        impact: "+Defense · +Balance",
        applyType: "inst",
        payload: { counterPress: false, regroup: true }
      });
    }

    if (inst.playOut && inst.gkDist >= 4) {
      weaknesses.push({
        severity: "med",
        title: "Conflicting Build-Up Instructions",
        desc: "'Play Out of Defence' contradicts long GK distribution directly to flanks or target forwards.",
        zone: "Build-Up"
      });
      advice.push({
        title: "Switch GK Distribution to Short CBs",
        desc: "Ensures clean progression matching your Play Out of Defence instruction.",
        impact: "+Possession · +Balance",
        applyType: "inst",
        payload: { gkDist: 1 }
      });
    }

    if (inst.earlyCrosses && inst.workIntoBox) {
      weaknesses.push({
        severity: "med",
        title: "Mixed Final-Third Instructions",
        desc: "Early Crosses rushes deliveries while Work Ball Into Box waits for cut-backs — causing hesitant decisions.",
        zone: "Final 3rd"
      });
      advice.push({
        title: "Remove Early Crosses for Patient Creation",
        desc: "Lets your attackers combine cleanly for high-xG cut-backs inside the box.",
        impact: "+Possession · +Attack",
        applyType: "inst",
        payload: { earlyCrosses: false }
      });
    }

    if (attackDuties >= 6) {
      weaknesses.push({
        severity: "high",
        title: `Over-Committed Attacking Duties (${attackDuties})`,
        desc: "Too many players prioritize forward surges over recycling possession or tracking transitions.",
        zone: "Balance"
      });
      const cm = players.find(p => !p.isGk && p.duty === "att" && p.y > 32);
      if (cm) {
        advice.push({
          title: `Dial #${cm.num} (${cm.pos}) to Support`,
          desc: "Improves midfield glue and ensures smoother transitions without hurting attacking potency.",
          impact: "+Balance · +Defense",
          applyType: "duty",
          payload: { id: cm.id, duty: "sup" }
        });
      }
    }

    if (midfieldBaseCount <= 2) {
      weaknesses.push({
        severity: "high",
        title: "Outnumbered Central Midfield",
        desc: "Only two natural midfielders occupy the center — vulnerable to being bypassed or overrun by 3-man midfields and box setups.",
        zone: "Center"
      });
    }

    if (leftDefCover === 0 || rightDefCover === 0) {
      const side = leftDefCover === 0 ? "Left" : "Right";
      weaknesses.push({
        severity: "high",
        title: `${side} Defensive Channel Vulnerable`,
        desc: `Very little natural coverage down the ${side.toLowerCase()} flank out of possession — opposition wingers get 1v1 isolations.`,
        zone: side === "Left" ? "L Def" : "R Def"
      });
    }

    if (!strengths.length) {
      strengths.push({
        title: "Flexible Base Template",
        desc: "Balanced starting geometry ready for specialized roles and team instructions.",
        zone: "General"
      });
    }

    if (!advice.length && overall < 88) {
      advice.push({
        title: "Optimize Pressing Cohesion",
        desc: "Pairing 'Higher' Defensive Line with Counter-Pressing maximizes turnovers in dangerous zones.",
        impact: "+Pressing · +Overall",
        applyType: "inst",
        payload: { defLine: Math.min(5, Math.max(4, inst.defLine)), counterPress: true, regroup: false }
      });
    }

    // Balance Tag
    let balanceTag = { text: "BALANCED", cls: "badge-good" };
    if (balanceRating < 58) balanceTag = { text: "FRAGILE", cls: "badge-risk" };
    else if (balanceRating < 72) balanceTag = { text: "UNEVEN", cls: "badge-warn" };
    else if (overall >= 82 && balanceRating >= 80) balanceTag = { text: "ELITE META", cls: "badge-good" };

    // Star Rating (0.5..5)
    const starsCount = Math.max(1, Math.min(5, Math.round(overall / 20)));
    const stars = "★".repeat(starsCount) + "☆".repeat(5 - starsCount);

    // Expose grid info for pitch heatmap rendering (flags vulnerable defensive spots)
    const zoneOverlay = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const val = attGrid[r][c];
        const defVal = defGrid[r][c];
        let status = "neutral";
        if (val >= 1.45) status = "strong";
        else if (r === 2 && defVal < 0.35) status = "danger";
        else if (r === 1 && defVal < 0.28) status = "warn";
        else if (r === 0 && (c === 0 || c === 4) && val < 0.25) status = "warn";
        zoneOverlay.push({
          row: r, col: c,
          name: `${ZONE_COLS[c]} · ${ZONE_ROWS[r]}`,
          val, defVal, status
        });
      }
    }

    return {
      overall,
      stars,
      archetype,
      balanceTag,
      detectedShape,
      pillars: {
        attack: attackRating,
        defense: defenseRating,
        possession: possessionRating,
        pressing: pressingRating,
        transitions: transitionRating,
        balance: balanceRating
      },
      metrics: {
        buildupShape,
        restDefCount,
        widthPct,
        compactnessPct,
        boxPresenceScore,
        lineRiskLevel,
        avgLineY
      },
      dutyCounts: { att: attackDuties, sup: supportDuties, def: defendDuties },
      positions: { base: basePos, attack: attPos, defend: defPos },
      links,
      isolatedIds,
      zoneOverlay,
      strengths: strengths.slice(0, 6),
      weaknesses: weaknesses.slice(0, 6),
      advice: advice.slice(0, 4)
    };
  }

  window.Touchline.Analyzer = {
    getEffectivePosition,
    detectFormationName,
    analyzeTactic
  };
})();
