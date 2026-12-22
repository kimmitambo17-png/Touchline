import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9334;
const profile = path.join(os.tmpdir(), `touchline-verify2-${Date.now()}`);
const outDir = path.resolve(".verify-artifacts");
fs.mkdirSync(outDir, { recursive: true });

const proc = spawn(edge, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--window-size=1440,950", "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getTargets() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find(t => t.type === "page");
      if (page) return page;
    } catch (_) {}
    await sleep(200);
  }
  throw new Error("Edge DevTools target did not appear");
}

const target = await getTargets();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});

let nextId = 1;
const pending = new Map();
const errors = [];
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    errors.push(`EXCEPTION: ${d.text} ${d.exception?.description || ""}`);
  } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    errors.push(`CONSOLE: ${msg.params.args.map(a => a.value ?? a.description).join(" ")}`);
  }
});

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + " " + (result.exceptionDetails.exception?.description || ""));
  return result.result.value;
}

async function screenshot(name) {
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(path.join(outDir, name), Buffer.from(shot.data, "base64"));
}

async function setViewport(w, h) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
}

async function reload() {
  await send("Page.navigate", { url: "file:///C:/Users/kimmi/Documents/Touchline/index.html" });
  await sleep(1600);
}

const pageChecks = `(() => {
  const right = document.querySelector('.topbar-right').getBoundingClientRect();
  const style = document.getElementById('styleSelect').getBoundingClientRect();
  return {
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    topbarRightRight: Math.round(right.right),
    styleRight: Math.round(style.right),
    topbarRightWidth: Math.round(right.width),
    saveLabelVisible: getComputedStyle(document.querySelector('#saveBtn span')).display !== 'none',
    compareLabelVisible: getComputedStyle(document.querySelector('#snapshotBtn span')).display !== 'none'
  };
})()`;

await send("Page.enable");
await send("Runtime.enable");
await setViewport(1440, 950);
await reload();

console.log("initial-1440", await evaluate(`(() => ({
  formations: window.Touchline.FORMATIONS.length,
  options: document.querySelectorAll('#formationSelect option').length,
  groups: Array.from(document.querySelectorAll('#formationSelect optgroup')).map(g => g.label),
  selectedFormation: document.getElementById('formationSelect').selectedOptions[0].textContent,
  oppGhosts: document.querySelectorAll('#oppGhostLayer .opp-ghost').length,
  layout: ${pageChecks}
}))()`));
await screenshot("v2-01-2d-1440.png");

