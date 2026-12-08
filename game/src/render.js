// Render: the painted scene image fills the canvas (players + ball are IN the
// artwork, C4 — code never draws a player or a ball as a vector shape).
// Code draws only UI: scoreboard, team stats, memory badge, ultimate chips,
// threat, dilemma, feed, banner, receipt, action bar. All text is English.
// HUD zones sit over the sky (y 8-300); the players live at y 390+, so no UI
// ever covers a player. The final frame swaps the live strips for the receipt.
import { CANVAS_W, CANVAS_H, ACTIONS, ULTIMATES, ULTIMATE_COST, PALETTE } from "./config.js";
import { clockText, memoryBadge, dilemmaText, receipt } from "./world.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, fill) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = "center", bold = true) {
  ctx.font = `${bold ? "bold " : ""}${size}px Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

export function render(ctx, state, images) {
  const W = CANVAS_W;
  // ---- painted scene (the artwork) ----
  const img = images[state.scene] || images.kickoff;
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, W, CANVAS_H);
  } else {
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(0, 0, W, CANVAS_H);
  }

  const final = state.phase === "fulltime";

  // ---- Zone A: scoreboard (y 8-64). Three clear zones, nothing overlaps. ----
  bar(ctx, 16, 8, W - 32, 56, PALETTE.panel);
  text(ctx, "DRAGON", 40, 34, 28, "#ff5a5a", "left");
  text(ctx, String(state.score.DRAGON), 235, 34, 42, PALETTE.white, "center");
  text(ctx, clockText(state), 640, 34, 46, PALETTE.gold, "center");
  text(ctx, "/ 90:00", 728, 38, 18, PALETTE.cream, "left");
  text(ctx, String(state.score.TIGER), 1045, 34, 42, PALETTE.white, "center");
  text(ctx, "TIGER", 1240, 34, 28, "#7fb8ff", "right");
  // thin CHI bars along the bottom edge of the scoreboard, under each team
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(40, 58, 240, 5);
  ctx.fillRect(1000, 58, 240, 5);
  ctx.fillStyle = "#ff5a5a";
  ctx.fillRect(40, 58, 240 * Math.max(0, Math.min(1, state.chi.DRAGON / 100)), 5);
  ctx.fillStyle = "#7fb8ff";
  const tw = 240 * Math.max(0, Math.min(1, state.chi.TIGER / 100));
  ctx.fillRect(1240 - tw, 58, tw, 5);

  // ---- Zone B: team stats (y 68-100) — CHI, subs, ultimates, season ----
  bar(ctx, 16, 68, W - 32, 32, "rgba(16, 12, 8, 0.8)");
  text(ctx, `DRAGON  CHI ${state.chi.DRAGON}  •  SUBS ${state.subs.DRAGON}/2  •  ULT ${state.ultimatesUsed.DRAGON}`, 40, 84, 18, PALETTE.cream, "left");
  text(ctx, `SEASON ${state.memory.season}  •  MATCHDAY ${state.memory.matchday}`, 640, 84, 18, PALETTE.gold, "center");
  text(ctx, `TIGER  CHI ${state.chi.TIGER}  •  SUBS ${state.subs.TIGER}/2  •  ULT ${state.ultimatesUsed.TIGER}`, 1240, 84, 18, PALETTE.cream, "right");

  // ---- Zone C: MEMORY badge (gate v1.7 #6) — one strip, big, readable at 768x480 ----
  bar(ctx, 16, 104, W - 32, 40, "rgba(20, 14, 4, 0.92)");
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 16, 104, W - 32, 40, 10);
  ctx.stroke();
  text(ctx, memoryBadge(state), 640, 124, 26, PALETTE.gold, "center");

  if (!final) {
    // ---- Zone D: ultimates — 5 chips, numbered, named, priced (y 148-204) ----
    const chipW = 236;
    const gap = 8;
    for (let i = 0; i < ULTIMATES.length; i++) {
      const u = ULTIMATES[i];
      const x = 16 + i * (chipW + gap);
      const used = state.usedUltimates.includes(u.name);
      bar(ctx, x, 148, chipW, 56, used ? "rgba(16,12,8,0.55)" : PALETTE.panel);
      ctx.strokeStyle = used ? "rgba(255,255,255,0.25)" : PALETTE.gold;
      ctx.lineWidth = 1.5;
      rr(ctx, x, 148, chipW, 56, 10);
      ctx.stroke();
      text(ctx, `${u.n}  ${u.name}`, x + chipW / 2, 166, 20, used ? "#bbbbbb" : PALETTE.white, "center");
      text(ctx, `${u.cost} CHI  •  ${used ? "USED" : "READY"}`, x + chipW / 2, 190, 15, used ? "#999999" : PALETTE.gold, "center");
    }
    // ---- Zone E: threat (labelled, y 208-236) ----
    bar(ctx, 16, 208, W - 32, 28, "rgba(120, 8, 8, 0.88)");
    text(ctx, "⚠  " + state.threat, 640, 222, 21, "#ffd2d2", "center");
    // ---- Zone F: dilemma (labelled price, y 240-268) ----
    bar(ctx, 16, 240, W - 32, 28, "rgba(20, 14, 4, 0.9)");
    text(ctx, dilemmaText(state), 640, 254, 20, PALETTE.gold, "center");
    // ---- feed: latest event, one line (y 272-300) ----
    const last = state.feed[state.feed.length - 1] || "";
    bar(ctx, 16, 272, W - 32, 28, "rgba(16, 12, 8, 0.7)");
    text(ctx, last, 640, 286, 18, PALETTE.cream, "center", false);
  }

  // ---- banner for big moments (y ~350, above the players' heads) ----
  if (state.banner && (state.phase === "goal" || state.bannerKind === "cover")) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    text(ctx, state.banner, 640, 350, 58, PALETTE.gold, "center");
    ctx.restore();
  }

  // ---- Zone G: receipt / ledger (final frame only) — every row adds up ----
  if (final) {
    const rec = receipt(state);
    const rx = 380, ry = 148, rw = 520, rh = 232;
    bar(ctx, rx, ry, rw, rh, "rgba(16, 12, 8, 0.94)");
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    rr(ctx, rx, ry, rw, rh, 14);
    ctx.stroke();
    text(ctx, `FULL TIME — DRAGON ${state.score.DRAGON}-${state.score.TIGER} TIGER`, 640, ry + 24, 24, PALETTE.gold, "center");
    text(ctx, "DRAGON", 560, ry + 52, 19, "#ff5a5a", "center");
    text(ctx, "TIGER", 700, ry + 52, 19, "#7fb8ff", "center");
    text(ctx, "TOTAL", 840, ry + 52, 19, PALETTE.cream, "center");
    let y = ry + 80;
    for (const row of rec.rows) {
      text(ctx, row.label, 400, y, 19, PALETTE.cream, "left");
      text(ctx, String(row.dragon), 560, y, 19, PALETTE.white, "center");
      text(ctx, String(row.tiger), 700, y, 19, PALETTE.white, "center");
      text(ctx, String(row.total), 840, y, 19, PALETTE.gold, "center");
      y += 22;
    }
    const gl = rec.goals.map((g) => `${g.minute}:00 ${g.team} ${g.scorer}`).join("  •  ");
    text(ctx, gl, 640, ry + 218, 14, PALETTE.cream, "center", false);
  }

  // ---- Zone H: action bar (bottom) — 6 actions, keys 1-6, mouse or keyboard ----
  const btnW = 196;
  const btnGap = 8;
  for (let i = 0; i < ACTIONS.length; i++) {
    const a = ACTIONS[i];
    const x = 16 + i * (btnW + btnGap);
    const disabled = a.name === "ULTIMATE" && state.chi.DRAGON < ULTIMATE_COST;
    bar(ctx, x, 682, btnW, 32, disabled ? "rgba(16,12,8,0.5)" : PALETTE.panel);
    ctx.strokeStyle = disabled ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1.5;
    rr(ctx, x, 682, btnW, 32, 8);
    ctx.stroke();
    text(ctx, `${a.key}  ${a.name}`, x + btnW / 2, 698, 18, disabled ? "#999999" : PALETTE.white, "center");
  }
}
