"use strict";
/* Keyboard and mouse input: WASD/arrows walk, click auto-walks, 1-4 use tools. */
var LF = window.LF;

LF.KEY_DIRS = {
  ArrowUp: 0, KeyW: 0,
  ArrowRight: 1, KeyD: 1,
  ArrowDown: 2, KeyS: 2,
  ArrowLeft: 3, KeyA: 3
};

LF.bindInput = function bindInput(game) {
  window.addEventListener("keydown", function onKeyDown(event) {
    LF.ensureAudio();
    if (LF.audioContext && LF.audioContext.state === "suspended") LF.audioContext.resume();
    var code = event.code;
    if (code in LF.KEY_DIRS) {
      event.preventDefault();
      game.heldDir = LF.KEY_DIRS[code];
      game.tryMove(LF.DIRS[LF.KEY_DIRS[code]]);
      return;
    }
    if (code === "Digit1") game.armOrUseTool("shears");
    else if (code === "Digit2") game.armOrUseTool("scout");
    else if (code === "Digit3") game.armOrUseTool("thread");
    else if (code === "Digit4") game.armOrUseTool("key");
    else if (code === "KeyR") game.restartLevel();
    else if (code === "KeyM") game.screen = game.screen === "map" ? "play" : "map";
    else if (code === "Enter") game.confirmAdvance();
    else if (code === "Escape") game.screen = "map";
  });
  window.addEventListener("keyup", function onKeyUp(event) {
    if (event.code in LF.KEY_DIRS && game.heldDir === LF.KEY_DIRS[event.code]) {
      game.heldDir = null;
    }
  });
  game.canvas.addEventListener("click", function onCanvasClick(event) {
    LF.ensureAudio();
    var rect = game.canvas.getBoundingClientRect();
    var x = (event.clientX - rect.left) * (1280 / rect.width);
    var y = (event.clientY - rect.top) * (720 / rect.height);
    game.handleClick(x, y);
  });
};
