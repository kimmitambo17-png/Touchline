# Touchline

A football tactical board and gameplan studio that runs in your browser, inspired by the freedom of eFootball and Football Manager.

## Features

- **2D board** with drag-and-drop players.
- **3D view** of both teams. Drag to rotate, with a choice of normal or inverted drag. Turn on **Stadium** for a Bernabéu-inspired bowl around the pitch that fades where it is in the way.
- **47 formations**, including Back 3, Back 4, Back 5 and eFootball / Meta shapes.
- **Formation Lab:** click **Create**, type a shape such as `3-1-4-2`, adjust width, line spread and block height, then apply it.
- **Separate phase shapes:** set In Possession and Out of Possession positions by hand, or keep the automatic ones.
- **Roles and instructions** for individual players and the whole team.
- **Tactical analysis** of strengths, weaknesses and the matchup against an opponent.
- **Full-screen mode** for a bigger board. Click **Full screen** or press `F`; press `Esc` to exit.
- **Saved Gameplans** and export.

## Getting started

No installation or build step is needed.

```bash
git clone https://github.com/kimmitambo17-png/Touchline.git
```

Then open `index.html` in your browser.

## How to use

1. Pick a formation and a playing style, or create your own shape.
2. Drag players on the 2D board. Click a player to change their role.
3. Choose **In Poss.** or **Out Poss.** and drag players to shape that phase. **Reset shape** returns it to automatic.
4. Switch to **3D** to see both teams.
5. Click **Save** to keep the tactic.

## Project structure

```
index.html      Page layout
styles.css      Styling
src/app.js      Main app logic
src/data/       Formations, roles and playing styles
src/engine/     Tactical and matchup analysis
src/ui/         Formation Lab and 3D view
docs/           Product notes
```

## Built with

Plain HTML, CSS and JavaScript.
