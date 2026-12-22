# eFootball Formation Freedom — Product Notes

These notes capture why eFootball's Game Plan feels so flexible, and how Touchline should reflect that without losing tactical clarity. They inform the Formation Lab and the expanded formation library.

## What eFootball gives the player

1. **A formation is a starting point, not the tactic.**
   eFootball's Fluid Formation lets a manager move individual players into very different roles by phase — a full-back can push into an attacking position in possession, or a winger can drop into the defensive line when out of possession. That is a stronger idea than choosing a single fixed shape from a menu.
2. **Attack and defence can use different shapes.**
   eFootball v6.0.0 introduced the Fluid Formation option in Game Plan: in-possession and out-of-possession shapes can be set independently, and the team shifts between them based on who has the ball. The official notes describe different formations for attack and defence as a core Game Plan evolution ([Konami v6.0.0 notes](https://www.konami.com/efootball/en/page/v6/versioninfo_v6-00)).
3. **Shapes can be asymmetric.**
   The official Fluid Formation example is a full-back moving higher in attack or a winger becoming an extra defender. Unbalanced shapes are normal, not an error. ([Konami — Fluid Formation](https://www.konami.com/efootball/en-us/topic/news/5558))
4. **Roles, instructions and playstyles stack on top of the shape.**
   v6.0.0 also split Playing Styles into Attacking Playing Style and Defensive Playing Style, with some players carrying both. The shape tells you where players stand; the instructions tell them what to do from there ([Konami v6.0.0 notes](https://www.konami.com/efootball/en/page/v6/versioninfo_v6-00)).
5. **The Game Plan is a match-level system.**
   It combines squad selection, formation, individual positions and team tactics in one place. The freedom comes from editing layers rather than accepting the default lineup.

## Design principles for Touchline

- **Presets are shortcuts, never limits.** Start from a library, then change anything.
- **Any shape can be typed.** Accept codes such as `4-1-2-1-2`, `4213`, `1-4-3-3` and unusual five-line structures.
- **Show consequences immediately.** Every input or slider change should rearrange the visible XI, not wait for an Apply click.
- **Separate the tactical layers.** Shape, player position, role, duty, individual instructions and team instructions are distinct controls.
- **Make asymmetry first-class.** Dragging players freely on the 2D board is part of the editor, not a hidden extra.
- **Keep one source of truth.** The same player data drives the 2D board, 3D model, analysis, matchup, export and saved Gameplans.
- **Explain rather than block.** Validation messages should say what is missing (for example, "outfield players must add up to 10") and keep the builder usable.

## What is now in Touchline

- **47 curated formations**, grouped as Back 4, Back 3, Back 5 and eFootball / Meta in the formation picker.
- **Formation Lab** with a live 2D preview, numeric shape input, quick-shape chips, width / line-spread / block-height sliders, validation, optional tactic naming and one-click apply.
- **Separate shape variants** that showcase real asymmetry, such as the 4-2-1-3 Asymmetric Overlap with a high left-back and tucked-in right-back.
- **2D / 3D view switch.** The 2D board keeps drag-and-drop editing; the 3D model shows both teams with depth, perspective and an orbitable / zoomable camera. Both read the same live shape.
- **Opponent team on the pitch.** The opponent is shown alongside your XI by default in the 3D model (toggle it with "Opponent"), and its shape responds to the phase you are viewing. The 2D board shows the opponent as a red team overlay.
- **Easy continuation beyond the Lab.** Once applied, every player can be dragged on the 2D board and given a new role, duty or individual instruction from the inspector.

## Gaps and the next high-leverage step

Touchline currently derives its In Possession and Out of Possession positions automatically from roles, duties and team instructions. It does **not** yet store two independent, hand-edited shapes per tactic. That is the natural next step to fully mirror eFootball's Fluid Formation:

1. Store an optional `attack` shape and `defend` shape alongside the base formation.
2. Let the manager drag players separately while the In Possession / Out of Possession view is selected.
3. Validate that each phase still has one goalkeeper and ten outfield players.
4. Carry those phase shapes through analysis, matchup, 3D rendering, save / load and export.

Until then, the Lab's width, spread and block-height sliders plus per-player instructions are the fastest ways to create a genuinely custom shape.
