# Touchline

A football tactical board and gameplan studio that runs in your browser, inspired by the freedom of eFootball and Football Manager.

## Features

### Board & Pitch
- **2D board** with drag-and-drop players.
- **3D view** of both teams. Drag to rotate, with a choice of normal or inverted drag. Turn on **Stadium** for a Bernabéu-inspired bowl around the pitch that fades where it is in the way.
- **47 formations**, including Back 3, Back 4, Back 5 and eFootball / Meta shapes.
- **Formation Lab:** click **Create**, type a shape such as `3-1-4-2`, adjust width, line spread and block height, then apply it.
- **Separate phase shapes:** set In Possession and Out of Possession positions by hand, or keep the automatic ones.
- **Sketch mode** for drawing custom arrows and runs on the pitch.
- **Full-screen mode** for a bigger board. Click **Full screen** or press `F`; press `Esc` to exit.

### Tactics
- **Roles and instructions** for individual players and the whole team (mentality, width, tempo, pressing, line of engagement, and more).
- **Playing styles** — 16 curated styles from Gegenpress to Catenaccio to Quick Counter.
- **Player instructions** — Stay Wider, Get Forward, Hold Position, Tackle Harder, etc.
- **In-game situation plans** — switch instructions instantly for chasing a goal, protecting a lead, or playing vs 10 men.

### Analysis
- **Live tactical analysis** — strengths, weaknesses, and overall rating (OVR) with a radar chart.
- **Matchup engine** — compare your tactic against any opponent formation and style, see where you exploit them and where they can hurt you.
- **Assistant Manager advice** — one-click fixes for tactical issues.

### Gameplans
- **Save and load** tactics from a local library.
- **Export** a tactical briefing as text or JSON.
- **Compare** — snapshot a tactic and see the delta after changes.

### AI Assistant Coach
- **Chat panel** that fits the current design and works on mobile.
- **Recreate famous tactics** — "Set up Guardiola's 2023 treble-winning City."
- **Analyse opponents** — "I'm facing France 2026, what are my weaknesses?"
- **Propose changes** — the Coach suggests formation, style, role, and instruction changes as cards with a reason and an **Apply** button, plus **Apply all**.
- **Never changes without your click** — every action needs explicit approval.
- **One Undo reverses an Apply all** — the existing undo stack handles it.
- **Validation** — every action is validated against real formation, role, style, and instruction values in the code; invalid actions are rejected with an explanation.
- **Web search** — the Coach can search the web for real teams, players, and matches (powered by Tavily), showing sources and dates.
- **Presets** — verified tactics for Man City 2022/23 (3-2-4-1, Stones stepping into midfield, Haaland up front) and France 2026, with sources and dates.
- **Backend** — Cloudflare Worker calling the Gemini API; keys stored as secrets, never in front-end code.

## Getting started

No installation or build step is needed for the front end.

```bash
git clone https://github.com/kimmitambo17-png/Touchline.git
```

Then open `index.html` in your browser.

### AI Coach backend (optional)

The Coach works in mock mode without the backend. For real AI responses:

1. Get a **Gemini** API key (free tier): https://aistudio.google.com/app/apikey
2. Get a **Tavily** API key (free tier): https://app.tavily.com
3. Install Wrangler: `npm install -g wrangler` (or use `npx wrangler`)
4. Log in: `npx wrangler login`
5. Deploy the Worker:
   ```bash
   cd worker
   npx wrangler deploy
   ```
6. Add your keys as secrets:
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put TAVILY_API_KEY
   ```
7. Update `WORKER_URL` in `src/app.js` to your deployed Worker URL.
8. Redeploy: `npx wrangler deploy`

### Run the Worker locally

```bash
cd worker
npx wrangler dev
```

The Worker runs on `http://localhost:8787`. Update `WORKER_URL` in `src/app.js` to match.

## How to use

1. Pick a formation and a playing style, or create your own shape in Formation Lab.
2. Drag players on the 2D board. Click a player to change their role and duty.
3. Choose **In Poss.** or **Out Poss.** and drag players to shape that phase. **Reset shape** returns it to automatic.
4. Switch to **3D** to see both teams.
5. Click **Save** to keep the tactic.
6. Click **Coach** in the topbar to ask the AI Assistant Coach for help.
7. Type a question, review the proposed changes, and click **Apply** (or **Apply all**).
8. Press **Ctrl+Z** to undo.

## Project structure

```
index.html              Page layout
styles.css              Styling
src/app.js              Main app logic
src/data/               Formations, roles, styles, presets
src/engine/             Tactical and matchup analysis
src/ui/                 Formation Lab and 3D view
worker/                 Cloudflare Worker (AI Coach backend)
  src/index.js          Worker code (Gemini + Tavily)
  wrangler.toml         Wrangler configuration
docs/                   Product notes
```

## Built with

Plain HTML, CSS and JavaScript. No build step. Cloudflare Worker backend for AI Coach.