// Preset picker: load an extra formation, then open the Lab from the custom option.
await evaluate(`(() => {
  const select = document.getElementById('formationSelect');
  select.value = '3-2-1-4';
  select.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
await sleep(700);
console.log("extra-preset", await evaluate(`(() => ({
  badge: document.getElementById('detectedFormationBadge').textContent,
  selected: document.getElementById('formationSelect').selectedOptions[0].textContent,
  style: document.getElementById('styleSelect').selectedOptions[0].textContent,
  players: document.querySelectorAll('#playersLayer .player-node').length,
  ghost: document.querySelectorAll('#oppGhostLayer .opp-ghost').length
}))()`));
await screenshot("v2-02-extra-preset-2d.png");

await evaluate(`(() => {
  const select = document.getElementById('formationSelect');
  select.value = 'custom';
  select.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
await sleep(400);
console.log("custom-option-opens-lab", await evaluate(`(() => ({
  labOpen: !document.getElementById('formationLabModal').classList.contains('hidden'),
  selectRestored: document.getElementById('formationSelect').value
}))()`));
await evaluate(`document.getElementById('closeLabBtn').click()`);
await sleep(200);

// Build a custom shape in the Lab.
await evaluate(`document.getElementById('formationLabBtn').click()`);
await sleep(400);
await evaluate(`(() => {
  const set = (id, value) => {
    const el = document.getElementById(id);
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set('customFormationInput', '4-1-2-1-2');
  set('labWidth', '90');
  set('labSpread', '105');
  set('labShift', '-3');
  set('labTacticName', 'My Diamond Lab');
})()`);
await sleep(350);
await screenshot("v2-03-lab-custom.png");
await evaluate(`document.getElementById('labApplyBtn').click()`);
await sleep(700);
const applied = await evaluate(`(() => ({
  labHidden: document.getElementById('formationLabModal').classList.contains('hidden'),
  selectValue: document.getElementById('formationSelect').value,
  selectText: document.getElementById('formationSelect').selectedOptions[0].textContent,
  tacticName: document.getElementById('tacticNameInput').value,
  badge: document.getElementById('detectedFormationBadge').textContent,
  players: document.querySelectorAll('#playersLayer .player-node').length
}))()`);
console.log("custom-applied", applied);
await screenshot("v2-04-custom-applied-2d.png");

// Save, reload, then load the saved custom tactic back from the library.
await evaluate(`document.getElementById('saveBtn').click()`);
await sleep(350);
await reload();
await evaluate(`document.getElementById('libraryBtn').click()`);
await sleep(300);
console.log("library-after-reload", await evaluate(`(() => ({
  cards: Array.from(document.querySelectorAll('.lib-card .lib-name')).map(n => n.textContent),
  modalOpen: !document.getElementById('libraryModal').classList.contains('hidden')
}))()`));
await evaluate(`(() => {
  const card = Array.from(document.querySelectorAll('.lib-card')).find(c => c.querySelector('.lib-name').textContent === 'My Diamond Lab');
  card.querySelector('[data-load-id]').click();
})()`);
await sleep(800);
console.log("custom-reloaded-from-library", await evaluate(`(() => ({
  selectText: document.getElementById('formationSelect').selectedOptions[0].textContent,
  tacticName: document.getElementById('tacticNameInput').value,
  badge: document.getElementById('detectedFormationBadge').textContent,
  players: document.querySelectorAll('#playersLayer .player-node').length
}))()`));
await screenshot("v2-05-reloaded-custom-2d.png");

// 3D: view, phase response, orbit/zoom interaction and opponent toggle.
await evaluate(`document.querySelector('.view-btn[data-view="3d"]').click()`);
await sleep(900);
console.log("3d-view", await evaluate(`(() => ({
  visible: !document.getElementById('pitch3dStage').classList.contains('hidden'),
  ownMeta: document.getElementById('team3dOwnMeta').textContent,
  oppMeta: document.getElementById('team3dOppMeta').textContent,
  oppHidden: document.getElementById('team3dOpp').classList.contains('hidden'),
  canvas: [document.getElementById('pitch3dCanvas').width, document.getElementById('pitch3dCanvas').height]
}))()`));
await screenshot("v2-06-custom-3d.png");

const canvasBox = await evaluate(`(() => {
  const r = document.getElementById('pitch3dCanvas').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
})()`);

// Click another player token in the 3D model and verify the inspector follows.
const tokenHit = await evaluate(`(() => {
  const r = document.getElementById('pitch3dCanvas').getBoundingClientRect();
  const hits = window.Touchline.PitchView3D.getHits();
  const hit = hits.find(h => h.id !== 6);
  return { pageX: r.left + hit.x, pageY: r.top + hit.y, id: hit.id };
})()`);
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: tokenHit.pageX, y: tokenHit.pageY, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: tokenHit.pageX, y: tokenHit.pageY, button: "left", clickCount: 1 });
await sleep(350);
console.log("3d-token-click", { clicked: tokenHit.id, selectedBadge: await evaluate(`document.querySelector('.insp-badge span')?.textContent`) });

await send("Input.dispatchMouseEvent", { type: "mousePressed", x: canvasBox.x, y: canvasBox.y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: canvasBox.x + 90, y: canvasBox.y + 30, button: "left", buttons: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: canvasBox.x + 90, y: canvasBox.y + 30, button: "left", clickCount: 1 });
await sleep(350);
await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: canvasBox.x, y: canvasBox.y, deltaX: 0, deltaY: -160 });
await sleep(350);
await screenshot("v2-07-3d-orbited.png");
await evaluate(`document.getElementById('reset3dViewBtn').click()`);
await sleep(250);

await evaluate(`document.querySelector('.shape-btn[data-shape="attack"]').click()`);
await sleep(400);
console.log("3d-attack-phase", await evaluate(`(() => ({
  ownMeta: document.getElementById('team3dOwnMeta').textContent,
  oppMeta: document.getElementById('team3dOppMeta').textContent
}))()`));
await evaluate(`document.querySelector('.shape-btn[data-shape="base"]').click()`);
await sleep(250);
await evaluate(`document.getElementById('toggleOppGhostBtn').click()`);
await sleep(300);
console.log("opponent-off", await evaluate(`(() => ({
  oppHidden: document.getElementById('team3dOpp').classList.contains('hidden'),
  ghosts: document.querySelectorAll('#oppGhostLayer .opp-ghost').length,
  buttonActive: document.getElementById('toggleOppGhostBtn').classList.contains('active')
}))()`));
await evaluate(`document.getElementById('toggleOppGhostBtn').click()`);
await sleep(250);

// Responsive checks.
for (const [w, h] of [[1366, 768], [1280, 800], [1200, 800], [1024, 768]]) {
  await setViewport(w, h);
  await reload();
  const checks = await evaluate(`(() => ({
    layout: ${pageChecks},
    formationSelectWidth: Math.round(document.getElementById('formationSelect').getBoundingClientRect().width),
    styleSelectWidth: Math.round(document.getElementById('styleSelect').getBoundingClientRect().width)
  }))()`);
  console.log(`responsive-${w}`, checks);
  await screenshot(`v2-08-2d-${w}.png`);
  await evaluate(`document.querySelector('.view-btn[data-view="3d"]').click()`);
  await sleep(700);
  await screenshot(`v2-09-3d-${w}.png`);
}

console.log("errors", errors);

await send("Browser.close").catch(() => {});
ws.close();
await sleep(400);
try { proc.kill(); } catch (_) {}
await sleep(200);
try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
