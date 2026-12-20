export interface Score {
  player: string;
  country: string;
  heroes: { name: string; level: number }[];
  points: number;
  achievedAt: string;
}
export function publishedDay(now: Date) {
  if (now.getUTCHours() >= 22) return null;
  return new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
}
export function rank(scores: Score[]) {
  return [...scores].sort(
    (a, b) =>
      b.points - a.points ||
      Date.parse(a.achievedAt) - Date.parse(b.achievedAt) ||
      a.player.localeCompare(b.player, "en"),
  );
}
