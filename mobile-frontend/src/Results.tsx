import React, { useState } from "react";
import { View } from "react-native";
import { Analysis, Factor, missingLabel } from "./model";
import { Button, Card, Grow, Link, T, Title, s, useTheme } from "./ui";
import { AgeRuler } from "./AgeRuler";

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
    const share = (Math.abs(f.impact_years) / max) * 50;
    return (
      <View key={`${f.name}-${index}`} style={{ marginBottom: 18 }}>
        <View style={s.row}>
          <T style={[s.bold, { flex: 1 }]}>{f.name}</T>
          <T style={{ color, fontFamily: "SpaceMono_700Bold" }}>
            {signed(f.impact_years, 2)} yr
          </T>
        </View>
        <T style={[s.small, { color: c.muted }]}>
          Value: {f.value} · {f.source ?? "Model"}
        </T>
        {bar && (
          <View
            accessible
            accessibilityLabel={`${f.name} ${f.impact_years < 0 ? "lowers" : "raises"} the estimate by ${Math.abs(f.impact_years).toFixed(2)} years`}
            style={{
              height: 10,
              marginTop: 8,
              borderRadius: 5,
              backgroundColor: c.border + "99",
              flexDirection: "row",
            }}
          >
            <View style={{ width: "50%", alignItems: "flex-end" }}>
              {f.impact_years < 0 && (
                <Grow
                  pct={share * 2}
                  index={index}
                  style={{
                    height: 10,
                    borderTopLeftRadius: 5,
                                        borderBottomLeftRadius: 5,
                    backgroundColor: color,
                  }}
                />
              )}
            </View>
            <View style={{ width: 2, height: 10, backgroundColor: c.muted }} />
            <View style={{ flex: 1 }}>
              {f.impact_years > 0 && (
                <Grow
                  pct={share * 2}
                  index={index}
                  style={{
                    height: 10,
                    borderTopRightRadius: 5,
                                        borderBottomRightRadius: 5,
                    backgroundColor: color,
                  }}
                />
              )}
            </View>
          </View>
        )}
      </View>
    );
  }
  return (
    <>
      <Card style={{ paddingBottom: 8 }}>
        <T style={{ color: c.muted }}>
          {preview ? "Example estimate" : "Your estimate"}
        </T>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <T style={s.big}>{prediction.predicted_biological_age.toFixed(1)}</T>
          <T style={{ color: c.muted, marginBottom: 16, marginLeft: 8 }}>
            years
          </T>
        </View>
        <T style={s.bold}>
          {signed(prediction.gap)} years vs your actual age of{" "}
          {prediction.chronological_age}
        </T>
        <View style={{ marginTop: 10 }}>
          <AgeRuler
            chronological={prediction.chronological_age}
            biological={prediction.predicted_biological_age}
            ink={c.text}
            faint={c.muted}
            younger={c.blue + "66"}
            older={c.orange + "66"}
          />
        </View>
      </Card>
      <Title>What this means</Title>
      <Card>
        <T>{analysis.explanation}</T>
      </Card>
      <Title>Contributing factors</Title>
      <T style={[s.small, { color: c.muted, marginBottom: 12 }]}>
        Bars to the left lower the estimate (blue). Bars to the right raise it
        (orange). These are model associations, not causes.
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
