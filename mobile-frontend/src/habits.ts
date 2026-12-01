export type HabitProgress = {
  lastDone: string;
  streak: number;
  previous?: { lastDone: string; streak: number };
};
export type HabitState = Record<string, HabitProgress>;

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function yesterdayKey(now: Date) {
  const day = new Date(now);
  day.setDate(day.getDate() - 1);
  return dateKey(day);
}
export function toggleHabit(
  state: HabitState,
  title: string,
  now = new Date(),
): HabitState {
  const today = dateKey(now);
  const progress = state[title];
  if (progress?.lastDone === today) {
    const next = { ...state };
    if (progress.previous) next[title] = progress.previous;
    else delete next[title];
    return next;
  }
  const streak =
    progress?.lastDone === yesterdayKey(now) ? progress.streak + 1 : 1;
  return {
    ...state,
    [title]: {
      lastDone: today,
      streak,
      previous: progress
        ? { lastDone: progress.lastDone, streak: progress.streak }
        : undefined,
    },
  };
}
export function activeStreak(progress: HabitProgress | undefined, now: Date) {
  return progress &&
    [dateKey(now), yesterdayKey(now)].includes(progress.lastDone)
    ? progress.streak
    : 0;
}
export function retainHabits(state: HabitState, titles: string[]) {
  return Object.fromEntries(
    Object.entries(state).filter(([title]) => titles.includes(title)),
  );
}
