"use strict";
/* Score arithmetic and the 72-medal table: every number on the HUD is computed here. */
var LF = window.LF;

LF.computeScore = function computeScore(state) {
  var mapPct = LF.mapPercent(state);
  var base = 50000 + state.glowBanked * 500 + state.secretsFound * 2000 + mapPct * 50;
  var multiplied = base * state.def.garden.multiplier;
  var deductions = Math.floor(state.seconds) * 40 + state.steps * 15 + state.threadUses * 500;
  return Math.max(0, multiplied - deductions);
};

LF.scoreFormulaText = function scoreFormulaText(state) {
  var mapPct = LF.mapPercent(state);
  var mult = state.def.garden.multiplier;
  return "SCORE " + LF.formatNumber(LF.computeScore(state)) +
    " = (50,000 + GLOW " + state.glowBanked + "x500 + SECRETS " + state.secretsFound +
    "x2,000 + MAP " + mapPct + "x50) x" + mult +
    " - " + Math.floor(state.seconds) + "s x40 - " + state.steps + " x15" +
    (state.threadUses ? " - THREAD " + state.threadUses + "x500" : "");
};

LF.formatNumber = function formatNumber(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

LF.formatClock = function formatClock(seconds) {
  var s = Math.max(0, Math.floor(seconds));
  var m = Math.floor(s / 60);
  var rest = s % 60;
  return m + ":" + (rest < 10 ? "0" : "") + rest;
};

LF.awardMedals = function awardMedals(state) {
  var allGlow = state.glowBanked >= state.glowTotal && state.glowTotal > 0;
  return {
    swift: state.seconds <= state.par.seconds,
    surefoot: state.steps <= state.par.steps,
    lantern: allGlow && state.secretsFound >= state.secretsTotal
  };
};

LF.countMedals = function countMedals(progress) {
  var total = 0;
  for (var level in progress.medals) {
    var m = progress.medals[level];
    if (m.swift) total++;
    if (m.surefoot) total++;
    if (m.lantern) total++;
  }
  return total;
};
