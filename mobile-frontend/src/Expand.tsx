import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type ViewNode = React.ElementRef<typeof View>;
export type ExpandRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  color: string;
  gradient?: string[];
};

/** Measures a view in window coordinates and hands back the start rect. */
export function measureRect(
  node: ViewNode | null,
  base: { radius: number; color: string; gradient?: string[] },
  onRect: (r: ExpandRect) => void,
  fallback?: () => void,
) {
  if (!node) {
    fallback?.();
    return;
  }
  node.measureInWindow((x, y, width, height) => {
    if (!width || !height) {
      fallback?.();
      return;
    }
    onRect({ x, y, width, height, ...base });
  });
}

/**
 * Grows a widget's shape to fill the screen, calls `onCovered` so the next
 * page can mount underneath, then fades itself away to reveal that page.
 */
export function ExpandOverlay({
  rect,
  bg,
  onCovered,
  onDone,
}: {
  rect: ExpandRect | null;
  bg: string;
  onCovered: () => void;
  onDone: () => void;
}) {
  const host = useRef<ViewNode>(null);
  const [box, setBox] = useState<{ ox: number; oy: number; w: number; h: number } | null>(null);
  const [grow] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  const cb = useRef({ onCovered, onDone });
  useEffect(() => {
    cb.current = { onCovered, onDone };
  });
  useEffect(() => {
    if (!rect) return;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      if (reduce) {
        cb.current.onCovered();
        cb.current.onDone();
        return;
      }
      host.current?.measureInWindow((ox, oy, w, h) => {
        if (!alive) return;
        grow.setValue(0);
        fade.setValue(1);
        setBox({ ox, oy, w, h });
        Animated.timing(grow, {
          toValue: 1,
          duration: 440,
          easing: Easing.bezier(0.22, 0.9, 0.2, 1),
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (!finished || !alive) return;
          cb.current.onCovered();
          Animated.timing(fade, {
            toValue: 0,
            duration: 260,
            delay: 80,
            useNativeDriver: false,
          }).start(({ finished: done }) => {
            if (done && alive) {
              setBox(null);
              cb.current.onDone();
            }
          });
        });
      });
    });
    return () => {
      alive = false;
      grow.stopAnimation();
      fade.stopAnimation();
    };
  }, [rect, grow, fade]);
  return (
    <View
      ref={host}
      collapsable={false}
      pointerEvents={rect ? "auto" : "none"}
      style={StyleSheet.absoluteFill}
    >
      {rect && box && (
        <Animated.View
          style={{
            position: "absolute",
            overflow: "hidden",
            left: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.x - box.ox, 0] }),
            top: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.y - box.oy, 0] }),
            width: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.width, box.w] }),
            height: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.height, box.h] }),
            borderRadius: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.radius, 0] }),
            backgroundColor: grow.interpolate({ inputRange: [0, 1], outputRange: [rect.color, bg] }),
            opacity: fade,
          }}
        >
          {rect.gradient && (
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { opacity: grow.interpolate({ inputRange: [0, 0.55], outputRange: [1, 0], extrapolate: "clamp" }) },
              ]}
            >
              <LinearGradient
                colors={rect.gradient as unknown as readonly [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          )}
        </Animated.View>
      )}
    </View>
  );
}
