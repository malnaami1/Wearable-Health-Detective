import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import type { Prediction, Recommendation } from "./model";
import { HabitState, activeStreak, dateKey } from "./habits";
import { WidgetPreview } from "./WidgetPreview";
import { Button, Card, T, Title, s, useTheme } from "./ui";

export function Habits({
  recommendations,
  progress,
  prediction,
  updatedAt,
  ready,
  storageError,
  onToggle,
  onEdit,
}: {
  recommendations: Recommendation[];
  progress: HabitState;
  prediction: Prediction | null;
  updatedAt: string;
  ready: boolean;
  storageError: boolean;
  onToggle: (title: string) => void;
  onEdit: () => void;
}) {
  const c = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  const today = dateKey(now);
  const items = recommendations.filter(
    (r, i, list) => list.findIndex((x) => x.title === r.title) === i,
  );
  const habits = items.map((r) => ({
    title: r.title,
    done: progress[r.title]?.lastDone === today,
  }));
  const doneCount = habits.filter((h) => h.done).length;
  const streak = Math.max(
    0,
    ...items.map((r) => activeStreak(progress[r.title], now)),
  );
  const toggle = (title: string) => {
    setNow(new Date());
    onToggle(title);
  };
  return (
    <>
      <Title>Home screen widget (preview)</Title>
      <Card>
        <WidgetPreview
          data={
            prediction
              ? {
                  bioAge: prediction.predicted_biological_age,
                  gap: prediction.gap,
                  updatedAt,
                  habits,
                  doneCount,
                  streak,
                }
              : null
          }
          onToggle={toggle}
        />
      </Card>
      <Title>Your suggested habits</Title>
      <T style={[s.small, { color: c.muted, marginBottom: 12 }]}>
        Suggestions based on your estimate, not medical advice. Check off each
        habit for today.
      </T>
      {!ready && (
        <Card>
          <T>Loading saved habits…</T>
        </Card>
      )}
      {storageError && (
        <Card>
          <T style={{ color: c.pink }}>
            Saved habit progress could not be loaded or stored.
          </T>
        </Card>
      )}
      {ready && items.length === 0 && (
        <Card>
          <T>Get an estimate to receive suggested habits.</T>
          <Button label="Add health data" onPress={onEdit} />
        </Card>
      )}
      {items.map((r) => {
        const done = progress[r.title]?.lastDone === today;
        return (
          <Card key={r.title}>
            <View style={s.row}>
              <T style={[s.bold, { flex: 1 }]}>{r.title}</T>
              <T style={{ color: c.purple, fontSize: 11 }}>{r.frequency}</T>
            </View>
            <T style={{ color: c.muted, marginVertical: 12 }}>{r.detail}</T>
            <View style={s.row}>
              <Pressable
                disabled={!ready}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done, disabled: !ready }}
                onPress={() => toggle(r.title)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 7,
                    backgroundColor: done ? c.purple : c.card,
                    borderWidth: 1,
                    borderColor: c.purple,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <T style={{ color: c.buttonText }}>{done ? "✓" : ""}</T>
                </View>
                <T>Done today</T>
              </Pressable>
              <T style={{ color: c.orange }}>
                {activeStreak(progress[r.title], now)}-day streak
              </T>
            </View>
          </Card>
        );
      })}
    </>
  );
}
