import React, { useId } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

/** The gradient itself: vivid at the edges, fading to a see-through centre of the same colour. */
export function GlassFill({ color, strength = 1 }: { color: string; strength?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={id} cx="50" cy="50" r="62" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={color} stopOpacity={0.12 * strength} />
          <Stop offset="0.45" stopColor={color} stopOpacity={0.3 * strength} />
          <Stop offset="0.8" stopColor={color} stopOpacity={Math.min(1, 0.8 * strength)} />
          <Stop offset="1" stopColor={color} stopOpacity={1} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
    </Svg>
  );
}

/** A glassy tile in the reference design's style. Use radius = size / 2 for a circle. */
export function Glass({
  color,
  radius,
  style,
  children,
  strength = 1,
}: {
  color: string;
  radius: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  strength?: number;
}) {
  return (
    <View
      style={[
        {
          borderRadius: radius,
          overflow: "hidden",
          backgroundColor: "#07080f",
          borderWidth: 1,
          borderColor: color + "99",
        },
        style,
      ]}
    >
      <GlassFill color={color} strength={strength} />
      {children}
    </View>
  );
}

/** A dark tile whose glow sits on the edge only; the middle stays clear so text is easy to read. */
export function EdgeGlow({
  color,
  radius,
  style,
  children,
  strength = 1,
}: {
  color: string;
  radius: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  strength?: number;
}) {
  const hex = (n: number) =>
    Math.round(Math.min(1, n * strength) * 255)
      .toString(16)
      .padStart(2, "0");
  return (
    <View
      style={[
        {
          borderRadius: radius,
          backgroundColor: "#07080f",
          borderWidth: 1,
          borderColor: color + hex(0.9),
          boxShadow: `inset 0 0 10px 0 ${color}${hex(0.75)}, 0 0 14px 0 ${color}${hex(0.3)}`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
