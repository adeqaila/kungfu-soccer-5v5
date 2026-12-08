// Staged scenes for the 4 screenshots. Every number follows the match story:
//   23:00 DRAGON goal — Dragon Kick (1-0)
//   48:00 TIGER goal — Crane Shot (1-1)
//   67:00 DRAGON goal — Crane Shot (2-1)
//   74:00 DRAGON uses Tiger Palm (steal)
//   80:00 TIGER uses Iron Wall (save)
//   87:00 the decisive attack (cover) — DRAGON 2-1
//   90:00 FULL TIME — DRAGON 2-1. Receipt adds up: 3 goals, 13 shots, 8 on
//   target, 5 ultimates, 43 passes, 4 subs.
import { newMatch } from "./world.js";

function base(seed) {
  const s = newMatch(seed);
  s.scene = "kickoff";
  return s;
}

function setStats(s, d, t) {
  s.stats.DRAGON = { ...d };
  s.stats.TIGER = { ...t };
  s.score.DRAGON = d.goals;
  s.score.TIGER = t.goals;
  s.ultimatesUsed.DRAGON = d.ultimates;
  s.ultimatesUsed.TIGER = t.ultimates;
  s.subs.DRAGON = d.subs;
  s.subs.TIGER = t.subs;
}

export function stageShot(name) {
  const s = base(1);
  if (name === "kickoff" || name === "start") {
    s.scene = "kickoff";
    s.clock = 0;
    s.phase = "kickoff";
    s.banner = "KICK-OFF — SEASON 1, MATCHDAY 12";
    s.bannerKind = "cover";
    s.threat = "TIGER THREAT: CRANE SHOT READY";
    s.feed = ["Kick-off! DRAGON vs TIGER — five fighters each, five ultimates."];
    return s;
  }
  if (name === "goal") {
    s.scene = "goal";
    s.clock = 67 * 60;
    s.phase = "goal";
    s.chi = { DRAGON: 62, TIGER: 55 };
    s.usedUltimates = ["DRAGON KICK", "CRANE SHOT"];
    s.goals = [
      { minute: 23, team: "DRAGON", scorer: "DRAGON KICK", ultimate: "DRAGON KICK" },
      { minute: 48, team: "TIGER", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
      { minute: 67, team: "DRAGON", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
    ];
    setStats(s,
      { goals: 2, shots: 6, onTarget: 4, ultimates: 2, passes: 18, subs: 1 },
      { goals: 1, shots: 4, onTarget: 2, ultimates: 1, passes: 14, subs: 1 });
    s.banner = "GOAL! DRAGON — CRANE SHOT";
    s.bannerUntil = s.clock + 8;
    s.threat = "TIGER THREAT: TIGER PALM READY";
    s.feed = [
      "23:00 GOAL — DRAGON Dragon Kick. 1-0.",
      "48:00 GOAL — TIGER Crane Shot. 1-1.",
      "67:00 GOAL — DRAGON Crane Shot. 2-1.",
    ];
    return s;
  }
  if (name === "cover" || name === "play") {
    s.scene = "cover";
    s.clock = 87 * 60;
    s.phase = "playing";
    s.chi = { DRAGON: 48, TIGER: 41 };
    s.usedUltimates = ["DRAGON KICK", "CRANE SHOT", "TIGER PALM", "IRON WALL"];
    s.goals = [
      { minute: 23, team: "DRAGON", scorer: "DRAGON KICK", ultimate: "DRAGON KICK" },
      { minute: 48, team: "TIGER", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
      { minute: 67, team: "DRAGON", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
    ];
    setStats(s,
      { goals: 2, shots: 7, onTarget: 5, ultimates: 3, passes: 22, subs: 2 },
      { goals: 1, shots: 5, onTarget: 3, ultimates: 2, passes: 18, subs: 2 });
    s.banner = "THE DECISIVE ATTACK";
    s.bannerKind = "cover";
    // TIGER PALM was used at 74:00, so it cannot be READY here; the only
    // ultimate still unused at 87:00 is GOLDEN GLOVES (keeper).
    s.threat = "TIGER THREAT: GOLDEN GLOVES READY";
    s.feed = [
      "67:00 GOAL — DRAGON Crane Shot. 2-1.",
      "74:00 TIGER PALM — DRAGON steals the ball.",
      "80:00 IRON WALL — TIGER blocks a shot.",
      "87:00 DRAGON attacks — the decisive moment.",
    ];
    return s;
  }
  if (name === "final" || name === "end") {
    s.scene = "final";
    s.clock = 90 * 60;
    s.phase = "fulltime";
    s.over = true;
    s.chi = { DRAGON: 35, TIGER: 30 };
    s.usedUltimates = ["DRAGON KICK", "CRANE SHOT", "TIGER PALM", "IRON WALL"];
    s.goals = [
      { minute: 23, team: "DRAGON", scorer: "DRAGON KICK", ultimate: "DRAGON KICK" },
      { minute: 48, team: "TIGER", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
      { minute: 67, team: "DRAGON", scorer: "CRANE SHOT", ultimate: "CRANE SHOT" },
    ];
    setStats(s,
      { goals: 2, shots: 8, onTarget: 5, ultimates: 3, passes: 24, subs: 2 },
      { goals: 1, shots: 5, onTarget: 3, ultimates: 2, passes: 19, subs: 2 });
    s.banner = "FULL TIME — DRAGON 2-1 TIGER";
    s.threat = "";
    s.feed = [
      "80:00 IRON WALL — TIGER blocks a shot.",
      "87:00 DRAGON attacks — the decisive moment.",
      "90:00 FULL TIME — DRAGON 2-1 TIGER.",
    ];
    return s;
  }
  return stageShot("kickoff");
}

export const SHOTS = ["cover", "kickoff", "goal", "final"];
