"use strict";
/* Score arithmetic and the 72-medal table: every number on the HUD is computed here. */
var LF = window.LF;

LF.computeScore = function computeScore(state) {
  var mapPct = LF.mapPercent(state);
  var base = 500000 + state.glowBanked * 5000 + state.secretsFound * 20000 + mapPct * 500;
  var multiplied = base * state.def.garden.multiplier;
  var deductions = Math.floor(state.seconds) * 400 + state.steps * 150 + state.threadUses * 5000;
  return Math.max(0, multiplied - deductions);
};

LF.scoreFormulaText = function scoreFormulaText(state) {
  var mapPct = LF.mapPercent(state);
  var mult = state.def.garden.multiplier;
  return "SCORE " + LF.formatNumber(LF.computeScore(state)) +
    " = (500,000 + GLOW " + state.glowBanked + "x5,000 + SECRETS " + state.secretsFound +
    "x20,000 + MAP " + mapPct + "x500) x" + mult +
    " - " + Math.floor(state.seconds) + "s x400 - " + state.steps + " x150" +
    (state.threadUses ? " - THREAD " + state.threadUses + "x5,000" : "");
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
