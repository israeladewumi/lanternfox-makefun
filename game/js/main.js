"use strict";
/* LANTERNFOX state machine: campaign, sprint and endless modes over one maze engine. */
var LF = window.LF;

LF.newProgress = function newProgress() {
  return { unlocked: 1, completed: {}, medals: {} };
};

LF.buildLevelState = function buildLevelState(levelNumber, mode, seedOverride) {
  var def = LF.levelDef(levelNumber);
  var maze = LF.generateMaze(def.size, seedOverride || def.seed);
  var solution = LF.solveMaze(maze, maze.start, maze.exit, null);
  var state = {
    def: def, maze: maze, mode: mode || "campaign",
    fox: { x: maze.start.x, y: maze.start.y, px: maze.start.x, py: maze.start.y, facing: 1 },
    seconds: 0, steps: 0, glow: 0, glowBanked: 0, secretsFound: 0,
    scoutCharges: 2, threadCharges: 1, threadUses: 0,
    threadPath: null, threadUntil: 0, firefly: null,
    hasKey: false, keySpot: null, gate: null,
    shiftingEdges: [], shortcutsBurnt: [], lastShortcut: null,
    floaters: [], toastText: "", toastUntil: 0, armedTool: null,
    finished: false, frozen: false, lanternLeft: 90,
    lastJunction: { x: maze.start.x, y: maze.start.y },
    stampedEnds: {}, autoPath: [], moveCooldown: 0
  };
  state.explored = LF.newExploredMap(maze);
  state.par = LF.parForLevel(def, solution ? solution.length - 1 : def.size * 2);
  var rand = LF.mulberry32(def.seed + 4242);
  var ends = maze.deadEnds.slice();
  ends.sort(function () { return rand() - 0.5; });
  /* Glow orbs live in a chosen set of dead ends: 8 in the Dawn Hedge,
     up to 14 in the Midnight Conservatory, so banking every one is a
     real but reachable Lantern-medal hunt. */
  var orbCount = Math.min(ends.length, 6 + def.gardenIndex * 4 + Math.floor(def.size / 8));
  state.glowOrbs = ends.slice(0, orbCount).map(function (end) {
    return { x: end.x, y: end.y, taken: false };
  });
  state.glowTotal = state.glowOrbs.length;
  var secretEnd = ends.length > orbCount ? ends[orbCount] : ends[0];
  state.secrets = secretEnd ? [{ x: secretEnd.x, y: secretEnd.y, taken: false }] : [];
  state.secretsTotal = state.secrets.length;
  if (def.gated && solution && solution.length > 10) {
    LF.placeBrambleGate(state, solution, ends);
  }
  if (def.shifting) LF.placeShiftingHedges(state, solution);
  state.warden = def.warden ? LF.makeWarden(maze, solution) : null;
  state.gateEdgeForSolve = function gateEdgeForSolve() {
    return state.gate && !state.gate.open ? state.gate : null;
  };
  LF.revealAround(state, state.fox.x, state.fox.y, def.garden.lantern);
  return state;
};

LF.placeBrambleGate = function placeBrambleGate(state, solution, shuffledEnds) {
  var maze = state.maze;
  for (var i = Math.floor(solution.length * 0.75); i > Math.floor(solution.length * 0.4); i--) {
    var a = solution[i], b = solution[i + 1];
    if (!b) continue;
    var edge = { x1: a.x, y1: a.y, x2: b.x, y2: b.y, open: false };
    var alternate = LF.solveMaze(maze, maze.start, maze.exit, edge);
    if (alternate) { state.gate = edge; break; }
  }
  if (state.gate && shuffledEnds.length > 1) {
    state.keySpot = { x: shuffledEnds[1].x, y: shuffledEnds[1].y };
  }
};

LF.placeShiftingHedges = function placeShiftingHedges(state, solution) {
  var maze = state.maze;
  var rand = LF.mulberry32(state.def.seed + 777);
  var placed = 0, guard = 0;
  while (placed < 5 && guard++ < 300) {
    var x = 1 + Math.floor(rand() * (maze.w - 2));
    var y = 1 + Math.floor(rand() * (maze.h - 2));
    var dir = LF.DIRS[Math.floor(rand() * 4)];
    var cell = maze.cells[LF.cellIndex(maze, x, y)];
    if (!cell.walls[dir.wall]) continue;
    state.shiftingEdges.push({ x1: x, y1: y, x2: x + dir.dx, y2: y + dir.dy, dir: dir });
    placed++;
  }
};

