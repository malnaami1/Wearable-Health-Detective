import React, { useEffect, useRef, useState } from "react";
import { Animated, BackHandler, Easing, LayoutChangeEvent, Platform, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Recommendation } from "./model";
import { HabitProgress, activeStreak, dateKey } from "./habits";
import { Card, T, s, useTheme } from "./ui";
import { Metric, habitIcon, habitMetric } from "./metrics";
import type { HabitOpen } from "./Roadmap";
import { useReduceMotion } from "./useReduceMotion";
import { EdgeGlow, Glass, GlassFill } from "./Glass";

function Pop({ trigger, children }: { trigger: boolean; children: React.ReactNode }) {
  const [scale] = useState(() => new Animated.Value(1));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.setValue(0.7);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
  }, [trigger, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

export function HabitDetail({
  open,
  rec,
  progress,
  metrics,
  ready,
  onToggle,
  onClosed,
}: {
  open: HabitOpen;
  rec: Recommendation;
  progress: HabitProgress | undefined;
  metrics: Metric[];
  ready: boolean;
  onToggle: () => void;
  onClosed: () => void;
}) {
  const c = useTheme();
  const inset = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const root = useRef<React.ElementRef<typeof View>>(null);
  const [p] = useState(() => new Animated.Value(0));
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [from, setFrom] = useState<{ x: number; y: number; d: number } | null>(() =>
    open.source ? null : { x: 0, y: 0, d: 0 },
  );
  const [closing, setClosing] = useState(false);
  const started = useRef(false);
  const now = new Date();
  const done = progress?.lastDone === dateKey(now);
  const streak = activeStreak(progress, now);
  const key = habitMetric(rec, metrics);
  const linked = metrics.find((m) => m.key === key);
  const icon = habitIcon(rec.title);
  const color = open.color;

  useEffect(() => {
    const src = open.source;
    if (!src) return;
    root.current?.measureInWindow((ox, oy) =>
      setFrom({ x: src.x - ox, y: src.y - oy, d: Math.max(src.width, src.height) }),
    );
  }, [open.source]);
  useEffect(() => {
    if (started.current || !from || !size) return;
    started.current = true;
    if (reduce) return p.setValue(1);
    Animated.timing(p, { toValue: 1, duration: 520, easing: Easing.bezier(0.22, 0.9, 0.2, 1), useNativeDriver: false }).start();
  }, [from, size, reduce, p]);

  function close() {
    if (closing) return;
    setClosing(true);
    if (reduce) return onClosed();
    Animated.timing(p, { toValue: 0, duration: 380, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: false }).start(onClosed);
  }
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeRef.current();
      return true;
    });
    return () => sub.remove();
  }, []);

  const W = size?.w ?? 0;
  const f = from ?? { x: 0, y: 0, d: 0 };
  const lerp = (a: number, b: number) => p.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const content = p.interpolate({ inputRange: [0.55, 1], outputRange: [0, 1], extrapolate: "clamp" });
  const heroH = Math.max(inset.top, 20) + 230;

  return (
    <View
      ref={root}
      collapsable={false}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
      pointerEvents={closing ? "none" : "auto"}
      style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 30 }}
    >
      <Animated.View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: c.bg, opacity: p.interpolate({ inputRange: [0.5, 0.9], outputRange: [0, 1], extrapolate: "clamp" }) }}
      />
      {/* the node's circle grows to cover the page; it becomes the page header */}
      {from && size && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: lerp(f.x, 0),
            top: lerp(f.y, 0),
            width: lerp(f.d, W),
            height: lerp(f.d, heroH),
            borderRadius: lerp(f.d / 2, 0),
            borderBottomLeftRadius: lerp(f.d / 2, 36),
            borderBottomRightRadius: lerp(f.d / 2, 36),
            backgroundColor: "#07080f",
            overflow: "hidden",
            borderWidth: 1,
            borderColor: color + "99",
          }}
        >
          <GlassFill color={color} />
        </Animated.View>
      )}
      <Animated.ScrollView
        style={{ flex: 1, opacity: content }}
        contentContainerStyle={{ paddingBottom: Math.max(inset.bottom, 16) + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: heroH, justifyContent: "flex-end", alignItems: "center", paddingBottom: 26, paddingHorizontal: 24 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <Ionicons name={icon} size={38} color={c.buttonText} />
          </View>
          <T accessibilityRole="header" style={{ color: c.buttonText, fontFamily: "GeistPixel_400Regular", fontSize: 28, lineHeight: 36, textAlign: "center" }}>
            {rec.title}
          </T>
          <T style={{ color: c.buttonText, opacity: 0.85, marginTop: 2 }}>{rec.frequency}</T>
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <Pressable
            disabled={!ready}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: done, disabled: !ready }}
            onPress={onToggle}
            style={({ pressed }) => ({
              borderRadius: 22,
              opacity: !ready ? 0.5 : pressed ? 0.88 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: color,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: done ? 0 : 0.5,
              shadowRadius: 16,
            })}
          >
            <EdgeGlow color={color} radius={16} strength={done ? 0.5 : 1} style={{ minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <Pop trigger={done}>
                <Ionicons name={done ? "checkmark-circle" : "ellipse-outline"} size={26} color="#fff" />
              </Pop>
              <T style={{ fontFamily: "SpaceMono_700Bold", fontSize: 16, color: "#fff" }}>
                {done ? "Done today · tap to undo" : "Mark done today"}
              </T>
            </EdgeGlow>
          </Pressable>
          <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
            <Glass color={c.orange} radius={20} strength={0.8} style={{ flex: 1, padding: 16 }}>
              <T style={{ color: "#fff", opacity: 0.8, fontSize: 12 }}>Streak</T>
              <T style={{ fontFamily: "GeistPixel_400Regular", fontSize: 40, lineHeight: 48, color: "#fff" }}>{streak}</T>
              <T style={[s.small, { color: "#fff", opacity: 0.8 }]}>{streak === 1 ? "day" : "days"}</T>
            </Glass>
            <Glass color={color} radius={20} strength={0.8} style={{ flex: 1, padding: 16 }}>
              <T style={{ color: "#fff", opacity: 0.8, fontSize: 12 }}>Last done</T>
              <T style={{ fontFamily: "GeistPixel_400Regular", fontSize: 24, lineHeight: 48, color: "#fff" }}>
                {progress ? (progress.lastDone === dateKey(now) ? "Today" : progress.lastDone) : "Not yet"}
              </T>
            </Glass>
          </View>
          <T style={[s.heading, { fontSize: 22, lineHeight: 30, marginTop: 18, marginBottom: 10 }]}>Why</T>
          <Card>
            <T>{rec.detail}</T>
            {linked && (
              <T style={{ color: c.muted, marginTop: 10 }}>
                {linked.label}
                {linked.has ? `: ${linked.value} ${linked.unit}` : ""}
              </T>
            )}
            {linked?.factors.map((fa) => (
              <View key={fa.name} style={[s.row, { marginTop: 8 }]}>
                <T style={{ flex: 1 }}>{fa.name}</T>
                <T style={{ color: fa.impact_years > 0 ? c.orange : c.blue, fontFamily: "SpaceMono_700Bold" }}>
                  {fa.impact_years > 0 ? "+" : ""}
                  {fa.impact_years.toFixed(2)} yr
                </T>
              </View>
            ))}
          </Card>
        </View>
      </Animated.ScrollView>
      <View pointerEvents="box-none" style={{ position: "absolute", left: 12, top: Math.max(inset.top, 20) + 4 }}>
        <Animated.View style={{ opacity: content }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to habits"
            onPress={close}
            style={({ pressed }) => ({ width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.22)", opacity: pressed ? 0.8 : 1 })}
          >
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}
