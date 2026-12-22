import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9333;
const profile = path.join(os.tmpdir(), `touchline-verify-${Date.now()}`);
const outDir = path.resolve(".verify-artifacts");
fs.mkdirSync(outDir, { recursive: true });

const proc = spawn(edge, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--window-size=1440,950",
  "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function getTargets() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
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
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text + " " + (result.exceptionDetails.exception?.description || ""));
  }
  return result.result.value;
}

async function screenshot(name) {
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(path.join(outDir, name), Buffer.from(shot.data, "base64"));
}

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 950, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "file:///C:/Users/kimmi/Documents/Touchline/index.html" });
await sleep(1800);

console.log("initial", await evaluate(`(() => ({
  title: document.title,
  formationCount: window.Touchline.FORMATIONS.length,
  formationOptions: document.querySelectorAll('#formationSelect option').length,
  badges: document.getElementById('detectedFormationBadge').textContent,
  players: document.querySelectorAll('#playersLayer .player-node').length,
  oppGhosts: document.querySelectorAll('#oppGhostLayer .opp-ghost').length,
  selected: document.getElementById('inspRoleSelect')?.value,
  labHidden: document.getElementById('formationLabModal').classList.contains('hidden'),
  view3dHidden: document.getElementById('pitch3dStage').classList.contains('hidden')
}))()`));
console.log("layout", await evaluate(`(() => {
  const rect = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }; };
  return {
    innerWidth: window.innerWidth,
    app: rect('app'),
    topbar: rect('app').width,
    left: rect('formationSelect'),
    labBtn: rect('formationLabBtn'),
    style: rect('styleSelect'),
    right: (() => { const r = document.querySelector('.topbar-right').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }; })(),
    save: rect('saveBtn'),
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth
  };
})()`));
await screenshot("01-2d-initial.png");

await evaluate(`document.querySelector('.view-btn[data-view="3d"]').click()`);
await sleep(1000);
console.log("3d", await evaluate(`(() => ({
  view3dVisible: !document.getElementById('pitch3dStage').classList.contains('hidden'),
  view2dHidden: document.getElementById('pitchStage').classList.contains('hidden'),
  ownMeta: document.getElementById('team3dOwnMeta').textContent,
  oppHidden: document.getElementById('team3dOpp').classList.contains('hidden'),
  canvas: { w: document.getElementById('pitch3dCanvas').width, h: document.getElementById('pitch3dCanvas').height }
}))()`));
await screenshot("02-3d-initial.png");

await evaluate(`document.getElementById('toggleOppGhostBtn').click()`);
await sleep(400);
await evaluate(`document.getElementById('toggleOppGhostBtn').click()`);
await sleep(400);

await evaluate(`document.querySelector('.view-btn[data-view="2d"]').click()`);
await sleep(300);
await evaluate(`document.getElementById('formationLabBtn').click()`);
await sleep(500);
console.log("lab-open", await evaluate(`(() => ({
  hidden: document.getElementById('formationLabModal').classList.contains('hidden'),
  previewSvg: !!document.querySelector('#labPreview svg'),
  stats: document.getElementById('labStats').textContent.trim().replace(/\\s+/g, ' '),
  shape: document.getElementById('labShapeBadge').textContent,
  widthLabel: document.getElementById('labWidthVal').textContent
}))()`));
await screenshot("03-lab-default.png");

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
await sleep(400);
console.log("lab-custom", await evaluate(`(() => ({
  shape: document.getElementById('labShapeBadge').textContent,
  stats: document.getElementById('labStats').textContent.trim().replace(/\\s+/g, ' '),
  widthLabel: document.getElementById('labWidthVal').textContent,
  spreadLabel: document.getElementById('labSpreadVal').textContent,
  shiftLabel: document.getElementById('labShiftVal').textContent,
  applyDisabled: document.getElementById('labApplyBtn').disabled,
  error: document.getElementById('labError').textContent
}))()`));
await screenshot("04-lab-custom.png");

await evaluate(`(() => {
  const el = document.getElementById('customFormationInput');
  el.value = '4-1-2-1';
  el.dispatchEvent(new Event('input', { bubbles: true }));
})()`);
await sleep(250);
console.log("lab-invalid", await evaluate(`(() => ({
  applyDisabled: document.getElementById('labApplyBtn').disabled,
  errorHidden: document.getElementById('labError').classList.contains('hidden'),
  error: document.getElementById('labError').textContent,
  shape: document.getElementById('labShapeBadge').textContent
}))()`));

await evaluate(`(() => {
  const el = document.getElementById('customFormationInput');
  el.value = '4-1-2-1-2';
  el.dispatchEvent(new Event('input', { bubbles: true }));
  document.getElementById('labApplyBtn').click();
})()`);
await sleep(900);
console.log("applied", await evaluate(`(() => ({
  labHidden: document.getElementById('formationLabModal').classList.contains('hidden'),
  selectValue: document.getElementById('formationSelect').value,
  selectText: document.getElementById('formationSelect').selectedOptions[0]?.textContent,
  tacticName: document.getElementById('tacticNameInput').value,
  badge: document.getElementById('detectedFormationBadge').textContent,
  playerCount: document.querySelectorAll('#playersLayer .player-node').length,
  ownMeta: document.getElementById('team3dOwnMeta').textContent
}))()`));
await screenshot("05-custom-applied-2d.png");

await evaluate(`document.querySelector('.view-btn[data-view="3d"]').click()`);
await sleep(900);
await screenshot("06-custom-applied-3d.png");

console.log("errors", errors);

await send("Browser.close").catch(() => {});
ws.close();
await sleep(400);
try { proc.kill(); } catch (_) {}
await sleep(200);
try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