LF.Game = function Game(canvas) {
  this.canvas = canvas;
  this.ctx = canvas.getContext("2d");
  this.progress = LF.newProgress();
  this.screen = "play";
  this.heldDir = null;
  this.phase = 0;
  this.lastStamp = 0;
  this.endlessClears = 0;
  this.state = LF.buildLevelState(1, "campaign");
  LF.bindInput(this);
};

LF.Game.prototype.startLevel = function startLevel(levelNumber, mode, seedOverride) {
  this.state = LF.buildLevelState(levelNumber, mode, seedOverride);
  this.screen = "play";
};

LF.Game.prototype.restartLevel = function restartLevel() {
  if (this.screen !== "play") return;
  this.startLevel(this.state.def.number, this.state.mode);
};

LF.Game.prototype.confirmAdvance = function confirmAdvance() {
  if (this.screen === "map") { this.screen = "play"; return; }
  if (!this.state.finished) return;
  if (this.state.mode === "endless") {
    this.endlessClears++;
    this.startLevel(Math.min(24, 9 + this.endlessClears * 2), "endless",
      50000 + this.endlessClears * 131);
    this.state.lanternLeft = 90;
  } else if (this.state.def.number < 24) {
    this.startLevel(this.state.def.number + 1, this.state.mode);
  } else {
    this.screen = "map";
  }
};

LF.Game.prototype.armOrUseTool = function armOrUseTool(toolId) {
  var state = this.state;
  if (this.screen !== "play" || state.finished) return;
  var tool = LF.TOOLS.filter(function (t) { return t.id === toolId; })[0];
  if (!LF.toolUnlocked(tool, state.def.number)) {
    LF.toast(state, tool.name.toUpperCase() + " UNLOCKS AT LEVEL " + tool.unlock);
    return;
  }
  if (toolId === "shears") {
    state.armedTool = state.armedTool === "shears" ? null : "shears";
    LF.toast(state, state.armedTool ? "SHEARS ARMED — PRESS A DIRECTION INTO A HEDGE" : "SHEARS AWAY");
  } else if (toolId === "scout") LF.releaseScout(state);
  else if (toolId === "thread") LF.layThread(state);
  else if (toolId === "key") LF.tryBrassKey(state);
};

LF.Game.prototype.tryMove = function tryMove(dir) {
  var state = this.state;
  if (this.screen !== "play" || state.finished || state.frozen) return;
  if (state.armedTool === "shears") {
    state.armedTool = null;
    LF.useShears(state, dir);
    return;
  }
  var cell = state.maze.cells[LF.cellIndex(state.maze, state.fox.x, state.fox.y)];
  var nx = state.fox.x + dir.dx, ny = state.fox.y + dir.dy;
  if (dir.dx !== 0) state.fox.facing = dir.dx;
  var shifting = this.shiftingEdgeBetween(state.fox.x, state.fox.y, nx, ny);
  var blockedByGate = state.gate && !state.gate.open &&
    LF.sameEdge(state.gate, state.fox.x, state.fox.y, nx, ny);
  if (blockedByGate) {
    LF.toast(state, state.hasKey ? "PRESS 4 — BRASS KEY OPENS THE BRAMBLE GATE"
      : "BRAMBLE GATE LOCKED — FIND THE BRASS KEY IN A DEAD END");
    LF.playCue("bump");
    return;
  }
  if (cell.walls[dir.wall] && !(shifting && LF.shiftingIsOpen(state, shifting))) {
    LF.playCue("bump");
    state.fox.px = state.fox.x + dir.dx * 0.12;
    state.fox.py = state.fox.y + dir.dy * 0.12;
    return;
  }
  if (!LF.inBounds(state.maze, nx, ny)) return;
  state.fox.x = nx;
  state.fox.y = ny;
  state.steps++;
  state.autoPath = [];
  this.onEnterCell(nx, ny);
};

LF.Game.prototype.shiftingEdgeBetween = function shiftingEdgeBetween(x1, y1, x2, y2) {
  var edges = this.state.shiftingEdges || [];
  for (var i = 0; i < edges.length; i++) {
    if (LF.sameEdge(edges[i], x1, y1, x2, y2)) return edges[i];
  }
  return null;
};

