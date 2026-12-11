import React, {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  View,
} from "react-native";
import { Glass } from "./Glass";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { T, useTheme } from "./ui";
import { ExpandRect, measureRect } from "./Expand";
import { Metric, MetricKey, accentColor } from "./metrics";
import { Prediction } from "./model";
import { useTween } from "./useTween";
import { useReduceMotion } from "./useReduceMotion";

/** A rectangle in window coordinates. */
export type Rect = { x: number; y: number; width: number; height: number };
export type OrbitHandle = {
  /** Current window rectangle of a circle, so a detail page can zoom back into it. */
  measure: (key: MetricKey) => Promise<Rect | null>;
};

const ZOOM_SCALE = 1.7; // how much the orbit grows while you zoom into a circle

const SPIN = 1.25; // turns each circle makes while spiralling out
const STEPS = 30;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function Satellite({
  metric,
  size,
  left,
  top,
  angle,
  radius,
  index,
  reduce,
  onPress,
  setRef,
}: {
  metric: Metric;
  size: number;
  left: number;
  top: number;
  /** Final angle (radians) and distance from the centre, for the spiral. */
  angle: number;
  radius: number;
  index: number;
  reduce: boolean;
  onPress: () => void;
  setRef: (node: React.ElementRef<typeof View> | null) => void;
}) {
  const c = useTheme();
  const color = accentColor(c, metric.accent);
  const [float] = useState(() => new Animated.Value(0));
  const [intro] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      intro.setValue(1);
      float.setValue(0.5);
      return;
    }
    const run = Animated.timing(intro, {
      toValue: 1,
      delay: 120 + index * 90,
      duration: 1700,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start();
    const dur = 2600 + index * 420;
    float.setValue((index * 0.37) % 1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => {
      run.stop();
      loop.stop();
    };
  }, [reduce, index, float, intro]);
  // sampled spiral path: each step is a point on a curve that winds out from the centre
  const input = Array.from({ length: STEPS + 1 }, (_, k) => k / STEPS);
  const px = input.map((t) => {
    const e = easeOut(t);
    const r = radius * (0.15 + 0.85 * e);
    return r * Math.cos(angle - (1 - e) * SPIN * 2 * Math.PI) - radius * Math.cos(angle);
  });
  const py = input.map((t) => {
    const e = easeOut(t);
    const r = radius * (0.15 + 0.85 * e);
    return r * Math.sin(angle - (1 - e) * SPIN * 2 * Math.PI) - radius * Math.sin(angle);
  });
  const filled = metric.has;
  const fs = (n: number) => Math.round(size * n);
  const body = (
    <>
      <Ionicons name={metric.icon} size={fs(0.2)} color={filled ? "#fff" : color} />
      <T
        numberOfLines={1}
        style={{
          fontFamily: "GeistPixel_400Regular",
          fontSize: fs(metric.value.length > 5 ? 0.21 : 0.27),
          lineHeight: fs(0.3),
          color: filled ? "#fff" : c.muted,
        }}
      >
        {filled ? metric.value : "Add"}
      </T>
      <T
        numberOfLines={1}
        style={{
          fontSize: Math.max(9, fs(0.12)),
          lineHeight: fs(0.15),
          color: "#fff",
          opacity: filled ? 0.85 : 0.6,
          maxWidth: size - 12,
        }}
      >
        {metric.label}
      </T>
    </>
  );
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left,
        top,
        width: size,
        height: size,
        opacity: intro.interpolate({ inputRange: [0, 0.25], outputRange: [0, 1], extrapolate: "clamp" }),
        transform: [
          { translateX: intro.interpolate({ inputRange: input, outputRange: px }) },
          { translateY: intro.interpolate({ inputRange: input, outputRange: py }) },
          { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [-5, 5] }) },
          { translateX: float.interpolate({ inputRange: [0, 1], outputRange: [3, -3] }) },
          { scale: intro.interpolate({ inputRange: [0, 0.6], outputRange: [0.35, 1], extrapolate: "clamp" }) },
        ],
      }}
    >
      <Pressable
        ref={setRef}
        collapsable={false}
        accessibilityRole="button"
        accessibilityLabel={`${metric.label}: ${filled ? `${metric.value} ${metric.unit}` : "no data yet"}. Open details`}
        onPress={onPress}
        style={({ pressed }) => ({
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
          shadowColor: color,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: filled ? 0.55 : 0,
          shadowRadius: 18,
        })}
      >
        {filled ? (
          <Glass color={color} radius={size / 2} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
            {body}
          </Glass>
        ) : (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: color,
              backgroundColor: color + "12",
            }}
          >
            {body}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function Orbit({
  metrics,
  prediction,
  preview,
  zoom,
  focusKey,
  handle,
  onMetric,
  onCenter,
}: {
  metrics: Metric[];
  prediction: Prediction | null;
  preview: boolean;
  /** 0 = home, 1 = a circle's detail page is open. Driven by the detail page. */
  zoom: Animated.Value;
  focusKey: MetricKey | null;
  handle: React.RefObject<OrbitHandle | null>;
  onMetric: (key: MetricKey, rect: Rect | null) => void;
  onCenter: (rect: ExpandRect | null) => void;
}) {
  const c = useTheme();
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const refs = useRef<Partial<Record<MetricKey, React.ElementRef<typeof View> | null>>>({});
  const centerRef = useRef<React.ElementRef<typeof View>>(null);
  const S = Math.min(width, 400);
  const sat = S * 0.2;
  const mid = S * 0.5;
  const R = S * 0.4;
  const pos = metrics.map((_, i) => {
    const a = (-90 + i * (360 / metrics.length)) * (Math.PI / 180);
    return { cx: S / 2 + R * Math.cos(a), cy: S / 2 + R * Math.sin(a), a };
  });
  const [centerIn] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return centerIn.setValue(1);
    Animated.spring(centerIn, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, [reduce, centerIn]);
  const focusIndex = metrics.findIndex((m) => m.key === focusKey);
  const focus = pos[Math.max(0, focusIndex)] ?? { cx: S / 2, cy: S / 2 };
  const dx = focus.cx - S / 2;
  const dy = focus.cy - S / 2;
  const k = ZOOM_SCALE - 1;

  useImperativeHandle(handle, () => ({
    measure: (key) =>
      new Promise((resolve) => {
        const node = refs.current[key];
        if (!node) return resolve(null);
        node.measureInWindow((x, y, w, h) =>
          resolve(w && h ? { x, y, width: w, height: h } : null),
        );
      }),
  }));

  const age = useTween(prediction?.predicted_biological_age ?? 0, {
    from: prediction?.chronological_age ?? 0,
    duration: 1100,
    delay: 350,
  });
  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(Math.round(e.nativeEvent.layout.width));

  return (
    <View onLayout={onLayout} style={{ alignItems: "center" }}>
      {S > 0 && (
        <Animated.View
          style={{
            width: S,
            height: S,
            opacity: zoom.interpolate({
              inputRange: [0, 0.7],
              outputRange: [1, 0],
              extrapolate: "clamp",
            }),
            transform: [
              { translateX: zoom.interpolate({ inputRange: [0, 1], outputRange: [0, -k * dx] }) },
              { translateY: zoom.interpolate({ inputRange: [0, 1], outputRange: [0, -k * dy] }) },
              { scale: zoom.interpolate({ inputRange: [0, 1], outputRange: [1, ZOOM_SCALE] }) },
            ],
          }}
        >
          <Svg
            width={S}
            height={S}
            style={{ position: "absolute", left: 0, top: 0 }}
            pointerEvents="none"
          >
            <Circle
              cx={S / 2}
              cy={S / 2}
              r={R}
              stroke={c.border}
              strokeWidth={1.5}
              strokeDasharray="3 9"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
          <Animated.View
            style={{
              position: "absolute",
              left: S / 2 - mid / 2,
              top: S / 2 - mid / 2,
              width: mid,
              height: mid,
              transform: [{ scale: centerIn.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
              opacity: centerIn,
            }}
          >
            <Pressable
              ref={centerRef}
              collapsable={false}
              accessibilityRole="button"
              accessibilityLabel={
                prediction
                  ? `Biological age ${prediction.predicted_biological_age.toFixed(1)} years. See what drives it`
                  : "Add your health data to see your biological age"
              }
              onPress={() =>
                measureRect(
                  centerRef.current,
                  { radius: mid / 2, color: "#6a2fb0", gradient: ["#1b0a35", "#5b28a0", "#9b4de0"] },
                  onCenter,
                  () => onCenter(null),
                )
              }
              style={({ pressed }) => ({
                width: mid,
                height: mid,
                borderRadius: mid / 2,
                opacity: pressed ? 0.93 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
                shadowColor: "#9b4de0",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 28,
              })}
            >
              <Glass color="#9b4de0" radius={mid / 2} style={{ width: mid, height: mid, alignItems: "center", justifyContent: "center", padding: 10 }}>
                <T style={{ color: "#d9c3f7", fontSize: Math.max(10, mid * 0.055), letterSpacing: 1.4, fontFamily: "SpaceMono_700Bold" }}>
                  BIOLOGICAL AGE
                </T>
                <T style={{ fontFamily: "GeistPixel_400Regular", fontSize: mid * 0.36, lineHeight: mid * 0.42, color: "#fff" }}>
                  {prediction ? age.toFixed(1) : "—"}
                </T>
                <T style={{ color: "#fff", fontSize: Math.max(11, mid * 0.06), lineHeight: mid * 0.09, textAlign: "center" }}>
                  {prediction
                    ? prediction.gap === 0
                      ? "same as your age"
                      : `${Math.abs(prediction.gap).toFixed(1)} yrs ${prediction.gap < 0 ? "younger" : "older"}`
                    : "Add your data"}
                </T>
              </Glass>
            </Pressable>
          </Animated.View>
          {metrics.map((m, i) => (
            <Satellite
              key={m.key}
              metric={m}
              size={sat}
              left={pos[i].cx - sat / 2}
              top={pos[i].cy - sat / 2}
              index={i}
              angle={pos[i].a}
              radius={R}
              reduce={reduce}
              setRef={(node) => {
                refs.current[m.key] = node;
              }}
              onPress={() => {
                const node = refs.current[m.key];
                if (!node) return onMetric(m.key, null);
                node.measureInWindow((x, y, w, h) =>
                  onMetric(m.key, w && h ? { x, y, width: w, height: h } : null),
                );
              }}
            />
          ))}
        </Animated.View>
      )}
    </View>
  );
}
