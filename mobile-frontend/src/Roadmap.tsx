import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, LayoutChangeEvent, Pressable, View } from "react-native";
import { Glass } from "./Glass";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import type { Recommendation } from "./model";
import { HabitState, activeStreak, dateKey } from "./habits";
import { Button, Card, T, s, useTheme } from "./ui";
import { Metric, accentColor, habitIcon, habitMetric } from "./metrics";
import type { Rect } from "./Orbit";
import { useReduceMotion } from "./useReduceMotion";

const NODE = 76;
const ROW = 112;
const SWAY = [0, 64, 96, 64, 0, -64, -96, -64];
const MILESTONES = [3, 7, 14];

export type HabitOpen = { title: string; source: Rect | null; color: string };

type Node = {
  id: string;
  kind: "habit" | "milestone";
  title: string;
  done: boolean;
  color: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
};

function PathNode({
  node,
  x,
  y,
  index,
  next,
  reduce,
  setRef,
  onPress,
}: {
  node: Node;
  x: number;
  y: number;
  index: number;
  next: boolean;
  reduce: boolean;
  setRef: (n: React.ElementRef<typeof View> | null) => void;
  onPress?: () => void;
}) {
  const c = useTheme();
  const [pop] = useState(() => new Animated.Value(0));
  const [bob] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      pop.setValue(1);
      return;
    }
    Animated.spring(pop, {
      toValue: 1,
      delay: 120 + index * 70,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [reduce, index, pop]);
  useEffect(() => {
    if (!next || reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [next, reduce, bob]);
  const lit = node.done;
  const glow = node.color;
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x - NODE / 2,
        top: y - NODE / 2,
        width: NODE,
        height: NODE,
        opacity: pop,
        transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }],
      }}
    >
      {next && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -34,
            left: -4,
            right: -4,
            alignItems: "center",
            transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }],
          }}
        >
          <View style={{ backgroundColor: c.card, borderWidth: 1.5, borderColor: node.color, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
            <T style={{ color: node.color, fontFamily: "SpaceMono_700Bold", fontSize: 12 }}>START</T>
          </View>
        </Animated.View>
      )}
      <Pressable
        ref={setRef}
        collapsable={false}
        disabled={!onPress}
        onPress={onPress}
        accessibilityRole={onPress ? "button" : "image"}
        accessibilityLabel={
          node.kind === "milestone"
            ? `${node.title}, ${lit ? "reached" : "not reached yet"}`
            : `${node.title}, ${lit ? "done today" : "not done yet"}. Open details`
        }
        style={({ pressed }) => ({
          width: NODE,
          height: NODE,
          borderRadius: NODE / 2,
          shadowColor: glow,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: lit ? 0.7 : 0,
          shadowRadius: 18,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        })}
      >
        {lit ? (
          <Glass color={node.color} radius={NODE / 2} style={{ width: NODE, height: NODE, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name={node.kind === "habit" ? "checkmark" : node.icon} size={node.kind === "habit" ? 38 : 32} color="#fff" />
          </Glass>
        ) : (
          <View style={{ width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: "center", justifyContent: "center", backgroundColor: c.card, borderWidth: 1.5, borderColor: c.border }}>
            <Ionicons name={node.icon} size={30} color={c.muted} style={{ opacity: 0.45 }} />
          </View>
        )}
      </Pressable>
      <T
        numberOfLines={2}
        style={{
          position: "absolute",
          top: NODE + 8,
          left: -28,
          right: -28,
          textAlign: "center",
          fontSize: 12,
          lineHeight: 15,
          color: lit ? c.text : c.muted,
          fontFamily: lit ? "SpaceMono_700Bold" : undefined,
        }}
      >
        {node.title}
      </T>
    </Animated.View>
  );
}

