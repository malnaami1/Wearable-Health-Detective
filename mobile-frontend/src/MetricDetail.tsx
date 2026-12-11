import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  LayoutChangeEvent,
  Platform,
  Pressable,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, T, s, useTheme } from "./ui";
import { Metric, MetricKey, accentColor, suggestionsFor } from "./metrics";
import { Recommendation } from "./model";
import { OrbitHandle, Rect } from "./Orbit";
import { Glass } from "./Glass";
import { useReduceMotion } from "./useReduceMotion";

const GAP = 18;

function Pad({ m, D, fill, col, muted }: { m: Metric; D: number; fill: boolean; col: string; muted: string }) {
  return (
    <>
      <Ionicons name={m.icon} size={Math.round(D * 0.17)} color={fill ? "#fff" : col} />
      <T
        style={{
          fontFamily: "GeistPixel_400Regular",
          fontSize: Math.round(D * (m.value.length > 5 ? 0.22 : 0.3)),
          lineHeight: Math.round(D * 0.36),
          color: fill ? "#fff" : muted,
        }}
      >
        {fill ? m.value : "—"}
      </T>
      <T style={{ fontSize: 13, color: "#fff", opacity: fill ? 0.85 : 0.6, textAlign: "center", paddingHorizontal: 12 }}>{m.unit}</T>
    </>
  );
}
const OPEN_MS = 560;
const CLOSE_MS = 420;
const FLOOD_SCALE = 9;

type Local = { x: number; y: number; size: number };

