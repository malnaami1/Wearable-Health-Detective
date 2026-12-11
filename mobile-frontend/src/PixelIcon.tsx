import React from "react";
import Svg, { Rect } from "react-native-svg";

const ICONS = {
  home: [
    "....X....",
    "...XXX...",
    "..XXXXX..",
    ".XXXXXXX.",
    "XXXXXXXXX",
    ".XX...XX.",
    ".XX.X.XX.",
    ".XX.X.XX.",
  ],
  habits: [
    "....X....",
    "....X....",
    "...XXX...",
    "XXXXXXXXX",
    ".XXXXXXX.",
    "..XXXXX..",
    ".XXX.XXX.",
    ".XX...XX.",
  ],
  profile: [
    "...XXX...",
    "..XXXXX..",
    "..XXXXX..",
    "...XXX...",
    ".........",
    ".XXXXXXX.",
    "XXXXXXXXX",
    "XXXXXXXXX",
  ],
} as const;
export type PixelIconName = keyof typeof ICONS;

/** Small pixel-art icon drawn from a bitmap, for the tab bar. */
export function PixelIcon({ name, size = 26, color }: { name: PixelIconName; size?: number; color: string }) {
  const rows = ICONS[name];
  const cols = rows[0].length;
  return (
    <Svg {...({ shapeRendering: "crispEdges" } as object)} width={size} height={(size * rows.length) / cols} viewBox={`0 0 ${cols} ${rows.length}`}>
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === "X" ? <Rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} /> : null,
        ),
      )}
    </Svg>
  );
}
