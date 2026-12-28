export const LEVELS = {
  1: {
    id: 1,
    name: "Level 1",
    maxNumber: 40,
    duration: 40,
    rings: [
      { count: 6, radiusPercent: 15, speed: 12, direction: 1, fontScale: 0.86 },
      {
        count: 9,
        radiusPercent: 25,
        speed: 10,
        direction: -1,
        fontScale: 0.94,
      },
      { count: 11, radiusPercent: 35, speed: 8, direction: 1, fontScale: 1.02 },
      {
        count: 14,
        radiusPercent: 44.5,
        speed: 7,
        direction: -1,
        fontScale: 1.1,
      },
    ],
  },
  2: {
    id: 2,
    name: "Level 2",
    maxNumber: 50,
    duration: 50,
    rings: [
      {
        count: 7,
        radiusPercent: 15,
        speed: 15,
        direction: -1,
        fontScale: 0.84,
      },
      {
        count: 11,
        radiusPercent: 25,
        speed: 12,
        direction: 1,
        fontScale: 0.92,
      },
      {
        count: 14,
        radiusPercent: 35,
        speed: 10,
        direction: -1,
        fontScale: 1.0,
      },
      {
        count: 18,
        radiusPercent: 44.5,
        speed: 9,
        direction: 1,
        fontScale: 1.06,
      },
    ],
  },
  3: {
    id: 3,
    name: "Level 3",
    maxNumber: 60,
    duration: 60,
    rings: [
      { count: 8, radiusPercent: 15, speed: 18, direction: 1, fontScale: 0.8 },
      {
        count: 13,
        radiusPercent: 25,
        speed: 15,
        direction: -1,
        fontScale: 0.88,
      },
      {
        count: 16,
        radiusPercent: 35,
        speed: 13,
        direction: 1,
        fontScale: 0.96,
      },
      {
        count: 23,
        radiusPercent: 44.5,
        speed: 11,
        direction: -1,
        fontScale: 1.02,
      },
    ],
  },
};

export function shuffleArray(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
