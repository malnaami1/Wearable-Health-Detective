import React from "react";
import { View, Pressable, ScrollView } from "react-native";
import { T, s, useTheme } from "./ui";
export type WidgetData = {
  bioAge: number;
  gap: number;
  updatedAt: string;
  habits: { title: string; done: boolean }[];
  doneCount: number;
  streak: number;
};

export function WidgetPreview({
  data,
  onToggle,
}: {
  data: WidgetData | null;
  onToggle: (title: string) => void;
}) {
  const c = useTheme();
  if (!data)
    return (
      <T style={{ color: c.muted }}>Get your estimate to see your widget.</T>
    );
  const gap = `${data.gap > 0 ? "↑" : data.gap < 0 ? "↓" : "–"} ${data.gap > 0 ? "+" : ""}${data.gap.toFixed(1)} yr`;
  const age = (
    <>
      <T style={{ color: "#e4d7fa", fontSize: 11 }}>BIOLOGICAL AGE</T>
      <T
        style={{
          color: "#fff",
          fontFamily: "Inter_700Bold",
          fontSize: 38,
          lineHeight: 46,
        }}
      >
        {data.bioAge.toFixed(1)}
      </T>
      <T style={{ color: "#fff" }}>{gap}</T>
    </>
  );
  const box = {
    backgroundColor: "#514172",
    borderRadius: 22,
    padding: 16,
    height: 170,
    justifyContent: "space-between" as const,
  };
  return (
    <View style={{ gap: 12 }}>
      <T style={[s.small, { color: c.muted }]}>Small · preview</T>
      <View style={{ ...box, width: 170 }}>
        <View>{age}</View>
        <T style={{ color: "#e4d7fa", fontSize: 10 }}>
          Updated {data.updatedAt}
        </T>
      </View>
      <T style={[s.small, { color: c.muted }]}>Medium · preview</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ ...box, width: 364, flexDirection: "row", gap: 12 }}>
          <View style={{ width: 120, justifyContent: "space-between" }}>
            <View>{age}</View>
            <T style={{ color: "#e4d7fa", fontSize: 10 }}>
              Updated {data.updatedAt}
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ color: "#e4d7fa", fontSize: 10 }}>TODAY’S HABITS</T>
            {data.habits.slice(0, 3).map((h) => (
              <Pressable
                key={h.title}
                accessibilityRole="checkbox"
                accessibilityLabel={h.title}
                accessibilityState={{ checked: h.done }}
                onPress={() => onToggle(h.title)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  minHeight: 30,
                }}
              >
                <T style={{ color: "#fff", fontSize: 16 }}>
                  {h.done ? "☑" : "☐"}
                </T>
                <T
                  numberOfLines={1}
                  style={{ flex: 1, fontSize: 11, color: "#fff" }}
                >
                  {h.title}
                </T>
              </Pressable>
            ))}
            <T style={{ color: "#e4d7fa", fontSize: 10, marginTop: 4 }}>
              {data.doneCount}/{data.habits.length} done · {data.streak}-day
              best streak
            </T>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
