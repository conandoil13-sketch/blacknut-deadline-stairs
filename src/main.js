import { HUD_DEFAULTS } from "./config.js";
import { DeadlineBar } from "./deadline.js";
import { Effects } from "./effects.js";
import { Game } from "./game.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { Stairs } from "./stairs.js";
import {
  hideAllOverlays,
  showGameOverOverlay,
  showInputFeedback,
  showStartOverlay,
  syncScores,
} from "./ui.js";

const startButton = document.querySelector("[data-start-button]");
const restartButton = document.querySelector("[data-restart-button]");
const playerArea = document.querySelector("[data-player-area]");
const stairsField = document.querySelector("[data-stairs-field]");
const inputZones = Array.from(document.querySelectorAll("[data-input-zone]"));
const gameFrame = document.querySelector(".game-frame");
const deadlineRoot = document.querySelector("[data-deadline-bar]");
const deadlineFill = document.querySelector("[data-deadline-fill]");
const deadlineTicker = document.querySelector("[data-deadline-ticker]");

const player = playerArea ? new Player(playerArea) : null;
const stairs = stairsField ? new Stairs(stairsField) : null;
const deadline = deadlineRoot
  ? new DeadlineBar({
      root: deadlineRoot,
      fill: deadlineFill,
      ticker: deadlineTicker,
      dangerTarget: gameFrame,
    })
  : null;
const effects = new Effects({ frame: gameFrame });
const game = new Game({
  player,
  stairs,
  deadline,
  effects,
  defaultBestScore: HUD_DEFAULTS.bestScore,
  updateHud: syncScores,
  updateInput: showInputFeedback,
  showStartOverlay,
  hideOverlays: hideAllOverlays,
  showGameOverOverlay,
});
const input = new InputManager({
  root: document,
  zones: inputZones,
});

input.setHandler(game.handleInput);
input.attach();

showStartOverlay();
game.resetBoard();

startButton?.addEventListener("click", () => {
  game.start();
});

restartButton?.addEventListener("click", () => {
  game.restart();
});