LF.Game.prototype.onEnterCell = function onEnterCell(x, y) {
  var state = this.state;
  LF.revealAround(state, x, y, state.def.garden.lantern);
  var neighbours = LF.openNeighbours(state.maze, x, y, null);
  if (neighbours.length >= 3) state.lastJunction = { x: x, y: y };
  for (var i = 0; i < state.glowOrbs.length; i++) {
    var orb = state.glowOrbs[i];
    if (!orb.taken && orb.x === x && orb.y === y) {
      orb.taken = true;
      state.glow++;
      state.glowBanked++;
      if (state.mode === "endless") state.lanternLeft += 8;
      LF.stampDeadEnd(state, x, y);
      state.floaters.push({ x: x, y: y, text: "+1 GLOW", age: 0 });
      LF.toast(state, "DEAD END BANKS GLOW — WRONG TURNS PAY  (" + state.glow + " IN PAW)");
      LF.playCue("glow");
    }
  }
  for (var j = 0; j < state.secrets.length; j++) {
    var secret = state.secrets[j];
    if (!secret.taken && secret.x === x && secret.y === y) {
      secret.taken = true;
      state.secretsFound++;
      state.scoutCharges++;
      state.floaters.push({ x: x, y: y, text: "SECRET +1,000", age: 0 });
      LF.playCue("scout");
    }
  }
  if (state.keySpot && !state.hasKey && state.keySpot.x === x && state.keySpot.y === y) {
    state.hasKey = true;
    state.floaters.push({ x: x, y: y, text: "BRASS KEY!", age: 0 });
    LF.toast(state, "BRASS KEY FOUND — TAKE IT TO THE BRAMBLE GATE, PRESS 4");
    LF.playCue("key");
  }
  if (state.warden && state.warden.x === x && state.warden.y === y) {
    LF.wardenCatchesFox(state);
    return;
  }
  if (x === state.maze.exit.x && y === state.maze.exit.y) this.finishLevel();
};

LF.Game.prototype.finishLevel = function finishLevel() {
  var state = this.state;
  state.finished = true;
  LF.revealAround(state, state.maze.exit.x, state.maze.exit.y, 6);
  if (state.mode === "campaign") {
    this.progress.completed[state.def.number] = true;
    this.progress.unlocked = Math.max(this.progress.unlocked,
      Math.min(24, state.def.number + 1));
    var earned = LF.awardMedals(state);
    var prior = this.progress.medals[state.def.number] || {};
    this.progress.medals[state.def.number] = {
      swift: prior.swift || earned.swift,
      surefoot: prior.surefoot || earned.surefoot,
      lantern: prior.lantern || earned.lantern
    };
  }
  LF.playCue("finish");
};

LF.Game.prototype.handleClick = function handleClick(x, y) {
  if (this.screen === "map") { this.handleMapClick(x, y); return; }
  var state = this.state;
  if (state.finished) { this.confirmAdvance(); return; }
  var view = LF.VIEW;
  if (x >= LF.PANEL.x && y >= LF.PANEL.y + 430) {
    var col = x < LF.PANEL.x + LF.PANEL.w / 2 ? 0 : 1;
    var row = y > LF.PANEL.y + 430 + 34 ? 1 : 0;
    var tool = LF.TOOLS[row * 2 + col];
    if (tool) this.armOrUseTool(tool.id);
    return;
  }
  if (x < view.x || x > view.x + view.w || y < view.y || y > view.y + view.h) return;
  var cam = LF.cameraFor(state);
  var cellX = Math.floor(cam.x + (x - view.x) / view.cell);
  var cellY = Math.floor(cam.y + (y - view.y) / view.cell);
  if (!LF.inBounds(state.maze, cellX, cellY)) return;
  if (state.armedTool === "shears") {
    var dx = cellX - state.fox.x, dy = cellY - state.fox.y;
    for (var i = 0; i < 4; i++) {
      if (LF.DIRS[i].dx === dx && LF.DIRS[i].dy === dy) {
        state.armedTool = null;
        LF.useShears(state, LF.DIRS[i]);
        return;
      }
    }
    return;
  }
  var path = LF.solveMaze(state.maze, state.fox, { x: cellX, y: cellY },
    state.gateEdgeForSolve());
  if (path && path.length > 1) state.autoPath = path.slice(1);
};

LF.Game.prototype.handleMapClick = function handleMapClick(x, y) {
  for (var g = 0; g < 3; g++) {
    var rowY = 128 + g * 118;
    for (var i = 0; i < 8; i++) {
      var cx = 30 + 560 + i * 82, cy = rowY + 52;
      var level = g * 8 + i + 1;
      if (Math.hypot(x - cx, y - cy) <= 34 && level <= this.progress.unlocked) {
        this.startLevel(level, "campaign");
        return;
      }
    }
  }
  if (y >= 492 && y <= 610) {
    if (x >= 700 && x < 872) this.startLevel(Math.min(24, this.progress.unlocked), "campaign");
    else if (x >= 886 && x < 1058) this.startLevel(12, "sprint", 20261212);
    else if (x >= 1072 && x < 1244) {
      this.endlessClears = 0;
      this.startLevel(9, "endless", 50000);
    }
  }
};

