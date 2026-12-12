"use strict";
/* HUD: rule banner, timer and steps vs par, score math, tools, medals, garden map. */
var LF = window.LF;

LF.HOOK_TEXT = "WRONG TURNS PAY: every dead end banks GLOW — spend 3 GLOW to burn a shortcut through a hedge. The clock never stops.";

LF.drawBanner = function drawBanner(ctx, state) {
  ctx.fillStyle = "#23402e";
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("LANTERNFOX", 16, 38);
  ctx.fillStyle = "#fff7d6";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(LF.HOOK_TEXT, 252, 24);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#d9c69a";
  ctx.fillText("24 levels · 3 gardens · 72 medals · 4 tools · 3 modes · every run timed and step-counted", 252, 46);
};

LF.drawSidePanel = function drawSidePanel(ctx, state, phase) {
  var panel = LF.PANEL;
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 3;
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("PARCHMENT MAP — INKS AS YOU GO", panel.x + 14, panel.y + 28);
  LF.drawParchmentMap(ctx, state, phase);
  var belowY = panel.y + 44 + 352 + 28;
  var solution = LF.solveMaze(state.maze, state.fox, state.maze.exit, state.gateEdgeForSolve());
  var stepsAway = solution ? solution.length - 1 : 0;
  ctx.fillStyle = "#23402e";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("MAP " + LF.mapPercent(state) + "% INKED", panel.x + 14, belowY);
  ctx.fillStyle = "#b8860b";
  ctx.textAlign = "right";
  ctx.fillText(LF.compassToExit(state.fox, state.maze.exit, stepsAway), panel.x + panel.w - 14, belowY);
  ctx.textAlign = "left";
  LF.drawToolShelf(ctx, state, panel.x + 14, belowY + 12, panel.w - 28);
};

LF.toolStatusText = function toolStatusText(state, tool) {
  if (!LF.toolUnlocked(tool, state.def.number)) return "LOCKED · LV " + tool.unlock;
  if (tool.id === "shears") return state.glow >= 3 ? "READY · GLOW " + state.glow : "GLOW " + state.glow + "/3";
  if (tool.id === "scout") return state.scoutCharges + " FIREFLIES";
  if (tool.id === "thread") return state.threadCharges + " CHARGE · -5,000";
  if (tool.id === "key") return state.hasKey ? "KEY IN PAW" : state.gate ? "KEY IN A DEAD END" : "NO GATE HERE";
  return tool.cost;
};

LF.drawToolShelf = function drawToolShelf(ctx, state, x, y, w) {
  var cellW = (w - 8) / 2;
  for (var i = 0; i < LF.TOOLS.length; i++) {
    var tool = LF.TOOLS[i];
    var tx = x + (i % 2) * (cellW + 8);
    var ty = y + Math.floor(i / 2) * 34;
    var unlocked = LF.toolUnlocked(tool, state.def.number);
    ctx.fillStyle = unlocked ? "#fff7d6" : "#ddd0ae";
    ctx.strokeStyle = state.armedTool === tool.id ? "#c0392b" : "#8a6428";
    ctx.lineWidth = state.armedTool === tool.id ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(tx, ty, cellW, 30, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = unlocked ? "#4a3220" : "#8a7a5a";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(tool.key + " " + tool.name.toUpperCase(), tx + 7, ty + 14);
    ctx.font = "11px Georgia, serif";
    ctx.fillText(LF.toolStatusText(state, tool), tx + 7, ty + 26);
  }
};

LF.drawBottomHud = function drawBottomHud(ctx, state, progress) {
  ctx.fillStyle = "#fff7d6";
  ctx.fillRect(16, 592, 1248, 112);
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 592, 1248, 112);
  ctx.textAlign = "left";
  ctx.fillStyle = "#23402e";
  ctx.font = "bold 24px Georgia, serif";
  var modeName = state.mode === "campaign" ? "CAMPAIGN" : state.mode === "sprint" ? "SPRINT" : "ENDLESS HEDGE";
  ctx.fillText(modeName + " · " + state.def.garden.name.toUpperCase() + " x" + state.def.garden.multiplier, 30, 624);
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 22px Georgia, serif";
  var clockText = state.mode === "endless"
    ? "LANTERN " + LF.formatClock(state.lanternLeft) + " LEFT"
    : "TIME " + LF.formatClock(state.seconds) + " / PAR " + LF.formatClock(state.par.seconds);
  ctx.fillText(clockText + "   ·   STEPS " + state.steps + " / PAR " + state.par.steps, 30, 654);
  ctx.fillStyle = "#b8860b";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("GLOW " + state.glowBanked + "/" + state.glowTotal + " BANKED" +
    (state.glow >= 3 ? " · SHEARS READY" : " · " + state.glow + " IN PAW"), 600, 624);
  ctx.fillStyle = "#23402e";
  ctx.textAlign = "right";
  ctx.fillText("MEDALS " + LF.countMedals(progress) + "/72", 1250, 624);
  ctx.textAlign = "left";
  ctx.textAlign = "right";
  if (state.warden) {
    ctx.fillStyle = "#c0392b";
    ctx.fillText("WARDEN " + LF.wardenDistance(state) + " STEPS AWAY", 1250, 654);
  } else if (state.def.shifting) {
    ctx.fillStyle = "#5b4a7a";
    ctx.fillText("HEDGES SHIFT IN " + Math.ceil(20 - (state.seconds % 20)) + "s", 1250, 654);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#33241a";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText(LF.scoreFormulaText(state), 30, 680);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#6b543a";
  ctx.textAlign = "right";
  ctx.fillText("WASD / arrows walk · click corridor to auto-walk · 1-4 tools · R restart · M garden map", 1250, 698);
  ctx.textAlign = "left";
  if (state.toastText && state.seconds <= state.toastUntil) {
    ctx.fillStyle = "rgba(35,64,46,0.94)";
    ctx.beginPath();
    ctx.roundRect(90, 104, 680, 36, 10);
    ctx.fill();
    ctx.fillStyle = "#ffd75e";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.toastText, 430, 127);
    ctx.textAlign = "left";
  }
};

