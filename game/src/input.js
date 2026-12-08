// Input: keyboard (1-6 actions, Enter/P confirm, R restart) and mouse
// (click the action buttons). The action bar buttons are drawn by render.js;
// their hit boxes are recomputed here from the same layout constants.
import { ACTIONS } from "./config.js";

const BTN_W = 196;
const BTN_GAP = 8;
const BTN_X0 = 16;
const BTN_Y = 682;
const BTN_H = 32;

export function actionAt(x, y) {
  if (y < BTN_Y || y > BTN_Y + BTN_H) return null;
  for (let i = 0; i < ACTIONS.length; i++) {
    const bx = BTN_X0 + i * (BTN_W + BTN_GAP);
    if (x >= bx && x <= bx + BTN_W) return ACTIONS[i].name;
  }
  return null;
}

export function bindInput(canvas, onAction, onRestart) {
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const a = actionAt(x, y);
    if (a) onAction(a);
  });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k >= "1" && k <= "6") {
      onAction(ACTIONS[Number(k) - 1].name);
    } else if (k === "r") {
      onRestart();
    } else if (k === "enter" || k === "p") {
      onAction("SHOOT");
    }
  });
}
