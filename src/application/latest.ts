import { publishedDay, rank, type Score } from "../domain/tournament.ts";
export type Scores = (utcDay: string) => Promise<Score[]>;
export function latest(source: Scores, clock = () => new Date()) {
  return async () => {
    const day = publishedDay(clock());
    if (!day) return null;
    return rank(await source(day));
  };
}
