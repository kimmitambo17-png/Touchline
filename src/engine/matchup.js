/* =====================================================================
   TOUCHLINE — Tactical Matchup Simulator ("VS Opponent")
   Compares YOUR live tactic against any opponent formation & style.
   ===================================================================== */
window.Touchline = window.Touchline || {};

(function () {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function evaluateMatchup(yourAnalysis, yourInst, oppFormationId, oppStyleId) {
    const oppFormation = window.Touchline.getFormationById(oppFormationId);
    const oppStyle = window.Touchline.TACTICAL_STYLES[oppStyleId] || window.Touchline.TACTICAL_STYLES.control;
    const oppAnalysis = window.Touchline.Analyzer.analyzeTactic(oppFormation.players, oppStyle.instructions);

    const yp = yourAnalysis.pillars;
    const op = oppAnalysis.pillars;
    const oi = oppStyle.instructions;

    const exploits = [];
    const threats = [];
    const tweaks = [];

    // 1. Central Midfield Battle
    const yourMidCount = yourAnalysis.positions.attack.filter(p => !p.isGk && p.x >= 28 && p.x <= 72 && p.y >= 34 && p.y <= 68).length;
    const oppMidCount = oppAnalysis.positions.defend.filter(p => !p.isGk && p.x >= 28 && p.x <= 72 && p.y >= 34 && p.y <= 68).length;

    if (yourMidCount > oppMidCount) {
      exploits.push({
        title: `Midfield Overload (${yourMidCount}v${oppMidCount})`,
        desc: `Your extra body in the center lets you bypass ${oppFormation.name}'s midfield line and recycle possession calmly.`
      });
    } else if (oppMidCount > yourMidCount) {
      threats.push({
        title: `Outnumbered Centrally (${yourMidCount}v${oppMidCount})`,
        desc: `${oppFormation.name} packs the middle third — short central passes risk getting swallowed by pressing traps.`
      });
      tweaks.push({
        title: "Play Wider Around Midfield Block",
        desc: "Focus play down the flanks and increase attacking width to bypass their extra midfielder.",
        impact: "Exploit Flanks",
        applyType: "inst",
        payload: { width: 4, focusFlanks: true, focusMiddle: false }
      });
    }

    // 2. High Line vs Direct Counter
    if (yourInst.defLine >= 4 && oi.counterAttack && oi.directness >= 3) {
      threats.push({
        title: "Counter-Attack Behind High Line",
        desc: `${oppStyle.name} looks to hit vertical balls behind your high defensive line on turnovers.`
      });
      tweaks.push({
        title: "Lower Line to Neutralize Pace",
        desc: "Set Defensive Line to Standard (3) to starve their strikers of open grass behind your CBs.",
        impact: "-Counter Risk",
        applyType: "inst",
        payload: { defLine: 3 }
      });
    }
    if (oi.defLine >= 4 && yourAnalysis.pillars.transitions >= 70) {
      exploits.push({
        title: "Balls in Behind Their High Line",
        desc: `Your fast transitions exploit the space ${oppStyle.name} leaves behind their pushed-up defenders.`
      });
    }

    // 3. Width vs Narrow Shapes
    const oppWidth = oppAnalysis.metrics.widthPct;
    const yourWidth = yourAnalysis.metrics.widthPct;
    if (yourWidth >= 78 && oppWidth <= 68) {
      exploits.push({
        title: "Flank Overloads vs Narrow Shape",
        desc: `Your stretched wingers/wing-backs isolate ${oppFormation.name}'s narrow defense with constant 2v1s wide.`
      });
    } else if (oppWidth >= 82 && yourWidth <= 68) {
      threats.push({
        title: "Wide Isolation Threat",
        desc: `${oppFormation.name} stretches the touchlines aggressively — track their wing-backs or risk back-post overloads.`
      });
    }

    // 4. Low Block Breaking
    if (oi.defLine <= 2 && oi.engageLine === 0) {
      if (yourAnalysis.metrics.boxPresenceScore >= 3.0 && yourWidth >= 74) {
        exploits.push({
          title: "Equipped to Break Low Block",
          desc: "Strong box presence + width forces deep defenders out of their shell and creates cut-back chaos."
        });
      } else {
        threats.push({
          title: "Risk of Sterile Possession",
          desc: `Against ${oppFormation.name}'s deep shell, low box presence can lead to slow U-shaped passing with few clear chances.`
        });
        tweaks.push({
          title: "Stretch Block & Work Into Box",
          desc: "Widen shape and turn on Work Ball Into Box to pull deep defenders horizontally.",
          impact: "+xG vs Block",
          applyType: "inst",
          payload: { width: 4, workIntoBox: true, tempo: 3 }
        });
      }
    }

    // 5. Pressing vs Play Out of Defence
    if (yourAnalysis.pillars.pressing >= 74 && oi.playOut) {
      exploits.push({
        title: "Prime High-Press Turnover Target",
        desc: `${oppStyle.name} tries to build short — your aggressive press can win the ball right outside their box.`
      });
    }
    if (oppAnalysis.pillars.pressing >= 76 && yourInst.playOut && yourAnalysis.pillars.possession < 70) {
      threats.push({
        title: "Pinned in Build-Up",
        desc: `${oppStyle.name}'s intense press can trap your short build-up near your own goal.`
      });
      tweaks.push({
        title: "Bypass Press with More Direct Passes",
        desc: "Increase directness one notch and distribute wider to break their first wave of pressure.",
        impact: "-Turnover Risk",
        applyType: "inst",
        payload: { directness: Math.min(5, yourInst.directness + 1), gkDist: 3 }
      });
    }

    // Win / Draw / Loss Probability Estimator
    const diff =
      (yourAnalysis.overall - oppAnalysis.overall) * 1.15 +
      (yp.attack - op.defense) * 0.3 +
      (yp.defense - op.attack) * 0.3 +
      (yourMidCount - oppMidCount) * 3.8 +
      (exploits.length - threats.length) * 4.5;

    const winPct = Math.round(clamp(38 + diff, 12, 76));
    const lossPct = Math.round(clamp(36 - diff * 0.9, 10, 72));
    const drawPct = Math.max(8, 100 - winPct - lossPct);

    let verdict = { text: "TACTICAL EDGE", cls: "badge-good" };
    if (winPct >= 52) verdict = { text: "FAVOURABLE MATCHUP", cls: "badge-good" };
    else if (lossPct >= 44) verdict = { text: "TOUGH MATCHUP", cls: "badge-risk" };
    else verdict = { text: "EVEN CHESS MATCH", cls: "badge-warn" };

    // Flip opponent base positions for Ghost Overlay (attacking downward from top!)
    const ghostPositions = oppFormation.players.map(p => ({
      pos: p.pos,
      x: 100 - p.x,
      y: 100 - p.y
    }));

    return {
      oppFormation,
      oppStyle,
      oppAnalysis,
      winPct,
      drawPct,
      lossPct,
      verdict,
      exploits,
      threats,
      tweaks,
      ghostPositions,
      midBattle: `${yourMidCount}v${oppMidCount}`
    };
  }

  window.Touchline.Matchup = { evaluateMatchup };
})();
