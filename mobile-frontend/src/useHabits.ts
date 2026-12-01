import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Recommendation } from "./model";
import { HabitState, retainHabits, toggleHabit } from "./habits";

type Saved = { recommendations: Recommendation[]; progress: HabitState };
const empty = (): Saved => ({ recommendations: [], progress: {} });
const key = "wearable-health-detective.habits.v1";

export function useHabits(preview: boolean) {
  const [saved, setSaved] = useState<Saved>(empty);
  const [demo, setDemo] = useState<HabitState>({});
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!active || !raw) return;
        const value = JSON.parse(raw) as Saved;
        if (
          Array.isArray(value.recommendations) &&
          value.progress &&
          typeof value.progress === "object"
        )
          setSaved(value);
      })
      .catch(() => {
        if (active) setStorageError(true);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(key, JSON.stringify(saved)).catch(() =>
        setStorageError(true),
      );
  }, [ready, saved]);

  function updateRecommendations(recommendations: Recommendation[]) {
    setSaved((previous) => ({
      recommendations,
      progress: retainHabits(
        previous.progress,
        recommendations.map((r) => r.title),
      ),
    }));
  }
  function toggle(title: string) {
    if (preview) setDemo((previous) => toggleHabit(previous, title));
    else if (ready)
      setSaved((previous) => ({
        ...previous,
        progress: toggleHabit(previous.progress, title),
      }));
  }
  return {
    recommendations: saved.recommendations,
    progress: preview ? demo : saved.progress,
    ready,
    storageError,
    toggle,
    updateRecommendations,
    clear: () => {
      setSaved(empty());
      setDemo({});
    },
  };
}
