import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dateKey,
  activeStreak,
  toggleHabit,
  retainHabits,
} from "../src/habits.ts";
const day = (n) => new Date(2026, 10, n, 12);
test("checks today, increments tomorrow, and undoes a check without losing yesterday's streak", () => {
  const first = toggleHabit({}, "Walk", day(10));
  assert.equal(first.Walk.streak, 1);
  assert.equal(first.Walk.lastDone, dateKey(day(10)));
  const second = toggleHabit(first, "Walk", day(11));
  assert.equal(second.Walk.streak, 2);
  assert.deepEqual(toggleHabit(second, "Walk", day(11)), {
    Walk: { lastDone: dateKey(day(10)), streak: 1 },
  });
});
test("first completion can be undone; a missed day breaks a streak", () => {
  const first = toggleHabit({}, "Walk", day(10));
  assert.deepEqual(toggleHabit(first, "Walk", day(10)), {});
  assert.equal(activeStreak(first.Walk, day(12)), 0);
  assert.equal(toggleHabit(first, "Walk", day(12)).Walk.streak, 1);
});
test("new recommendations keep only progress with matching titles", () => {
  const state = toggleHabit(toggleHabit({}, "Walk", day(10)), "Read", day(10));
  assert.deepEqual(retainHabits(state, ["Walk", "Drink water"]), {
    Walk: state.Walk,
  });
});
