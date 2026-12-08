// Kungfu Soccer — 5v5, 5 Ultimates, 90:00
// One mechanic, one world: five kungfu fighters per team, each with a unique
// ultimate (jurus). One art direction (painted flat illustration) and one
// light mood (warm dusk / golden hour) in every frame.
// Full English. Deterministic: seeded RNG, no wall-clock dependence in sim.

export const TITLE = "KUNGFU SOCCER — 5v5, 5 ULTIMATES, 90:00";
export const TAGLINE = "Five fighters. Five ultimates. One 90-minute war.";
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const MATCH_MINUTES = 90;
export const MATCH_SECONDS = MATCH_MINUTES * 60;
export const PLAYERS_PER_TEAM = 5; // 1 keeper + 4 outfield, never more
export const MAX_SUBS = 2;
export const ULTIMATE_COST = 25; // CHI — the dilemma price, labelled in frame

export const TEAMS = {
  DRAGON: {
    name: "DRAGON",
    kit: "crimson red",
    color: "#c8102e",
    dark: "#8f0b20",
    headband: "#ffd400",
    short: "DRA",
  },
  TIGER: {
    name: "TIGER",
    kit: "jade blue",
    color: "#1f6fb2",
    dark: "#144a78",
    headband: "#7fd4ff",
    short: "TIG",
  },
};

// The 5 ultimates — one per position, numbered, named, priced in CHI.
// Each team fields all five positions, so each team can fire each technique
// once per match. The ULTIMATE action (key 4) fires the next unused attacking
// ultimate (Dragon Kick, Crane Shot, Tiger Palm) for 25 CHI — the labelled
// dilemma price. Iron Wall and Golden Gloves are defensive, fired by the AI
// and in the match story.
export const ULTIMATES = [
  { n: 1, name: "DRAGON KICK",  pos: "Striker",   cost: 25, desc: "A flying kick that bends the ball" },
  { n: 2, name: "TIGER PALM",   pos: "Midfield",  cost: 20, desc: "A palm strike that steals the ball" },
  { n: 3, name: "CRANE SHOT",   pos: "Winger",    cost: 25, desc: "A one-legged shot from the wing" },
  { n: 4, name: "IRON WALL",    pos: "Defender",  cost: 15, desc: "A stance no shot can pass" },
  { n: 5, name: "GOLDEN GLOVES", pos: "Keeper",   cost: 20, desc: "The keeper catches anything" },
];

// 6 actions: keyboard 1-6, mouse click, Enter/P to confirm.
export const ACTIONS = [
  { key: "1", name: "PASS",     desc: "Short pass to a teammate" },
  { key: "2", name: "THROUGH",  desc: "Through ball behind the defence" },
  { key: "3", name: "SHOOT",    desc: "Shoot at goal" },
  { key: "4", name: "ULTIMATE", desc: "Fire the signature ultimate (25 CHI)" },
  { key: "5", name: "HOLD",     desc: "Hold the ball, keep possession" },
  { key: "6", name: "SUB",      desc: "Substitute a tired fighter (max 2)" },
];

// MEMORY SYSTEM (gate v1.7 pattern 6): the season remembers.
// Shown as a badge in the HUD of every frame, big enough to read at 768x480.
export const MEMORY = {
  season: 1,
  matchday: 12,
  form: ["W", "W", "D", "W", "W"], // DRAGON last 5 league results
  streak: 3, // wins in a row
  rivalry: { dragon: 3, tiger: 1, draws: 1 }, // head-to-head this season
};

export const PALETTE = {
  ink: "#14100c",
  panel: "rgba(16, 12, 8, 0.88)",
  panelLight: "rgba(255, 244, 214, 0.94)",
  gold: "#ffd400",
  cream: "#fff4d6",
  red: "#c8102e",
  blue: "#1f6fb2",
  green: "#2e7d32",
  white: "#ffffff",
};
