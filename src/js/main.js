import { LEVELS } from "./config.js";
import { renderBoard } from "./boardRenderer.js";

const boardEl = document.getElementById("game-board");
const targetEl = document.getElementById("target-number");
const scoreEl = document.getElementById("current-score");
const timeEl = document.getElementById("time-remaining");
const levelButtons = document.querySelectorAll(".level-btn");
const resetBtn = document.getElementById("reset-btn");

let currentLevelId = 1;

function loadLevel(levelId) {
  currentLevelId = levelId;
  const level = LEVELS[levelId];

  levelButtons.forEach((btn) => {
    const isActive = Number(btn.dataset.level) === levelId;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  targetEl.textContent = "1";
  scoreEl.textContent = `0 / ${level.maxNumber}`;
  timeEl.textContent = `${level.duration.toFixed(1)}s`;

  renderBoard(boardEl, level);
}

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    loadLevel(Number(btn.dataset.level));
  });
});

resetBtn.addEventListener("click", () => {
  loadLevel(currentLevelId);
});

loadLevel(currentLevelId);
