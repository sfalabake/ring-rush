import { LEVELS } from "./config.js";
import { renderBoard } from "./boardRenderer.js";
import { RotationEngine } from "./rotationEngine.js";
import { GameEngine } from "./gameEngine.js";

const boardEl = document.getElementById("game-board");
const timerArcEl = document.getElementById("timer-arc-progress");
const statusBannerEl = document.getElementById("status-banner");
const targetEl = document.getElementById("target-number");
const scoreEl = document.getElementById("current-score");
const timeEl = document.getElementById("time-remaining");
const levelButtons = document.querySelectorAll(".level-btn");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");

const ARC_RADIUS = 49;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;

timerArcEl.style.strokeDasharray = `${ARC_CIRCUMFERENCE}`;
timerArcEl.style.strokeDashoffset = "0";

let currentLevelId = 1;

const rotationEngine = new RotationEngine();
const gameEngine = new GameEngine(rotationEngine, {
  onStateChange: updateUI,
  onRoundEnd: handleRoundEnd,
});

function updateTimerArc(timeLeft, duration) {
  const ratio =
    duration > 0 ? Math.max(0, Math.min(1, timeLeft / duration)) : 0;
  const offset = ARC_CIRCUMFERENCE * (1 - ratio);
  timerArcEl.style.strokeDashoffset = `${offset.toFixed(2)}`;

  timerArcEl.classList.toggle("is-warning", timeLeft <= 10 && timeLeft > 5);
  timerArcEl.classList.toggle("is-danger", timeLeft <= 5);
}

function updateUI(state) {
  targetEl.textContent =
    state.status === "won" ? "Done" : String(state.nextTarget);
  scoreEl.textContent = `${state.score} / ${state.maxNumber}`;
  timeEl.textContent = `${state.timeLeft.toFixed(1)}s`;
  updateTimerArc(state.timeLeft, state.duration);

  boardEl.classList.toggle("is-running", state.status === "running");
  boardEl.classList.toggle("is-paused", state.status === "paused");
  boardEl.classList.toggle(
    "is-finished",
    state.status === "won" || state.status === "lost"
  );

  if (state.status === "running") {
    startBtn.textContent = "Pause";
    startBtn.disabled = false;
    statusBannerEl.className = "status-banner";
    statusBannerEl.textContent = `Find number ${state.nextTarget}!`;
  } else if (state.status === "paused") {
    startBtn.textContent = "Resume";
    startBtn.disabled = false;
    statusBannerEl.className = "status-banner";
    statusBannerEl.textContent = "Game paused. Click Resume to continue.";
  } else if (state.status === "idle") {
    startBtn.textContent = "Start Game";
    startBtn.disabled = false;
    statusBannerEl.className = "status-banner";
    statusBannerEl.textContent = `Press Start Game and tap numbers 1 to ${state.maxNumber} in order.`;
  } else {
    startBtn.textContent = "Play Again";
    startBtn.disabled = false;
  }
}

function handleRoundEnd(result) {
  if (result.outcome === "won") {
    statusBannerEl.className = "status-banner is-win";
    statusBannerEl.textContent = `Level ${result.levelId} Complete! Score: ${result.score} pts (${result.elapsed.toFixed(1)}s).`;
  } else {
    statusBannerEl.className = "status-banner is-loss";
    statusBannerEl.textContent = `Time's Up! Final Score: ${result.score} / ${result.maxNumber} pts.`;
  }
}

function loadLevel(levelId) {
  currentLevelId = levelId;
  const level = LEVELS[levelId];

  levelButtons.forEach((btn) => {
    const isActive = Number(btn.dataset.level) === levelId;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  const ringStates = renderBoard(boardEl, level);
  gameEngine.loadLevel(level, ringStates);
}

boardEl.addEventListener("click", (event) => {
  const btn = event.target.closest(".number-btn");
  if (!btn || btn.disabled) {
    return;
  }

  const clickedNumber = Number(btn.dataset.number);
  const result = gameEngine.selectNumber(clickedNumber);

  if (result.ignored) {
    return;
  }

  if (result.valid) {
    btn.classList.add("is-found");
    btn.disabled = true;
    btn.setAttribute("aria-disabled", "true");
  } else {
    btn.classList.remove("is-wrong");
    // Force reflow so rapid wrong clicks replay the shake animation
    void btn.offsetWidth;
    btn.classList.add("is-wrong");
    window.setTimeout(() => {
      btn.classList.remove("is-wrong");
    }, 320);
  }
});

startBtn.addEventListener("click", () => {
  if (gameEngine.status === "running") {
    gameEngine.pause();
  } else if (gameEngine.status === "won" || gameEngine.status === "lost") {
    loadLevel(currentLevelId);
    gameEngine.start();
  } else {
    gameEngine.start();
  }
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
