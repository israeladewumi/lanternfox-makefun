"use strict";
/* The Hedge Warden: a tall hedge figure patrolling the Midnight Conservatory. */
var LF = window.LF;

LF.makeWarden = function makeWarden(maze, solution) {
  if (!solution || solution.length < 12) return null;
  var a = solution[Math.floor(solution.length * 0.45)];
  var b = solution[Math.floor(solution.length * 0.8)];
  var route = LF.solveMaze(maze, a, b, null) || [a, b];
  return {
    x: a.x, y: a.y, route: route, index: 0, direction: 1,
    moveEvery: 0.45, timer: 0, name: "HEDGE WARDEN"
  };
};

LF.patrolStep = function patrolStep(state, dt) {
  var warden = state.warden;
  if (!warden || state.finished) return;
  warden.timer += dt;
  if (warden.timer < warden.moveEvery) return;
  warden.timer = 0;
  warden.index += warden.direction;
  if (warden.index >= warden.route.length - 1) {
    warden.index = warden.route.length - 1;
    warden.direction = -1;
  }
  if (warden.index <= 0) { warden.index = 0; warden.direction = 1; }
  var spot = warden.route[warden.index];
  warden.x = spot.x;
  warden.y = spot.y;
  if (warden.x === state.fox.x && warden.y === state.fox.y) {
    LF.wardenCatchesFox(state);
  }
};

LF.wardenCatchesFox = function wardenCatchesFox(state) {
  state.seconds += 10;
  state.fox.x = state.lastJunction.x;
  state.fox.y = state.lastJunction.y;
  state.fox.px = state.fox.x;
  state.fox.py = state.fox.y;
  LF.toast(state, "WARDEN CAUGHT YOU — BACK TO THE LAST JUNCTION  (+10s)");
  LF.playCue("caught");
};

LF.wardenDistance = function wardenDistance(state) {
  if (!state.warden) return null;
  var path = LF.solveMaze(state.maze, state.fox, state.warden, null);
  return path ? path.length - 1 : Math.abs(state.fox.x - state.warden.x) +
    Math.abs(state.fox.y - state.warden.y);
};
