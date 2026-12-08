// Boot, loop, screens. ?shot=cover|kickoff|goal|final stages a screenshot
// scene (deterministic, seed=1); without it, free play starts at kick-off.
// The canvas is 1280x720; the painted scene image is the background and the
// code draws only UI on top (C4). The match ends at 90:00 with a receipt.
import { CANVAS_W, CANVAS_H, TITLE, TAGLINE } from "./config.js";
import { newMatch, doAction, aiTick, tick, clockText } from "./world.js";
import { render } from "./render.js";
import { stageShot } from "./shots.js";
import { bindInput } from "./input.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || 1);

const canvas = document.getElementById("game");
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext("2d");

// Load the four painted scene images (players + ball are in the artwork).
const SCENES = ["kickoff", "cover", "goal", "final"];
const images = {};
let loaded = 0;
for (const name of SCENES) {
  const im = new Image();
  im.onload = () => { loaded += 1; if (loaded >= SCENES.length) window.__kungfuReady = true; draw(); };
  im.onerror = () => { loaded += 1; if (loaded >= SCENES.length) window.__kungfuReady = true; draw(); };
  im.src = `assets/${name}.jpg`;
  images[name] = im;
}

let state;
let mode = "play"; // play | fulltime
let status = "";
if (shot) {
  state = stageShot(shot);
  mode = state.over ? "fulltime" : "play";
} else {
  state = newMatch(seed);
  state.scene = "kickoff";
}

function draw() {
  render(ctx, state, images);
  document.getElementById("status").textContent =
    `${TITLE} — ${clockText(state)} — ${status || TAGLINE}`;
}

function onAction(name) {
  if (shot) return; // staged screenshots are frozen
  status = doAction(state, name);
  if (state.phase === "goal") state.phase = "playing";
  draw();
}

function onRestart() {
  if (shot) return;
  state = newMatch(seed);
  state.scene = "kickoff";
  mode = "play";
  status = "New match. Kick-off!";
  draw();
}

bindInput(canvas, onAction, onRestart);

// Free play loop: 1 game-minute per second, AI acts each tick.
// Staged shots do not advance (frozen for the screenshot).
if (!shot) {
  setInterval(() => {
    if (state.over) { mode = "fulltime"; draw(); return; }
    tick(state, 60);
    if (Math.floor(state.clock / 60) % 2 === 0) aiTick(state);
    draw();
  }, 1000);
}

draw();
