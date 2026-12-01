import React, { createContext, useContext, useState } from "react";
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
          fontFamily: "Inter_400Regular",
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
        fontFamily: "Inter_700Bold",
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
  label,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  label?: string;
}) {
  const c = useTheme();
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
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 56,
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        padding: 12,
        marginVertical: 6,
        backgroundColor: secondary ? c.card : c.purple,
        borderWidth: secondary ? 1 : 0,
        borderColor: c.border,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <T
        style={{
          fontFamily: "Inter_600SemiBold",
          color: secondary ? c.purple : c.buttonText,
          textAlign: "center",
          fontSize: 16,
        }}
      >
        {label}
      </T>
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
          fontFamily: "Inter_600SemiBold",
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
      <T style={{ fontFamily: "Inter_600SemiBold", marginBottom: 8 }}>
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
            fontFamily: "Inter_400Regular",
            fontSize: 15,
          },
          props.style,
        ]}
      />
    </View>
  );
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
          <View
            style={{
              height: Math.max(2, (v / max) * (mini ? 60 : 128)),
              width: mini ? 10 : 20,
              borderRadius: 6,
              backgroundColor: colors[i % colors.length],
            }}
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
  big: { fontFamily: "Inter_700Bold", fontSize: 58, lineHeight: 72 },
  number: { fontFamily: "Inter_700Bold", fontSize: 34, lineHeight: 44 },
  heading: { fontFamily: "Inter_700Bold", fontSize: 31, lineHeight: 40 },
  small: { fontSize: 12, lineHeight: 19 },
  section: { paddingHorizontal: 20 },
  bold: { fontFamily: "Inter_600SemiBold" },
  gap: { height: 20 },
});