export function MetricDetail({
  metrics,
  startKey,
  source,
  recommendations,
  zoom,
  orbit,
  onIndexChange,
  onAdd,
  onClosed,
}: {
  metrics: Metric[];
  startKey: MetricKey;
  /** Window rectangle of the circle that was tapped, or null to just fade in. */
  source: Rect | null;
  recommendations: Recommendation[];
  /** Shared 0..1 progress. The home orbit reads it too, so it zooms in step. */
  zoom: Animated.Value;
  orbit: React.RefObject<OrbitHandle | null>;
  onIndexChange: (key: MetricKey) => void;
  onAdd: () => void;
  onClosed: () => void;
}) {
  const c = useTheme();
  const inset = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const root = useRef<React.ElementRef<typeof View>>(null);
  const pager = useRef<React.ElementRef<typeof Animated.ScrollView>>(null);
  const [w, setW] = useState(0);
  const [heroTop, setHeroTop] = useState<number | null>(null);
  const [index, setIndex] = useState(() =>
    Math.max(0, metrics.findIndex((m) => m.key === startKey)),
  );
  const [from, setFrom] = useState<Local | null>(() =>
    source ? null : { x: 0, y: 0, size: 0 },
  );
  const [scrollX] = useState(() => new Animated.Value(0));
  const [scrollY] = useState(() => new Animated.Value(0));
  const [closing, setClosing] = useState(false);
  const started = useRef(false);
  const D = Math.min(Math.max(w * 0.58, 180), 250);
  const step = D + GAP;
  const sidePad = Math.max(0, (w - D) / 2);
  const metric = metrics[index];
  const color = accentColor(c, metric.accent);
  const heroH = D + 36;

  // 1) find where the tapped circle is, in this page's own coordinates
  useEffect(() => {
    if (!source) return;
    root.current?.measureInWindow((ox, oy) => {
      setFrom({
        x: source.x - ox,
        y: source.y - oy,
        size: Math.max(source.width, source.height),
      });
    });
  }, [source]);

  // 2) once the pager is laid out and the source is known, play the zoom in
  useEffect(() => {
    if (started.current || !from || w === 0 || heroTop === null) return;
    started.current = true;
    pager.current?.scrollTo({ x: index * step, animated: false });
    if (reduce) {
      zoom.setValue(1);
      return;
    }
    zoom.setValue(0);
    Animated.timing(zoom, {
      toValue: 1,
      duration: OPEN_MS,
      easing: Easing.bezier(0.22, 0.9, 0.2, 1),
      useNativeDriver: false,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, w, heroTop]);

  function close() {
    if (closing) return;
    setClosing(true);
    const finish = () => {
      onClosed();
      zoom.setValue(0);
    };
    if (reduce) return finish();
    orbit.current?.measure(metric.key).then((r) => {
      root.current?.measureInWindow((ox, oy) => {
        if (r) setFrom({ x: r.x - ox, y: r.y - oy, size: Math.max(r.width, r.height) });
        else setFrom({ x: 0, y: 0, size: 0 });
        Animated.timing(zoom, {
          toValue: 0,
          duration: CLOSE_MS,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          useNativeDriver: false,
        }).start(finish);
      });
    });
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

  function goTo(i: number) {
    pager.current?.scrollTo({ x: i * step, animated: true });
  }
  // Follow the carousel while it moves, so the details always match the circle in the middle
  useEffect(() => {
    const id = scrollX.addListener(({ value }) => {
      const i = Math.min(metrics.length - 1, Math.max(0, Math.round(value / step)));
      setIndex((prev) => (prev === i ? prev : i));
    });
    return () => scrollX.removeListener(id);
  }, [scrollX, step, metrics.length]);
  useEffect(() => {
    onIndexChange(metrics[index].key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Layout numbers for the flight circle and the flood disc (page coordinates)
  const heroY = heroTop ?? 0;
  const target: Local = { x: (w - D) / 2, y: heroY + (heroH - D) / 2, size: D };
  const f = from ?? { x: target.x, y: target.y, size: D };
  const lerp = (a: number, b: number) =>
    zoom.interpolate({ inputRange: [0, 1], outputRange: [a, b] });

  const suggestions = suggestionsFor(metric, recommendations);
  const pageOpacity = zoom.interpolate({
    inputRange: [0.45, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const swap = zoom.interpolate({
    inputRange: [0.94, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const contentY = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 0],
    extrapolate: "clamp",
  });
  void contentY;

  return (
    <Animated.View
      ref={root}
      collapsable={false}
      onLayout={(e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width))}
      pointerEvents={closing ? "none" : "auto"}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 30,
      }}
    >
      {/* page background, fades in as the circle arrives */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: c.bg,
          opacity: pageOpacity,
        }}
      />
      {/* the circle that grows into the full page as you scroll */}
      {heroTop !== null && (
        <>
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: target.x,
              top: target.y,
              width: D,
              height: D,
              borderRadius: D / 2,
              backgroundColor: color,
              opacity: Animated.multiply(
                swap,
                scrollY.interpolate({
                  inputRange: [0, 6, 260],
                  outputRange: [0, 1, 0],
                  extrapolate: "clamp",
                }),
              ),
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [0, 300],
                    outputRange: [0, -90],
                    extrapolate: "clamp",
                  }),
                },
                {
                  scale: scrollY.interpolate({
                    inputRange: [0, 320],
                    outputRange: [1, FLOOD_SCALE],
                    extrapolate: "clamp",
                  }),
                },
              ],
            }}
          />
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: target.x,
              top: target.y,
              width: D,
              height: D,
              borderRadius: D / 2,
              backgroundColor: color + "30",
              opacity: Animated.multiply(
                swap,
                scrollY.interpolate({
                  inputRange: [0, 6, 120],
                  outputRange: [0, 0, 1],
                  extrapolate: "clamp",
                }),
              ),
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [0, 300],
                    outputRange: [0, -90],
                    extrapolate: "clamp",
                  }),
                },
                {
                  scale: scrollY.interpolate({
                    inputRange: [0, 320],
                    outputRange: [1, FLOOD_SCALE],
                    extrapolate: "clamp",
                  }),
                },
              ],
            }}
          />
        </>
      )}
      <Animated.ScrollView
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(inset.bottom, 16) + 40 }}
      >
        <View style={{ height: Math.max(inset.top, 20) + 64 }} />
        <View
          onLayout={(e) => setHeroTop(e.nativeEvent.layout.y)}
          style={{ height: heroH }}
        >
          <Animated.ScrollView
            ref={pager}
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={step}
            snapToAlignment="start"
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false },
            )}
            style={{ opacity: swap }}
            contentContainerStyle={{
              paddingHorizontal: sidePad,
              alignItems: "center",
              gap: GAP,
            }}
          >
            {metrics.map((m, i) => {
              const col = accentColor(c, m.accent);
              const near = [(i - 1) * step, i * step, (i + 1) * step];
              const fill = m.has;
              return (
                <Pressable
                  key={m.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label}${i === index ? ", selected" : ""}`}
                  onPress={() => goTo(i)}
                >
                  <Animated.View
                    style={{
                      width: D,
                      height: D,
                      opacity: scrollX.interpolate({ inputRange: near, outputRange: [0.5, 1, 0.5], extrapolate: "clamp" }),
                      transform: [
                        { scale: scrollX.interpolate({ inputRange: near, outputRange: [0.8, 1, 0.8], extrapolate: "clamp" }) },
                      ],
                    }}
                  >
                    {fill ? (
                      <Glass color={col} radius={D / 2} style={{ width: D, height: D, alignItems: "center", justifyContent: "center" }}>
                        <Pad m={m} D={D} fill={fill} col={col} muted={c.muted} />
                      </Glass>
                    ) : (
                      <View
                        style={{
                          width: D,
                          height: D,
                          borderRadius: D / 2,
                          alignItems: "center",
                          justifyContent: "center",
                          borderWidth: 2,
                          borderStyle: "dashed",
                          borderColor: col,
                          backgroundColor: col + "12",
                        }}
                      >
                        <Pad m={m} D={D} fill={fill} col={col} muted={c.muted} />
                      </View>
                    )}
                  </Animated.View>
                </Pressable>
              );
            })}
          </Animated.ScrollView>
        </View>
        {/* dots: also the way to move between circles with a mouse */}
        <Animated.View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
            marginTop: 4,
            opacity: pageOpacity,
          }}
        >
          {metrics.map((m, i) => (
            <Pressable
              key={m.key}
              accessibilityRole="button"
              accessibilityLabel={`Go to ${m.label}`}
              hitSlop={8}
              onPress={() => goTo(i)}
            >
              <View
                style={{
                  width: i === index ? 22 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i === index ? color : c.border,
                }}
              />
            </Pressable>
          ))}
        </Animated.View>
        <Animated.View style={{ opacity: pageOpacity, paddingHorizontal: 20 }}>
          <View style={{ marginTop: 18, marginBottom: 6 }}>
            <T
              accessibilityRole="header"
              style={[s.heading, { fontSize: 30, lineHeight: 38 }]}
            >
              {metric.label}
            </T>
            <T style={{ color: c.muted, marginTop: 4 }}>{metric.summary}</T>
          </View>
          <T style={[s.heading, { fontSize: 22, lineHeight: 30, marginTop: 14, marginBottom: 10 }]}>
            Suggestions
          </T>
          {suggestions.length > 0
            ? suggestions.map((r) => (
                <Card key={r.title}>
                  <View style={s.row}>
                    <T style={[s.bold, { flex: 1 }]}>{r.title}</T>
                    <T style={{ color, fontSize: 11 }}>{r.frequency}</T>
                  </View>
                  <T style={{ color: c.muted, marginTop: 8 }}>{r.detail}</T>
                </Card>
              ))
            : null}
          {suggestions.length === 0 && (
            <Card>
              <T style={s.bold}>
                {"Tips"}
              </T>
              {metric.tips.map((t) => (
                <View key={t} style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: color,
                      marginTop: 7,
                    }}
                  />
                  <T style={{ flex: 1 }}>{t}</T>
                </View>
              ))}
            </Card>
          )}

          <T style={[s.heading, { fontSize: 22, lineHeight: 30, marginTop: 18, marginBottom: 10 }]}>
            Your values
          </T>
          <Card>
            {metric.rows.length === 0 ? (
              <>
                <T>Nothing entered for {metric.label.toLowerCase()} yet.</T>
                <Button label="Add health data" onPress={onAdd} />
              </>
            ) : (
              metric.rows.map((r, i) => (
                <View
                  key={r.label}
                  style={[
                    s.row,
                    {
                      paddingVertical: 10,
                      borderTopWidth: i === 0 ? 0 : 1,
                      borderColor: c.border,
                    },
                  ]}
                >
                  <T style={{ flex: 1, color: c.muted }}>{r.label}</T>
                  <T style={s.bold}>{r.value}</T>
                </View>
              ))
            )}
          </Card>

          {metric.factors.length > 0 && (
            <>
              <T style={[s.heading, { fontSize: 22, lineHeight: 30, marginTop: 18, marginBottom: 10 }]}>
                Effect on your age
              </T>
              <Card>
                {metric.factors.map((fa) => {
                  const up = fa.impact_years > 0;
                  return (
                    <View key={fa.name} style={[s.row, { paddingVertical: 6 }]}>
                      <T style={{ flex: 1 }}>{fa.name}</T>
                      <T
                        style={{
                          fontFamily: "SpaceMono_700Bold",
                          color: up ? c.orange : c.blue,
                        }}
                      >
                        {up ? "+" : ""}
                        {fa.impact_years.toFixed(2)} yr
                      </T>
                    </View>
                  );
                })}
              </Card>
            </>
          )}

        </Animated.View>
      </Animated.ScrollView>

      {/* the flying circle: tapped circle -> centre of this page, and back */}
      {from && heroTop !== null && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: lerp(f.x, target.x),
            top: lerp(f.y, target.y),
            width: lerp(f.size, D),
            height: lerp(f.size, D),
            borderRadius: lerp(f.size / 2, D / 2),
            backgroundColor: color,
            opacity: zoom.interpolate({
              inputRange: [0, 0.02, 0.94, 1],
              outputRange: [0, 1, 1, 0],
              extrapolate: "clamp",
            }),
          }}
        />
      )}

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 12,
          top: Math.max(inset.top, 20) + 4,
        }}
      >
        <Animated.View style={{ opacity: pageOpacity }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            onPress={close}
            style={({ pressed }) => ({
              width: 46,
              height: 46,
              borderRadius: 23,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: c.card,
              borderWidth: 1,
              borderColor: c.border,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Ionicons name="chevron-back" size={22} color={c.text} />
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