LF.Game.prototype.update = function update(dt) {
  var state = this.state;
  this.phase += dt;
  if (this.screen !== "play" || state.frozen) return;
  if (!state.finished) {
    state.seconds += dt;
    if (state.mode === "endless") {
      state.lanternLeft -= dt;
      if (state.lanternLeft <= 0) {
        state.lanternLeft = 0;
        LF.toast(state, "THE LANTERN DIED — PRESS R TO RUN THE ENDLESS HEDGE AGAIN");
        state.finished = true;
      }
    }
  }
  state.moveCooldown -= dt;
  if (this.heldDir !== null && state.moveCooldown <= 0 && !state.finished) {
    this.tryMove(LF.DIRS[this.heldDir]);
    state.moveCooldown = 0.16;
  } else if (state.autoPath.length && state.moveCooldown <= 0 && !state.finished) {
    var next = state.autoPath[0];
    var dx = next.x - state.fox.x, dy = next.y - state.fox.y;
    for (var i = 0; i < 4; i++) {
      if (LF.DIRS[i].dx === dx && LF.DIRS[i].dy === dy) {
        var keepPath = state.autoPath.slice(1);
        this.tryMove(LF.DIRS[i]);
        state.autoPath = keepPath;
        break;
      }
    }
    state.moveCooldown = 0.16;
  }
  var ease = Math.min(1, dt * 14);
  state.fox.px += (state.fox.x - state.fox.px) * ease;
  state.fox.py += (state.fox.y - state.fox.py) * ease;
  LF.patrolStep(state, dt);
  if (state.firefly) {
    state.firefly.t += dt * 0.8;
    if (state.firefly.t >= 1) state.firefly = null;
  }
  state.floaters = state.floaters.filter(function (fl) {
    fl.age += dt;
    return fl.age < 1.6;
  });
};

LF.Game.prototype.draw = function draw() {
  var ctx = this.ctx;
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(0, 0, 1280, 720);
  LF.drawBanner(ctx, this.state);
  if (this.screen === "map") {
    LF.drawGardenMap(ctx, this.progress, null);
    return;
  }
  LF.drawMazeView(ctx, this.state, this.phase);
  LF.drawSidePanel(ctx, this.state, this.phase);
  LF.drawBottomHud(ctx, this.state, this.progress);
  if (this.state.finished && this.state.mode !== "endless") {
    LF.drawResultsPanel(ctx, this.state, this.progress);
  }
};

/* Screenshot staging: ?stage=1..4 loads a real mid-run state through the same
   state machine a player reaches, then freezes the clock for a clean render. */
LF.stageProgress = function stageProgress(game, completedThrough, medalCount) {
  game.progress.unlocked = Math.min(24, completedThrough + 1);
  var awarded = 0;
  for (var level = 1; level <= completedThrough; level++) {
    game.progress.completed[level] = true;
    var medals = { swift: false, surefoot: false, lantern: false };
    var kinds = ["swift", "surefoot", "lantern"];
    for (var k = 0; k < 3 && awarded < medalCount; k++) {
      medals[kinds[k]] = true;
      awarded++;
    }
    game.progress.medals[level] = medals;
  }
};

LF.walkFoxAlong = function walkFoxAlong(game, fraction, exploreRadius) {
  var state = game.state;
  var solution = LF.solveMaze(state.maze, state.maze.start, state.maze.exit, null);
  if (!solution) return;
  var stop = Math.max(1, Math.min(solution.length - 2,
    Math.floor(solution.length * fraction)));
  for (var i = 0; i <= stop; i++) {
    LF.revealAround(state, solution[i].x, solution[i].y, exploreRadius);
    if (i % 3 === 0) {
      LF.revealAround(state, solution[i].x + 2, solution[i].y - 1, 3);
      LF.revealAround(state, solution[i].x - 2, solution[i].y + 2, 3);
    }
  }
  var spot = solution[stop];
  state.fox.x = spot.x; state.fox.y = spot.y;
  state.fox.px = spot.x; state.fox.py = spot.y;
  state.fox.facing = solution[stop + 1] && solution[stop + 1].x < spot.x ? -1 : 1;
  state.lastJunction = { x: spot.x, y: spot.y };
  return solution;
};

