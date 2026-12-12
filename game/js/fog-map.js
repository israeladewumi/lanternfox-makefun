"use strict";
/* Lantern fog and the parchment map that inks in as the fox explores. */
var LF = window.LF;

LF.newExploredMap = function newExploredMap(maze) {
  var explored = [];
  for (var i = 0; i < maze.w * maze.h; i++) explored.push(false);
  return explored;
};

LF.revealAround = function revealAround(state, cx, cy, radius) {
  var maze = state.maze;
  var newly = 0;
  for (var y = cy - radius; y <= cy + radius; y++) {
    for (var x = cx - radius; x <= cx + radius; x++) {
      if (!LF.inBounds(maze, x, y)) continue;
      var dist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (dist > radius + 0.35) continue;
      var idx = LF.cellIndex(maze, x, y);
      if (!state.explored[idx]) { state.explored[idx] = true; newly++; }
    }
  }
  return newly;
};

LF.mapPercent = function mapPercent(state) {
  var seen = 0;
  for (var i = 0; i < state.explored.length; i++) if (state.explored[i]) seen++;
  return Math.round((seen / state.explored.length) * 100);
};

LF.isExplored = function isExplored(state, x, y) {
  if (!LF.inBounds(state.maze, x, y)) return false;
  return state.explored[LF.cellIndex(state.maze, x, y)];
};

LF.lanternAlpha = function lanternAlpha(state, x, y) {
  var dx = x - state.fox.x, dy = y - state.fox.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  var radius = state.def.garden.lantern;
  if (dist <= radius) return 0;
  if (dist <= radius + 1) return 0.45;
  return 0.88;
};

LF.stampDeadEnd = function stampDeadEnd(state, x, y) {
  state.stampedEnds[x + "," + y] = true;
};
