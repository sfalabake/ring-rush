import { LEVELS } from "./config.js";
import { renderBoard } from "./boardRenderer.js";
import { RotationEngine } from "./rotationEngine.js";
import { GameEngine } from "./gameEngine.js";
import { getBestScore, isLevelCleared, recordRoundResult } from "./storage.js";
import { SoundEffects } from "./audio.js";

const boardEl = document.getElementById("game-board");
const timerArcEl = document.getElementById("timer-arc-progress");
const statusBannerEl = document.getElementById("status-banner");
const targetEl = document.getElementById("target-number");
const scoreEl = document.getElementById("current-score");
const timeEl = document.getElementById("time-remaining");
const bestEl = document.getElementById("best-score");
const levelButtons = document.querySelectorAll(".level-btn");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const soundBtn = document.getElementById("sound-btn");

const resultModal = document.getElementById("result-modal");
const modalBadgeEl = document.getElementById("modal-badge");
const modalTitleEl = document.getElementById("modal-title");
const modalSubtitleEl = document.getElementById("modal-subtitle");
const modalScoreEl = document.getElementById("modal-score");
const modalBestEl = document.getElementById("modal-best");
const modalTimeEl = document.getElementById("modal-time");
const modalNextBtn = document.getElementById("modal-next-btn");
const modalRetryBtn = document.getElementById("modal-retry-btn");
const modalCloseBtn = document.getElementById("modal-close-btn");

const ARC_RADIUS = 49;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;

timerArcEl.style.strokeDasharray = `${ARC_CIRCUMFERENCE}`;
timerArcEl.style.strokeDashoffset = "0";

let currentLevelId = 1;
let lastWarningSecond = null;

const soundFX = new SoundEffects();
const rotationEngine = new RotationEngine();
const gameEngine = new GameEngine(rotationEngine, {
  onStateChange: updateUI,
  onRoundEnd: handleRoundEnd,
});

function updateSoundButton() {
  soundBtn.textContent = soundFX.muted ? "Sound: Off" : "Sound: On";
  soundBtn.setAttribute("aria-pressed", String(soundFX.muted));
}

function refreshLevelButtons() {
  levelButtons.forEach((btn) => {
    const id = Number(btn.dataset.level);
    const isActive = id === currentLevelId;
    const cleared = isLevelCleared(id);

    btn.classList.toggle("active", isActive);
    btn.classList.toggle("is-cleared", cleared);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function updateBestScoreDisplay(levelId) {
  const level = LEVELS[levelId];
  const best = getBestScore(levelId);
  bestEl.textContent = `${best} / ${level.maxNumber}`;
}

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

  if (state.status === "running" && state.timeLeft > 0 && state.timeLeft <= 5) {
    const currentSecond = Math.ceil(state.timeLeft);
    if (currentSecond !== lastWarningSecond) {
      lastWarningSecond = currentSecond;
      soundFX.playTick();
    }
  } else if (state.timeLeft > 5) {
    lastWarningSecond = null;
  }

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

function openResultModal(result, saved) {
  const isWin = result.outcome === "won";
  const hasNextLevel = Boolean(LEVELS[result.levelId + 1]);

  modalBadgeEl.classList.toggle("is-hidden", !saved.isNewBest);
  modalTitleEl.textContent = isWin
    ? `Level ${result.levelId} Cleared!`
    : "Time's Up!";
  modalTitleEl.classList.toggle("is-win", isWin);
  modalTitleEl.classList.toggle("is-loss", !isWin);

  modalSubtitleEl.textContent = isWin
    ? hasNextLevel
      ? `Sharp eyes! Ready to step up to Level ${result.levelId + 1}?`
      : "You conquered every RingRush level!"
    : `You reached number ${result.score} out of ${result.maxNumber}. Try another run!`;

  modalScoreEl.textContent = `${result.score} pts`;
  modalBestEl.textContent = `${saved.bestScore} pts`;
  modalTimeEl.textContent = isWin
    ? `${result.elapsed.toFixed(1)}s`
    : `${LEVELS[result.levelId].duration.toFixed(1)}s`;

  const showNext = isWin && hasNextLevel;
  modalNextBtn.classList.toggle("is-hidden", !showNext);
  modalRetryBtn.className = showNext ? "secondary-btn" : "primary-btn";

  if (!resultModal.open) {
    resultModal.showModal();
  }
}

function handleRoundEnd(result) {
  const isWin = result.outcome === "won";
  const saved = recordRoundResult(result.levelId, result.score, isWin);

  updateBestScoreDisplay(result.levelId);
  refreshLevelButtons();

  if (isWin) {
    soundFX.playWin();
    statusBannerEl.className = "status-banner is-win";
    statusBannerEl.textContent = `Level ${result.levelId} Complete! Score: ${result.score} pts (${result.elapsed.toFixed(1)}s).`;
  } else {
    soundFX.playGameOver();
    statusBannerEl.className = "status-banner is-loss";
    statusBannerEl.textContent = `Time's Up! Final Score: ${result.score} / ${result.maxNumber} pts.`;
  }

  openResultModal(result, saved);
}

function loadLevel(levelId) {
  currentLevelId = levelId;
  lastWarningSecond = null;
  const level = LEVELS[levelId];

  if (resultModal.open) {
    resultModal.close();
  }

  refreshLevelButtons();
  updateBestScoreDisplay(levelId);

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
    if (!result.completed) {
      soundFX.playHit(clickedNumber, LEVELS[currentLevelId].maxNumber);
    }
    btn.classList.add("is-found");
    btn.disabled = true;
    btn.setAttribute("aria-disabled", "true");
  } else {
    soundFX.playMiss();
    btn.classList.remove("is-wrong");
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

soundBtn.addEventListener("click", () => {
  soundFX.toggleMute();
  updateSoundButton();
});

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    loadLevel(Number(btn.dataset.level));
  });
});

modalRetryBtn.addEventListener("click", () => {
  loadLevel(currentLevelId);
  gameEngine.start();
});

modalNextBtn.addEventListener("click", () => {
  const nextId = currentLevelId + 1;
  if (LEVELS[nextId]) {
    loadLevel(nextId);
    gameEngine.start();
  }
});

modalCloseBtn.addEventListener("click", () => {
  resultModal.close();
});

updateSoundButton();
loadLevel(currentLevelId);
