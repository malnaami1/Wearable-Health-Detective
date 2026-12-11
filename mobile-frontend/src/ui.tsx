import { EdgeGlow } from "./Glass";
import React, { createContext, useContext, useRef, useState } from "react";
import {
  Text,
  View,
  Pressable,
  TextInput,
  StyleSheet,
  TextProps,
  TextInputProps,
  ViewStyle,
} from "react-native";
import { themes, Theme } from "./theme";
import { ExpandRect, measureRect } from "./Expand";
import { useTween } from "./useTween";
export const ThemeContext = createContext<Theme>(themes.light);
export const useTheme = () => useContext(ThemeContext);
export function T({ style, ...props }: TextProps) {
  const c = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          color: c.text,
          fontFamily: "SpaceMono_400Regular",
          fontSize: 14,
          lineHeight: 21,
        },
        style,
      ]}
    />
  );
}
export function Title({ children }: { children: React.ReactNode }) {
  return (
    <T
      accessibilityRole="header"
      style={{
        fontFamily: "GeistPixel_400Regular",
        fontSize: 22,
        lineHeight: 30,
        marginTop: 22,
        marginBottom: 10,
      }}
    >
      {children}
    </T>
  );
}
export function Card({
  children,
  style,
  onPress,
  onExpand,
  label,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  onExpand?: (rect: ExpandRect) => void;
  label?: string;
}) {
  const c = useTheme();
  const ref = useRef<React.ElementRef<typeof View>>(null);
  const styles = [
    {
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 24,
      shadowColor: "#292036",
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.035,
      shadowRadius: 15,
      padding: 18,
      marginBottom: 12,
    },
    style,
  ];
  const flat = StyleSheet.flatten(styles) as ViewStyle;
  const press = () => {
    if (!onExpand) {
      onPress?.();
      return;
    }
    measureRect(
      ref.current,
      {
        radius: typeof flat.borderRadius === "number" ? flat.borderRadius : 24,
        color: String(flat.backgroundColor ?? c.card),
      },
      onExpand,
      onPress,
    );
  };
  return onPress || onExpand ? (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={press}
      style={({ pressed }) => [
        ...styles,
        {
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      {children}
    </Pressable>
  ) : (
    <View style={styles}>{children}</View>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const c = useTheme();
  const color = secondary ? c.blue : c.purple;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        alignSelf: "center",
        minWidth: 200,
        marginVertical: 6,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <EdgeGlow
        color={color}
        radius={14}
        style={{ minHeight: 44, justifyContent: "center", alignItems: "center", paddingVertical: 10, paddingHorizontal: 26 }}
      >
        <T style={{ fontFamily: "SpaceMono_700Bold", color: "#fff", textAlign: "center", fontSize: 13 }}>
          {label}
        </T>
      </EdgeGlow>
    </Pressable>
  );
}
export function Link({
  label,
  onPress,
  color,
}: {
  label: string;
  onPress: () => void;
  color?: string;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: "center" }}
    >
      <T
        style={{
          color: color ?? c.purple,
          fontFamily: "SpaceMono_700Bold",
          fontSize: 13,
        }}
      >
        {label}
      </T>
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 18 }}>
      <T style={{ fontFamily: "SpaceMono_700Bold", marginBottom: 8 }}>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          {
            backgroundColor: c.card,
            color: c.text,
            borderColor: focused ? c.purple : c.border,
            borderWidth: 1,
            borderRadius: 14,
            minHeight: 56,
            padding: 16,
            fontFamily: "SpaceMono_400Regular",
            fontSize: 15,
          },
          props.style,
        ]}
      />
    </View>
  );
}
function GrowBar({
  height,
  width,
  color,
  index,
}: {
  height: number;
  width: number;
  color: string;
  index: number;
}) {
  const h = useTween(height, { duration: 650, delay: 250 + index * 60 });
  return (
    <View
      style={{ height: Math.max(2, h), width, borderRadius: 6, backgroundColor: color }}
    />
  );
}
/** A fill whose width eases out to `pct` percent of its parent. */
export function Grow({
  pct,
  index = 0,
  style,
}: {
  pct: number;
  index?: number;
  style: ViewStyle;
}) {
  const t = useTween(pct, { duration: 700, delay: 350 + index * 80 });
  return <View style={[style, { width: `${t}%` }]} />;
}
export function Bars({
  values,
  colors,
  labels,
  mini = false,
}: {
  values: number[];
  colors: string[];
  labels?: string[];
  mini?: boolean;
}) {
  const c = useTheme();
  const max = Math.max(...values, 1);
  return (
    <View
      accessibilityLabel={
        labels
          ? labels.map((l, i) => `${l}: ${values[i]}`).join(", ")
          : "Illustrative chart"
      }
      style={{
        height: mini ? 65 : 170,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: mini ? 7 : 8,
      }}
    >
      {values.map((v, i) => (
        <View
          key={i}
          style={{ flex: mini ? undefined : 1, alignItems: "center", gap: 12 }}
        >
          <GrowBar
            index={i}
            height={Math.max(2, (v / max) * (mini ? 60 : 128))}
            width={mini ? 10 : 20}
            color={colors[i % colors.length]}
          />
          {labels && (
            <T style={{ color: c.muted, fontSize: 10 }}>{labels[i]}</T>
          )}
        </View>
      ))}
    </View>
  );
}
export const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  big: { fontFamily: "GeistPixel_400Regular", fontSize: 58, lineHeight: 72 },
  number: { fontFamily: "GeistPixel_400Regular", fontSize: 34, lineHeight: 44 },
  heading: { fontFamily: "GeistPixel_400Regular", fontSize: 31, lineHeight: 40 },
  small: { fontSize: 12, lineHeight: 19 },
  section: { paddingHorizontal: 20 },
  bold: { fontFamily: "SpaceMono_700Bold" },
  gap: { height: 20 },
});
