import { shuffleArray } from "./config.js";

const TRACK_DIAMETERS = [39, 59, 79, 98];

export function renderBoard(boardElement, levelConfig) {
  boardElement.innerHTML = "";

  // Faint concentric ring guides matching the circular board design
  TRACK_DIAMETERS.forEach((diameter) => {
    const track = document.createElement("div");
    track.className = "ring-track";
    track.style.width = `${diameter}%`;
    track.style.height = `${diameter}%`;
    track.setAttribute("aria-hidden", "true");
    boardElement.appendChild(track);
  });

  // Build and Fisher-Yates shuffle numbers 1..maxNumber
  const numbers = Array.from(
    { length: levelConfig.maxNumber },
    (_, idx) => idx + 1
  );
  const shuffled = shuffleArray(numbers);

  let cursor = 0;
  const ringStates = [];

  levelConfig.rings.forEach((ringCfg, ringIndex) => {
    const ringLayer = document.createElement("div");
    ringLayer.className = "ring-layer";
    ringLayer.dataset.ringIndex = String(ringIndex);
    ringLayer.style.setProperty("--ring-angle", "0deg");

    const ringNumbers = shuffled.slice(cursor, cursor + ringCfg.count);
    cursor += ringCfg.count;

    // Slight random starting phase so rings don't line up rigidly
    const phaseOffset = Math.random() * Math.PI * 2;

    ringNumbers.forEach((num, idx) => {
      const angleRad = (idx / ringCfg.count) * Math.PI * 2 + phaseOffset;
      const x = 50 + ringCfg.radiusPercent * Math.cos(angleRad);
      const y = 50 + ringCfg.radiusPercent * Math.sin(angleRad);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "number-btn";
      btn.dataset.number = String(num);
      btn.setAttribute("aria-label", `Number ${num}`);
      btn.style.left = `${x.toFixed(3)}%`;
      btn.style.top = `${y.toFixed(3)}%`;
      btn.style.setProperty("--font-scale", String(ringCfg.fontScale));

      const label = document.createElement("span");
      label.className = "number-label";
      label.textContent = String(num);

      btn.appendChild(label);
      ringLayer.appendChild(btn);
    });

    boardElement.appendChild(ringLayer);

    ringStates.push({
      element: ringLayer,
      angle: 0,
      speed: ringCfg.speed,
      direction: ringCfg.direction,
    });
  });

  return ringStates;
}
