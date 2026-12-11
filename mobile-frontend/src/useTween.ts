import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";

/**
 * Eases a number toward `target` and returns the current value, so text,
 * SVG and sizes can animate from it. Starts from `from` on first render and
 * from wherever it last was after that. Skips the animation when the system
 * Reduce Motion setting is on.
 */
export function useTween(
  target: number,
  { duration = 800, delay = 0, from = 0 } = {},
) {
  const [value, setValue] = useState(from);
  const latest = useRef(from);
  useEffect(() => {
    let active = true;
    const v = new Animated.Value(latest.current);
    const id = v.addListener(({ value: next }) => {
      latest.current = next;
      if (active) setValue(next);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!active) return;
      if (reduce) {
        latest.current = target;
        setValue(target);
        return;
      }
      Animated.timing(v, {
        toValue: target,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });
    return () => {
      active = false;
      v.removeListener(id);
      v.stopAnimation();
    };
  }, [target, duration, delay]);
  return value;
}
