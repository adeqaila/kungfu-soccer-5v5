// Match state, rules and the deterministic simulation.
// A match is 90:00, 5v5 (1 keeper + 4 outfield per team), seeded RNG.
// The staged screenshots set the state directly (shots.js); free play runs
// the engine below, which produces the same kind of numbers.
import {
  MATCH_MINUTES, MATCH_SECONDS, MAX_SUBS, ULTIMATE_COST, ULTIMATES, MEMORY,
} from "./config.js";
import { mulberry32, chance, pick } from "./random.js";

export function newMatch(seed = 1) {
  return {
    seed,
    rng: mulberry32(seed),
    clock: 0, // seconds, 0 .. 5400 (90:00)
    phase: "kickoff", // kickoff | playing | goal | fulltime
    score: { DRAGON: 0, TIGER: 0 },
    chi: { DRAGON: 100, TIGER: 100 },
    subs: { DRAGON: 0, TIGER: 0 },
    ultimatesUsed: { DRAGON: 0, TIGER: 0 },
    usedUltimates: [], // names already fired this match
    stats: {
      DRAGON: { goals: 0, shots: 0, onTarget: 0, ultimates: 0, passes: 0, subs: 0 },
      TIGER: { goals: 0, shots: 0, onTarget: 0, ultimates: 0, passes: 0, subs: 0 },
    },
    goals: [], // { minute, team, scorer, ultimate }
    feed: ["Kick-off! DRAGON vs TIGER — five fighters each, five ultimates."],
    possession: "DRAGON",
    threat: "TIGER THREAT: CRANE SHOT READY",
    banner: "",
    bannerUntil: 0,
    memory: JSON.parse(JSON.stringify(MEMORY)),
    over: false,
  };
}

