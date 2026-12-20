import type { Scores } from "../application/latest.ts";
export const sample: Scores = async (day) => [
  {
    player: "Sam",
    country: "CA",
    heroes: [{ name: "Lumen", level: 7 }],
    points: 650,
    achievedAt: day + "T16:35:00Z",
  },
  {
    player: "Lia",
    country: "BR",
    heroes: [
      { name: "Sol", level: 5 },
      { name: "Pico", level: 3 },
    ],
    points: 940,
    achievedAt: day + "T20:07:00Z",
  },
];
