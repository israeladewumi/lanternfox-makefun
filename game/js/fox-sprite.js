"use strict";
/* Canvas-drawn characters: the lantern fox, the Hedge Warden, gate, key and acorns. */
var LF = window.LF;

LF.drawFox = function drawFox(ctx, cx, cy, size, facing, bobPhase) {
  var s = size / 64;
  var bob = Math.sin(bobPhase * 6) * 2 * s;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(facing < 0 ? -s : s, s);
  /* tail */
  ctx.fillStyle = "#d96f32";
  ctx.beginPath();
  ctx.ellipse(-24, 8, 16, 9, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.ellipse(-34, 14, 8, 6, -0.6, 0, Math.PI * 2);
  ctx.fill();
  /* body */
  ctx.fillStyle = "#e87f3d";
  ctx.beginPath();
  ctx.ellipse(-2, 10, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.ellipse(2, 16, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  /* legs */
  ctx.fillStyle = "#8a4a22";
  ctx.fillRect(-14, 20, 6, 10);
  ctx.fillRect(6, 20, 6, 10);
  /* head */
  ctx.fillStyle = "#f08a44";
  ctx.beginPath();
  ctx.ellipse(16, -8, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  /* ears */
  ctx.fillStyle = "#d96f32";
  ctx.beginPath();
  ctx.moveTo(6, -18); ctx.lineTo(8, -32); ctx.lineTo(16, -20); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -20); ctx.lineTo(26, -32); ctx.lineTo(30, -18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5a3420";
  ctx.beginPath();
  ctx.moveTo(9, -21); ctx.lineTo(10, -28); ctx.lineTo(14, -21); ctx.closePath(); ctx.fill();
  /* muzzle and eye */
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.ellipse(27, -2, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#33241a";
  ctx.beginPath(); ctx.arc(34, -4, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -11, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(21, -12, 1, 0, Math.PI * 2); ctx.fill();
  /* lantern in paw */
  ctx.strokeStyle = "#6b4a2a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(28, 16); ctx.stroke();
  var glow = ctx.createRadialGradient(32, 22, 2, 32, 22, 26);
  glow.addColorStop(0, "rgba(255,214,110,0.95)");
  glow.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(32, 22, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a6428";
  ctx.fillRect(26, 12, 12, 4);
  ctx.fillRect(26, 28, 12, 4);
  ctx.fillStyle = "#ffd75e";
  ctx.fillRect(28, 16, 8, 12);
  ctx.restore();
};

LF.drawWarden = function drawWarden(ctx, cx, cy, size, phase) {
  var s = size / 64;
  ctx.save();
  ctx.translate(cx, cy + Math.sin(phase * 3) * 1.5 * s);
  ctx.scale(s, s);
  ctx.fillStyle = "#23402e";
  ctx.beginPath();
  ctx.ellipse(0, 4, 19, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e5e3a";
  var blobs = [[-13, -14], [10, -20], [14, 6], [-15, 12], [0, -28], [-6, 22], [9, 24]];
  for (var i = 0; i < blobs.length; i++) {
    ctx.beginPath();
    ctx.arc(blobs[i][0], blobs[i][1], 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffd75e";
  ctx.beginPath(); ctx.arc(-6, -12, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -12, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#16281c";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = "#c97b4a";
  ctx.beginPath(); ctx.arc(0, -34, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

LF.drawGoldenGate = function drawGoldenGate(ctx, cx, cy, size, open, phase) {
  var s = size / 64;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  var rays = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
  rays.addColorStop(0, "rgba(255,215,94,0.85)");
  rays.addColorStop(1, "rgba(255,215,94,0)");
  ctx.fillStyle = rays;
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-18, 26); ctx.lineTo(-18, -8);
  ctx.quadraticCurveTo(0, -30, 18, -8);
  ctx.lineTo(18, 26);
  ctx.stroke();
  ctx.fillStyle = open ? "#fff0b3" : "#f2b134";
  ctx.fillRect(-15, -6, open ? 7 : 13, 32);
  ctx.fillRect(open ? 8 : 2, -6, open ? 7 : 13, 32);
  ctx.strokeStyle = "#8a6428";
  ctx.lineWidth = 2;
  for (var i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-15, 2 + i * 7); ctx.lineTo(15, 2 + i * 7); ctx.stroke();
  }
  var labelY = -40 - Math.sin(phase * 4) * 2;
  ctx.fillStyle = "#6b4a2a";
  ctx.beginPath(); ctx.roundRect(-27, labelY - 13, 54, 24, 12); ctx.fill();
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", 0, labelY + 5);
  ctx.restore();
};

LF.drawGlowOrb = function drawGlowOrb(ctx, cx, cy, size, phase) {
  var r = size * 0.17 + Math.sin(phase * 5 + cx) * 2;
  var glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.4);
  glow.addColorStop(0, "rgba(255,225,140,1)");
  glow.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe28c";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b8860b";
  ctx.font = "bold " + Math.round(size * 0.3) + "px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+1", cx, cy + 1);
  ctx.textBaseline = "alphabetic";
};

LF.drawBrassKey = function drawBrassKey(ctx, cx, cy, size) {
  var s = size / 64;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.scale(s, s);
  ctx.strokeStyle = "#c9962e";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-12, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(24, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.stroke();
  ctx.restore();
};

LF.drawSecretAcorn = function drawSecretAcorn(ctx, cx, cy, size) {
  var s = size / 64;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.fillStyle = "#a86a34";
  ctx.beginPath(); ctx.ellipse(0, 8, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b4a2a";
  ctx.beginPath(); ctx.ellipse(0, -6, 14, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4a2a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(4, -20, 10, -20); ctx.stroke();
  ctx.fillStyle = "#ffd75e";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("?", 0, 13);
  ctx.restore();
};