export function clockText(state) {
  const m = Math.floor(state.clock / 60);
  const s = Math.floor(state.clock % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function memoryBadge(state) {
  // Short enough to fit 1280 px at 26 px bold and stay readable at 768x480.
  const mem = state.memory;
  const form = mem.form.join(" ");
  return `MEMORY: FORM ${form} • STREAK ${mem.streak} WINS • RIVALRY DRAGON ${mem.rivalry.dragon}-${mem.rivalry.tiger} TIGER`;
}

export function dilemmaText(state) {
  // The dilemma names the time that is actually left: at 87:00 only 3
  // minutes remain, so "the last 10 minutes" would already be over. With
  // 10+ minutes left it keeps the standing "last 10 minutes" wording.
  const remaining = state ? Math.max(1, MATCH_MINUTES - Math.floor(state.clock / 60)) : 10;
  const last = remaining >= 10 ? 10 : remaining;
  const unit = last === 1 ? "MINUTE" : "MINUTES";
  return `DILEMMA: ULTIMATE COSTS ${ULTIMATE_COST} CHI — SPEND NOW OR SAVE IT FOR THE LAST ${last} ${unit}?`;
}

function log(state, msg) {
  state.feed.push(msg);
  if (state.feed.length > 6) state.feed.shift();
}

function goal(state, team, scorer, ultimate) {
  const minute = Math.floor(state.clock / 60);
  state.score[team] += 1;
  state.stats[team].goals += 1;
  state.stats[team].shots += 1;
  state.stats[team].onTarget += 1;
  state.goals.push({ minute, team, scorer, ultimate });
  state.phase = "goal";
  state.banner = `GOAL! ${team} — ${scorer}${ultimate ? " (" + ultimate + ")" : ""}`;
  state.bannerUntil = state.clock + 8;
  log(state, `${minute}:00 GOAL — ${team} ${scorer}${ultimate ? " with " + ultimate : ""}. ${state.score.DRAGON}-${state.score.TIGER}.`);
}

// The 6 actions. ULTIMATE costs 25 CHI (the labelled dilemma price).
export function doAction(state, action) {
  if (state.over) return "FULL TIME — press R to restart.";
  const team = "DRAGON";
  const opp = "TIGER";
  switch (action) {
    case "PASS":
      state.stats[team].passes += 1;
      state.chi[team] = Math.max(0, state.chi[team] - 1);
      log(state, `${clockText(state)} PASS — DRAGON keeps the ball.`);
      return "Pass complete.";
    case "THROUGH": {
      state.stats[team].passes += 1;
      state.chi[team] = Math.max(0, state.chi[team] - 2);
      const ok = chance(state.rng, 0.55);
      log(state, ok ? `${clockText(state)} THROUGH — the winger is in behind!` : `${clockText(state)} THROUGH — cut out by TIGER.`);
      if (!ok) state.possession = opp;
      return ok ? "Through ball!" : "Intercepted.";
    }
    case "SHOOT": {
      state.stats[team].shots += 1;
      state.chi[team] = Math.max(0, state.chi[team] - 4);
      const on = chance(state.rng, 0.6);
      if (on) state.stats[team].onTarget += 1;
      if (on && chance(state.rng, 0.35)) {
        goal(state, team, "DRAGON KICK", "");
        return "GOAL!";
      }
      log(state, on ? `${clockText(state)} SHOOT — saved by the Golden Gloves!` : `${clockText(state)} SHOOT — wide of the goal.`);
      return on ? "Saved!" : "Wide.";
    }
    case "ULTIMATE": {
      // Fires the next unused attacking ultimate (Dragon Kick, Crane Shot,
      // Tiger Palm) for the labelled 25 CHI. Each technique once per match.
      if (state.chi[team] < ULTIMATE_COST) return `Not enough CHI — need ${ULTIMATE_COST}.`;
      const next = ["DRAGON KICK", "CRANE SHOT", "TIGER PALM"].find((u) => !state.usedUltimates.includes(u));
      if (!next) return "All attacking ultimates used.";
      state.chi[team] -= ULTIMATE_COST;
      state.ultimatesUsed[team] += 1;
      state.stats[team].ultimates += 1;
      state.usedUltimates.push(next);
      state.stats[team].shots += 1;
      state.stats[team].onTarget += 1;
      goal(state, team, next, next);
      return `${next}! GOAL!`;
    }
    case "HOLD":
      state.chi[team] = Math.min(100, state.chi[team] + 3);
      log(state, `${clockText(state)} HOLD — DRAGON rests and recovers +3 CHI.`);
      return "Holding. +3 CHI.";
    case "SUB": {
      if (state.subs[team] >= MAX_SUBS) return "No subs left (max 2).";
      state.subs[team] += 1;
      state.stats[team].subs += 1;
      state.chi[team] = Math.min(100, state.chi[team] + 15);
      log(state, `${clockText(state)} SUB — fresh fighter on, +15 CHI. Subs ${state.subs[team]}/2.`);
      return "Sub made.";
    }
    default:
      return "";
  }
}

// Opponent AI: TIGER acts on its own clock ticks.
export function aiTick(state) {
  if (state.over) return;
  const opp = "TIGER";
  const r = state.rng();
  if (r < 0.3) {
    state.stats[opp].passes += 1;
    state.chi[opp] = Math.max(0, state.chi[opp] - 1);
  } else if (r < 0.5) {
    state.stats[opp].shots += 1;
    state.chi[opp] = Math.max(0, state.chi[opp] - 4);
    if (chance(state.rng, 0.5)) {
      state.stats[opp].onTarget += 1;
      if (chance(state.rng, 0.3)) goal(state, opp, "CRANE SHOT", "CRANE SHOT");
      else log(state, `${clockText(state)} TIGER shoots — saved!`);
    } else {
      log(state, `${clockText(state)} TIGER shoots — wide.`);
    }
  } else if (r < 0.6 && state.chi[opp] >= ULTIMATE_COST && !state.usedUltimates.includes("CRANE SHOT")) {
    state.chi[opp] -= ULTIMATE_COST;
    state.ultimatesUsed[opp] += 1;
    state.stats[opp].ultimates += 1;
    state.usedUltimates.push("CRANE SHOT");
    state.stats[opp].shots += 1;
    state.stats[opp].onTarget += 1;
    goal(state, opp, "CRANE SHOT", "CRANE SHOT");
  } else if (r < 0.7 && state.subs[opp] < MAX_SUBS) {
    state.subs[opp] += 1;
    state.stats[opp].subs += 1;
    state.chi[opp] = Math.min(100, state.chi[opp] + 15);
    log(state, `${clockText(state)} TIGER subs a fighter. Subs ${state.subs[opp]}/2.`);
  }
  // Threat label follows the game: whichever ultimate is ready next.
  state.threat = state.usedUltimates.includes("CRANE SHOT")
    ? "TIGER THREAT: IRON WALL READY"
    : "TIGER THREAT: CRANE SHOT READY";
}

// Advance the clock by dt seconds of game time. Ends the match at 90:00.
export function tick(state, dt) {
  if (state.over) return;
  state.clock = Math.min(MATCH_SECONDS, state.clock + dt);
  if (state.phase === "goal" && state.clock >= state.bannerUntil) state.phase = "playing";
  if (state.clock >= MATCH_SECONDS) {
    state.over = true;
    state.phase = "fulltime";
    state.banner = `FULL TIME — DRAGON ${state.score.DRAGON}-${state.score.TIGER} TIGER`;
    log(state, `90:00 FULL TIME — DRAGON ${state.score.DRAGON}-${state.score.TIGER} TIGER.`);
  }
}

// The receipt / ledger for the final frame. Every row adds up.
export function receipt(state) {
  const d = state.stats.DRAGON;
  const t = state.stats.TIGER;
  return {
    rows: [
      { label: "Goals", dragon: d.goals, tiger: t.goals, total: d.goals + t.goals },
      { label: "Shots", dragon: d.shots, tiger: t.shots, total: d.shots + t.shots },
      { label: "On target", dragon: d.onTarget, tiger: t.onTarget, total: d.onTarget + t.onTarget },
      { label: "Ultimates", dragon: d.ultimates, tiger: t.ultimates, total: d.ultimates + t.ultimates },
      { label: "Passes", dragon: d.passes, tiger: t.passes, total: d.passes + t.passes },
      { label: "Subs", dragon: d.subs, tiger: t.subs, total: d.subs + t.subs },
    ],
    goals: state.goals,
  };
}

export { ULTIMATES };
