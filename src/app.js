/* =====================================================================
   TOUCHLINE — Main Interactive Application Controller
   Football Manager-inspired tactical board, drag-drop editor,
   live strengths/weaknesses analyzer, matchup simulator & gameplans.
   ===================================================================== */
(function () {
  const TL = window.Touchline;
  const STORAGE_KEY = "touchline_saved_gameplans_v1";

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  // Default seeded library so coaches immediately see real examples
  function buildSeededGameplans() {
    const f1 = TL.getFormationById("4-3-3-dm");
    const f2 = TL.getFormationById("3-2-4-1");
    const f3 = TL.getFormationById("5-3-2");
    return [
      {
        id: "seed-gegen-433",
        name: "Klopp-Style High Press",
        formationId: f1.id,
        styleId: "gegenpress",
        players: deepClone(f1.players),
        instructions: deepClone(TL.TACTICAL_STYLES.gegenpress.instructions),
        notes: "Trap opposition full-backs toward the touchline. Push the left IWB alongside the #6 during sustained attacks.",
        updatedAt: Date.now() - 86400000 * 2
      },
      {
        id: "seed-box-3241",
        name: "Control Box 3-2-4-1",
        formationId: f2.id,
        styleId: "tikiTaka",
        players: deepClone(f2.players),
        instructions: deepClone(TL.TACTICAL_STYLES.tikiTaka.instructions),
        notes: "Patient circulation in the first phase. Create 4v2 central overloads inside the box midfield against back fours.",
        updatedAt: Date.now() - 86400000
      },
      {
        id: "seed-low-532",
        name: "Away Fortress 5-3-2",
        formationId: f3.id,
        styleId: "catenaccio",
        players: deepClone(f3.players),
        instructions: deepClone(TL.TACTICAL_STYLES.catenaccio.instructions),
        notes: "Protect the central box at all costs. Hit early vertical balls to the Target Forward and run off knock-downs.",
        updatedAt: Date.now() - 3600000 * 6
      }
    ];
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    const seeded = buildSeededGameplans();
    saveLibrary(seeded);
    return seeded;
  }

  function saveLibrary(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
  }

  // Application State
  const initialFormation = TL.getFormationById("4-3-3-dm");
  const state = {
    tacticId: "seed-gegen-433",
    name: "High-Press 4-3-3",
    formationId: initialFormation.id,
    customShape: null, // e.g. "4-1-2-1-2" when a Lab shape is on the board
    styleId: "gegenpress",
    players: deepClone(initialFormation.players),
    instructions: deepClone(TL.TACTICAL_STYLES.gegenpress.instructions),
    notes: "Use high engagement to force mistakes in build-up. Keep the right winger pinned wide to stretch back fours.",
    selectedPlayerId: 6,
    activePhase: "inPoss",
    activeAnalystTab: "report",
    viewMode: "2d", // 2d | 3d
    shapeMode: "base", // base | attack | defend
    overlays: {
      heatmap: true,
      links: true,
      arrows: true,
      oppGhost: true,
      draw: false
    },
    oppFormationId: "4-4-2",
    oppStyleId: "counter",
    sketchArrows: [], // { x1, y1, x2, y2, press }
    snapshot: null, // previous analysis pillars for radar comparison
    history: [],
    future: [],
    library: loadLibrary(),
    lastAnalysis: null
  };

  // DOM Cache
  const $ = (id) => document.getElementById(id);
  const el = {
    tacticNameInput: $("tacticNameInput"),
    detectedFormationBadge: $("detectedFormationBadge"),
    formationSelect: $("formationSelect"),
    formationLabBtn: $("formationLabBtn"),
    styleSelect: $("styleSelect"),
    undoBtn: $("undoBtn"),
    redoBtn: $("redoBtn"),
    snapshotBtn: $("snapshotBtn"),
    libraryBtn: $("libraryBtn"),
    savedCountPill: $("savedCountPill"),
    exportBtn: $("exportBtn"),
    saveBtn: $("saveBtn"),
    resetInstructionsBtn: $("resetInstructionsBtn"),
    mentalityBar: $("mentalityBar"),
    mentalityLabel: $("mentalityLabel"),
    mentalityHint: $("mentalityHint"),
    instructionsContainer: $("instructionsContainer"),
    pitchStage: $("pitchStage"),
    pitch3dStage: $("pitch3dStage"),
    pitch3dCanvas: $("pitch3dCanvas"),
    reset3dViewBtn: $("reset3dViewBtn"),
    team3dOwnMeta: $("team3dOwnMeta"),
    team3dOpp: $("team3dOpp"),
    team3dOppMeta: $("team3dOppMeta"),
    zoneOverlayLayer: $("zoneOverlayLayer"),
    tacticalLinesLayer: $("tacticalLinesLayer"),
    linksLayer: $("linksLayer"),
    arrowsLayer: $("arrowsLayer"),
    sketchLayer: $("sketchLayer"),
    sketchModeBanner: $("sketchModeBanner"),
    oppGhostLayer: $("oppGhostLayer"),
    playersLayer: $("playersLayer"),
    playerInspector: $("playerInspector"),
    toggleHeatmapBtn: $("toggleHeatmapBtn"),
    toggleLinksBtn: $("toggleLinksBtn"),
    toggleArrowsBtn: $("toggleArrowsBtn"),
    toggleOppGhostBtn: $("toggleOppGhostBtn"),
    toggleDrawBtn: $("toggleDrawBtn"),
    clearDrawBtn: $("clearDrawBtn"),
    metricBuildup: $("metricBuildup"),
    metricRestDef: $("metricRestDef"),
    metricWidth: $("metricWidth"),
    metricCompact: $("metricCompact"),
    metricBox: $("metricBox"),
    metricLineRisk: $("metricLineRisk"),
    overallRingProgress: $("overallRingProgress"),
    overallScore: $("overallScore"),
    tacticalArchetype: $("tacticalArchetype"),
    starRating: $("starRating"),
    balanceTag: $("balanceTag"),
    compareLegend: $("compareLegend"),
    radarChart: $("radarChart"),
    pillarBars: $("pillarBars"),
    strengthCount: $("strengthCount"),
    strengthsList: $("strengthsList"),
    weaknessCount: $("weaknessCount"),
    weaknessesList: $("weaknessesList"),
    adviceCount: $("adviceCount"),
    adviceList: $("adviceList"),
    oppFormationSelect: $("oppFormationSelect"),
    oppStyleSelect: $("oppStyleSelect"),
    showGhostFromTabBtn: $("showGhostFromTabBtn"),
    matchupResults: $("matchupResults"),
    gameStateCards: $("gameStateCards"),
    tacticNotes: $("tacticNotes"),
    deltaToast: $("deltaToast"),
    libraryModal: $("libraryModal"),
    closeLibraryBtn: $("closeLibraryBtn"),
    libraryList: $("libraryList"),
    newBlankTacticBtn: $("newBlankTacticBtn"),
    importJsonInput: $("importJsonInput"),
    exportModal: $("exportModal"),
    closeExportBtn: $("closeExportBtn"),
    exportPreview: $("exportPreview"),
    copyBriefBtn: $("copyBriefBtn"),
    downloadJsonBtn: $("downloadJsonBtn")
  };

  let toastTimer = null;

  // =====================================================================
  // HISTORY (UNDO / REDO) & TOAST DELTAS
  // =====================================================================
  function pushHistory() {
    state.history.push({
      players: deepClone(state.players),
      instructions: deepClone(state.instructions),
      formationId: state.formationId,
      styleId: state.styleId,
      customShape: state.customShape
    });
    if (state.history.length > 35) state.history.shift();
    state.future = [];
    updateUndoRedoButtons();
  }

  function undo() {
    if (!state.history.length) return;
    state.future.push({
      players: deepClone(state.players),
      instructions: deepClone(state.instructions),
      formationId: state.formationId,
      styleId: state.styleId,
      customShape: state.customShape
    });
    const prev = state.history.pop();
    state.players = prev.players;
    state.instructions = prev.instructions;
    state.formationId = prev.formationId;
    state.styleId = prev.styleId;
    state.customShape = prev.customShape || null;
    syncSelectors();
    renderAll(false, "Undid last change");
    updateUndoRedoButtons();
  }

  function redo() {
    if (!state.future.length) return;
    state.history.push({
      players: deepClone(state.players),
      instructions: deepClone(state.instructions),
      formationId: state.formationId,
      styleId: state.styleId,
      customShape: state.customShape
    });
    const next = state.future.pop();
    state.players = next.players;
    state.instructions = next.instructions;
    state.formationId = next.formationId;
    state.styleId = next.styleId;
    state.customShape = next.customShape || null;
    syncSelectors();
    renderAll(false, "Redid change");
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    el.undoBtn.disabled = state.history.length === 0;
    el.redoBtn.disabled = state.future.length === 0;
  }

  function showDeltaToast(label, prevAnalysis, nextAnalysis) {
    if (!el.deltaToast) return;
    const pills = [];
    if (prevAnalysis && nextAnalysis) {
      const ovrDiff = nextAnalysis.overall - prevAnalysis.overall;
      if (ovrDiff !== 0) {
        pills.push(`<span class="delta-pill ${ovrDiff > 0 ? "pos" : "neg"}">OVR ${ovrDiff > 0 ? "+" : ""}${ovrDiff}</span>`);
      }
      const pMap = [
        ["attack", "ATT"],
        ["defense", "DEF"],
        ["possession", "POS"],
        ["pressing", "PRS"],
        ["transitions", "TRN"],
        ["balance", "BAL"]
      ];
      for (const [key, short] of pMap) {
        const d = nextAnalysis.pillars[key] - prevAnalysis.pillars[key];
        if (Math.abs(d) >= 2 && pills.length < 4) {
          pills.push(`<span class="delta-pill ${d > 0 ? "pos" : "neg"}">${short} ${d > 0 ? "+" : ""}${d}</span>`);
        }
      }
    }
    el.deltaToast.innerHTML = `<span>${label}</span>${pills.join("")}`;
    el.deltaToast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.deltaToast.classList.add("hidden"), 2800);
  }

  // =====================================================================
  // POPULATE STATIC SELECTORS
  // =====================================================================
  function formationOptionsHtml(includeCustom) {
    const groups = new Map();
    TL.FORMATIONS.forEach(f => {
      const key = f.family || "Other";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(f);
    });
    const order = ["Back 4", "Back 3", "Back 5", "Meta / Asymmetric"];
    const keys = [
      ...order.filter(k => groups.has(k)),
      ...Array.from(groups.keys()).filter(k => !order.includes(k))
    ];
    const familyLabel = { "Meta / Asymmetric": "eFootball / Meta" };
    const html = keys.map(key => `
      <optgroup label="${familyLabel[key] || key}">
        ${groups.get(key).map(f => `<option value="${f.id}">${f.name}</option>`).join("")}
      </optgroup>
    `).join("");
    return html + (includeCustom ? `<option value="custom">＋ Custom shape…</option>` : "");
  }

  function initSelectors() {
    el.formationSelect.innerHTML = formationOptionsHtml(true);
    el.formationSelect.title = `${TL.FORMATIONS.length} curated formations · grouped by shape family`;

    el.oppFormationSelect.innerHTML = formationOptionsHtml(false);

    const styleOpts = Object.values(TL.TACTICAL_STYLES).map(
      s => `<option value="${s.id}">${s.name}</option>`
    ).join("") + `<option value="custom">Custom</option>`;
    el.styleSelect.innerHTML = styleOpts;

    el.oppStyleSelect.innerHTML = Object.values(TL.TACTICAL_STYLES).map(
      s => `<option value="${s.id}">${s.name}</option>`
    ).join("");

    syncSelectors();
    el.tacticNotes.value = state.notes;
    el.savedCountPill.textContent = state.library.length;
  }

  function syncSelectors() {
    el.formationSelect.value = state.formationId;
    const customOpt = el.formationSelect.querySelector('option[value="custom"]');
    if (customOpt) {
      customOpt.textContent = state.formationId === "custom"
        ? `Custom · ${state.customShape || "Shape"}`
        : "＋ Custom shape…";
    }
    el.styleSelect.value = TL.TACTICAL_STYLES[state.styleId] ? state.styleId : "custom";
    el.oppFormationSelect.value = state.oppFormationId;
    el.oppStyleSelect.value = state.oppStyleId;
    el.tacticNameInput.value = state.name;
  }

  // =====================================================================
  // APPLY ACTIONS (FORMATION, STYLE, ADVICE FIXES)
  // =====================================================================
  function applyFormation(formationId) {
    if (!formationId || formationId === "custom") return;
    const f = TL.getFormationById(formationId);
    if (!f) return;
    pushHistory();
    state.formationId = f.id;
    state.customShape = null;
    state.players = deepClone(f.players);
    state.selectedPlayerId = 6;
    if (f.defaultStyle && TL.TACTICAL_STYLES[f.defaultStyle]) {
      state.styleId = f.defaultStyle;
      state.instructions = deepClone(TL.TACTICAL_STYLES[f.defaultStyle].instructions);
    }
    syncSelectors();
    renderAll(true, `Loaded ${f.name}`);
  }

  function applyCustomFormation(payload) {
    if (!payload || !Array.isArray(payload.players)) return;
    pushHistory();
    state.formationId = "custom";
    state.customShape = payload.shape || "Custom";
    state.players = deepClone(payload.players);
    state.selectedPlayerId = 6;
    if (payload.name) state.name = payload.name;
    syncSelectors();
    renderAll(true, `Custom shape ${payload.shape} applied`);
  }

  function applyStyle(styleId) {
    const s = TL.TACTICAL_STYLES[styleId];
    if (!s) return;
    pushHistory();
    state.styleId = styleId;
    state.instructions = deepClone(s.instructions);
    syncSelectors();
    renderAll(true, `Style: ${s.name}`);
  }

  function applyFix(fix) {
    pushHistory();
    if (fix.applyType === "role") {
      const p = state.players.find(pl => pl.id === fix.payload.id);
      if (p) {
        p.role = fix.payload.role;
        p.duty = fix.payload.duty;
        state.selectedPlayerId = p.id;
      }
    } else if (fix.applyType === "duty") {
      const p = state.players.find(pl => pl.id === fix.payload.id);
      if (p) {
        p.duty = fix.payload.duty;
        state.selectedPlayerId = p.id;
      }
    } else if (fix.applyType === "inst") {
      Object.assign(state.instructions, fix.payload);
      state.styleId = "custom";
      syncSelectors();
    }
    renderAll(true, `Applied: ${fix.title}`);
  }

  // =====================================================================
  // RENDER LEFT SIDEBAR: MENTALITY & INSTRUCTIONS
  // =====================================================================
  function renderMentality() {
    const current = state.instructions.mentality;
    const meta = TL.MENTALITIES.find(m => m.val === current) || TL.MENTALITIES[3];
    el.mentalityLabel.textContent = meta.label;
    el.mentalityHint.textContent = meta.hint;

    el.mentalityBar.innerHTML = TL.MENTALITIES.map(m => {
      const active = m.val <= current;
      return `<button class="ment-seg ${active ? meta.cls : ""}" data-val="${m.val}" title="${m.label}"></button>`;
    }).join("");

    el.mentalityBar.querySelectorAll(".ment-seg").forEach(btn => {
      btn.addEventListener("click", () => {
        pushHistory();
        state.instructions.mentality = Number(btn.dataset.val);
        state.styleId = "custom";
        syncSelectors();
        renderAll(true, `Mentality: ${TL.MENTALITIES[state.instructions.mentality - 1].label}`);
      });
    });
  }

  function sliderHtml(key, title, min, max, labelArray) {
    const val = state.instructions[key];
    const display = labelArray[val - min] ?? val;
    return `
      <div class="inst-slider-row">
        <div class="inst-slider-head">
          <span class="name">${title}</span>
          <span class="val">${display}</span>
        </div>
        <input class="fm-range" type="range" min="${min}" max="${max}" step="1" value="${val}" data-inst-slider="${key}" />
      </div>
    `;
  }

  function toggleChipHtml(key, label) {
    const active = !!state.instructions[key];
    return `<button class="inst-chip ${active ? "active" : ""}" data-inst-toggle="${key}">${label}</button>`;
  }

  function renderInstructions() {
    const L = TL.INSTRUCTION_LABELS;
    const phase = state.activePhase;
    let html = "";

    if (phase === "inPoss") {
      html = `
        <div class="inst-group">
          <div class="inst-group-title">Shape & Tempo</div>
          ${sliderHtml("width", "Attacking Width", 1, 5, L.width)}
          ${sliderHtml("directness", "Passing Directness", 1, 5, L.directness)}
          ${sliderHtml("tempo", "Tempo", 1, 5, L.tempo)}
        </div>
        <div class="inst-group">
          <div class="inst-group-title">Build-Up & Focus</div>
          <div class="inst-toggle-grid">
            ${toggleChipHtml("playOut", "Play Out of Defence")}
            ${toggleChipHtml("expressive", "Be More Expressive")}
            ${toggleChipHtml("focusFlanks", "Focus Down Flanks")}
            ${toggleChipHtml("focusMiddle", "Focus Middle")}
            ${toggleChipHtml("overlapL", "Overlap Left")}
            ${toggleChipHtml("overlapR", "Overlap Right")}
            ${toggleChipHtml("underlapL", "Underlap Left")}
            ${toggleChipHtml("underlapR", "Underlap Right")}
          </div>
        </div>
        <div class="inst-group">
          <div class="inst-group-title">Final Third</div>
          <div class="inst-toggle-grid">
            ${toggleChipHtml("workIntoBox", "Work Ball Into Box")}
            ${toggleChipHtml("earlyCrosses", "Hit Early Crosses")}
            ${toggleChipHtml("shootOnSight", "Shoot On Sight")}
          </div>
        </div>
      `;
    } else if (phase === "transition") {
      html = `
        <div class="inst-group">
          <div class="inst-group-title">When Possession Is Lost</div>
          <div class="inst-toggle-grid">
            ${toggleChipHtml("counterPress", "Counter-Press")}
            ${toggleChipHtml("regroup", "Regroup")}
          </div>
          <div class="helper-copy">Counter-Press swarms the ball immediately; Regroup snaps back into defensive banks.</div>
        </div>
        <div class="inst-group">
          <div class="inst-group-title">When Possession Is Won</div>
          <div class="inst-toggle-grid">
            ${toggleChipHtml("counterAttack", "Counter-Attack")}
            ${toggleChipHtml("holdShape", "Hold Shape")}
          </div>
        </div>
        <div class="inst-group">
          <div class="inst-group-title">GK Distribution</div>
          ${sliderHtml("gkDist", "Distribution Target", 0, 4, L.gkDist)}
        </div>
      `;
    } else {
      html = `
        <div class="inst-group">
          <div class="inst-group-title">Defensive Block</div>
          <div class="inst-slider-row">
            <div class="inst-slider-head">
              <span class="name">Line of Engagement</span>
              <span class="val">${L.engageLine[state.instructions.engageLine]}</span>
            </div>
            <div class="inst-segmented">
              ${L.engageLine.map((lbl, idx) => `
                <button class="inst-seg-btn ${state.instructions.engageLine === idx ? "active" : ""}" data-seg-key="engageLine" data-seg-val="${idx}">${lbl.replace(" Block", "")}</button>
              `).join("")}
            </div>
          </div>
          ${sliderHtml("defLine", "Defensive Line", 1, 5, L.defLine)}
          ${sliderHtml("pressing", "Trigger Press", 1, 5, L.pressing)}
        </div>
        <div class="inst-group">
          <div class="inst-group-title">Pressing Traps & Line</div>
          <div class="inst-toggle-grid">
            ${toggleChipHtml("preventGk", "Prevent Short GK Dist.")}
            ${toggleChipHtml("stepUp", "Step Up / Offside Trap")}
            ${toggleChipHtml("trapOutside", "Trap Outside")}
            ${toggleChipHtml("trapInside", "Trap Inside")}
          </div>
        </div>
      `;
    }

    el.instructionsContainer.innerHTML = html;

    // Bind sliders (capture pre-drag analysis for accurate delta toast)
    el.instructionsContainer.querySelectorAll("[data-inst-slider]").forEach(inp => {
      let beforeAnalysis = null;
      inp.addEventListener("pointerdown", () => { beforeAnalysis = state.lastAnalysis; });
      inp.addEventListener("focus", () => { if (!beforeAnalysis) beforeAnalysis = state.lastAnalysis; });
      inp.addEventListener("input", () => {
        const key = inp.dataset.instSlider;
        state.instructions[key] = Number(inp.value);
        state.styleId = "custom";
        syncSelectors();
        renderAll(false);
      });
      inp.addEventListener("change", () => {
        const key = inp.dataset.instSlider;
        const niceLabel = inp.closest(".inst-slider-row")?.querySelector(".name")?.textContent || key;
        const valLabel = inp.closest(".inst-slider-row")?.querySelector(".val")?.textContent || "";
        showDeltaToast(`${niceLabel}: ${valLabel}`, beforeAnalysis, state.lastAnalysis);
        beforeAnalysis = null;
      });
    });

    // Bind mutually-aware toggle chips
    el.instructionsContainer.querySelectorAll("[data-inst-toggle]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.instToggle;
        pushHistory();
        const nextVal = !state.instructions[key];
        state.instructions[key] = nextVal;
        // Exclusive pairs just like FM
        if (nextVal) {
          if (key === "counterPress") state.instructions.regroup = false;
          if (key === "regroup") state.instructions.counterPress = false;
          if (key === "counterAttack") state.instructions.holdShape = false;
          if (key === "holdShape") state.instructions.counterAttack = false;
          if (key === "focusFlanks") state.instructions.focusMiddle = false;
          if (key === "focusMiddle") state.instructions.focusFlanks = false;
          if (key === "trapOutside") state.instructions.trapInside = false;
          if (key === "trapInside") state.instructions.trapOutside = false;
        }
        state.styleId = "custom";
        syncSelectors();
        renderAll(true, btn.textContent.trim());
      });
    });

    // Bind segmented buttons
    el.instructionsContainer.querySelectorAll("[data-seg-key]").forEach(btn => {
      btn.addEventListener("click", () => {
        pushHistory();
        const key = btn.dataset.segKey;
        state.instructions[key] = Number(btn.dataset.segVal);
        state.styleId = "custom";
        syncSelectors();
        renderAll(true, `${btn.textContent.trim()} Block`);
      });
    });
  }

  // =====================================================================
  // RENDER PITCH, OVERLAYS, PLAYERS & INSPECTOR
  // =====================================================================
  function getOpponentPhasePositions(matchup, shapeMode) {
    if (!matchup) return [];
    const phase = shapeMode === "attack" ? "defend" : shapeMode === "defend" ? "attack" : "base";
    const positions = matchup.oppAnalysis?.positions?.[phase] || matchup.oppFormation.players;
    return positions.map(p => ({ ...p, x: 100 - p.x, y: 100 - p.y }));
  }

  function renderPitch(analysis, matchup) {
    const modePositions = analysis.positions[state.shapeMode];
    const basePositions = analysis.positions.base;
    const svgW = 680, svgH = 960;
    const toSvg = (p) => ({ x: (p.x / 100) * svgW, y: (p.y / 100) * svgH });

    // 1. Zone Control & Vulnerability Heatmap
    if (state.overlays.heatmap) {
      const cells = [];
      for (const z of analysis.zoneOverlay) {
        if (z.status === "neutral") continue;
        const x = 30 + z.col * (620 / 5);
        const y = 30 + z.row * (900 / 3);
        const w = 620 / 5;
        const h = 900 / 3;
        let fill = "rgba(34, 197, 94, 0.14)";
        let stroke = "rgba(34, 197, 94, 0.35)";
        let label = "STRONG";
        let labelColor = "rgba(134, 239, 172, 0.72)";
        if (z.status === "danger") {
          fill = "rgba(239, 68, 68, 0.22)";
          stroke = "rgba(248, 113, 113, 0.52)";
          label = "EXPOSED";
          labelColor = "rgba(254, 202, 202, 0.85)";
        } else if (z.status === "warn") {
          fill = "rgba(245, 158, 11, 0.14)";
          stroke = "rgba(251, 191, 36, 0.38)";
          label = "SPACE";
          labelColor = "rgba(253, 230, 138, 0.75)";
        }
        cells.push(`
          <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-dasharray="4 3" />
          <text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" fill="${labelColor}" font-size="10" font-weight="800" letter-spacing="1.2">${label}</text>
        `);
      }
      el.zoneOverlayLayer.innerHTML = cells.join("");
    } else {
      el.zoneOverlayLayer.innerHTML = "";
    }

    // 2. Tactical Reference Lines (Defensive Line & Engagement Line)
    const defLineY = (79 - (state.instructions.defLine - 3) * 4.8) / 100 * svgH;
    const engLineY = (38 - (state.instructions.engageLine - 1) * 7.5) / 100 * svgH;
    el.tacticalLinesLayer.innerHTML = `
      <line x1="32" y1="${defLineY}" x2="648" y2="${defLineY}" stroke="rgba(56,189,248,0.42)" stroke-width="1.5" stroke-dasharray="6 5" />
      <text x="42" y="${defLineY - 6}" fill="rgba(125,211,252,0.72)" font-size="10" font-weight="800" letter-spacing="1">DEF LINE</text>
      <line x1="32" y1="${engLineY}" x2="648" y2="${engLineY}" stroke="rgba(245,158,11,0.38)" stroke-width="1.5" stroke-dasharray="6 5" />
      <text x="42" y="${engLineY - 6}" fill="rgba(253,230,138,0.68)" font-size="10" font-weight="800" letter-spacing="1">ENGAGEMENT</text>
    `;

    // 3. Passing Links
    if (state.overlays.links) {
      el.linksLayer.innerHTML = analysis.links.map(l => {
        const pFrom = modePositions.find(p => p.id === l.from.id) || l.from;
        const pTo = modePositions.find(p => p.id === l.to.id) || l.to;
        const a = toSvg(pFrom);
        const b = toSvg(pTo);
        const op = (0.14 + l.strength * 0.28).toFixed(2);
        return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(56, 189, 248, ${op})" stroke-width="${(1.1 + l.strength * 1.4).toFixed(1)}" />`;
      }).join("");
    } else {
      el.linksLayer.innerHTML = "";
    }

    // 4. Role Movement Arrows (Base → Attack Position)
    if (state.overlays.arrows) {
      const targetList = state.shapeMode === "defend" ? analysis.positions.defend : analysis.positions.attack;
      el.arrowsLayer.innerHTML = basePositions.map(bp => {
        const tp = targetList.find(t => t.id === bp.id);
        if (!tp) return "";
        const dist = Math.hypot(tp.x - bp.x, tp.y - bp.y);
        if (dist < 4.5) return "";
        const a = toSvg(bp);
        const b = toSvg(tp);
        return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#f59e0b" stroke-opacity="0.62" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arrowHeadMove)" />`;
      }).join("");
    } else {
      el.arrowsLayer.innerHTML = "";
    }

    // 5. Sketch Arrows
    renderSketchArrows();

    // 6. Opponent Ghost Markers
    if (state.overlays.oppGhost && matchup) {
      el.oppGhostLayer.innerHTML = getOpponentPhasePositions(matchup, state.shapeMode).map(g => `
        <div class="opp-ghost" style="left:${g.x}%;top:${g.y}%" title="Opponent #${g.num} ${g.pos} — ${TL.ROLES[g.role]?.name || g.role}">
          <span class="opp-ghost-num">${g.num}</span>
          <span class="opp-ghost-pos">${g.pos}</span>
        </div>
      `).join("");
    } else {
      el.oppGhostLayer.innerHTML = "";
    }

    // 7. Player Nodes (reuse existing elements when dragging isn't active for smooth transitions!)
    const existingNodes = new Map();
    el.playersLayer.querySelectorAll(".player-node").forEach(node => {
      existingNodes.set(Number(node.dataset.id), node);
    });

    const isoSet = new Set(analysis.isolatedIds);

    for (const p of modePositions) {
      const isGk = p.isGk;
      const roleObj = TL.ROLES[p.role] || { abbr: p.role, name: p.role };
      const dutyMeta = TL.DUTY_META[p.duty] || TL.DUTY_META.sup;
      const selected = p.id === state.selectedPlayerId;
      const isolated = isoSet.has(p.id);

      let node = existingNodes.get(p.id);
      if (!node) {
        node = document.createElement("div");
        node.className = "player-node";
        node.dataset.id = p.id;
        el.playersLayer.appendChild(node);
        bindPlayerInteractions(node, p.id);
      }

      node.classList.toggle("selected", selected);
      node.classList.toggle("isolated", isolated);
      node.style.left = `${p.x}%`;
      node.style.top = `${p.y}%`;

      node.innerHTML = `
        <div class="player-shirt ${isGk ? "is-gk" : `duty-${p.duty}`}" title="${p.pos} — ${roleObj.name} (${dutyMeta.label})${isolated ? " · ISOLATED" : ""}">
          <span class="player-num">${p.num}</span>
          <span class="player-pos">${p.pos}</span>
        </div>
        <div class="player-pill">
          <span class="duty-dot ${p.duty}"></span>
          <span>${roleObj.abbr}</span>
        </div>
      `;
    }

    // Live Metrics Strip
    const mt = analysis.metrics;
    el.metricBuildup.textContent = mt.buildupShape;
    el.metricRestDef.textContent = mt.restDefCount;
    el.metricRestDef.className = `metric-val ${mt.restDefCount >= 5 ? "val-emerald" : mt.restDefCount <= 3 ? "val-red" : "val-amber"}`;
    el.metricWidth.textContent = `${mt.widthPct}%`;
    el.metricCompact.textContent = `${mt.compactnessPct}%`;
    el.metricCompact.className = `metric-val ${mt.compactnessPct >= 70 ? "val-emerald" : mt.compactnessPct < 58 ? "val-amber" : ""}`;
    el.metricBox.textContent = mt.boxPresenceScore;
    el.metricBox.className = `metric-val ${mt.boxPresenceScore >= 3 ? "val-emerald" : mt.boxPresenceScore < 2 ? "val-amber" : ""}`;
    el.metricLineRisk.textContent = mt.lineRiskLevel;
    el.metricLineRisk.className = `metric-val ${mt.lineRiskLevel === "HIGH" ? "val-red" : mt.lineRiskLevel === "MED" ? "val-amber" : "val-emerald"}`;

    el.detectedFormationBadge.textContent = analysis.detectedShape;

    render3DView(analysis, matchup);
  }

  function render3DView(analysis, matchup) {
    if (!TL.PitchView3D || !analysis || !matchup) return;
    const ownPositions = analysis.positions[state.shapeMode] || analysis.positions.base;
    const ownPhaseLabel = state.shapeMode === "attack" ? "In Poss." : state.shapeMode === "defend" ? "Out of Poss." : "Base";
    const oppPhaseLabel = state.shapeMode === "attack" ? "Out of Poss." : state.shapeMode === "defend" ? "In Poss." : "Base";

    el.team3dOwnMeta.textContent = `${analysis.detectedShape} · ${ownPhaseLabel}`;
    el.team3dOppMeta.textContent = `${matchup.oppFormation.name} · ${oppPhaseLabel}`;
    el.team3dOpp.classList.toggle("hidden", !state.overlays.oppGhost);

    TL.PitchView3D.render({
      own: ownPositions,
      opp: getOpponentPhasePositions(matchup, state.shapeMode),
      oppVisible: state.overlays.oppGhost,
      selectedId: state.selectedPlayerId,
      links: analysis.links,
      showLinks: state.overlays.links
    });
  }

  function renderSketchArrows() {
    el.sketchLayer.innerHTML = state.sketchArrows.map(a => `
      <line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}"
        stroke="${a.press ? "#f87171" : "#fde047"}"
        stroke-width="3.2" stroke-linecap="round"
        stroke-dasharray="${a.press ? "7 5" : "none"}"
        marker-end="url(#${a.press ? "arrowHeadSketchPress" : "arrowHeadSketch"})" />
    `).join("");
  }

  // Smooth Pointer Drag & Drop on Player Nodes
  function bindPlayerInteractions(node, playerId) {
    let startX = 0, startY = 0, dragging = false, moved = false, phaseDragSaved = false;

    node.addEventListener("pointerdown", (e) => {
      if (state.overlays.draw) return;
      e.preventDefault();
      e.stopPropagation();

      state.selectedPlayerId = playerId;
      startX = e.clientX;
      startY = e.clientY;
      dragging = true;
      moved = false;
      phaseDragSaved = false;
      node.setPointerCapture(e.pointerId);
      node.classList.add("dragging");

      // Re-render inspector immediately for responsiveness
      renderPlayerInspector();
      el.playersLayer.querySelectorAll(".player-node").forEach(n =>
        n.classList.toggle("selected", Number(n.dataset.id) === playerId)
      );
    });

    node.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = Math.abs(e.clientX - startX);
      const dy = Math.abs(e.clientY - startY);
      if (dx > 3 || dy > 3) moved = true;
      if (!moved) return;

      const rect = el.pitchStage.getBoundingClientRect();
      const px = Math.max(7, Math.min(93, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.max(8, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));

      const player = state.players.find(p => p.id === playerId);
      if (!player) return;
      const isGk = player.id === 1;
      const x = isGk ? Math.max(38, Math.min(62, px)) : px;
      const y = isGk ? Math.max(84, Math.min(95, py)) : Math.min(84, py);

      if (state.shapeMode === "base") {
        player.x = x;
        player.y = y;
      } else {
        // Editing In Poss. / Out Poss.: leave the base shape alone
        const key = state.shapeMode === "attack" ? "atk" : "def";
        if (!phaseDragSaved) { pushHistory(); phaseDragSaved = true; }
        player[key] = { x, y };
      }

      node.style.left = `${x}%`;
      node.style.top = `${y}%`;
    });

    node.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      node.classList.remove("dragging");
      try { node.releasePointerCapture(e.pointerId); } catch (_) {}

      if (moved && state.shapeMode !== "base") {
        const label = state.shapeMode === "attack" ? "In Poss." : "Out Poss.";
        renderAll(true, `${label} position saved`);
      } else if (moved) {
        const player = state.players.find(p => p.id === playerId);
        if (player) {
          const isGk = player.id === 1;
          const newPos = TL.inferPositionLabel(player.x, player.y, isGk);
          if (newPos !== player.pos) {
            player.pos = newPos;
            const validRoles = TL.getRolesForZone(newPos);
            if (!validRoles.includes(player.role)) {
              player.role = validRoles[0];
              player.duty = TL.ROLES[player.role].duties[0];
            }
          }
          state.styleId = "custom";
          syncSelectors();
          renderAll(true, `Moved #${player.num} → ${player.pos}`);
        }
      }
    });
  }

  // Sketch Mode Drawing on Pitch
  function initSketchDrawing() {
    let drawing = false;
    let current = null;
    let tempLine = null;

    const toSvgCoords = (e) => {
      const r = el.pitchStage.getBoundingClientRect();
      return {
        x: Math.max(20, Math.min(660, ((e.clientX - r.left) / r.width) * 680)),
        y: Math.max(20, Math.min(940, ((e.clientY - r.top) / r.height) * 960))
      };
    };

    el.pitchStage.addEventListener("pointerdown", (e) => {
      if (!state.overlays.draw) return;
      drawing = true;
      const pt = toSvgCoords(e);
      current = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, press: e.shiftKey };
      tempLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
      tempLine.setAttribute("x1", pt.x);
      tempLine.setAttribute("y1", pt.y);
      tempLine.setAttribute("x2", pt.x);
      tempLine.setAttribute("y2", pt.y);
      tempLine.setAttribute("stroke", current.press ? "#f87171" : "#fde047");
      tempLine.setAttribute("stroke-width", "3.2");
      tempLine.setAttribute("marker-end", `url(#${current.press ? "arrowHeadSketchPress" : "arrowHeadSketch"})`);
      el.sketchLayer.appendChild(tempLine);
    });

    el.pitchStage.addEventListener("pointermove", (e) => {
      if (!drawing || !current || !tempLine) return;
      const pt = toSvgCoords(e);
      current.x2 = pt.x;
      current.y2 = pt.y;
      tempLine.setAttribute("x2", pt.x);
      tempLine.setAttribute("y2", pt.y);
    });

    window.addEventListener("pointerup", () => {
      if (!drawing || !current) return;
      drawing = false;
      if (Math.hypot(current.x2 - current.x1, current.y2 - current.y1) > 18) {
        state.sketchArrows.push(current);
        el.clearDrawBtn.classList.remove("hidden");
      }
      current = null;
      tempLine = null;
      renderSketchArrows();
    });
  }

  // Selected Player Inspector Dock
  function renderPlayerInspector() {
    const p = state.players.find(pl => pl.id === state.selectedPlayerId) || state.players[0];
    if (!p) return;
    const roleObj = TL.ROLES[p.role] || TL.ROLES.CM;
    const validRoles = TL.getRolesForZone(p.pos);
    // Ensure current role stays visible even if player moved
    if (!validRoles.includes(p.role)) validRoles.unshift(p.role);
    const dutyMeta = TL.DUTY_META[p.duty] || TL.DUTY_META.sup;
    const piSet = new Set(p.pi || []);

    el.playerInspector.innerHTML = `
      <div class="insp-top">
        <div class="insp-identity">
          <div class="insp-badge" style="border-color:${p.id === 1 ? "#a78bfa" : dutyMeta.color}">
            <span>#${p.num}</span>
          </div>
          <div>
            <div style="font-weight:800;font-size:12.5px;display:flex;align-items:center;gap:6px;">
              <span>${p.pos} — ${roleObj.name}</span>
              <span class="badge" style="background:rgba(255,255,255,0.06);color:${dutyMeta.color}">${dutyMeta.label}</span>
            </div>
            <div style="font-size:10px;color:var(--text-muted)">Key: ${roleObj.keyAttrs.join(" · ")}</div>
          </div>
        </div>

        <div class="insp-role-controls">
          <select id="inspRoleSelect" class="fm-select">
            ${validRoles.map(rid => `<option value="${rid}" ${rid === p.role ? "selected" : ""}>${TL.ROLES[rid].name}</option>`).join("")}
          </select>
          <div class="duty-switcher">
            ${["def", "sup", "att"].map(d => {
              const allowed = roleObj.duties.includes(d);
              return `<button class="duty-btn ${p.duty === d ? `active-${d}` : ""}" data-duty="${d}" ${allowed ? "" : "disabled"}>${TL.DUTY_META[d].label}</button>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="insp-bottom">
        <div class="insp-desc">${roleObj.desc}</div>
        <div class="insp-pi-row">
          ${TL.PLAYER_INSTRUCTIONS.slice(0, 6).map(pi => `
            <button class="pi-chip ${piSet.has(pi.id) ? "active" : ""}" data-pi="${pi.id}">${pi.label}</button>
          `).join("")}
        </div>
      </div>
    `;

    $("inspRoleSelect").addEventListener("change", (e) => {
      pushHistory();
      const newRoleId = e.target.value;
      p.role = newRoleId;
      const newRole = TL.ROLES[newRoleId];
      if (!newRole.duties.includes(p.duty)) p.duty = newRole.duties[0];
      renderAll(true, `#${p.num} → ${newRole.name}`);
    });

    el.playerInspector.querySelectorAll("[data-duty]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        pushHistory();
        p.duty = btn.dataset.duty;
        renderAll(true, `#${p.num} Duty: ${TL.DUTY_META[p.duty].label}`);
      });
    });

    el.playerInspector.querySelectorAll("[data-pi]").forEach(btn => {
      btn.addEventListener("click", () => {
        pushHistory();
        p.pi = p.pi || [];
        const id = btn.dataset.pi;
        const idx = p.pi.indexOf(id);
        if (idx >= 0) p.pi.splice(idx, 1);
        else p.pi.push(id);
        renderAll(true, btn.textContent.trim());
      });
    });
  }

  // =====================================================================
  // RENDER RIGHT SIDEBAR: ANALYST, RADAR, STRENGTHS, WEAKNESSES & ADVICE
  // =====================================================================
  function scoreColor(val) {
    if (val >= 78) return "#22c55e";
    if (val >= 65) return "#38bdf8";
    if (val >= 52) return "#f59e0b";
    return "#ef4444";
  }

  function renderRadar(pillars) {
    const labels = [
      { key: "attack", label: "ATTACK" },
      { key: "possession", label: "POSSESS." },
      { key: "pressing", label: "PRESSING" },
      { key: "balance", label: "BALANCE" },
      { key: "defense", label: "DEFENSE" },
      { key: "transitions", label: "TRANSIT." }
    ];
    const cx = 140, cy = 112, R = 78;

    const getPt = (val, i, scale = 1) => {
      const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const r = (Math.max(15, val) / 100) * R * scale;
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    };

    const gridRings = [0.25, 0.5, 0.75, 1].map(lvl => {
      const pts = labels.map((_, i) => getPt(100, i, lvl).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
    }).join("");

    const axes = labels.map((_, i) => {
      const [x, y] = getPt(100, i);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.18)" stroke-width="1" />`;
    }).join("");

    const polyPoints = labels.map((l, i) => getPt(pillars[l.key], i).join(",")).join(" ");
    const dots = labels.map((l, i) => {
      const [x, y] = getPt(pillars[l.key], i);
      return `<circle cx="${x}" cy="${y}" r="3.4" fill="#22c55e" stroke="#090d14" stroke-width="1.2" />`;
    }).join("");

    let snapSvg = "";
    if (state.snapshot) {
      const sPts = labels.map((l, i) => getPt(state.snapshot[l.key], i).join(",")).join(" ");
      snapSvg = `<polygon points="${sPts}" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4 3" />`;
      el.compareLegend.classList.remove("hidden");
    } else {
      el.compareLegend.classList.add("hidden");
    }

    const txtLabels = labels.map((l, i) => {
      const [x, y] = getPt(100, i, 1.24);
      const val = pillars[l.key];
      return `
        <text x="${x}" y="${y - 2}" text-anchor="middle" fill="#94a3b8" font-size="9" font-weight="800" letter-spacing="0.6">${l.label}</text>
        <text x="${x}" y="${y + 10}" text-anchor="middle" fill="${scoreColor(val)}" font-size="10.5" font-weight="800" font-family="monospace">${val}</text>
      `;
    }).join("");

    el.radarChart.innerHTML = `
      ${gridRings}
      ${axes}
      ${snapSvg}
      <polygon points="${polyPoints}" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2.1" />
      ${dots}
      ${txtLabels}
    `;

    el.pillarBars.innerHTML = labels.map(l => {
      const v = pillars[l.key];
      const col = scoreColor(v);
      const diff = state.snapshot ? v - state.snapshot[l.key] : 0;
      const diffHtml = diff !== 0 ? ` <span style="color:${diff > 0 ? "#22c55e" : "#ef4444"}">(${diff > 0 ? "+" : ""}${diff})</span>` : "";
      return `
        <div class="pillar-item">
          <div class="pillar-head">
            <span class="p-name">${l.label}</span>
            <span class="p-score" style="color:${col}">${v}${diffHtml}</span>
          </div>
          <div class="pillar-track">
            <div class="pillar-fill" style="width:${v}%;background:${col}"></div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderAnalystReport(analysis) {
    // Overall Ring
    const circ = 2 * Math.PI * 33;
    el.overallRingProgress.style.strokeDasharray = circ;
    el.overallRingProgress.style.strokeDashoffset = circ * (1 - analysis.overall / 100);
    el.overallRingProgress.style.stroke = scoreColor(analysis.overall);
    el.overallScore.textContent = analysis.overall;
    el.tacticalArchetype.textContent = analysis.archetype;
    el.starRating.textContent = analysis.stars;
    el.balanceTag.textContent = analysis.balanceTag.text;
    el.balanceTag.className = `badge ${analysis.balanceTag.cls}`;

    renderRadar(analysis.pillars);

    // Strengths
    el.strengthCount.textContent = analysis.strengths.length;
    el.strengthsList.innerHTML = analysis.strengths.map(s => `
      <div class="insight-item strength">
        <div class="insight-top">
          <span class="insight-title">${s.title}</span>
          <span class="insight-zone-tag">${s.zone}</span>
        </div>
        <div class="insight-desc">${s.desc}</div>
      </div>
    `).join("");

    // Weaknesses
    el.weaknessCount.textContent = analysis.weaknesses.length;
    el.weaknessesList.innerHTML = analysis.weaknesses.length
      ? analysis.weaknesses.map(w => `
          <div class="insight-item weakness-${w.severity}">
            <div class="insight-top">
              <span class="insight-title">${w.title}</span>
              <span class="insight-zone-tag">${w.zone}</span>
            </div>
            <div class="insight-desc">${w.desc}</div>
          </div>
        `).join("")
      : `<div class="insight-item strength"><div class="insight-title">No Critical Vulnerabilities</div><div class="insight-desc">Your tactical structure covers every key phase cleanly. Fine-tune roles to match your squad.</div></div>`;

    // Assistant Manager Fixes
    el.adviceCount.textContent = analysis.advice.length;
    el.adviceList.innerHTML = analysis.advice.length
      ? analysis.advice.map((a, idx) => `
          <div class="advice-item">
            <div class="advice-head">${a.title}</div>
            <div class="advice-body">${a.desc}</div>
            <div class="advice-actions">
              <span class="impact-tag">${a.impact}</span>
              <button class="apply-fix-btn" data-advice-idx="${idx}">Apply Fix</button>
            </div>
          </div>
        `).join("")
      : `<div class="helper-copy">No urgent tactical fixes needed — your instructions, roles, and spacing are aligned!</div>`;

    el.adviceList.querySelectorAll("[data-advice-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyFix(analysis.advice[Number(btn.dataset.adviceIdx)]);
      });
    });
  }

  function renderMatchupTab(matchup) {
    if (!matchup) return;
    el.matchupResults.innerHTML = `
      <div class="matchup-banner">
        <div class="matchup-verdict-row">
          <div>
            <div class="micro-label">VS ${matchup.oppFormation.name.toUpperCase()}</div>
            <div style="font-size:12.5px;font-weight:800;margin-top:2px;">${matchup.oppStyle.name} · Midfield ${matchup.midBattle}</div>
          </div>
          <span class="badge ${matchup.verdict.cls}">${matchup.verdict.text}</span>
        </div>
        <div class="matchup-bar">
          <div class="m-bar-you" style="width:${matchup.winPct}%"></div>
          <div class="m-bar-draw" style="width:${matchup.drawPct}%"></div>
          <div class="m-bar-opp" style="width:${matchup.lossPct}%"></div>
        </div>
        <div class="matchup-pcts">
          <span style="color:var(--emerald)">YOU ${matchup.winPct}%</span>
          <span style="color:var(--text-secondary)">EVEN ${matchup.drawPct}%</span>
          <span style="color:var(--red)">OPP ${matchup.lossPct}%</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header-row">
          <span class="micro-label text-emerald">WHERE WE EXPLOIT THEM</span>
          <span class="count-badge emerald">${matchup.exploits.length}</span>
        </div>
        <div class="insight-list">
          ${matchup.exploits.length
            ? matchup.exploits.map(e => `<div class="insight-item strength"><div class="insight-title">${e.title}</div><div class="insight-desc">${e.desc}</div></div>`).join("")
            : `<div class="helper-copy">No glaring structural mismatch found — individual quality and execution decide this tie.</div>`}
        </div>
      </div>

      <div class="card">
        <div class="card-header-row">
          <span class="micro-label text-red">WHERE THEY CAN HURT US</span>
          <span class="count-badge red">${matchup.threats.length}</span>
        </div>
        <div class="insight-list">
          ${matchup.threats.length
            ? matchup.threats.map(t => `<div class="insight-item weakness-high"><div class="insight-title">${t.title}</div><div class="insight-desc">${t.desc}</div></div>`).join("")
            : `<div class="helper-copy">No major tactical vulnerability flagged against this opponent shape.</div>`}
        </div>
      </div>

      ${matchup.tweaks.length ? `
        <div class="card">
          <div class="card-header-row">
            <span class="micro-label text-cyan">SUGGESTED COUNTER-TWEAKS</span>
          </div>
          <div class="advice-list">
            ${matchup.tweaks.map((tw, i) => `
              <div class="advice-item">
                <div class="advice-head">${tw.title}</div>
                <div class="advice-body">${tw.desc}</div>
                <div class="advice-actions">
                  <span class="impact-tag">${tw.impact}</span>
                  <button class="apply-fix-btn" data-tweak-idx="${i}">Apply Tweak</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;

    el.matchupResults.querySelectorAll("[data-tweak-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyFix(matchup.tweaks[Number(btn.dataset.tweakIdx)]);
      });
    });
  }

  function renderGameStates() {
    el.gameStateCards.innerHTML = TL.DEFAULT_GAME_STATES.map((gs, i) => `
      <div class="gamestate-card">
        <div class="gamestate-head">
          <span class="gamestate-name">${gs.name}</span>
          <span class="badge ${gs.badgeCls}">${gs.badge}</span>
        </div>
        <div class="gamestate-meta">${gs.summary}</div>
        <div style="margin-top:4px;display:flex;justify-content:flex-end;">
          <button class="apply-fix-btn" data-gs-idx="${i}">Activate Plan</button>
        </div>
      </div>
    `).join("");

    el.gameStateCards.querySelectorAll("[data-gs-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const gs = TL.DEFAULT_GAME_STATES[Number(btn.dataset.gsIdx)];
        pushHistory();
        Object.assign(state.instructions, gs.patch);
        state.styleId = "custom";
        syncSelectors();
        renderAll(true, `Activated: ${gs.name}`);
      });
    });
  }

  // =====================================================================
  // SAVED GAMEPLANS LIBRARY & EXPORT
  // =====================================================================
  function saveCurrentTactic() {
    const cleanName = el.tacticNameInput.value.trim() || "Untitled Tactic";
    state.name = cleanName;
    state.notes = el.tacticNotes.value;
    const existingIdx = state.library.findIndex(t => t.id === state.tacticId);
    const entry = {
      id: state.tacticId || `tac-${Date.now()}`,
      name: state.name,
      formationId: state.formationId,
      customShape: state.customShape,
      styleId: state.styleId,
      players: deepClone(state.players),
      instructions: deepClone(state.instructions),
      notes: state.notes,
      updatedAt: Date.now()
    };
    if (existingIdx >= 0) state.library[existingIdx] = entry;
    else state.library.unshift(entry);
    saveLibrary(state.library);
    el.savedCountPill.textContent = state.library.length;
    showDeltaToast(`Saved "${state.name}"`, null, null);
  }

  function renderLibraryModal() {
    el.libraryList.innerHTML = state.library.map(item => {
      const analysis = TL.Analyzer.analyzeTactic(item.players, item.instructions);
      const styleName = TL.TACTICAL_STYLES[item.styleId]?.name || "Custom";
      return `
        <div class="lib-card">
          <div class="lib-card-head">
            <div class="lib-name">${item.name}</div>
            <span class="badge badge-formation">${analysis.detectedShape}</span>
          </div>
          <div class="lib-meta">${styleName} · OVR <strong style="color:${scoreColor(analysis.overall)}">${analysis.overall}</strong></div>
          <div class="lib-meta" style="color:var(--text-muted)">${analysis.archetype}</div>
          <div class="lib-actions">
            <button class="apply-fix-btn" data-load-id="${item.id}">Load</button>
            <button class="pi-chip" data-dup-id="${item.id}">Duplicate</button>
            <button class="pi-chip" style="color:var(--red)" data-del-id="${item.id}">Delete</button>
          </div>
        </div>
      `;
    }).join("");

    el.libraryList.querySelectorAll("[data-load-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.library.find(t => t.id === btn.dataset.loadId);
        if (!item) return;
        pushHistory();
        state.tacticId = item.id;
        state.name = item.name;
        state.formationId = item.formationId;
        state.customShape = item.customShape || null;
        state.styleId = item.styleId;
        state.players = deepClone(item.players);
        state.instructions = deepClone(item.instructions);
        state.notes = item.notes || "";
        el.tacticNotes.value = state.notes;
        syncSelectors();
        el.libraryModal.classList.add("hidden");
        renderAll(false, `Loaded "${item.name}"`);
      });
    });

    el.libraryList.querySelectorAll("[data-dup-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.library.find(t => t.id === btn.dataset.dupId);
        if (!item) return;
        const copy = deepClone(item);
        copy.id = `tac-${Date.now()}`;
        copy.name = `${item.name} (Copy)`;
        copy.updatedAt = Date.now();
        state.library.unshift(copy);
        saveLibrary(state.library);
        el.savedCountPill.textContent = state.library.length;
        renderLibraryModal();
      });
    });

    el.libraryList.querySelectorAll("[data-del-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (state.library.length <= 1) return;
        state.library = state.library.filter(t => t.id !== btn.dataset.delId);
        saveLibrary(state.library);
        el.savedCountPill.textContent = state.library.length;
        renderLibraryModal();
      });
    });
  }

  function buildBriefingText(analysis) {
    const styleName = TL.TACTICAL_STYLES[state.styleId]?.name || "Custom";
    const ment = TL.MENTALITIES[state.instructions.mentality - 1]?.label || "BALANCED";
    const lines = [
      `=== TOUCHLINE TACTICAL BRIEFING ===`,
      `Tactic: ${state.name}`,
      `Shape: ${analysis.detectedShape} | Build-Up: ${analysis.metrics.buildupShape} | Rest Def: ${analysis.metrics.restDefCount}`,
      `Style: ${styleName} | Mentality: ${ment}`,
      `Identity: ${analysis.archetype} (OVR ${analysis.overall}/100)`,
      ``,
      `PILLARS: ATT ${analysis.pillars.attack} | DEF ${analysis.pillars.defense} | POS ${analysis.pillars.possession} | PRS ${analysis.pillars.pressing} | TRN ${analysis.pillars.transitions} | BAL ${analysis.pillars.balance}`,
      ``,
      `STARTING XI ROLES:`,
      ...state.players.map(p => `  #${String(p.num).padStart(2, " ")} ${p.pos.padEnd(4, " ")} — ${TL.ROLES[p.role]?.name || p.role} (${TL.DUTY_META[p.duty]?.label})`),
      ``,
      `KEY STRENGTHS:`,
      ...analysis.strengths.map(s => `  + ${s.title}: ${s.desc}`),
      ``,
      `WEAKNESSES & WATCHLIST:`,
      ...analysis.weaknesses.map(w => `  - [${w.severity.toUpperCase()}] ${w.title}: ${w.desc}`),
      ``,
      `COACH NOTES: ${state.notes || "(none)"}`
    ];
    return lines.join("\n");
  }

  // =====================================================================
  // MASTER RENDER
  // =====================================================================
  function renderAll(showToast = false, toastLabel = "") {
    const prev = state.lastAnalysis;
    const analysis = TL.Analyzer.analyzeTactic(state.players, state.instructions);
    const matchup = TL.Matchup.evaluateMatchup(analysis, state.instructions, state.oppFormationId, state.oppStyleId);
    state.lastAnalysis = analysis;

    renderMentality();
    renderInstructions();
    renderPitch(analysis, matchup);
    renderPlayerInspector();
    renderAnalystReport(analysis);
    renderMatchupTab(matchup);

    if (showToast && toastLabel) {
      showDeltaToast(toastLabel, prev, analysis);
    }
  }

  // =====================================================================
  // 2D BOARD / 3D TEAM MODEL VIEW
  // =====================================================================
  function setViewMode(mode) {
    if (mode !== "2d" && mode !== "3d") return;
    state.viewMode = mode;
    const is3d = mode === "3d";
    el.pitchStage.classList.toggle("hidden", is3d);
    el.pitch3dStage.classList.toggle("hidden", !is3d);
    document.querySelectorAll(".view-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === mode);
    });

    if (is3d && state.overlays.draw) {
      state.overlays.draw = false;
      el.toggleDrawBtn.classList.remove("active");
      el.pitchStage.classList.remove("sketch-active");
      el.sketchModeBanner.classList.add("hidden");
    }

    if (!state.lastAnalysis) return;
    const matchup = TL.Matchup.evaluateMatchup(state.lastAnalysis, state.instructions, state.oppFormationId, state.oppStyleId);
    if (is3d) {
      requestAnimationFrame(() => render3DView(state.lastAnalysis, matchup));
    } else {
      renderPitch(state.lastAnalysis, matchup);
    }
  }

  function handle3DPlayerSelected(playerId) {
    state.selectedPlayerId = playerId;
    const matchup = TL.Matchup.evaluateMatchup(state.lastAnalysis, state.instructions, state.oppFormationId, state.oppStyleId);
    el.playersLayer.querySelectorAll(".player-node").forEach(node => {
      node.classList.toggle("selected", Number(node.dataset.id) === playerId);
    });
    renderPlayerInspector();
    render3DView(state.lastAnalysis, matchup);
  }

  // =====================================================================
  // BIND GLOBAL CONTROLS & KEYBOARD SHORTCUTS
  // =====================================================================
  function bindEvents() {
    el.tacticNameInput.addEventListener("change", () => {
      state.name = el.tacticNameInput.value.trim() || "Untitled Tactic";
    });

    el.formationSelect.addEventListener("change", (e) => {
      if (e.target.value === "custom") {
        syncSelectors();
        TL.FormationLab.open();
        return;
      }
      applyFormation(e.target.value);
    });
    el.formationLabBtn.addEventListener("click", () => TL.FormationLab.open());
    el.styleSelect.addEventListener("change", (e) => {
      if (e.target.value !== "custom") applyStyle(e.target.value);
    });

    el.resetInstructionsBtn.addEventListener("click", () => {
      const currentFormation = TL.FORMATIONS.find(f => f.id === state.formationId);
      const targetStyle = TL.TACTICAL_STYLES[state.styleId] ? state.styleId : (currentFormation?.defaultStyle || "gegenpress");
      applyStyle(targetStyle);
    });

    el.undoBtn.addEventListener("click", undo);
    el.redoBtn.addEventListener("click", redo);

    document.querySelectorAll(".view-btn").forEach(btn => {
      btn.addEventListener("click", () => setViewMode(btn.dataset.view));
    });
    el.reset3dViewBtn.addEventListener("click", () => TL.PitchView3D.resetView());

    // Compare Snapshot Toggle
    el.snapshotBtn.addEventListener("click", () => {
      if (state.snapshot) {
        state.snapshot = null;
        el.snapshotBtn.classList.remove("active-compare");
        el.snapshotBtn.querySelector("span").textContent = "Compare";
        showDeltaToast("Cleared comparison snapshot", null, null);
      } else {
        state.snapshot = deepClone(state.lastAnalysis.pillars);
        el.snapshotBtn.classList.add("active-compare");
        el.snapshotBtn.querySelector("span").textContent = "Clear Ref";
        showDeltaToast("Snapshot pinned! Edit tactic to compare delta.", null, null);
      }
      renderRadar(state.lastAnalysis.pillars);
    });

    // Save / Library / Export
    el.saveBtn.addEventListener("click", saveCurrentTactic);
    el.libraryBtn.addEventListener("click", () => {
      renderLibraryModal();
      el.libraryModal.classList.remove("hidden");
    });
    el.closeLibraryBtn.addEventListener("click", () => el.libraryModal.classList.add("hidden"));
    el.libraryModal.addEventListener("click", (e) => {
      if (e.target === el.libraryModal) el.libraryModal.classList.add("hidden");
    });

    el.newBlankTacticBtn.addEventListener("click", () => {
      state.tacticId = `tac-${Date.now()}`;
      state.name = `Custom ${state.lastAnalysis.detectedShape}`;
      el.tacticNameInput.value = state.name;
      saveCurrentTactic();
      renderLibraryModal();
    });

    el.importJsonInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (!Array.isArray(data.players) || !data.instructions) throw new Error("Invalid format");
          pushHistory();
          state.tacticId = `imp-${Date.now()}`;
          state.name = data.name || "Imported Tactic";
          state.formationId = data.formationId || "4-3-3-dm";
          state.customShape = data.customShape || null;
          state.styleId = data.styleId || "custom";
          state.players = data.players;
          state.instructions = data.instructions;
          state.notes = data.notes || "";
          el.tacticNotes.value = state.notes;
          saveCurrentTactic();
          syncSelectors();
          el.libraryModal.classList.add("hidden");
          renderAll(false, `Imported "${state.name}"`);
        } catch (_) {
          showDeltaToast("Invalid JSON tactic file", null, null);
        }
      };
      reader.readAsText(file);
    });

    el.exportBtn.addEventListener("click", () => {
      el.exportPreview.value = buildBriefingText(state.lastAnalysis);
      el.exportModal.classList.remove("hidden");
    });
    el.closeExportBtn.addEventListener("click", () => el.exportModal.classList.add("hidden"));
    el.exportModal.addEventListener("click", (e) => {
      if (e.target === el.exportModal) el.exportModal.classList.add("hidden");
    });

    el.copyBriefBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(el.exportPreview.value);
      showDeltaToast("Tactical briefing copied to clipboard", null, null);
    });

    el.downloadJsonBtn.addEventListener("click", () => {
      const payload = {
        name: state.name,
        formationId: state.formationId,
        customShape: state.customShape,
        styleId: state.styleId,
        players: state.players,
        instructions: state.instructions,
        notes: state.notes
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${state.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Left phase tabs
    document.querySelectorAll(".phase-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activePhase = btn.dataset.phase;
        document.querySelectorAll(".phase-tab").forEach(b => b.classList.toggle("active", b === btn));
        renderInstructions();
      });
    });

    // Right analyst tabs
    document.querySelectorAll(".analyst-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        state.activeAnalystTab = tab;
        document.querySelectorAll(".analyst-tab").forEach(b => b.classList.toggle("active", b === btn));
        $("tabReport").classList.toggle("active", tab === "report");
        $("tabMatchup").classList.toggle("active", tab === "matchup");
        $("tabGameplans").classList.toggle("active", tab === "gameplans");
      });
    });

    // Return the viewed phase to its automatic positions
    $("resetPhaseBtn").addEventListener("click", () => {
      const key = state.shapeMode === "attack" ? "atk" : "def";
      if (!state.players.some(p => p[key])) return;
      pushHistory();
      state.players.forEach(p => delete p[key]);
      renderAll(true, "Phase shape reset to automatic");
    });

    // 3D drag direction, remembered between visits
    let invertDrag = false;
    try { invertDrag = localStorage.getItem("touchline.invertDrag") === "1"; } catch (_) {}
    const invertBtn = $("invertDragBtn");
    const applyDragMode = () => {
      TL.PitchView3D.setInvertDrag(invertDrag);
      invertBtn.textContent = invertDrag ? "Drag: Inverted" : "Drag: Normal";
      invertBtn.setAttribute("aria-pressed", String(invertDrag));
    };
    invertBtn.addEventListener("click", () => {
      invertDrag = !invertDrag;
      try { localStorage.setItem("touchline.invertDrag", invertDrag ? "1" : "0"); } catch (_) {}
      applyDragMode();
    });
    applyDragMode();

    // Stadium view, remembered between visits
    let stadium = false;
    try { stadium = localStorage.getItem("touchline.stadium") === "1"; } catch (_) {}
    const stadiumBtn = $("stadiumBtn");
    const applyStadium = () => {
      TL.PitchView3D.setStadium(stadium);
      stadiumBtn.textContent = stadium ? "Stadium: On" : "Stadium: Off";
      stadiumBtn.setAttribute("aria-pressed", String(stadium));
    };
    stadiumBtn.addEventListener("click", () => {
      stadium = !stadium;
      try { localStorage.setItem("touchline.stadium", stadium ? "1" : "0"); } catch (_) {}
      applyStadium();
    });
    applyStadium();

    // Full-screen mode: hide the side panels and use the whole display
    const fsBtn = $("fullscreenBtn");
    const workspace = document.querySelector(".workspace");
    const setFullscreen = (on) => {
      workspace.classList.toggle("focus-mode", on);
      fsBtn.classList.toggle("active", on);
      fsBtn.setAttribute("aria-pressed", String(on));
      fsBtn.textContent = on ? "✕ Exit full screen" : "⛶ Full screen";
      // Browser full screen may be unavailable (e.g. inside a preview); the wide layout still works
      if (on && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (!on && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    };
    const toggleFullscreen = () => setFullscreen(!workspace.classList.contains("focus-mode"));
    fsBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && workspace.classList.contains("focus-mode")) setFullscreen(false);
    });
    window.addEventListener("keydown", (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "f") toggleFullscreen();
      else if (e.key === "Escape" && workspace.classList.contains("focus-mode")) setFullscreen(false);
    });

    // Pitch Shape Mode (Base / In Possession / Out of Possession)
    document.querySelectorAll(".shape-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.shapeMode = btn.dataset.shape;
        $("resetPhaseBtn").classList.toggle("hidden", state.shapeMode === "base");
        document.querySelectorAll(".shape-btn").forEach(b => b.classList.toggle("active", b === btn));
        const matchup = TL.Matchup.evaluateMatchup(state.lastAnalysis, state.instructions, state.oppFormationId, state.oppStyleId);
        renderPitch(state.lastAnalysis, matchup);
      });
    });

    // Overlay Toggles
    const bindOverlay = (btn, key, after) => {
      btn.addEventListener("click", () => {
        state.overlays[key] = !state.overlays[key];
        btn.classList.toggle("active", state.overlays[key]);
        if (after) after();
        const matchup = TL.Matchup.evaluateMatchup(state.lastAnalysis, state.instructions, state.oppFormationId, state.oppStyleId);
        renderPitch(state.lastAnalysis, matchup);
      });
    };
    bindOverlay(el.toggleHeatmapBtn, "heatmap");
    bindOverlay(el.toggleLinksBtn, "links");
    bindOverlay(el.toggleArrowsBtn, "arrows");
    bindOverlay(el.toggleOppGhostBtn, "oppGhost");
    bindOverlay(el.toggleDrawBtn, "draw", () => {
      el.pitchStage.classList.toggle("sketch-active", state.overlays.draw);
      el.sketchModeBanner.classList.toggle("hidden", !state.overlays.draw);
    });

    el.clearDrawBtn.addEventListener("click", () => {
      state.sketchArrows = [];
      el.clearDrawBtn.classList.add("hidden");
      renderSketchArrows();
    });

    // Matchup Selectors
    el.oppFormationSelect.addEventListener("change", (e) => {
      state.oppFormationId = e.target.value;
      renderAll(false);
    });
    el.oppStyleSelect.addEventListener("change", (e) => {
      state.oppStyleId = e.target.value;
      renderAll(false);
    });
    el.showGhostFromTabBtn.addEventListener("click", () => {
      el.toggleOppGhostBtn.click();
    });

    // Notes
    el.tacticNotes.addEventListener("input", () => {
      state.notes = el.tacticNotes.value;
    });

    // Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+S)
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrentTactic();
      }
    });
  }

  // =====================================================================
  // AI ASSISTANT COACH
  // =====================================================================
  (function () {
    // Coach state
    const coachState = {
      chatHistory: [],
      lastApplyBatch: []
    };

    const INSTRUCTION_VALIDATION = {
      width: { type: "number", min: 1, max: 5 },
      directness: { type: "number", min: 1, max: 5 },
      tempo: { type: "number", min: 1, max: 5 },
      engageLine: { type: "number", min: 0, max: 2 },
      defLine: { type: "number", min: 1, max: 5 },
      pressing: { type: "number", min: 1, max: 5 },
      gkDist: { type: "number", min: 0, max: 4 },
      mentality: { type: "number", min: 1, max: 7 },
      playOut: { type: "boolean" },
      expressive: { type: "boolean" },
      focusFlanks: { type: "boolean" },
      focusMiddle: { type: "boolean" },
      overlapL: { type: "boolean" },
      overlapR: { type: "boolean" },
      underlapL: { type: "boolean" },
      underlapR: { type: "boolean" },
      workIntoBox: { type: "boolean" },
      earlyCrosses: { type: "boolean" },
      shootOnSight: { type: "boolean" },
      counterPress: { type: "boolean" },
      regroup: { type: "boolean" },
      counterAttack: { type: "boolean" },
      holdShape: { type: "boolean" },
      preventGk: { type: "boolean" },
      stepUp: { type: "boolean" },
      trapOutside: { type: "boolean" },
      trapInside: { type: "boolean" }
    };

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function getValidRolesForPos(pos) {
      return (window.Touchline && window.Touchline.getRolesForZone) ? window.Touchline.getRolesForZone(pos) : ["AF", "PF", "DLF"];
    }

    function validateAction(action) {
      const atype = action.type;
      try {
        if (atype === "apply_formation") {
          if (!TL || !TL.FORMATIONS || !TL.FORMATIONS.some(f => f.id === action.formationId)) {
            return { valid: false, reason: "Formation not found: " + action.formationId };
          }
          return { valid: true };

        } else if (atype === "apply_style") {
          if (!TL || !TL.TACTICAL_STYLES || !TL.TACTICAL_STYLES[action.styleId]) {
            return { valid: false, reason: "Style not found: " + action.styleId };
          }
          return { valid: true };

        } else if (atype === "apply_role") {
          if (action.playerId === undefined || isNaN(action.playerId)) {
            return { valid: false, reason: "playerId must be a valid number." };
          }
          const player = state.players.find(p => p.id === action.playerId);
          if (!player) {
            return { valid: false, reason: "Player #" + action.playerId + " not found." };
          }
          const validRoles = getValidRolesForPos(player.pos);
          if (!validRoles.includes(action.role)) {
            return { valid: false, reason: "Role " + action.role + " invalid for " + player.pos + ". Valid: " + validRoles.join(", ") };
          }
          return { valid: true };

        } else if (atype === "apply_duty") {
          if (action.playerId === undefined || isNaN(action.playerId)) {
            return { valid: false, reason: "playerId must be a valid number." };
          }
          const player = state.players.find(p => p.id === action.playerId);
          if (!player) {
            return { valid: false, reason: "Player #" + action.playerId + " not found." };
          }
          const roleObj = TL && TL.ROLES && TL.ROLES[player.role];
          if (!roleObj || !roleObj.duties || !roleObj.duties.includes(action.duty)) {
            const validDuties = roleObj && roleObj.duties ? roleObj.duties : [];
            return { valid: false, reason: "Duty " + action.duty + " invalid for " + player.role + ". Valid: " + validDuties.join(", ") };
          }
          return { valid: true };

        } else if (atype === "apply_instruction") {
          if (!action.key || !INSTRUCTION_VALIDATION[action.key]) {
            return { valid: false, reason: "Invalid instruction key: " + action.key };
          }
          const rule = INSTRUCTION_VALIDATION[action.key];
          if (rule.type === "boolean") {
            if (typeof action.value !== "boolean") {
              return { valid: false, reason: "Value for " + action.key + " must be true or false." };
            }
          } else {
            if (typeof action.value !== "number" || isNaN(action.value) || action.value < rule.min || action.value > rule.max) {
              return { valid: false, reason: "Value " + action.value + " out of range for " + action.key + " (" + rule.min + "-" + rule.max + ")" };
            }
          }
          return { valid: true };

        } else {
          return { valid: false, reason: "Unknown action type: " + atype };
        }
      } catch (e) {
        return { valid: false, reason: "Validation error: " + e.message };
      }
    }

    function applyCoachAction(action) {
      const validation = validateAction(action);
      if (!validation.valid) {
        showDeltaToast("Coach action invalid", null, null);
        addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>" + validation.reason + "</p></div>", true);
        return false;
      }

      const atype = action.type;
      pushHistory();

      try {
        if (atype === "apply_formation") {
          const f = TL.getFormationById(action.formationId);
          if (!f) throw new Error("Formation not found");
          state.formationId = f.id;
          state.customShape = null;
          state.players = deepClone(f.players);
          state.selectedPlayerId = 6;
          if (f.defaultStyle && TL.TACTICAL_STYLES[f.defaultStyle]) {
            state.styleId = f.defaultStyle;
            state.instructions = deepClone(TL.TACTICAL_STYLES[f.defaultStyle].instructions);
          }
          syncSelectors();
          renderAll(true, "Coach: Loaded " + f.name);

        } else if (atype === "apply_style") {
          const s = TL.TACTICAL_STYLES[action.styleId];
          if (!s) throw new Error("Style not found");
          state.styleId = s.id;
          state.instructions = deepClone(s.instructions);
          syncSelectors();
          renderAll(true, "Coach: Style " + s.name);

        } else if (atype === "apply_role") {
          const player = state.players.find(p => p.id === action.playerId);
          if (!player) throw new Error("Player not found");
          player.role = action.role;
          const roleObj = TL.ROLES[player.role];
          if (roleObj && roleObj.duties && !roleObj.duties.includes(player.duty)) {
            player.duty = roleObj.duties[0];
          }
          state.selectedPlayerId = player.id;
          state.styleId = "custom";
          syncSelectors();
          renderAll(true, "Coach: #" + player.num + " role changed");

        } else if (atype === "apply_duty") {
          const player = state.players.find(p => p.id === action.playerId);
          if (!player) throw new Error("Player not found");
          player.duty = action.duty;
          state.selectedPlayerId = player.id;
          state.styleId = "custom";
          syncSelectors();
          renderAll(true, "Coach: #" + player.num + " duty changed");

        } else if (atype === "apply_instruction") {
          Object.assign(state.instructions, { [action.key]: action.value });
          state.styleId = "custom";
          syncSelectors();
          renderAll(true, "Coach: " + action.key + " = " + action.value);
        }

        coachState.lastApplyBatch.push({ type: atype, action, timestamp: Date.now() });
        if (coachState.lastApplyBatch.length > 10) coachState.lastApplyBatch.shift();

        showDeltaToast("Coach change applied", null, null);
        return true;

      } catch (e) {
        showDeltaToast("Failed to apply coach action", null, null);
        return false;
      }
    }

    function coachApplyBatch(actionGroups) {
      pushHistory();

      const formationActions = actionGroups.apply_formation || [];
      const styleActions = actionGroups.apply_style || [];
      const roleActions = actionGroups.apply_role || [];
      const dutyActions = actionGroups.apply_duty || [];
      const instructionActions = actionGroups.apply_instruction || [];

      try {
        formationActions.forEach(action => {
          const f = TL.getFormationById(action.formationId);
          if (f) {
            state.formationId = f.id;
            state.customShape = null;
            state.players = deepClone(f.players);
            state.selectedPlayerId = 6;
            if (f.defaultStyle && TL.TACTICAL_STYLES[f.defaultStyle]) {
              state.styleId = f.defaultStyle;
              state.instructions = deepClone(TL.TACTICAL_STYLES[f.defaultStyle].instructions);
            }
          }
        });

        styleActions.forEach(action => {
          const s = TL.TACTICAL_STYLES[action.styleId];
          if (s) {
            state.styleId = s.id;
            state.instructions = deepClone(s.instructions);
          }
        });

        roleActions.forEach(action => {
          const player = state.players.find(p => p.id === action.playerId);
          if (player) {
            player.role = action.role;
            const roleObj = TL.ROLES[player.role];
            if (roleObj && roleObj.duties && !roleObj.duties.includes(player.duty)) {
              player.duty = roleObj.duties[0];
            }
          }
        });

        dutyActions.forEach(action => {
          const player = state.players.find(p => p.id === action.playerId);
          if (player) {
            const roleObj = TL.ROLES[player.role];
            if (!roleObj || !roleObj.duties || roleObj.duties.includes(action.duty)) {
              player.duty = action.duty;
            }
          }
        });

        instructionActions.forEach(action => {
          Object.assign(state.instructions, { [action.key]: action.value });
          state.styleId = "custom";
        });

        syncSelectors();
        state.selectedPlayerId = 6;

        const allActions = [...formationActions, ...styleActions, ...roleActions, ...dutyActions, ...instructionActions];
        coachState.lastApplyBatch.push({ type: "batch", actions: allActions, timestamp: Date.now() });
        if (coachState.lastApplyBatch.length > 10) coachState.lastApplyBatch.shift();

        renderAll(true, "Coach: Applied all changes");
        showDeltaToast("Coach: Applied all changes", null, null);

      } catch (e) {
        showDeltaToast("Failed to apply coach batch", null, null);
      }
    }

    function undoCoachApply() {
      if (!coachState.lastApplyBatch.length) {
        showDeltaToast("No coach changes to undo", null, null);
        return;
      }

      const batch = coachState.lastApplyBatch.pop();
      undo();

      if (batch.type === "batch") {
        showDeltaToast("Undid coach changes", null, null);
      } else {
        showDeltaToast("Undid coach change", null, null);
      }

      const cardsContainer = $("coachCardsContainer");
      if (cardsContainer && !cardsContainer.classList.contains("hidden")) {
        cardsContainer.classList.add("hidden");
      }

      renderAll(false);
    }

    function coach_formatTacticState() {
      return {
        formationId: state.formationId,
        styleId: state.styleId,
        players: state.players.map(p => ({
          id: p.id,
          pos: p.pos,
          role: p.role,
          duty: p.duty
        })),
        instructions: { ...state.instructions },
        oppFormationId: state.oppFormationId,
        oppStyleId: state.oppStyleId
      };
    }

    function addCoachMessage(role, html, scrollToBottom) {
      const messagesEl = $("coachMessages");
      const msgDiv = document.createElement("div");
      msgDiv.className = "coach-message " + role;
      msgDiv.innerHTML = html;
      messagesEl.appendChild(msgDiv);
      if (scrollToBottom) {
        messagesEl.scrollTop = messagesEl.scrollHeight - messagesEl.clientHeight;
      }
    }

    function coach_mockResponse(question, tacticState) {
      const actions = [];
      const lowerQ = question.toLowerCase().trim();

      function pushAction(type, opts) {
        const action = { type };
        Object.assign(action, opts || {});
        const val = validateAction(action);
        if (val.valid) {
          actions.push(action);
        }
      }

      // Check if a preset exists for this question
      const preset = window.Touchline.findPresetByName(question);
      if (preset) {
        // Apply formation from preset
        if (tacticState.formationId !== preset.formationId) {
          pushAction("apply_formation", { formationId: preset.formationId });
        }
        // Apply style from preset
        if (tacticState.styleId !== preset.styleId) {
          pushAction("apply_style", { styleId: preset.styleId });
        }
        // Apply roles from preset (compare against target formation players if changing formation)
        const targetFormation = TL.getFormationById(preset.formationId);
        const baselinePlayers = (tacticState.formationId !== preset.formationId && targetFormation)
          ? targetFormation.players
          : state.players;
        preset.players.forEach(p => {
          const currentPlayer = baselinePlayers.find(pl => pl.id === p.id);
          if (currentPlayer && (currentPlayer.role !== p.role || currentPlayer.duty !== p.duty)) {
            if (currentPlayer.role !== p.role) {
              pushAction("apply_role", { playerId: p.id, role: p.role });
            }
            if (currentPlayer.duty !== p.duty) {
              pushAction("apply_duty", { playerId: p.id, duty: p.duty });
            }
          }
        });
        // Apply instructions from preset
        Object.keys(preset.instructions).forEach(key => {
          if (state.instructions[key] !== preset.instructions[key]) {
            pushAction("apply_instruction", { key, value: preset.instructions[key] });
          }
        });

        // Show sources
        if (preset.sources && preset.sources.length > 0) {
          const sourcesHtml = preset.sources.map(s =>
            "<a href=\"" + s.url + "\" target=\"_blank\" style=\"color:var(--cyan);text-decoration:underline;\">" + (s.title || "Source") + "</a>" +
            (s.date ? " (" + s.date + ")" : "")
          ).join(" · ");
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p><strong>" + preset.name + "</strong></p><p style=\"font-size:11px;color:var(--text-secondary);\">Sources: " + sourcesHtml + "</p></div>", true);
        }

        if (actions.length > 0) {
          return actions;
        }
        // If no actions needed (already matches), still show info
        if (preset.notes) {
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>" + preset.notes + "</p></div>", true);
        }
      }

      if (lowerQ.includes("guardiola") || lowerQ.includes("man city") || lowerQ.includes("2023 treble")) {
        if (tacticState.formationId !== "3-2-4-1") {
          pushAction("apply_formation", { formationId: "3-2-4-1" });
        }
        if (!tacticState.styleId || !["verticalTiki", "possessionGame"].includes(tacticState.styleId)) {
          pushAction("apply_style", { styleId: "verticalTiki" });
        }
        addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Suggested: 3-2-4-1 formation with Vertical Tiki-Taka style. Stones steps into midfield as BPD, Haaland as Target Forward.</p></div>", true);
        return actions.length > 0 ? actions : suggestGeneralTactics(question, tacticState);
      }

      if (lowerQ.includes("france 2026") || lowerQ.includes("facing france")) {
        const frPreset = window.Touchline.findPresetByName("france 2026");
        if (frPreset) {
          // Set opponent formation/style for matchup analysis
          if (tacticState.oppFormationId !== "4-2-3-1") {
            pushAction("apply_instruction", { key: "mentality", value: 4 });
          }
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p><strong>" + frPreset.name + "</strong></p><p style=\"font-size:11px;color:var(--text-secondary);\">Sources: " + (frPreset.sources || []).map(s => "<a href=\"" + s.url + "\" target=\"_blank\" style=\"color:var(--cyan);text-decoration:underline;\">" + (s.title || "Source") + "</a>").join(" · ") + "</p></div>", true);
          if (frPreset.notes) {
            addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>" + frPreset.notes + "</p></div>", true);
          }
        } else {
          pushAction("apply_style", { styleId: "control" });
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Facing France 2026: Suggest control possession style to neutralize their attack. Weaknesses: counter-attacks through midfield.</p></div>", true);
        }
        return actions.length > 0 ? actions : suggestGeneralTactics(question, tacticState);
      }

      if (lowerQ.includes("wingers") && lowerQ.includes("isolated")) {
        pushAction("apply_instruction", { key: "width", value: 4 });
        pushAction("apply_instruction", { key: "focusFlanks", value: true });
        pushAction("apply_style", { styleId: "wingPlay" });
        addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Your wingers are isolated: Suggest wider width (4), focus on flanks, and Wing Play style for better full-back support and crossing.</p></div>", true);
        return actions.length > 0 ? actions : suggestGeneralTactics(question, tacticState);
      }

      if (lowerQ.includes("counter") || lowerQ.includes("counter-attack")) {
        pushAction("apply_style", { styleId: "counter" });
        pushAction("apply_instruction", { key: "counterPress", value: true });
        addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Suggest Fluid Counter-Attack style with counter-press enabled.</p></div>", true);
        return actions.length > 0 ? actions : suggestGeneralTactics(question, tacticState);
      }

      if (lowerQ.includes("4-3-3") || lowerQ.includes("4-2-4") || lowerQ.includes("4-1-4-1")) {
        if (tacticState.formationId !== "4-3-3-dm") {
          pushAction("apply_formation", { formationId: "4-3-3-dm" });
        }
        if (!tacticState.styleId || tacticState.styleId === "custom") {
          pushAction("apply_style", { styleId: "gegenpress" });
        }
        addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Suggest 4-3-3 DM Wide with Gegenpress - the modern positional play standard with high engagement.</p></div>", true);
        return actions.length > 0 ? actions : suggestGeneralTactics(question, tacticState);
      }

      return suggestGeneralTactics(question, tacticState);
    }

    function suggestGeneralTactics(question, tacticState) {
      const actions = [];
      function pushAction(type, opts) {
        const action = { type };
        Object.assign(action, opts || {});
        const val = validateAction(action);
        if (val.valid) actions.push(action);
      }

      if (/balance|structure/.test(question)) {
        pushAction("apply_style", { styleId: "control" });
      }
      if (/defend|defensive/.test(question)) {
        pushAction("apply_style", { styleId: "catenaccio" });
        pushAction("apply_instruction", { key: "engageLine", value: 0 });
        pushAction("apply_instruction", { key: "defLine", value: 1 });
      }
      if (/possession|control/.test(question)) {
        pushAction("apply_style", { styleId: "possessionGame" });
        pushAction("apply_instruction", { key: "width", value: 3 });
        pushAction("apply_instruction", { key: "playOut", value: true });
      }
      if (/press|high/.test(question)) {
        pushAction("apply_style", { styleId: "gegenpress" });
        pushAction("apply_instruction", { key: "engageLine", value: 2 });
        pushAction("apply_instruction", { key: "pressing", value: 5 });
      }
      if (/attack|score/.test(question)) {
        pushAction("apply_style", { styleId: "wingPlay" });
        pushAction("apply_instruction", { key: "width", value: 5 });
        pushAction("apply_instruction", { key: "tempo", value: 5 });
      }

      return actions.length > 0 ? actions : [];
    }

    const WORKER_URL = "https://touchline-coach.kimmitambo.workers.dev";

    function removeThinkingBubbles() {
      const messagesEl = $("coachMessages");
      if (!messagesEl) return;
      messagesEl.querySelectorAll(".coach-bubble.thinking").forEach(bubble => {
        const msg = bubble.closest(".coach-message");
        if (msg) msg.remove();
      });
    }

    function isGreeting(text) {
      return /^(hi|hey|hello|yo|sup|hiya|good\s+(morning|afternoon|evening))(\s+(coach|there|mate|boss))?[!.,?]*$/i.test(text.trim());
    }

    function coach_sendToCoach(question) {
      addCoachMessage("user", "<div class=\"coach-bubble user\"><p>" + escapeHtml(question) + "</p></div>", true);
      addCoachMessage("assistant", "<div class=\"coach-bubble assistant thinking\"><p>Coach is thinking...</p></div>", true);

      const tacticState = coach_formatTacticState();
      const providerSelect = $("coachProviderSelect");
      const provider = providerSelect ? providerSelect.value : "auto";

      fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, tacticState, provider })
      })
      .then(async res => {
        if (!res.ok) {
          const detail = await res.text().catch(() => "");
          throw new Error("Worker returned HTTP " + res.status + (detail ? ": " + detail.slice(0, 200) : ""));
        }
        return res.json();
      })
      .then(data => {
        removeThinkingBubbles();

        const hasMessage = !!(data.message && data.message.trim());
        if (hasMessage) {
          const providerTag = data.provider ? "<span class=\"coach-provider-tag\">via " + escapeHtml(data.provider) + "</span>" : "";
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>" + escapeHtml(data.message) + "</p>" + providerTag + "</div>", true);
        }

        if (data.sources && data.sources.length > 0) {
          const sourcesHtml = data.sources.map(s =>
            "<a href=\"" + escapeHtml(s.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:var(--cyan);text-decoration:underline;\">" + escapeHtml(s.title || "Source") + "</a>" +
            (s.published_date ? " (" + escapeHtml(s.published_date) + ")" : "")
          ).join(" · ");
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p style=\"font-size:11px;color:var(--text-secondary);\">Sources: " + sourcesHtml + "</p></div>", true);
        }

        if (data.actions && data.actions.length > 0) {
          renderCoachCards(data.actions, question);
        } else if (!hasMessage) {
          const mockActions = coach_mockResponse(question, tacticState);
          if (mockActions.length > 0) {
            renderCoachCards(mockActions, question);
          } else if (isGreeting(question)) {
            addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Hey! Ready to work on your tactic. Ask me about a team or manager's setup, an opponent matchup, or tweaks like \"wingers isolated\" or \"high press\".</p></div>", true);
          } else {
            addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>I'm not sure how to help with that specific request. Try asking about a famous team's tactics, opponent analysis, or common tactical issues like 'wingers isolated'.</p></div>", true);
          }
        }
      })
      .catch(err => {
        console.warn("[Touchline Coach] Live worker unavailable, using offline fallback:", err?.message || err);
        removeThinkingBubbles();

        if (isGreeting(question)) {
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Hey! I'm running in offline fallback mode right now (the live AI/search worker returned an error — check the Console for details). I can still suggest built-in presets like Guardiola, France 2026, high press, or wingers isolated.</p></div>", true);
          return;
        }

        const mockActions = coach_mockResponse(question, tacticState);
        if (mockActions.length > 0) {
          renderCoachCards(mockActions, question);
        } else {
          addCoachMessage("assistant", "<div class=\"coach-bubble assistant\"><p>Live AI &amp; web search couldn't be reached right now (check Console for the worker error). Redeploy the worker to enable live tactics search, or try built-in topics like \"guardiola\", \"france 2026\", \"high press\", or \"wingers isolated\".</p></div>", true);
        }
      });
    }

    function renderCoachCards(actions, question) {
      const cardsContainer = $("coachCardsContainer");
      if (!cardsContainer) return;

      cardsContainer.classList.remove("hidden");
      cardsContainer.innerHTML = "";

      const actionGroups = {};
      actions.forEach(action => {
        const type = action.type;
        if (!actionGroups[type]) actionGroups[type] = [];
        actionGroups[type].push(action);
      });

      if (actionGroups.apply_formation) {
        actionGroups.apply_formation.forEach(action => {
          const card = document.createElement("div");
          card.className = "coach-card reason";
          card.innerHTML = "<div style=\"flex:1;\"><p style=\"margin:0;font-size:13px;color:var(--text-primary);\">Apply " + action.formationId + " formation</p><p style=\"margin:4px 0 0;font-size:12px;color:var(--text-secondary);\">Change to " + action.formationId.replace(/-/g, " ") + "</p></div><button class=\"coach-card-btn\">Apply</button>";
          card.querySelector(".coach-card-btn").addEventListener("click", () => {
            applyCoachAction({ type: "apply_formation", formationId: action.formationId });
            cardsContainer.classList.add("hidden");
          });
          cardsContainer.appendChild(card);
        });
      }

      if (actionGroups.apply_style) {
        actionGroups.apply_style.forEach(action => {
          const card = document.createElement("div");
          card.className = "coach-card reason";
          card.innerHTML = "<div style=\"flex:1;\"><p style=\"margin:0;font-size:13px;color:var(--text-primary);\">Apply " + action.styleId + " style</p><p style=\"margin:4px 0 0;font-size:12px;color:var(--text-secondary);\">" + (TL.TACTICAL_STYLES[action.styleId]?.name || action.styleId) + "</p></div><button class=\"coach-card-btn\">Apply</button>";
          card.querySelector(".coach-card-btn").addEventListener("click", () => {
            applyCoachAction({ type: "apply_style", styleId: action.styleId });
            cardsContainer.classList.add("hidden");
          });
          cardsContainer.appendChild(card);
        });
      }

      if (actionGroups.apply_role) {
        actionGroups.apply_role.forEach(action => {
          const player = state.players.find(p => p.id === action.playerId);
          const card = document.createElement("div");
          card.className = "coach-card reason";
          card.innerHTML = "<div style=\"flex:1;\"><p style=\"margin:0;font-size:13px;color:var(--text-primary);\">Change #" + action.playerId + " role to " + action.role + "</p><p style=\"margin:4px 0 0;font-size:12px;color:var(--text-secondary);\">" + (player ? player.pos : "?") + " position</p></div><button class=\"coach-card-btn\">Apply</button>";
          card.querySelector(".coach-card-btn").addEventListener("click", () => {
            applyCoachAction({ type: "apply_role", playerId: action.playerId, role: action.role });
            cardsContainer.classList.add("hidden");
          });
          cardsContainer.appendChild(card);
        });
      }

      if (actionGroups.apply_duty) {
        actionGroups.apply_duty.forEach(action => {
          const player = state.players.find(p => p.id === action.playerId);
          const card = document.createElement("div");
          card.className = "coach-card reason";
          card.innerHTML = "<div style=\"flex:1;\"><p style=\"margin:0;font-size:13px;color:var(--text-primary);\">Change #" + action.playerId + " duty to " + action.duty + "</p><p style=\"margin:4px 0 0;font-size:12px;color:var(--text-secondary);\">" + (player ? player.pos : "?") + " position</p></div><button class=\"coach-card-btn\">Apply</button>";
          card.querySelector(".coach-card-btn").addEventListener("click", () => {
            applyCoachAction({ type: "apply_duty", playerId: action.playerId, duty: action.duty });
            cardsContainer.classList.add("hidden");
          });
          cardsContainer.appendChild(card);
        });
      }

      if (actionGroups.apply_instruction) {
        actionGroups.apply_instruction.forEach(action => {
          const keyLabel = { width: "Attacking Width", directness: "Passing Directness", tempo: "Tempo", engageLine: "Engagement Line", defLine: "Defensive Line", pressing: "Trigger Press", gkDist: "GK Distribution", mentality: "Mentality" }[action.key] || action.key;
          const card = document.createElement("div");
          card.className = "coach-card reason";
          card.innerHTML = "<div style=\"flex:1;\"><p style=\"margin:0;font-size:13px;color:var(--text-primary);\">" + keyLabel + ": " + action.value + "</p><p style=\"margin:4px 0 0;font-size:12px;color:var(--text-secondary);\">Range: " + (INSTRUCTION_VALIDATION[action.key] ? INSTRUCTION_VALIDATION[action.key].min + "-" + INSTRUCTION_VALIDATION[action.key].max : "") + "</p></div><button class=\"coach-card-btn\">Apply</button>";
          card.querySelector(".coach-card-btn").addEventListener("click", () => {
            applyCoachAction({ type: "apply_instruction", key: action.key, value: action.value });
            cardsContainer.classList.add("hidden");
          });
          cardsContainer.appendChild(card);
        });
      }

      if (Object.keys(actionGroups).length > 1) {
        const allCard = document.createElement("div");
        allCard.className = "coach-card";
        allCard.innerHTML = "<div style=\"flex:1;width:100%;background:var(--emerald);color:#06210f;padding:8px 10px;border-radius:6px 6px 0 0;\"><p style=\"margin:0;font-size:13px;font-weight:800;\">Apply All</p><p style=\"margin:2px 0 0;font-size:11px;opacity:0.85;\">Apply all changes (formation first, then style, roles, duties, instructions)</p></div><div style=\"width:100%;background:var(--bg-card);padding:8px 10px;border-radius:0 0 6px 6px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;\"><p style=\"margin:0;font-size:11.5px;color:var(--text-secondary);\">Order: Formation → Style → Roles → Duties → Instructions</p><div style=\"display:flex;gap:6px;\"><button class=\"coach-card-btn\" id=\"coachApplyAllBtn\">Confirm Apply All</button><button class=\"coach-card-btn secondary\" id=\"coachCancelAllBtn\">Cancel</button></div></div>";

        cardsContainer.appendChild(allCard);

        const applyAllBtn = allCard.querySelector("#coachApplyAllBtn");
        applyAllBtn.addEventListener("click", () => {
          coachApplyBatch(actionGroups);
          cardsContainer.classList.add("hidden");
        });

        const cancelAllBtn = allCard.querySelector("#coachCancelAllBtn");
        cancelAllBtn.addEventListener("click", () => {
          cardsContainer.classList.add("hidden");
        });
      }

      setTimeout(() => {
        cardsContainer.scrollTop = cardsContainer.scrollHeight - cardsContainer.clientHeight;
      }, 100);
    }

    function handleCoachUndo() {
      undoCoachApply();
      const cardsContainer = $("coachCardsContainer");
      if (cardsContainer && !cardsContainer.classList.contains("hidden")) {
        cardsContainer.classList.add("hidden");
      }
    }

    function bindCoachEvents() {
      const coachPanel = $("coachPanel");
      const coachOpenBtn = $("coachOpenBtn");

      const setCoachOpen = (open) => {
        if (!coachPanel) return;
        coachPanel.classList.toggle("is-open", open);
        coachPanel.setAttribute("aria-hidden", String(!open));
        if (coachOpenBtn) {
          coachOpenBtn.classList.toggle("active-compare", open);
          coachOpenBtn.setAttribute("aria-expanded", String(open));
        }
        if (open) {
          setTimeout(() => $("coachInput")?.focus(), 180);
        }
      };

      if (coachOpenBtn) {
        coachOpenBtn.setAttribute("aria-expanded", "false");
        coachOpenBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          setCoachOpen(!coachPanel?.classList.contains("is-open"));
        });
      }

      const providerSelect = $("coachProviderSelect");
      if (providerSelect) {
        try {
          const saved = localStorage.getItem("touchline.coachProvider");
          if (saved && ["auto", "gemini", "groq", "nvidia"].includes(saved)) {
            providerSelect.value = saved;
          }
        } catch (_) {}
        providerSelect.addEventListener("change", () => {
          try { localStorage.setItem("touchline.coachProvider", providerSelect.value); } catch (_) {}
        });
      }

      const coachClose = $("coachCloseBtn");
      if (coachClose) {
        coachClose.addEventListener("click", () => setCoachOpen(false));
      }

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && coachPanel?.classList.contains("is-open")) {
          setCoachOpen(false);
        }
      });

      const coachSend = $("coachSendBtn");
      if (coachSend) {
        coachSend.addEventListener("click", () => {
          const input = $("coachInput");
          const question = input.value.trim();
          if (question) {
            coach_sendToCoach(question);
            input.value = "";
          }
        });
      }

      const coachInput = $("coachInput");
      if (coachInput) {
        coachInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            coachSend.dispatchEvent(new MouseEvent("click"));
          }
        });
      }

      document.addEventListener("click", (e) => {
        const cardsContainer = $("coachCardsContainer");
        if (cardsContainer && !cardsContainer.classList.contains("hidden") && !e.target.closest("#coachPanel") && !e.target.closest("#coachOpenBtn")) {
          cardsContainer.classList.add("hidden");
        }
      });
    }

    bindCoachEvents();
  })();

  // Boot
  initSelectors();
  renderGameStates();
  initSketchDrawing();
  TL.PitchView3D.init(el.pitch3dCanvas, { onSelectPlayer: handle3DPlayerSelected });
  TL.FormationLab.init({ onApply: applyCustomFormation });
  bindEvents();
  renderAll(false);
})();
