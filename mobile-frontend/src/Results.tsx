import React, { useState } from "react";
import { View } from "react-native";
import { Analysis, Factor, missingLabel } from "./model";
import { Button, Card, Link, T, Title, s, useTheme } from "./ui";

const signed = (value: number, decimals = 1) =>
  `${value > 0 ? "+" : ""}${value.toFixed(decimals)}`;

export function Results({
  analysis,
  preview,
  onEdit,
}: {
  analysis: Analysis | null;
  preview: boolean;
  onEdit: () => void;
}) {
  const c = useTheme();
  const [showAll, setShowAll] = useState(false);
  const [more, setMore] = useState(false);
  if (!analysis)
    return (
      <Card>
        <T>No estimate yet. Add your data first.</T>
        <Button label="Add health data" onPress={onEdit} />
      </Card>
    );
  const { prediction } = analysis;
  const biomarkers = prediction.factors.filter((f) => f.source === "biomarker");
  const other = prediction.factors.filter((f) => f.source !== "biomarker");
  const max = Math.max(
    0.01,
    ...biomarkers.map((f) => Math.abs(f.impact_years)),
  );
  function row(f: Factor, index: number, bar: boolean) {
    const color = f.impact_years < 0 ? c.blue : c.orange;
    return (
      <View key={`${f.name}-${index}`} style={{ marginBottom: 16 }}>
        <View style={s.row}>
          <T style={[s.bold, { flex: 1 }]}>{f.name}</T>
          <T style={{ color }}>{signed(f.impact_years, 2)} yr</T>
        </View>
        <T style={[s.small, { color: c.muted }]}>
          Value: {f.value} · {f.source ?? "Model"}
        </T>
        {bar && (
          <View
            style={{
              height: 8,
              borderRadius: 4,
              backgroundColor: c.border,
              marginTop: 8,
            }}
          >
            <View
              style={{
                width: `${(Math.abs(f.impact_years) / max) * 100}%`,
                height: 8,
                borderRadius: 4,
                backgroundColor: color,
              }}
            />
          </View>
        )}
      </View>
    );
  }
  return (
    <>
      <Card>
        <T style={{ color: c.purple }}>
          {preview ? "EXAMPLE ESTIMATE" : "YOUR ESTIMATE"}
        </T>
        <T style={[s.bold, { marginTop: 10 }]}>Your biological age is</T>
        <T style={s.big}>{prediction.predicted_biological_age.toFixed(1)}</T>
        <T>{signed(prediction.gap)} years vs your real age</T>
      </Card>
      <Title>What this means</Title>
      <Card>
        <T>{analysis.explanation}</T>
      </Card>
      <Title>Contributing factors</Title>
      <T style={[s.small, { color: c.muted, marginBottom: 12 }]}>
        Orange raises the estimate; blue lowers it. These are model
        associations, not causes.
      </T>
      {biomarkers.length > 0 && (
        <Card>
          <T style={[s.bold, { marginBottom: 16 }]}>Biomarkers</T>
          {(showAll ? biomarkers : biomarkers.slice(0, 6)).map((f, i) =>
            row(f, i, true),
          )}
          {biomarkers.length > 6 && (
            <Link
              label={showAll ? "Show less" : "Show all"}
              onPress={() => setShowAll((v) => !v)}
            />
          )}
        </Card>
      )}
      {other.length > 0 && (
        <Card>
          <Link
            label={more ? "Hide more detail" : "More detail"}
            onPress={() => setMore((v) => !v)}
          />
          {more && (
            <>
              <T style={[s.small, { color: c.muted, marginBottom: 12 }]}>
                Sleep, activity and other model contributions.
              </T>
              {other.map((f, i) => row(f, i, false))}
            </>
          )}
        </Card>
      )}
      <Card>
        <T>Other contributions: {signed(prediction.other_years, 2)} years</T>
      </Card>
      {prediction.missing_inputs.length > 0 && (
        <Card>
          <T style={s.bold}>Add these for a more complete estimate:</T>
          {prediction.missing_inputs.map((key, i) => (
            <T key={`${key}-${i}`} style={{ marginTop: 8 }}>
              • {missingLabel(key)}
            </T>
          ))}
          <Button label="Add health data" onPress={onEdit} secondary />
        </Card>
      )}
    </>
  );
}
