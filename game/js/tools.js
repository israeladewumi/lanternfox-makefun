"use strict";
/* The 4 route-changing tools: Hedge Shears, Firefly Scout, Compass Thread, Brass Key. */
var LF = window.LF;

LF.useShears = function useShears(state, dir) {
  if (state.glow < LF.GLOW_PER_SHORTCUT) {
    LF.toast(state, "SHEARS NEED 3 GLOW — BANK A DEAD END FIRST");
    return false;
  }
  var fx = state.fox.x, fy = state.fox.y;
  var nx = fx + dir.dx, ny = fy + dir.dy;
  if (!LF.inBounds(state.maze, nx, ny)) return false;
  var cell = state.maze.cells[LF.cellIndex(state.maze, fx, fy)];
  if (!cell.walls[dir.wall]) {
    LF.toast(state, "NO HEDGE THAT WAY — AIM AT A WALL");
    return false;
  }
  cell.walls[dir.wall] = false;
  state.maze.cells[LF.cellIndex(state.maze, nx, ny)].walls[dir.opposite] = false;
  state.glow -= LF.GLOW_PER_SHORTCUT;
  state.shortcutsBurnt.push({ x1: fx, y1: fy, x2: nx, y2: ny });
  state.lastShortcut = { x: (fx + nx) / 2, y: (fy + ny) / 2, at: state.seconds };
  LF.toast(state, "SHORTCUT BURNT THROUGH THE HEDGE  (-3 GLOW)");
  LF.playCue("burn");
  return true;
};

LF.releaseScout = function releaseScout(state) {
  if (state.scoutCharges <= 0) {
    LF.toast(state, "NO FIREFLIES LEFT — A SECRET REFILLS ONE");
    return false;
  }
  state.scoutCharges--;
  var path = LF.solveMaze(state.maze, state.fox, state.maze.exit, state.gateEdgeForSolve());
  var ahead = path && path.length > 6 ? path[6] : state.maze.exit;
  state.firefly = { x: state.fox.x, y: state.fox.y, tx: ahead.x, ty: ahead.y, t: 0 };
  LF.revealAround(state, ahead.x, ahead.y, 4);
  LF.toast(state, "FIREFLY SCOUT INKS THE MAP AHEAD");
  LF.playCue("scout");
  return true;
};

LF.layThread = function layThread(state) {
  if (state.threadCharges <= 0) {
    LF.toast(state, "COMPASS THREAD SPENT FOR THIS LEVEL");
    return false;
  }
  state.threadCharges--;
  state.threadUses++;
  state.threadPath = LF.solveMaze(state.maze, state.fox, state.maze.exit, state.gateEdgeForSolve());
  state.threadUntil = state.seconds + 5;
  LF.toast(state, "COMPASS THREAD LAID  (-5,000 PTS, 5 SECONDS)");
  LF.playCue("thread");
  return true;
};

LF.tryBrassKey = function tryBrassKey(state) {
  if (!state.gate) { LF.toast(state, "NO BRAMBLE GATE ON THIS LEVEL"); return false; }
  if (state.gate.open) { LF.toast(state, "BRAMBLE GATE ALREADY OPEN"); return false; }
  if (!state.hasKey) {
    LF.toast(state, "LOCKED — THE BRASS KEY HIDES IN A DEAD END");
    return false;
  }
  var nearGate =
    (state.fox.x === state.gate.x1 && state.fox.y === state.gate.y1) ||
    (state.fox.x === state.gate.x2 && state.fox.y === state.gate.y2);
  if (!nearGate) { LF.toast(state, "TAKE THE BRASS KEY TO THE BRAMBLE GATE"); return false; }
  state.gate.open = true;
  LF.toast(state, "BRASS KEY TURNS — BRAMBLE GATE OPEN");
  LF.playCue("key");
  return true;
};

LF.toast = function toast(state, text) {
  state.toastText = text;
  state.toastUntil = state.seconds + 3.2;
};
