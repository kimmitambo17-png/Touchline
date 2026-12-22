/* =====================================================================
   TOUCHLINE — 3D Team Model
   A dependency-free perspective renderer for both teams. The pitch is
   projected from real 3D world coordinates, while player markers stay
   upright as billboards and can be orbited / zoomed with the pointer.
   ===================================================================== */
window.Touchline = window.Touchline || {};

(function () {
  const TL = window.Touchline;

  const HALF_W = 34;       // metres
  const HALF_L = 52.5;
  const BILLBOARD_H = 8.5; // stylised marker height in world units
  const DEFAULT_VIEW = { yaw: -0.34, elevation: 0.72, zoom: 1.08 };

  const view = {
    canvas: null,
    ctx: null,
    W: 0,
    H: 0,
    dpr: 1,
    yaw: DEFAULT_VIEW.yaw,
    elevation: DEFAULT_VIEW.elevation,
    zoom: DEFAULT_VIEW.zoom,
    data: null,
    hits: [],
    dragging: null,
    handlers: { onSelectPlayer: null },
    raf: 0
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vCross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const vNorm = (a) => {
    const len = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / len, a[1] / len, a[2] / len];
  };

  const toWorld = (x, y, h = 0) => [
    ((x - 50) / 100) * (HALF_W * 2),
    h,
    ((y - 50) / 100) * (HALF_L * 2)
  ];

  // -------------------------------------------------------------------
  // Camera: spherical orbit around the centre spot with an auto-fit.
  // -------------------------------------------------------------------
  function makeCamera(W, H) {
    const D = 158;
    const cosE = Math.cos(view.elevation);
    const C = [
      D * Math.sin(view.yaw) * cosE,
      D * Math.sin(view.elevation),
      D * Math.cos(view.yaw) * cosE
    ];
    const forward = vNorm([-C[0], -C[1], -C[2]]);
    const right = vNorm(vCross(forward, [0, 1, 0]));
    const up = vCross(right, forward);

    const raw = (p) => {
      const q = vSub(p, C);
      const z = vDot(q, forward);
      return { u: vDot(q, right) / z, v: vDot(q, up) / z, z };
    };

    // Fit the grass rectangle, with room for goals and marker height.
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const x of [-HALF_W - 2, HALF_W + 2]) {
      for (const z of [-HALF_L - 2, HALF_L + 2]) {
        for (const y of [0, 5]) {
          const p = raw([x, y, z]);
          minU = Math.min(minU, p.u); maxU = Math.max(maxU, p.u);
          minV = Math.min(minV, p.v); maxV = Math.max(maxV, p.v);
        }
      }
    }

    const marginX = W * 0.085;
    const marginTop = H * 0.11;
    const marginBottom = H * 0.14;
    const scale = Math.min(
      (W - marginX * 2) / (maxU - minU),
      (H - marginTop - marginBottom) / (maxV - minV)
    ) * view.zoom;

    const centerU = (minU + maxU) / 2;
    const centerV = (minV + maxV) / 2;
    const targetY = marginTop + (H - marginTop - marginBottom) / 2;

    return (p) => {
      const rawP = raw(p);
      return {
        x: W / 2 + (rawP.u - centerU) * scale,
        y: targetY - (rawP.v - centerV) * scale,
        z: rawP.z
      };
    };
  }

  // -------------------------------------------------------------------
  // Pitch geometry helpers
  // -------------------------------------------------------------------
  function line(ctx, a, b, stroke, width = 1.4) {
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function poly(ctx, pts, fill, stroke, width) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1; ctx.stroke(); }
  }

  function rectWorld(project, x1, z1, x2, z2, h) {
    return [
      project([x1, h, z1]), project([x2, h, z1]),
      project([x2, h, z2]), project([x1, h, z2])
    ];
  }

  function circleWorld(project, cx, cz, radius, h, segments = 64) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(project([cx + Math.cos(a) * radius, h, cz + Math.sin(a) * radius]));
    }
    return pts;
  }

  function drawBackground(ctx, W, H) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#14243b");
    bg.addColorStop(0.48, "#0c1522");
    bg.addColorStop(1, "#060a11");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.5, H * 0.44, 0, W * 0.5, H * 0.44, H * 0.75);
    glow.addColorStop(0, "rgba(34, 197, 94, 0.14)");
    glow.addColorStop(0.45, "rgba(56, 189, 248, 0.045)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  function drawPitch(ctx, camera, W, H) {
    // Ground slab / shadow beneath the playing surface.
    const slab = rectWorld(camera, -HALF_W - 3.3, -HALF_L - 3.3, HALF_W + 3.3, HALF_L + 3.3, -0.9);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 15;
    poly(ctx, slab, "#0a1c12", "rgba(75, 115, 94, 0.38)", 1.2);
    ctx.restore();

    // Grass bands. Draw from the far end toward the camera.
    const bands = 15;
    const bandLen = (HALF_L * 2) / bands;
    for (let i = 0; i < bands; i++) {
      const z1 = -HALF_L + i * bandLen;
      const z2 = z1 + bandLen;
      const quad = rectWorld(camera, -HALF_W, z1, HALF_W, z2, 0);
      const shade = i % 2 === 0 ? "#1d5c37" : "#184f2d";
      poly(ctx, quad, shade);
    }

    // Add a subtle light falloff across the turf.
    const fieldCenter = camera([0, 0, 0]);
    const turfLight = ctx.createRadialGradient(
      fieldCenter.x, fieldCenter.y, 0,
      fieldCenter.x, fieldCenter.y, Math.max(W, H) * 0.55
    );
    turfLight.addColorStop(0, "rgba(255,255,255,0.06)");
    turfLight.addColorStop(1, "rgba(0,0,0,0.24)");
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = turfLight;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const white = "rgba(255,255,255,0.48)";
    const faint = "rgba(255,255,255,0.32)";

    // Boundary, halfway line, centre circle.
    poly(ctx, rectWorld(camera, -HALF_W, -HALF_L, HALF_W, HALF_L, 0.02), null, white, 1.7);
    line(ctx, camera([-HALF_W, 0.02, 0]), camera([HALF_W, 0.02, 0]), white, 1.4);
    poly(ctx, circleWorld(camera, 0, 0, 9.15, 0.02), null, white, 1.4);
    poly(ctx, circleWorld(camera, 0, 0, 0.32, 0.02, 18), "rgba(255,255,255,0.55)");

    // Penalty areas, six-yard boxes and penalty spots at both ends.
    for (const end of [-1, 1]) {
      const goalLine = end * HALF_L;
      const boxEdge = end * (HALF_L - 16.5);
      const sixEdge = end * (HALF_L - 5.5);
      poly(ctx, rectWorld(camera, -20.16, Math.min(goalLine, boxEdge), 20.16, Math.max(goalLine, boxEdge), 0.02), null, white, 1.5);
      poly(ctx, rectWorld(camera, -9.16, Math.min(goalLine, sixEdge), 9.16, Math.max(goalLine, sixEdge), 0.02), null, faint, 1.25);
      poly(ctx, circleWorld(camera, 0, end * (HALF_L - 11), 0.28, 0.02, 16), "rgba(255,255,255,0.55)");
      // Penalty arc.
      const arc = [];
      const centerZ = end * (HALF_L - 11);
      const start = end === -1 ? 0.18 : Math.PI + 0.18;
      const finish = end === -1 ? Math.PI - 0.18 : Math.PI * 2 - 0.18;
      for (let i = 0; i <= 28; i++) {
        const a = start + (finish - start) * (i / 28);
        arc.push(camera([Math.cos(a) * 9.15, 0.02, centerZ + Math.sin(a) * 9.15 * (end === -1 ? 1 : 1)]));
      }
      poly(ctx, arc, null, faint, 1.15);
    }

    // Goals as simple 3D frames.
    for (const end of [-1, 1]) {
      const goalZ = end * HALF_L;
      const backZ = end * (HALF_L + 1.8);
      const h = 2.44;
      const halfGoal = 3.66;
      const back = "rgba(255,255,255,0.2)";
      // Netting panel.
      poly(ctx, [
        camera([-halfGoal, 0, goalZ]), camera([-halfGoal, h, goalZ]),
        camera([-halfGoal, h, backZ]), camera([-halfGoal, 0, backZ])
      ], "rgba(255,255,255,0.05)", back, 0.9);
      poly(ctx, [
        camera([halfGoal, 0, goalZ]), camera([halfGoal, h, goalZ]),
        camera([halfGoal, h, backZ]), camera([halfGoal, 0, backZ])
      ], "rgba(255,255,255,0.05)", back, 0.9);
      poly(ctx, [
        camera([-halfGoal, h, backZ]), camera([halfGoal, h, backZ]),
        camera([halfGoal, h, goalZ]), camera([-halfGoal, h, goalZ])
      ], "rgba(255,255,255,0.035)", back, 0.9);
      // Posts and crossbar.
      line(ctx, camera([-halfGoal, 0, goalZ]), camera([-halfGoal, h, goalZ]), "rgba(255,255,255,0.82)", 2.2);
      line(ctx, camera([halfGoal, 0, goalZ]), camera([halfGoal, h, goalZ]), "rgba(255,255,255,0.82)", 2.2);
      line(ctx, camera([-halfGoal, h, goalZ]), camera([halfGoal, h, goalZ]), "rgba(255,255,255,0.82)", 2.2);
    }

    // Direction labels on the turf.
    ctx.save();
    ctx.font = "800 9px Inter, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillText("ATTACKING DIRECTION ▲", W / 2, H * 0.075);
    ctx.restore();
  }

  // -------------------------------------------------------------------
  // Players
  // -------------------------------------------------------------------
  function drawLinks(ctx, camera, data) {
    if (!data.showLinks || !data.links || !data.own) return;
    const byId = new Map(data.own.map(p => [p.id, p]));
    ctx.save();
    ctx.lineCap = "round";
    for (const link of data.links) {
      const from = byId.get(link.from && link.from.id);
      const to = byId.get(link.to && link.to.id);
      if (!from || !to) continue;
      const a = camera(toWorld(from.x, from.y, 0.15));
      const b = camera(toWorld(to.x, to.y, 0.15));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.13 + (link.strength || 0.4) * 0.22).toFixed(2)})`;
      ctx.lineWidth = 1 + (link.strength || 0.4) * 1.1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function collectPlayers(camera, data) {
    const list = [];
    for (const p of data.own || []) {
      const ground = camera(toWorld(p.x, p.y, 0));
      list.push({ p, team: "own", ground, depth: ground.z, id: p.id });
    }
    if (data.oppVisible) {
      for (const p of data.opp || []) {
        const ground = camera(toWorld(p.x, p.y, 0));
        list.push({ p, team: "opp", ground, depth: ground.z, id: null });
      }
    }
    // Draw the opponent first, far to near, then our XI so the home side
    // always stays readable when the two shapes overlap.
    list.sort((a, b) => {
      if (a.team !== b.team) return a.team === "opp" ? -1 : 1;
      return b.depth - a.depth;
    });
    return list;
  }

  function drawPlayer(ctx, camera, entry, data) {
    const { p, team, ground } = entry;
    const top = camera(toWorld(p.x, p.y, BILLBOARD_H));
    const hPx = Math.max(8, ground.y - top.y);
    const baseR = clamp(hPx * 0.47, 12, 23);
    const near = clamp(1 - (entry.depth - 105) / 115, 0, 1);
    const r = baseR * (0.88 + near * 0.18);
    const cx = ground.x;
    const cy = ground.y - hPx * 0.58;

    const isOpp = team === "opp";
    const isGk = p.id === 1 || p.id === "opp-gk";
    const dutyColor = isOpp
      ? "#f87171"
      : isGk
        ? "#a78bfa"
        : (p.duty === "def" ? "#38bdf8" : p.duty === "att" ? "#f59e0b" : "#22c55e");
    const fillA = isOpp ? "#3a1a20" : isGk ? "#2c2050" : "#122a21";
    const fillB = isOpp ? "#1a0c10" : isGk ? "#130e24" : "#09130f";
    const selected = p.id === data.selectedId && !isOpp;

    // Soft ground shadow.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y + 1.5, r * 1.05, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.filter = "blur(2px)";
    ctx.fill();
    ctx.restore();

    // Board-game base disc.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y, r * 0.92, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = isOpp ? "rgba(80, 20, 27, 0.85)" : "rgba(12, 44, 30, 0.9)";
    ctx.fill();
    ctx.strokeStyle = isOpp ? "rgba(248, 113, 113, 0.65)" : "rgba(74, 222, 128, 0.55)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // Small stem that lifts the marker off the base.
    line(
      ctx,
      { x: ground.x, y: ground.y - r * 0.1 },
      { x: ground.x, y: cy + r * 0.8 },
      isOpp ? "rgba(248,113,113,0.35)" : "rgba(134,239,172,0.32)",
      1.4
    );

    // Selected halo.
    if (selected) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.17)";
      ctx.fill();
      ctx.shadowColor = "rgba(125, 211, 252, 0.9)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8, 18, 28, 0.85)";
      ctx.fill();
      ctx.restore();
    }

    // Shirt disc.
    const grad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r * 1.1);
    grad.addColorStop(0, fillA);
    grad.addColorStop(1, fillB);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = selected ? 2.8 : 2.2;
    ctx.strokeStyle = selected ? "#ffffff" : dutyColor;
    ctx.globalAlpha = isOpp ? 0.9 : 1;
    ctx.stroke();
    ctx.restore();

    // Number and position.
    ctx.save();
    ctx.globalAlpha = isOpp ? 0.9 : 1;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 ${Math.max(9, r * 0.78).toFixed(1)}px Inter, Segoe UI, sans-serif`;
    ctx.fillText(String(p.num ?? ""), cx, cy - r * 0.12);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `800 ${Math.max(6, r * 0.46).toFixed(1)}px Inter, Segoe UI, sans-serif`;
    ctx.fillText(p.pos || "", cx, cy + r * 0.48);
    ctx.restore();

    if (team === "own") {
      view.hits.push({ x: cx, y: cy, r: r + 3, id: p.id });
    }
  }

  function draw(data) {
    if (!view.canvas || !view.ctx) return;
    data = data || { own: [], opp: [], oppVisible: false, links: [], showLinks: false };
    const rect = view.canvas.getBoundingClientRect();
    const W = Math.round(rect.width);
    const H = Math.round(rect.height);
    if (!W || !H) return;
    view.W = W;
    view.H = H;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.dpr = dpr;
    const bw = Math.round(W * dpr);
    const bh = Math.round(H * dpr);
    if (view.canvas.width !== bw || view.canvas.height !== bh) {
      view.canvas.width = bw;
      view.canvas.height = bh;
    }

    const ctx = view.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    view.hits = [];

    drawBackground(ctx, W, H);
    const camera = makeCamera(W, H);
    drawPitch(ctx, camera, W, H);
    drawLinks(ctx, camera, data);
    const players = collectPlayers(camera, data);
    for (const entry of players) drawPlayer(ctx, camera, entry, data);

  }

  function scheduleDraw() {
    if (view.raf) return;
    view.raf = requestAnimationFrame(() => {
      view.raf = 0;
      draw(view.data);
    });
  }

  function render(data) {
    view.data = data;
    scheduleDraw();
  }

  function resize() {
    scheduleDraw();
  }

  function hitAt(clientX, clientY) {
    const rect = view.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best = null;
    let bestDist = Infinity;
    for (const hit of view.hits) {
      const d = Math.hypot(hit.x - x, hit.y - y);
      if (d <= hit.r && d < bestDist) {
        best = hit;
        bestDist = d;
      }
    }
    return best;
  }

  function resetView() {
    view.yaw = DEFAULT_VIEW.yaw;
    view.elevation = DEFAULT_VIEW.elevation;
    view.zoom = DEFAULT_VIEW.zoom;
    scheduleDraw();
  }

  function init(canvas, opts = {}) {
    view.canvas = canvas;
    view.ctx = canvas.getContext("2d");
    view.handlers = { onSelectPlayer: opts.onSelectPlayer || null };
    if (!view.canvas || !view.ctx) return;

    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      canvas.setPointerCapture?.(e.pointerId);
      view.dragging = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        yaw: view.yaw,
        elevation: view.elevation,
        moved: false
      };
      canvas.classList.add("is-dragging");
    });

    canvas.addEventListener("pointermove", (e) => {
      if (view.dragging) {
        const dx = e.clientX - view.dragging.startX;
        const dy = e.clientY - view.dragging.startY;
        if (Math.hypot(dx, dy) > 3) view.dragging.moved = true;
        if (view.dragging.moved) {
          const dir = view.invertDrag ? 1 : -1;
          view.yaw = view.dragging.yaw + dir * dx * 0.008;
          view.elevation = clamp(view.dragging.elevation + dy * 0.0035, 0.4, 1.16);
          scheduleDraw();
        }
      } else if (view.canvas) {
        const hit = hitAt(e.clientX, e.clientY);
        view.canvas.style.cursor = hit ? "pointer" : "grab";
      }
    });

    const endDrag = (e) => {
      if (!view.dragging) return;
      const wasClick = !view.dragging.moved;
      const pointerId = view.dragging.pointerId;
      view.dragging = null;
      canvas.classList.remove("is-dragging");
      try { canvas.releasePointerCapture?.(pointerId); } catch (_) {}
      if (wasClick) {
        const hit = hitAt(e.clientX, e.clientY);
        if (hit && view.handlers.onSelectPlayer) view.handlers.onSelectPlayer(hit.id);
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", () => {
      view.dragging = null;
      canvas.classList.remove("is-dragging");
    });
    canvas.addEventListener("pointerleave", () => {
      if (!view.dragging) canvas.style.cursor = "grab";
    });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * 0.0011), 0.78, 1.32);
      scheduleDraw();
    }, { passive: false });

    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    scheduleDraw();
  }

  function setInvertDrag(on) { view.invertDrag = !!on; }

  TL.PitchView3D = { init, render, resetView, setInvertDrag, getHits: () => view.hits.map(hit => ({ ...hit })) };
})();