LF.drawResultsPanel = function drawResultsPanel(ctx, state, progress) {
  var cx = 430;
  ctx.fillStyle = "rgba(35,64,46,0.94)";
  ctx.beginPath();
  ctx.roundRect(80, 146, 700, 368, 18);
  ctx.fill();
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 42px Georgia, serif";
  ctx.fillText(state.def.number >= 24 ? "GARDEN COMPLETE!" : "GATE REACHED!", cx, 208);
  ctx.fillStyle = "#fff7d6";
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("LEVEL " + state.def.number + " · " + state.def.name.toUpperCase() +
    " · MAP " + LF.mapPercent(state) + "% INKED", cx, 246);
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("TIME " + LF.formatClock(state.seconds) + " / PAR " + LF.formatClock(state.par.seconds) +
    "   ·   STEPS " + state.steps + " / PAR " + state.par.steps, cx, 284);
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(LF.scoreFormulaText(state), cx, 320);
  var medals = LF.awardMedals(state);
  var kinds = LF.MEDAL_KINDS;
  for (var i = 0; i < kinds.length; i++) {
    var mx = 310 + i * 120;
    var earned = medals[kinds[i].id];
    ctx.fillStyle = earned ? "#ffd75e" : "#6b7a6b";
    ctx.beginPath(); ctx.arc(mx, 380, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6428";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#4a3220";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText(kinds[i].glyph, mx, 390);
    ctx.fillStyle = "#fff7d6";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText(kinds[i].name.toUpperCase(), mx, 436);
  }
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillStyle = "#ffd75e";
  if (state.def.number >= 24) {
    ctx.fillText("ENDLESS HEDGE UNLOCKED", cx, 472);
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText("MEDALS " + LF.countMedals(progress) + "/72 · PRESS ENTER", cx, 498);
  } else {
    ctx.fillText("NEXT: LV " + (state.def.number + 1) + " · " +
      LF.LEVEL_NAMES[state.def.number].toUpperCase(), cx, 472);
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText("MEDALS " + LF.countMedals(progress) + "/72 · PRESS ENTER", cx, 498);
  }
  ctx.textAlign = "left";
};

LF.drawGardenMap = function drawGardenMap(ctx, progress, hoverLevel) {
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(0, 56, 1280, 664);
  ctx.textAlign = "left";
  ctx.fillStyle = "#23402e";
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("THE THREE GARDENS — 24 LEVELS, 72 MEDALS", 30, 104);
  ctx.fillStyle = "#b8860b";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("MEDALS " + LF.countMedals(progress) + "/72", 1250, 104);
  ctx.textAlign = "left";
  for (var g = 0; g < 3; g++) {
    LF.drawGardenRow(ctx, progress, g, 30, 128 + g * 118);
  }
  LF.drawMedalWall(ctx, progress, 30, 492);
  LF.drawModeCards(ctx, progress, 700, 492);
};

LF.drawGardenRow = function drawGardenRow(ctx, progress, gardenIndex, x, y) {
  var garden = LF.GARDENS[gardenIndex];
  ctx.fillStyle = garden.hedge;
  ctx.beginPath();
  ctx.roundRect(x, y, 1220, 104, 14);
  ctx.fill();
  ctx.fillStyle = "#fff7d6";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText((gardenIndex + 1) + ". " + garden.name.toUpperCase() + "  x" + garden.multiplier, x + 18, y + 36);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#e8dcc0";
  ctx.fillText(garden.blurb, x + 18, y + 60);
  for (var i = 0; i < 8; i++) {
    var level = gardenIndex * 8 + i + 1;
    var cx = x + 560 + i * 82;
    var cy = y + 52;
    var done = progress.completed[level];
    var unlocked = level <= progress.unlocked;
    ctx.fillStyle = done ? "#ffd75e" : unlocked ? "#fff7d6" : "#7a8a7a";
    ctx.strokeStyle = "#4a3220";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4a3220";
    ctx.font = "bold 24px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(String(level), cx, cy + 2);
    var medals = progress.medals[level] || {};
    var dots = (medals.swift ? "S" : "·") + (medals.surefoot ? "F" : "·") + (medals.lantern ? "L" : "·");
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText(dots, cx, cy + 20);
    ctx.textAlign = "left";
  }
};

LF.drawMedalWall = function drawMedalWall(ctx, progress, x, y) {
  ctx.fillStyle = "#fff7d6";
  ctx.strokeStyle = "#8a6428";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, 640, 196, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("MEDAL WALL — 3 PER LEVEL, 72 IN ALL", x + 16, y + 32);
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillStyle = "#6b4a2a";
  ctx.fillText("S", x + 14, y + 71);
  ctx.fillText("F", x + 14, y + 111);
  ctx.fillText("L", x + 14, y + 151);
  for (var level = 1; level <= 24; level++) {
    var medals = progress.medals[level] || {};
    var kinds = ["swift", "surefoot", "lantern"];
    for (var k = 0; k < 3; k++) {
      var mx = x + 44 + (level - 1) * 24;
      var my = y + 66 + k * 40;
      ctx.fillStyle = medals[kinds[k]] ? "#ffd75e" : "#ddd0ae";
      ctx.strokeStyle = "#8a6428";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#6b543a";
  ctx.fillText("Swift: under par time · Surefoot: under par steps · Lantern: all Glow + secret", x + 16, y + 182);
};

LF.drawModeCards = function drawModeCards(ctx, progress, x, y) {
  for (var i = 0; i < LF.MODES.length; i++) {
    var mode = LF.MODES[i];
    var cx = x + i * 186;
    ctx.fillStyle = i === 0 ? "#23402e" : i === 1 ? "#5b4a7a" : "#1f4d4a";
    ctx.beginPath();
    ctx.roundRect(cx, y, 172, 118, 12);
    ctx.fill();
    ctx.fillStyle = "#ffd75e";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(mode.name.toUpperCase(), cx + 86, y + 36);
    ctx.fillStyle = "#fff7d6";
    ctx.font = "14px Georgia, serif";
    var words = mode.blurb.split(" ");
    var line = "", lineY = y + 62;
    for (var w = 0; w < words.length; w++) {
      if ((line + " " + words[w]).length > 22) {
        ctx.fillText(line, cx + 86, lineY);
        line = words[w];
        lineY += 19;
      } else {
        line = line ? line + " " + words[w] : words[w];
      }
    }
    ctx.fillText(line, cx + 86, lineY);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("TOOLS: 1 SHEARS LV1 · 2 SCOUT LV5 · 3 THREAD LV9 · 4 KEY LV13", x, y + 152);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#6b543a";
  ctx.fillText("Click a gold or cream level node to play. Wrong turns pay: bank Glow, burn shortcuts.", x, y + 180);
};
