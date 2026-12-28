const STORAGE_KEY = "ringrush_progress_v1";

function createDefaultProgress() {
  return {
    bestScores: { 1: 0, 2: 0, 3: 0 },
    clearedLevels: [],
  };
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }

    const parsed = JSON.parse(raw);
    const defaults = createDefaultProgress();

    return {
      bestScores: {
        ...defaults.bestScores,
        ...(parsed.bestScores || {}),
      },
      clearedLevels: Array.isArray(parsed.clearedLevels)
        ? parsed.clearedLevels
        : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function getBestScore(levelId) {
  const progress = loadProgress();
  return Number(progress.bestScores[levelId] || 0);
}

export function isLevelCleared(levelId) {
  const progress = loadProgress();
  return progress.clearedLevels.includes(levelId);
}

export function recordRoundResult(levelId, score, won) {
  const progress = loadProgress();
  const previousBest = Number(progress.bestScores[levelId] || 0);
  const isNewBest = score > previousBest;

  if (isNewBest) {
    progress.bestScores[levelId] = score;
  }

  if (won && !progress.clearedLevels.includes(levelId)) {
    progress.clearedLevels.push(levelId);
  }

  saveProgress(progress);

  return {
    bestScore: progress.bestScores[levelId],
    isNewBest,
    clearedLevels: progress.clearedLevels,
  };
}
