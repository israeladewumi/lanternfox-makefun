"use strict";
/* Seeded maze generation, BFS solving and par calculation for LANTERNFOX. */
var LF = window.LF;

LF.mulberry32 = function mulberry32(seed) {
  var a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

LF.DIRS = [
  { name: "N", dx: 0, dy: -1, wall: 0, opposite: 2 },
  { name: "E", dx: 1, dy: 0, wall: 1, opposite: 3 },
  { name: "S", dx: 0, dy: 1, wall: 2, opposite: 0 },
  { name: "W", dx: -1, dy: 0, wall: 3, opposite: 1 }
];

LF.cellIndex = function cellIndex(maze, x, y) { return y * maze.w + x; };
LF.inBounds = function inBounds(maze, x, y) {
  return x >= 0 && y >= 0 && x < maze.w && y < maze.h;
};

LF.generateMaze = function generateMaze(size, seed) {
  var rand = LF.mulberry32(seed);
  var maze = { w: size, h: size, cells: [], seed: seed };
  var x, y, i;
  for (y = 0; y < size; y++) {
    for (x = 0; x < size; x++) {
      maze.cells.push({ x: x, y: y, walls: [true, true, true, true], visited: false });
    }
  }
  var stack = [maze.cells[0]];
  maze.cells[0].visited = true;
  while (stack.length) {
    var current = stack[stack.length - 1];
    var options = [];
    for (i = 0; i < 4; i++) {
      var d = LF.DIRS[i];
      var nx = current.x + d.dx, ny = current.y + d.dy;
      if (LF.inBounds(maze, nx, ny) && !maze.cells[LF.cellIndex(maze, nx, ny)].visited) {
        options.push(d);
      }
    }
    if (!options.length) { stack.pop(); continue; }
    var dir = options[Math.floor(rand() * options.length)];
    var next = maze.cells[LF.cellIndex(maze, current.x + dir.dx, current.y + dir.dy)];
    current.walls[dir.wall] = false;
    next.walls[dir.opposite] = false;
    next.visited = true;
    stack.push(next);
  }
  /* Braid: knock through a few extra hedges so routes can loop and shortcuts matter. */
  var braidCount = Math.floor(size * size * 0.16);
  for (i = 0; i < braidCount; i++) {
    var cx = 1 + Math.floor(rand() * (size - 2));
    var cy = 1 + Math.floor(rand() * (size - 2));
    var cell = maze.cells[LF.cellIndex(maze, cx, cy)];
    var bd = LF.DIRS[Math.floor(rand() * 4)];
    var bx = cx + bd.dx, by = cy + bd.dy;
    if (LF.inBounds(maze, bx, by)) {
      cell.walls[bd.wall] = false;
      maze.cells[LF.cellIndex(maze, bx, by)].walls[bd.opposite] = false;
    }
  }
  maze.start = { x: 0, y: size - 1 };
  maze.exit = { x: size - 1, y: 0 };
  maze.deadEnds = LF.findDeadEnds(maze);
  return maze;
};

LF.openNeighbours = function openNeighbours(maze, x, y, blockedEdge) {
  var cell = maze.cells[LF.cellIndex(maze, x, y)];
  var out = [];
  for (var i = 0; i < 4; i++) {
    var d = LF.DIRS[i];
    if (cell.walls[d.wall]) continue;
    var nx = x + d.dx, ny = y + d.dy;
    if (!LF.inBounds(maze, nx, ny)) continue;
    if (blockedEdge && LF.sameEdge(blockedEdge, x, y, nx, ny)) continue;
    out.push({ x: nx, y: ny, dir: d });
  }
  return out;
};

LF.sameEdge = function sameEdge(edge, x1, y1, x2, y2) {
  return (edge.x1 === x1 && edge.y1 === y1 && edge.x2 === x2 && edge.y2 === y2) ||
         (edge.x1 === x2 && edge.y1 === y2 && edge.x2 === x1 && edge.y2 === y1);
};

LF.solveMaze = function solveMaze(maze, from, to, blockedEdge) {
  var prev = {};
  var queue = [{ x: from.x, y: from.y }];
  var seen = {};
  seen[from.x + "," + from.y] = true;
  while (queue.length) {
    var cur = queue.shift();
    if (cur.x === to.x && cur.y === to.y) break;
    var neighbours = LF.openNeighbours(maze, cur.x, cur.y, blockedEdge);
    for (var i = 0; i < neighbours.length; i++) {
      var n = neighbours[i];
      var key = n.x + "," + n.y;
      if (seen[key]) continue;
      seen[key] = true;
      prev[key] = cur;
      queue.push({ x: n.x, y: n.y });
    }
  }
  if (!seen[to.x + "," + to.y]) return null;
  var path = [{ x: to.x, y: to.y }];
  var step = to;
  while (!(step.x === from.x && step.y === from.y)) {
    step = prev[step.x + "," + step.y];
    if (!step) return null;
    path.push({ x: step.x, y: step.y });
  }
  path.reverse();
  return path;
};

LF.findDeadEnds = function findDeadEnds(maze) {
  var ends = [];
  for (var y = 0; y < maze.h; y++) {
    for (var x = 0; x < maze.w; x++) {
      var cell = maze.cells[LF.cellIndex(maze, x, y)];
      var open = cell.walls.filter(function (w) { return !w; }).length;
      var isStart = x === maze.start.x && y === maze.start.y;
      var isExit = x === maze.exit.x && y === maze.exit.y;
      if (open === 1 && !isStart && !isExit) ends.push({ x: x, y: y });
    }
  }
  return ends;
};

LF.parForLevel = function parForLevel(def, solutionLength) {
  var parSteps = Math.max(10, Math.round(solutionLength * def.parFactor));
  var parSeconds = Math.max(20, Math.round(parSteps * 0.85));
  return { steps: parSteps, seconds: parSeconds };
};

LF.compassToExit = function compassToExit(from, exit, stepsAway) {
  var dx = exit.x - from.x, dy = exit.y - from.y;
  var ns = dy < 0 ? "N" : dy > 0 ? "S" : "";
  var ew = dx > 0 ? "E" : dx < 0 ? "W" : "";
  var bearing = (ns + ew) || "HERE";
  return "EXIT " + stepsAway + " STEPS " + bearing;
};
