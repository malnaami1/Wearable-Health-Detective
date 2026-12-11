import React, { useState } from "react";
import { View, LayoutChangeEvent } from "react-native";
import { useTween } from "./useTween";
import Svg, { Line, Circle, Rect, Text as SvgText } from "react-native-svg";

/**
 * A ruler of years. A hollow marker shows chronological age, a filled marker
 * shows the estimated biological age, and the span between them is shaded.
 */
export function AgeRuler({
  chronological,
  biological,
  ink,
  faint,
  younger,
  older,
}: {
  chronological: number;
  biological: number;
  ink: string;
  faint: string;
  younger: string;
  older: string;
}) {
  const [width, setWidth] = useState(0);
  const shown = useTween(biological, { from: chronological, duration: 1100, delay: 500 });
  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(Math.round(e.nativeEvent.layout.width));
  const height = 74;
  const pad = 14;
  const lo = Math.floor(Math.min(chronological, biological) - 5);
  const hi = Math.ceil(Math.max(chronological, biological) + 5);
  const span = Math.max(hi - lo, 1);
  const x = (age: number) => pad + ((age - lo) / span) * (width - pad * 2);
  const axisY = 44;
  const gapColor = biological <= chronological ? younger : older;
  const label = `Biological age ${biological.toFixed(1)}, chronological age ${chronological}`;
  const ticks: number[] = [];
  for (let a = lo; a <= hi; a++) ticks.push(a);
  return (
    <View
      onLayout={onLayout}
      accessible
      accessibilityLabel={label}
      style={{ height }}
    >
      {width > 0 && (
        <Svg width={width} height={height}>
          <Rect
            x={Math.min(x(chronological), x(shown))}
            y={axisY - 4}
            width={Math.max(Math.abs(x(chronological) - x(shown)), 2)}
            height={8}
            rx={4}
            fill={gapColor}
            opacity={0.9}
          />
          {ticks.map((a) => {
            const major = a % 5 === 0;
            return (
              <React.Fragment key={a}>
                <Line
                  x1={x(a)}
                  x2={x(a)}
                  y1={axisY + 8}
                  y2={axisY + (major ? 17 : 13)}
                  stroke={faint}
                  strokeWidth={major ? 1.5 : 1}
                />
                {major && (
                  <SvgText
                    x={x(a)}
                    y={axisY + 31}
                    fontSize={10}
                    fill={faint}
                    textAnchor="middle"
                  >
                    {a}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
          <Circle
            cx={x(chronological)}
            cy={axisY}
            r={8}
            fill="none"
            stroke={ink}
            strokeWidth={2}
          />
          <Circle cx={x(shown)} cy={axisY} r={7} fill={ink} />
        </Svg>
      )}
    </View>
  );
}
