/* =====================================================================
   TOUCHLINE — Formation Lab
   Live custom-shape builder: type any numeric formation, nudge width,
   line spread and block height, and see the XI update immediately.
   ===================================================================== */
window.Touchline = window.Touchline || {};

(function () {
  const TL = window.Touchline;
  const $ = (id) => document.getElementById(id);
  const PRESET_SHAPES = ["4-3-3", "4-1-2-1-2", "4-2-1-3", "3-2-4-1", "3-2-3-2", "3-5-1-1", "5-2-1-2", "4-1-3-1-1"];

  let els = null;
  let handlers = { onApply: null };
  let current = null;

  const DUTY_COLOR = { def: "#38bdf8", sup: "#22c55e", att: "#f59e0b" };

  function build() {
    const options = {
      width: Number(els.width.value) / 100,
      spread: Number(els.spread.value) / 100,
      shiftY: Number(els.shift.value)
    };
    const result = TL.buildCustomFormation(els.input.value, options);
    return { options, result };
  }

  function statLine(result) {
    const players = result.players;
    const duties = { def: 0, sup: 0, att: 0 };
    players.forEach(p => { if (duties[p.duty] != null) duties[p.duty] += 1; });
    return `
      <span><strong>${players.length}</strong> players</span>
      <span><strong>${result.lines.length}</strong> line bands</span>
      <span class="lab-stat-dot duty-def"></span><strong>${duties.def}</strong> def
      <span class="lab-stat-dot duty-sup"></span><strong>${duties.sup}</strong> sup
      <span class="lab-stat-dot duty-att"></span><strong>${duties.att}</strong> att
    `;
  }

  function renderPreview(players) {
    const W = 300, H = 420, pad = 13;
    const fw = W - pad * 2, fh = H - pad * 2;
    const px = (x) => pad + (x / 100) * fw;
    const py = (y) => pad + (y / 100) * fh;

    let html = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Live custom formation preview">
        <defs>
          <pattern id="labGrass" width="${fw}" height="52" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="${fw}" height="26" fill="#1b5a35" />
            <rect x="0" y="26" width="${fw}" height="26" fill="#164d2c" />
          </pattern>
          <radialGradient id="labVignette" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stop-color="#22c55e" stop-opacity="0.07" />
            <stop offset="100%" stop-color="#04110a" stop-opacity="0.36" />
          </radialGradient>
        </defs>
        <rect x="${pad}" y="${pad}" width="${fw}" height="${fh}" rx="5" fill="url(#labGrass)" />
        <rect x="${pad}" y="${pad}" width="${fw}" height="${fh}" rx="5" fill="url(#labVignette)" />
        <g fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2">
          <rect x="${pad}" y="${pad}" width="${fw}" height="${fh}" rx="2" />
          <line x1="${pad}" y1="${H / 2}" x2="${W - pad}" y2="${H / 2}" />
          <circle cx="${W / 2}" cy="${H / 2}" r="${(9.15 / 68) * fw}" />
          <circle cx="${W / 2}" cy="${H / 2}" r="2" fill="rgba(255,255,255,0.6)" />
          <rect x="${W / 2 - (40.32 / 68) * fw / 2}" y="${pad}" width="${(40.32 / 68) * fw}" height="${(16.5 / 105) * fh}" />
          <rect x="${W / 2 - (18.32 / 68) * fw / 2}" y="${pad}" width="${(18.32 / 68) * fw}" height="${(5.5 / 105) * fh}" />
          <rect x="${W / 2 - (40.32 / 68) * fw / 2}" y="${H - pad - (16.5 / 105) * fh}" width="${(40.32 / 68) * fw}" height="${(16.5 / 105) * fh}" />
          <rect x="${W / 2 - (18.32 / 68) * fw / 2}" y="${H - pad - (5.5 / 105) * fh}" width="${(18.32 / 68) * fw}" height="${(5.5 / 105) * fh}" />
          <circle cx="${W / 2}" cy="${pad + (11 / 105) * fh}" r="1.7" fill="rgba(255,255,255,0.55)" />
          <circle cx="${W / 2}" cy="${H - pad - (11 / 105) * fh}" r="1.7" fill="rgba(255,255,255,0.55)" />
          <rect x="${W / 2 - 22}" y="${pad - 6}" width="44" height="8" fill="rgba(255,255,255,0.07)" />
          <rect x="${W / 2 - 22}" y="${H - pad - 2}" width="44" height="8" fill="rgba(255,255,255,0.07)" />
        </g>
        <text x="${pad + 8}" y="${pad + 15}" fill="rgba(255,255,255,0.38)" font-size="7" font-weight="800" letter-spacing="1.2">ATTACK ▲</text>
        <text x="${pad + 8}" y="${H - pad - 7}" fill="rgba(255,255,255,0.38)" font-size="7" font-weight="800" letter-spacing="1.2">DEFENCE ▼</text>
    `;

    // Draw the back line first so front players sit on top if tokens overlap.
    const ordered = players.slice().sort((a, b) => b.y - a.y);
    for (const p of ordered) {
      const color = p.id === 1 ? "#a78bfa" : (DUTY_COLOR[p.duty] || "#94a3b8");
      const cx = px(p.x);
      const cy = py(p.y);
      const role = TL.ROLES[p.role];
      html += `
        <g>
          <title>#${p.num} ${p.pos} — ${role ? role.name : p.role}</title>
          <circle cx="${cx}" cy="${cy + 2}" r="13" fill="rgba(0,0,0,0.35)" />
          <circle cx="${cx}" cy="${cy}" r="12.5" fill="#0d1624" stroke="${color}" stroke-width="2.2" />
          <text x="${cx}" y="${cy - 1.4}" text-anchor="middle" fill="#f8fafc" font-size="9.2" font-weight="800">${p.num}</text>
          <text x="${cx}" y="${cy + 7.3}" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-size="5.9" font-weight="800" letter-spacing="0.25">${p.pos}</text>
        </g>
      `;
    }

    html += `</svg>`;
    els.preview.innerHTML = html;
  }

  function renderEmptyPreview() {
    els.preview.innerHTML = `
      <div class="lab-preview-empty">
        <span>Type a formation code that adds up to 10 outfield players.</span>
      </div>
    `;
  }

  function update() {
    const { options, result } = build();

    els.widthVal.textContent = `${Math.round(options.width * 100)}%`;
    els.spreadVal.textContent = `${Math.round(options.spread * 100)}%`;
    els.shiftVal.textContent = options.shiftY === 0
      ? "STANDARD"
      : options.shiftY > 0
        ? `DEEPER +${options.shiftY}`
        : `HIGHER ${Math.abs(options.shiftY)}`;

    current = result;
    if (result.error) {
      els.error.textContent = result.error;
      els.error.classList.remove("hidden");
      els.applyBtn.disabled = true;
      els.shapeBadge.textContent = "—";
      els.stats.innerHTML = `<span class="lab-error-inline">${result.error}</span>`;
      renderEmptyPreview();
      return;
    }

    els.error.classList.add("hidden");
    els.applyBtn.disabled = false;
    els.shapeBadge.textContent = result.name;
    els.stats.innerHTML = statLine(result);
    renderPreview(result.players);
  }

  function apply() {
    if (!current || current.error) return;
    const name = els.name.value.trim();
    if (handlers.onApply) {
      handlers.onApply({
        name: name || `Custom ${current.name}`,
        shape: current.name,
        players: current.players,
        options: build().options
      });
    }
    close();
    els.name.value = "";
  }

  function open() {
    els.modal.classList.remove("hidden");
    update();
    setTimeout(() => {
      els.input.focus();
      els.input.select();
    }, 30);
  }

  function close() {
    els.modal.classList.add("hidden");
  }

  function init(opts = {}) {
    handlers = { onApply: opts.onApply || null };
    els = {
      modal: $("formationLabModal"),
      input: $("customFormationInput"),
      error: $("labError"),
      applyBtn: $("labApplyBtn"),
      closeBtn: $("closeLabBtn"),
      presetChips: $("labPresetChips"),
      width: $("labWidth"),
      widthVal: $("labWidthVal"),
      spread: $("labSpread"),
      spreadVal: $("labSpreadVal"),
      shift: $("labShift"),
      shiftVal: $("labShiftVal"),
      name: $("labTacticName"),
      stats: $("labStats"),
      preview: $("labPreview"),
      shapeBadge: $("labShapeBadge")
    };
    if (!els.modal) return;

    els.presetChips.innerHTML = PRESET_SHAPES.map(shape =>
      `<button type="button" class="lab-chip" data-shape="${shape}">${shape}</button>`
    ).join("");

    els.input.addEventListener("input", update);
    els.width.addEventListener("input", update);
    els.spread.addEventListener("input", update);
    els.shift.addEventListener("input", update);
    els.applyBtn.addEventListener("click", apply);
    els.closeBtn.addEventListener("click", close);
    els.modal.addEventListener("click", (e) => {
      if (e.target === els.modal) close();
    });
    els.presetChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-shape]");
      if (!chip) return;
      els.input.value = chip.dataset.shape;
      update();
    });
    els.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !els.applyBtn.disabled) apply();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.modal.classList.contains("hidden")) close();
    });
  }

  TL.FormationLab = { init, open, close, update };
})();