LF.bankStagedGlow = function bankStagedGlow(game, count) {
  var state = game.state;
  var banked = 0;
  for (var i = 0; i < state.glowOrbs.length && banked < count; i++) {
    var orb = state.glowOrbs[i];
    if (!LF.isExplored(state, orb.x, orb.y)) continue;
    orb.taken = true;
    banked++;
    LF.stampDeadEnd(state, orb.x, orb.y);
  }
  state.glowBanked = banked;
  state.glow = Math.max(0, banked - 3);
  return banked;
};

LF.applyStage = function applyStage(game, stage) {
  var state;
  if (stage === 1) {
    LF.stageProgress(game, 16, 41);
    game.startLevel(17, "campaign");
    state = game.state;
    LF.walkFoxAlong(game, 0.78, 7);
    LF.bankStagedGlow(game, 9);
    state.secretsFound = 1;
    if (state.secrets[0]) state.secrets[0].taken = true;
    state.seconds = Math.round(state.par.seconds * 0.72);
    state.steps = Math.round(state.par.steps * 0.82);
    if (state.warden) {
      var sol = LF.solveMaze(state.maze, state.fox, state.maze.exit, null);
      var wardenSpot = sol && sol.length > 4 ? sol[3] : state.warden;
      state.warden.x = wardenSpot.x;
      state.warden.y = wardenSpot.y;
      LF.revealAround(state, wardenSpot.x, wardenSpot.y, 3);
    }
    var dirs = LF.DIRS;
    for (var i = 0; i < 4; i++) {
      var cell = state.maze.cells[LF.cellIndex(state.maze, state.fox.x, state.fox.y)];
      if (cell.walls[dirs[i].wall]) {
        state.glow += 3;
        LF.useShears(state, dirs[i]);
        break;
      }
    }
    state.floaters.push({ x: state.fox.x, y: state.fox.y, text: "+1 GLOW", age: 0.2 });
    LF.toast(state, "DEAD END BANKS GLOW — WRONG TURNS PAY");
    state.toastUntil = state.seconds + 99;
  } else if (stage === 2) {
    LF.stageProgress(game, 8, 19);
    game.startLevel(9, "campaign");
    state = game.state;
    LF.walkFoxAlong(game, 0.5, 6);
    LF.bankStagedGlow(game, 6);
    state.seconds = Math.round(state.par.seconds * 0.64);
    state.steps = Math.round(state.par.steps * 0.72);
    LF.releaseScout(state);
    if (state.firefly) state.firefly.t = 0.55;
    LF.layThread(state);
    state.threadUntil = state.seconds + 99;
    LF.toast(state, "FIREFLY SCOUT INKS THE MAP AHEAD · THREAD -5,000");
    state.toastUntil = state.seconds + 99;
  } else if (stage === 3) {
    LF.stageProgress(game, 17, 41);
    game.startLevel(18, "campaign");
    game.screen = "map";
    return;
  } else if (stage === 4) {
    LF.stageProgress(game, 23, 67);
    game.startLevel(24, "campaign");
    state = game.state;
    LF.walkFoxAlong(game, 0.99, 11);
    for (var oi = 0; oi < state.glowOrbs.length; oi++) {
      LF.revealAround(state, state.glowOrbs[oi].x, state.glowOrbs[oi].y, 2);
    }
    LF.bankStagedGlow(game, state.glowTotal);
    state.secretsFound = state.secretsTotal;
    if (state.secrets[0]) state.secrets[0].taken = true;
    state.seconds = Math.round(state.par.seconds * 0.79);
    state.steps = Math.round(state.par.steps * 0.79);
    state.fox.x = state.maze.exit.x;
    state.fox.y = state.maze.exit.y;
    state.fox.px = state.fox.x;
    state.fox.py = state.fox.y;
    game.finishLevel();
  }
  if (game.state) game.state.frozen = true;
};

LF.bootLanternFox = function bootLanternFox() {
  var canvas = document.getElementById("game-canvas");
  var game = new LF.Game(canvas);
  var params = new URLSearchParams(window.location.search);
  var stage = parseInt(params.get("stage") || "0", 10);
  if (stage >= 1 && stage <= 4) LF.applyStage(game, stage);
  game.draw();
  window.requestAnimationFrame(function (stamp) { game.frame(stamp); });
  return game;
};

LF.Game.prototype.frame = function frame(stamp) {
  var dt = Math.min(0.05, (stamp - this.lastStamp) / 1000 || 0.016);
  this.lastStamp = stamp;
  this.update(dt);
  this.draw();
  var self = this;
  window.requestAnimationFrame(function (next) { self.frame(next); });
};

window.addEventListener("DOMContentLoaded", function startLanternFox() {
  window.lanternFoxGame = LF.bootLanternFox();
});
