"use strict";
/* Main lantern-lit maze view and the parchment map that inks in as you explore. */
var LF = window.LF;

LF.VIEW = { x: 16, y: 68, w: 828, h: 512, cell: 72, cols: 11, rows: 7 };
LF.PANEL = { x: 860, y: 68, w: 404, h: 512 };

LF.hashSpeckle = function hashSpeckle(x, y, salt) {
  var n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

LF.cameraFor = function cameraFor(state) {
  var view = LF.VIEW;
  /* The fox stays centred; hedge beyond the maze edge fills the frame. */
  var camX = state.fox.px - (view.cols - 1) / 2 - 0.25;
  var camY = state.fox.py - (view.rows - 1) / 2 - 0.1;
  return { x: camX, y: camY };
};

LF.cellToScreen = function cellToScreen(state, cam, x, y) {
  var view = LF.VIEW;
  return {
    x: view.x + (x - cam.x) * view.cell + view.cell / 2,
    y: view.y + (y - cam.y) * view.cell + view.cell / 2
  };
};

LF.drawMazeView = function drawMazeView(ctx, state, phase) {
  var view = LF.VIEW;
  var garden = state.def.garden;
  var cam = LF.cameraFor(state);
  ctx.save();
  ctx.beginPath();
  ctx.rect(view.x, view.y, view.w, view.h);
  ctx.clip();
  ctx.fillStyle = "#241a12";
  ctx.fillRect(view.x, view.y, view.w, view.h);
  var startX = Math.floor(cam.x) - 1, startY = Math.floor(cam.y) - 1;
  for (var y = startY; y < startY + view.rows + 2; y++) {
    for (var x = startX; x < startX + view.cols + 2; x++) {
      LF.drawMazeCell(ctx, state, cam, x, y, phase);
    }
  }
  LF.drawThreadPath(ctx, state, cam, phase);
  LF.drawPickups(ctx, state, cam, phase);
  if (state.warden) {
    var wp = LF.cellToScreen(state, cam, state.warden.x, state.warden.y);
    LF.drawWarden(ctx, wp.x, wp.y, 62, phase);
  }
  var gate = LF.cellToScreen(state, cam, state.maze.exit.x, state.maze.exit.y);
  LF.drawGoldenGate(ctx, gate.x, gate.y, 64, state.finished, phase);
  LF.drawFirefly(ctx, state, cam, phase);
  var foxPos = LF.cellToScreen(state, cam, state.fox.px, state.fox.py);
  LF.drawFox(ctx, foxPos.x, foxPos.y, 66, state.fox.facing, phase);
  LF.drawFloaters(ctx, state, cam);
  LF.drawLanternVignette(ctx, state, foxPos);
  LF.drawBurntLabels(ctx, state, cam);
  LF.drawExitBeacon(ctx, state, cam, gate);
  if (state.warden) LF.drawWardenLabel(ctx, state, cam);
  ctx.restore();
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 3;
  ctx.strokeRect(view.x, view.y, view.w, view.h);
  ctx.fillStyle = garden.hedge;
  ctx.fillRect(view.x, view.y, 250, 30);
  ctx.fillStyle = "#fff7d6";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("LV " + state.def.number + " · " + state.def.name.toUpperCase(), view.x + 10, view.y + 21);
};

LF.drawExitBeacon = function drawExitBeacon(ctx, state, cam, gate) {
  var view = LF.VIEW;
  var inView = gate.x > view.x + 40 && gate.x < view.x + view.w - 40 &&
    gate.y > view.y + 56 && gate.y < view.y + view.h - 30;
  if (inView || state.finished) return;
  var solution = LF.solveMaze(state.maze, state.fox, state.maze.exit,
    state.gateEdgeForSolve());
  var steps = solution ? solution.length - 1 : 0;
  var bx = Math.max(view.x + 118, Math.min(view.x + view.w - 118, gate.x));
  var by = Math.max(view.y + 92, Math.min(view.y + view.h - 34, gate.y));
  var angle = Math.atan2(gate.y - by, gate.x - bx);
  ctx.save();
  ctx.fillStyle = "rgba(107,74,42,0.94)";
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(bx - 112, by - 19, 224, 38, 19); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd75e";
  ctx.save();
  ctx.translate(bx - 88, by);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff7d6";
  ctx.fillText("EXIT GATE · " + steps + " STEPS", bx + 14, by + 6);
  ctx.restore();
};

LF.drawBurntLabels = function drawBurntLabels(ctx, state, cam) {
  var view = LF.VIEW;
  for (var i = 0; i < state.shortcutsBurnt.length; i++) {
    var cut = state.shortcutsBurnt[i];
    var p = LF.cellToScreen(state, cam, cut.x1, cut.y1);
    if (p.x < view.x + 70 || p.x > view.x + view.w - 70 ||
        p.y < view.y + 40 || p.y > view.y + view.h - 40) continue;
    ctx.save();
    ctx.fillStyle = "rgba(58,36,21,0.94)";
    ctx.strokeStyle = "#ff8c42";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(p.x - 66, p.y + 14, 132, 24, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffd75e";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SHORTCUT BURNT", p.x, p.y + 30);
    ctx.restore();
  }
};

LF.drawWardenLabel = function drawWardenLabel(ctx, state, cam) {
  var view = LF.VIEW;
  var wp = LF.cellToScreen(state, cam, state.warden.x, state.warden.y);
  if (wp.x < view.x + 60 || wp.x > view.x + view.w - 60 ||
      wp.y < view.y + 40 || wp.y > view.y + view.h - 44) return;
  ctx.save();
  ctx.fillStyle = "rgba(22,40,28,0.92)";
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(wp.x - 62, wp.y + 34, 124, 24, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("HEDGE WARDEN", wp.x, wp.y + 51);
  ctx.restore();
};

LF.drawMazeCell = function drawMazeCell(ctx, state, cam, x, y, phase) {
  var view = LF.VIEW;
  var garden = state.def.garden;
  var px = view.x + (x - cam.x) * view.cell;
  var py = view.y + (y - cam.y) * view.cell;
  if (!LF.inBounds(state.maze, x, y)) {
    ctx.fillStyle = garden.hedge;
    ctx.fillRect(px, py, view.cell, view.cell);
    LF.drawHedgeSpeckles(ctx, px, py, x, y, garden);
    return;
  }
  var cell = state.maze.cells[LF.cellIndex(state.maze, x, y)];
  ctx.fillStyle = garden.path;
  ctx.fillRect(px, py, view.cell, view.cell);
  ctx.fillStyle = "rgba(201,123,74,0.35)";
  for (var i = 0; i < 4; i++) {
    var sx = px + 8 + LF.hashSpeckle(x, y, i) * 48;
    var sy = py + 8 + LF.hashSpeckle(y, x, i + 9) * 48;
    ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  if (LF.hashSpeckle(x, y, 31) > 0.55) {
    ctx.fillStyle = "rgba(160,128,92,0.40)";
    ctx.beginPath();
    ctx.ellipse(px + 20 + LF.hashSpeckle(x, y, 32) * 32,
      py + 20 + LF.hashSpeckle(y, x, 33) * 32, 11, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(90,130,70,0.55)";
  ctx.lineWidth = 2;
  for (var g = 0; g < 3; g++) {
    var gx = px + 10 + LF.hashSpeckle(x, y, 40 + g) * 52;
    var gy = py + 14 + LF.hashSpeckle(y, x, 44 + g) * 46;
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx - 3, gy - 8, gx - 6, gy - 11);
    ctx.moveTo(gx + 4, gy); ctx.quadraticCurveTo(gx + 5, gy - 9, gx + 9, gy - 12);
    ctx.stroke();
  }
  var wall = 17;
  if (cell.walls[0]) LF.drawHedgeBar(ctx, px, py, view.cell, wall, x, y, 0, garden);
  if (cell.walls[2]) LF.drawHedgeBar(ctx, px, py + view.cell - wall, view.cell, wall, x, y, 2, garden);
  if (cell.walls[3]) LF.drawHedgeBar(ctx, px, py, wall, view.cell, x, y, 3, garden);
  if (cell.walls[1]) LF.drawHedgeBar(ctx, px + view.cell - wall, py, wall, view.cell, x, y, 1, garden);
  LF.drawShiftingHedge(ctx, state, x, y, px, py, phase);
  LF.drawGateEdge(ctx, state, x, y, px, py);
  LF.drawBurntShortcut(ctx, state, x, y, px, py, phase);
  var alpha = LF.lanternAlpha(state, x, y);
  if (alpha > 0) {
    ctx.fillStyle = "rgba(18,14,24," + alpha + ")";
    ctx.fillRect(px, py, view.cell, view.cell);
  }
};

LF.drawHedgeBar = function drawHedgeBar(ctx, px, py, w, h, x, y, side, garden) {
  ctx.fillStyle = garden.hedge;
  ctx.beginPath();
  ctx.roundRect(px - 1, py - 1, w + 2, h + 2, 8);
  ctx.fill();
  ctx.fillStyle = garden.hedgeLight;
  for (var i = 0; i < 5; i++) {
    var sx = px + 4 + LF.hashSpeckle(x + side, y, i) * Math.max(4, w - 8);
    var sy = py + 4 + LF.hashSpeckle(y, x + side, i + 4) * Math.max(4, h - 8);
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (var j = 0; j < 4; j++) {
    var lx = px + 5 + LF.hashSpeckle(x + side, y, 50 + j) * Math.max(4, w - 10);
    var ly = py + 5 + LF.hashSpeckle(y, x + side, 55 + j) * Math.max(4, h - 10);
    ctx.fillStyle = garden.hedgeLight;
    ctx.beginPath(); ctx.arc(lx, ly, 5.5, 0, Math.PI * 2); ctx.fill();
    if (LF.hashSpeckle(x, y + side, 60 + j) > 0.68) {
      ctx.fillStyle = garden.accent;
      ctx.beginPath(); ctx.arc(lx, ly, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd75e";
      ctx.beginPath(); ctx.arc(lx, ly, 1.2, 0, Math.PI * 2); ctx.fill();
    }
  }
};

LF.drawHedgeSpeckles = function drawHedgeSpeckles(ctx, px, py, x, y, garden) {
  ctx.fillStyle = garden.hedgeLight;
  for (var i = 0; i < 9; i++) {
    var sx = px + 6 + LF.hashSpeckle(x, y, i) * 52;
    var sy = py + 6 + LF.hashSpeckle(y, x, i + 3) * 52;
    ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
  }
};

LF.drawShiftingHedge = function drawShiftingHedge(ctx, state, x, y, px, py, phase) {
  if (!state.shiftingEdges) return;
  for (var i = 0; i < state.shiftingEdges.length; i++) {
    var edge = state.shiftingEdges[i];
    if (!((edge.x1 === x && edge.y1 === y) || (edge.x2 === x && edge.y2 === y))) continue;
    var cycle = (state.seconds % 20) / 20;
    var open = LF.shiftingIsOpen(state, edge);
    ctx.save();
    ctx.strokeStyle = open ? "#7ac74f" : "#e0a458";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px + 32, py + 32, 15, -Math.PI / 2, -Math.PI / 2 + cycle * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff7d6";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(open ? "OPEN" : Math.ceil(20 - (state.seconds % 20)) + "s", px + 32, py + 36);
    ctx.restore();
  }
};

LF.shiftingIsOpen = function shiftingIsOpen(state, edge) {
  return Math.floor(state.seconds / 20) % 2 === 0;
};

LF.drawGateEdge = function drawGateEdge(ctx, state, x, y, px, py) {
  if (!state.gate || state.gate.open) return;
  if (!((state.gate.x1 === x && state.gate.y1 === y) ||
        (state.gate.x2 === x && state.gate.y2 === y))) return;
  ctx.strokeStyle = "#5a3420";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px + 10, py + 54); ctx.quadraticCurveTo(px + 32, py + 6, px + 54, py + 54);
  ctx.stroke();
  ctx.fillStyle = "#c9962e";
  ctx.beginPath(); ctx.arc(px + 32, py + 34, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33241a";
  ctx.beginPath(); ctx.arc(px + 32, py + 32, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(px + 30, 0 + py + 34, 4, 7);
};

LF.drawBurntShortcut = function drawBurntShortcut(ctx, state, x, y, px, py, phase) {
  for (var i = 0; i < state.shortcutsBurnt.length; i++) {
    var cut = state.shortcutsBurnt[i];
    if (!((cut.x1 === x && cut.y1 === y) || (cut.x2 === x && cut.y2 === y))) continue;
    ctx.fillStyle = "#3a2415";
    ctx.beginPath(); ctx.arc(px + 32, py + 32, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff8c42";
    for (var j = 0; j < 6; j++) {
      var ex = px + 20 + LF.hashSpeckle(x, y, j + 20) * 24;
      var ey = py + 20 + LF.hashSpeckle(y, x, j + 30) * 24;
      ctx.beginPath(); ctx.arc(ex, ey, 2.6 + Math.sin(phase * 8 + j), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffd75e";
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
  }
};

LF.drawPickups = function drawPickups(ctx, state, cam, phase) {
  var i, pos;
  for (i = 0; i < state.glowOrbs.length; i++) {
    var orb = state.glowOrbs[i];
    if (orb.taken || LF.lanternAlpha(state, orb.x, orb.y) > 0.5) continue;
    pos = LF.cellToScreen(state, cam, orb.x, orb.y);
    LF.drawGlowOrb(ctx, pos.x, pos.y, 56, phase);
  }
  for (i = 0; i < state.secrets.length; i++) {
    var secret = state.secrets[i];
    if (secret.taken || LF.lanternAlpha(state, secret.x, secret.y) > 0.5) continue;
    pos = LF.cellToScreen(state, cam, secret.x, secret.y);
    LF.drawSecretAcorn(ctx, pos.x, pos.y, 54);
  }
  if (state.keySpot && !state.hasKey &&
      LF.lanternAlpha(state, state.keySpot.x, state.keySpot.y) <= 0.5) {
    pos = LF.cellToScreen(state, cam, state.keySpot.x, state.keySpot.y);
    LF.drawBrassKey(ctx, pos.x, pos.y, 58);
  }
};

LF.drawThreadPath = function drawThreadPath(ctx, state, cam, phase) {
  if (!state.threadPath || state.seconds > state.threadUntil) return;
  ctx.save();
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -phase * 30;
  ctx.beginPath();
  for (var i = 0; i < state.threadPath.length; i++) {
    var p = LF.cellToScreen(state, cam, state.threadPath[i].x, state.threadPath[i].y);
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.restore();
};

LF.drawFirefly = function drawFirefly(ctx, state, cam, phase) {
  if (!state.firefly) return;
  var f = state.firefly;
  var x = f.x + (f.tx - f.x) * f.t;
  var y = f.y + (f.ty - f.y) * f.t + Math.sin(phase * 9) * 0.25;
  var pos = LF.cellToScreen(state, cam, x, y);
  var glow = ctx.createRadialGradient(pos.x, pos.y, 1, pos.x, pos.y, 30);
  glow.addColorStop(0, "rgba(190,255,150,0.95)");
  glow.addColorStop(1, "rgba(190,255,150,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#eaffb0";
  ctx.beginPath(); ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2); ctx.fill();
};

LF.drawFloaters = function drawFloaters(ctx, state, cam) {
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  for (var i = 0; i < state.floaters.length; i++) {
    var fl = state.floaters[i];
    var pos = LF.cellToScreen(state, cam, fl.x, fl.y);
    ctx.fillStyle = "rgba(74,50,32,0.85)";
    ctx.fillText(fl.text, pos.x + 2, pos.y - 34 - fl.age * 26 + 2);
    ctx.fillStyle = "#ffd75e";
    ctx.fillText(fl.text, pos.x, pos.y - 34 - fl.age * 26);
  }
};

LF.drawLanternVignette = function drawLanternVignette(ctx, state, foxPos) {
  var view = LF.VIEW;
  var radius = state.def.garden.lantern * view.cell + 40;
  var grad = ctx.createRadialGradient(foxPos.x, foxPos.y, radius * 0.55, foxPos.x, foxPos.y, radius * 1.25);
  grad.addColorStop(0, "rgba(20,14,10,0)");
  grad.addColorStop(1, "rgba(20,14,10,0.42)");
  ctx.fillStyle = grad;
  ctx.fillRect(view.x, view.y, view.w, view.h);
};

LF.drawParchmentMap = function drawParchmentMap(ctx, state, phase) {
  var panel = LF.PANEL;
  var mapX = panel.x + 18, mapY = panel.y + 44;
  var mapSize = 352;
  var cell = mapSize / state.maze.w;
  ctx.fillStyle = "#efe0ba";
  ctx.fillRect(mapX - 6, mapY - 6, mapSize + 12, mapSize + 12);
  ctx.strokeStyle = "#8a6428";
  ctx.lineWidth = 2;
  ctx.strokeRect(mapX - 6, mapY - 6, mapSize + 12, mapSize + 12);
  for (var y = 0; y < state.maze.h; y++) {
    for (var x = 0; x < state.maze.w; x++) {
      var px = mapX + x * cell, py = mapY + y * cell;
      if (!LF.isExplored(state, x, y)) {
        ctx.fillStyle = "#d9c69a";
        ctx.fillRect(px, py, cell, cell);
        continue;
      }
      ctx.fillStyle = "#fbf3da";
      ctx.fillRect(px, py, cell, cell);
      var mazeCell = state.maze.cells[LF.cellIndex(state.maze, x, y)];
      ctx.strokeStyle = "#4a3220";
      ctx.lineWidth = Math.max(1.4, cell * 0.16);
      ctx.beginPath();
      if (mazeCell.walls[0]) { ctx.moveTo(px, py); ctx.lineTo(px + cell, py); }
      if (mazeCell.walls[1]) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
      if (mazeCell.walls[2]) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
      if (mazeCell.walls[3]) { ctx.moveTo(px, py); ctx.lineTo(px, py + cell); }
      ctx.stroke();
      if (state.stampedEnds[x + "," + y]) {
        ctx.strokeStyle = "#c0392b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + cell * 0.28, py + cell * 0.28);
        ctx.lineTo(px + cell * 0.72, py + cell * 0.72);
        ctx.moveTo(px + cell * 0.72, py + cell * 0.28);
        ctx.lineTo(px + cell * 0.28, py + cell * 0.72);
        ctx.stroke();
      }
    }
  }
  LF.drawMapMarkers(ctx, state, mapX, mapY, cell, phase, mapSize);
};

LF.drawMapMarkers = function drawMapMarkers(ctx, state, mapX, mapY, cell, phase, mapSize) {
  function at(x, y) { return { x: mapX + (x + 0.5) * cell, y: mapY + (y + 0.5) * cell }; }
  var i, p;
  for (i = 0; i < state.glowOrbs.length; i++) {
    if (state.glowOrbs[i].taken || !LF.isExplored(state, state.glowOrbs[i].x, state.glowOrbs[i].y)) continue;
    p = at(state.glowOrbs[i].x, state.glowOrbs[i].y);
    ctx.fillStyle = "#f2b134";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3, cell * 0.28), 0, Math.PI * 2); ctx.fill();
  }
  if (state.keySpot && !state.hasKey && LF.isExplored(state, state.keySpot.x, state.keySpot.y)) {
    p = at(state.keySpot.x, state.keySpot.y);
    LF.drawBrassKey(ctx, p.x, p.y, Math.max(22, cell * 1.7));
  }
  if (state.gate && !state.gate.open) {
    p = at(state.gate.x1, state.gate.y1);
    ctx.fillStyle = "#8a4a22";
    ctx.fillRect(p.x - 6, p.y - 6, 12, 12);
  }
  p = at(state.maze.exit.x, state.maze.exit.y);
  ctx.fillStyle = "#ffd75e";
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(7, cell * 0.55), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  var pillX = Math.max(mapX + 30, Math.min(mapX + mapSize - 30, p.x));
  if (state.fox.x === state.maze.exit.x && state.fox.y === state.maze.exit.y) {
    pillX = Math.max(mapX + 30, pillX - 52);
  }
  var pillY = Math.max(mapY + 14, Math.min(mapY + mapSize - 14, p.y));
  ctx.fillStyle = "#6b4a2a";
  ctx.beginPath(); ctx.roundRect(pillX - 29, pillY - 12, 58, 24, 12); ctx.fill();
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", pillX, pillY + 5);
  if (state.warden && LF.isExplored(state, state.warden.x, state.warden.y)) {
    p = at(state.warden.x, state.warden.y);
    ctx.fillStyle = "#23402e";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(6, cell * 0.45), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd75e";
    ctx.beginPath(); ctx.arc(p.x - 2, p.y - 1, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + 2, p.y - 1, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  p = at(state.fox.x, state.fox.y);
  ctx.fillStyle = "#e87f3d";
  ctx.strokeStyle = "#fff7d6";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(6, cell * 0.5), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#33241a";
  ctx.font = "bold 10px Georgia, serif";
  ctx.fillText("FOX", p.x, p.y < mapY + 26 ? p.y + Math.max(16, cell) : p.y - Math.max(9, cell * 0.7));
};
