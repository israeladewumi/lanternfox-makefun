"use strict";
/* Tiny WebAudio cues generated in code: no audio files, nothing to download. */
var LF = window.LF;
LF.audioContext = null;

LF.ensureAudio = function ensureAudio() {
  if (LF.audioContext) return LF.audioContext;
  var Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  LF.audioContext = new Ctor();
  return LF.audioContext;
};

LF.playTone = function playTone(freq, seconds, type, gainValue, delay) {
  var ctx = LF.ensureAudio();
  if (!ctx) return;
  var start = ctx.currentTime + (delay || 0);
  var osc = ctx.createOscillator();
  var gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue || 0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds);
};

LF.playCue = function playCue(name) {
  if (!LF.audioContext) return;
  if (name === "glow") { LF.playTone(880, 0.16, "sine", 0.09); LF.playTone(1320, 0.22, "sine", 0.07, 0.07); }
  else if (name === "burn") { LF.playTone(180, 0.3, "sawtooth", 0.05); LF.playTone(720, 0.2, "triangle", 0.08, 0.08); }
  else if (name === "scout") { LF.playTone(1046, 0.14, "sine", 0.07); LF.playTone(1568, 0.2, "sine", 0.06, 0.09); }
  else if (name === "thread") { LF.playTone(660, 0.25, "triangle", 0.08); }
  else if (name === "key") { LF.playTone(520, 0.12, "square", 0.05); LF.playTone(780, 0.2, "square", 0.05, 0.1); }
  else if (name === "bump") { LF.playTone(120, 0.09, "triangle", 0.06); }
  else if (name === "caught") { LF.playTone(220, 0.35, "sawtooth", 0.07); }
  else if (name === "finish") {
    LF.playTone(523, 0.22, "triangle", 0.1);
    LF.playTone(659, 0.22, "triangle", 0.1, 0.14);
    LF.playTone(784, 0.34, "triangle", 0.11, 0.28);
    LF.playTone(1046, 0.5, "triangle", 0.1, 0.44);
  }
};
