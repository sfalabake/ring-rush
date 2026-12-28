import { LEVELS } from "./config.js";
import { renderBoard } from "./boardRenderer.js";
import { RotationEngine } from "./rotationEngine.js";

const boardEl = document.getElementById("game-board");
const targetEl = document.getElementById("target-number");
const scoreEl = document.getElementById("current-score");
const timeEl = document.getElementById("time-remaining");
const levelButtons = document.querySelectorAll(".level-btn");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");

const rotationEngine = new RotationEngine();
let currentLevelId = 1;
let hasStarted = false;

function updateControlLabels() {
  if (rotationEngine.isRunning) {
    startBtn.textContent = "Pause";
    boardEl.classList.add("is-running");
    boardEl.classList.remove("is-paused");
  } else if (hasStarted) {
    startBtn.textContent = "Resume";
    boardEl.classList.remove("is-running");
    boardEl.classList.add("is-paused");
  } else {
    startBtn.textContent = "Start Game";
    boardEl.classList.remove("is-running", "is-paused");
  }
}

function loadLevel(levelId) {
  currentLevelId = levelId;
  hasStarted = false;
  const level = LEVELS[levelId];

  levelButtons.forEach((btn) => {
    const isActive = Number(btn.dataset.level) === levelId;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  targetEl.textContent = "1";
  scoreEl.textContent = `0 / ${level.maxNumber}`;
  timeEl.textContent = `${level.duration.toFixed(1)}s`;

  const ringStates = renderBoard(boardEl, level);
  rotationEngine.setRings(ringStates);
  updateControlLabels();
}

startBtn.addEventListener("click", () => {
  if (rotationEngine.isRunning) {
    rotationEngine.pause();
  } else {
    hasStarted = true;
    rotationEngine.start();
  }
  updateControlLabels();
});

resetBtn.addEventListener("click", () => {
  loadLevel(currentLevelId);
});

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    loadLevel(Number(btn.dataset.level));
  });
});

loadLevel(currentLevelId);
