import React, { useEffect, useState } from "react";
import { Animated, Easing, Image, LayoutChangeEvent, View } from "react-native";

export const LOGO_W = 120;
export const LOGO_H = 43;

/**
 * Black loading screen: the logo fades in with a soft pulsing glow, holds for
 * about two seconds, then glides to the top-left corner where the next page
 * keeps it.
 */
export function Intro({
  finalLeft,
  finalTop,
  onDone,
}: {
  finalLeft: number;
  finalTop: number;
  onDone: () => void;
}) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [fade] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [move] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!size) return;
    const pulseOnce = Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(pulse, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]);
    const run = Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      pulseOnce,
      Animated.timing(move, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
    ]);
    run.start(({ finished }) => {
      if (finished) onDone();
    });
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);
  const w0 = 260;
  const h0 = (w0 * LOGO_H) / LOGO_W;
  const W = size?.w ?? 0;
  const H = size?.h ?? 0;
  const lerp = (a: number, b: number) => move.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return (
    <View
      pointerEvents="auto"
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 40 }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: "#000",
          opacity: move.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
        }}
      />
      {size && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: lerp((W - w0) / 2, finalLeft),
            top: lerp((H - h0) / 2, finalTop),
            width: lerp(w0, LOGO_W),
            height: lerp(h0, LOGO_H),
            opacity: fade,
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }],
          }}
        >
          {/* soft glow behind the wordmark, pulsing with it */}
          <Animated.View
            style={{
              position: "absolute",
              left: -20,
              right: -20,
              top: -20,
              bottom: -20,
              borderRadius: 60,
              backgroundColor: "#9b4de0",
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.2] }),
              boxShadow: "0 0 60px 30px #9b4de0",
            }}
          />
          <Image
            accessibilityLabel="Vitae"
            source={require("../assets/vitae-logo-light.png")}
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
          />
        </Animated.View>
      )}
    </View>
  );
}