export function Roadmap({
  recommendations,
  progress,
  metrics,
  ready,
  storageError,
  hidden,
  onOpen,
  onEdit,
}: {
  recommendations: Recommendation[];
  progress: HabitState;
  metrics: Metric[];
  ready: boolean;
  storageError: boolean;
  /** Title of the habit whose detail page is open (its node stays put underneath). */
  hidden?: string | null;
  onOpen: (open: HabitOpen) => void;
  onEdit: () => void;
}) {
  const c = useTheme();
  const reduce = useReduceMotion();
  const [now, setNow] = useState(() => new Date());
  const [width, setWidth] = useState(0);
  const refs = useRef<Record<string, React.ElementRef<typeof View> | null>>({});
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  void hidden;
  const today = dateKey(now);
  const items = useMemo(
    () => recommendations.filter((r, i, l) => l.findIndex((x) => x.title === r.title) === i),
    [recommendations],
  );
  const best = Math.max(0, ...items.map((r) => activeStreak(progress[r.title], now)));
  const doneCount = items.filter((r) => progress[r.title]?.lastDone === today).length;

  const nodes: Node[] = [
    ...items.map((r): Node => {
      const key = habitMetric(r, metrics);
      const m = metrics.find((x) => x.key === key);
      return {
        id: r.title,
        kind: "habit",
        title: r.title,
        done: progress[r.title]?.lastDone === today,
        color: m ? accentColor(c, m.accent) : c.purple,
        icon: habitIcon(r.title),
      };
    }),
    ...(items.length
      ? MILESTONES.map((d, i): Node => ({
          id: `streak-${d}`,
          kind: "milestone",
          title: `${d}-day streak`,
          done: best >= d,
          color: c.orange,
          icon: i === MILESTONES.length - 1 ? "gift" : i === 0 ? "flame" : "trophy",
        }))
      : []),
  ];
  const nextIndex = nodes.findIndex((n) => n.kind === "habit" && !n.done);
  const lastDone = nodes.reduce((acc, n, i) => (n.done && n.kind === "habit" ? i : acc), -1);
  const cx = width / 2;
  const pts = nodes.map((_, i) => ({
    x: cx + Math.max(-cx + NODE, Math.min(cx - NODE, SWAY[i % SWAY.length])),
    y: 84 + i * ROW,
  }));
  const seg = (i: number) => {
    const a = pts[i];
    const b = pts[i + 1];
    const my = (a.y + b.y) / 2;
    return `M ${a.x} ${a.y} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  };
  const height = nodes.length ? 84 + (nodes.length - 1) * ROW + NODE / 2 + 60 : 0;
  const litD = pts.slice(0, -1).map((_, i) => (i + 1 <= lastDone ? seg(i) : "")).join(" ");
  const dimD = pts.slice(0, -1).map((_, i) => seg(i)).join(" ");

  function open(n: Node) {
    const node = refs.current[n.id];
    if (!node) return onOpen({ title: n.title, source: null, color: n.color });
    node.measureInWindow((x, y, w, h) =>
      onOpen({ title: n.title, source: w && h ? { x, y, width: w, height: h } : null, color: n.color }),
    );
  }

  return (
    <>
      <Glass color={c.purple} radius={24} style={{ padding: 20, marginBottom: 8 }}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <T style={{ color: "#d9c3f7", fontSize: 12, letterSpacing: 1.2, fontFamily: "SpaceMono_700Bold" }}>TODAY</T>
            <T style={{ color: "#fff", fontFamily: "GeistPixel_400Regular", fontSize: 28, lineHeight: 36 }}>Your habits</T>
            <T style={{ color: "#e4d7fa", marginTop: 2 }}>
              {items.length
                ? doneCount === items.length
                  ? "All done for today"
                  : `${doneCount} of ${items.length} done`
                : "Get an estimate to unlock your path"}
            </T>
          </View>
          <View
            style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}
            accessibilityLabel={`Best streak ${best} ${best === 1 ? "day" : "days"}`}
          >
            <Ionicons name="flame" size={20} color={best > 0 ? "#ff9a4d" : "#b9a8d8"} />
            <T style={{ color: "#fff", fontFamily: "GeistPixel_400Regular", fontSize: 18 }}>{best}</T>
          </View>
        </View>
      </Glass>
      {!ready && (
        <Card>
          <T>Loading saved habits…</T>
        </Card>
      )}
      {storageError && (
        <Card>
          <T style={{ color: c.pink }}>Saved habit progress could not be loaded or stored.</T>
        </Card>
      )}
      {ready && items.length === 0 && (
        <Card>
          <T>Get an estimate to receive suggested habits.</T>
          <Button label="Add health data" onPress={onEdit} />
        </Card>
      )}
      <View
        onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
        style={{ height: ready ? height : 0 }}
      >
        {width > 0 && ready && nodes.length > 0 && (
          <>
            <Svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }} pointerEvents="none">
              <Path d={dimD} stroke={c.border} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 18" fill="none" />
              {litD !== "" && (
                <Path d={litD} stroke={c.purple} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.9} />
              )}
            </Svg>
            {nodes.map((n, i) => (
              <PathNode
                key={n.id}
                node={n}
                x={pts[i].x}
                y={pts[i].y}
                index={i}
                next={i === nextIndex}
                reduce={reduce}
                setRef={(r) => {
                  refs.current[n.id] = r;
                }}
                onPress={n.kind === "habit" ? () => open(n) : undefined}
              />
            ))}
          </>
        )}
      </View>
    </>
  );
}
