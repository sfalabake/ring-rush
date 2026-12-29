# RingRush

**Live Demo:** [https://ring-rush-5p47.onrender.com](https://ring-rush-5p47.onrender.com)

RingRush is a fast-paced concentric rotating number-hunt reflex game built with vanilla JavaScript (ES Modules), HTML5, CSS3, and Vite.

## Features

- **3 Progressive Levels:** Level 1 (1–40 in 40s), Level 2 (1–50 in 50s), and Level 3 (1–60 in 60s).
- **Counter-Rotating Upright Numbers:** Four concentric rings rotate independently in alternating clockwise and counter-clockwise directions while every number counter-rotates to remain upright and legible.
- **SVG Perimeter Countdown Arc:** Smooth outer ring progress bar transitioning from gold to orange and red in the final 10 seconds.
- **Scoring & Persistence:** 1 point per sequential number reached, with per-level best scores and cleared badges persisted in `localStorage`.
- **Synthesized Web Audio Feedback:** Zero-asset hit, miss, warning tick, victory, and timeout sounds with a persistent mute toggle.

## Local Development

```bash
npm install
npm run dev
```
