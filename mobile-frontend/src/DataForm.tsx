import React, { useState, useRef, useEffect } from "react";
import { View, Switch, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Field, T, s, useTheme } from "./ui";
import { Motion } from "./Motion";
import {
  buildRequest,
  fields,
  requestToDraft,
  Section,
  RequestData,
  Analysis,
  demoRequest,
  fieldLabel,
} from "./model";
import { analyze } from "./api";
const sections: Section[] = ["biomarker", "activity", "sleep"];
const labels = {
  biomarker: "Biomarkers",
  activity: "Activity",
  sleep: "Sleep",
};
export function DataForm({
  initial,
  age,
  baseUrl,
  onSave,
  onCancel,
  onStepChange,
}: {
  initial: RequestData | null;
  age: string;
  baseUrl: string;
  onSave: (req: RequestData, result: Analysis) => void;
  onCancel: () => void;
  onStepChange?: () => void;
}) {
  const c = useTheme();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [ageText, setAge] = useState(initial ? String(initial.age) : age);
  const [draft, setDraft] = useState(initial ? requestToDraft(initial) : {});
  const [enabled, setEnabled] = useState<Section[]>(
    initial ? sections.filter((k) => initial[k]) : ["biomarker"],
  );
  const [more, setMore] = useState(false);
  const [step, setStep] = useState(0);
  const [active, setActive] = useState<Section>(enabled[0] ?? "biomarker");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function next() {
    setError("");
    try {
      if (step === 0) {
        if (
          !ageText.trim() ||
          !Number.isInteger(Number(ageText)) ||
          Number(ageText) < 18 ||
          Number(ageText) > 80
        )
          throw new Error("Enter a whole-number age from 18 to 80.");
        if (!enabled.length)
          throw new Error("Choose at least one data source.");
        setActive(enabled[0]);
      } else buildRequest(ageText, enabled, draft);
      setStep(step + 1);
      onStepChange?.();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function submit() {
    setError("");
    try {
      const req = buildRequest(ageText, enabled, draft);
      setBusy(true);
      const result = await analyze(baseUrl, req);
      if (mounted.current) onSave(req, result);
    } catch (e) {
      if (mounted.current) setError((e as Error).message);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <View>
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
        {["Choose", "Measure", "Review"].map((label, i) => (
          <View key={label} style={{ flex: 1 }}>
            <View
              style={{
                height: 4,
                borderRadius: 4,
                backgroundColor: i <= step ? c.purple : c.border,
                marginBottom: 8,
              }}
            />
            <T style={{ fontSize: 11, color: i === step ? c.purple : c.muted }}>
              {i + 1}. {label}
            </T>
          </View>
        ))}
      </View>
      <Motion identity={String(step)}>
        <T
          style={{
            fontSize: 24,
            lineHeight: 32,
            fontFamily: "Inter_700Bold",
            marginTop: 12,
            marginBottom: 10,
          }}
        >
          {
            [
              "Start with what you have.",
              "A few details, a fuller picture.",
              "Ready for your estimate?",
            ][step]
          }
        </T>
        <T style={{ color: c.muted, marginBottom: 22 }}>
          {
            [
              "Select at least one data source. Biomarkers can be partial; sleep and activity require all fields.",
              "Enter measured values in the units shown below.",
              "Check your entries before sending them for calculation.",
            ][step]
          }
        </T>
        {step === 0 && (
          <>
            <Field
              label="Chronological age"
              placeholder="18–80 years"
              value={ageText}
              onChangeText={setAge}
              keyboardType="number-pad"
            />
            {sections.map((section, i) => (
              <Card key={section}>
                <View style={s.row}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: c.purple + "14",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name={
                        (
                          [
                            "pulse-outline",
                            "walk-outline",
                            "moon-outline",
                          ] as const
                        )[i]
                      }
                      size={24}
                      color={c.purple}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T style={s.bold}>{labels[section]}</T>
                    <T style={{ fontSize: 11, color: c.muted }}>
                      {
                        [
                          "Lab results and basic measures",
                          "Movement summaries in MIMS",
                          "Four or more nights",
                        ][i]
                      }
                    </T>
                  </View>
                  <Switch
                    accessibilityLabel={`Include ${section}`}
                    value={enabled.includes(section)}
                    onValueChange={(v) =>
                      setEnabled((list) =>
                        v
                          ? [...list, section]
                          : list.filter((k) => k !== section),
                      )
                    }
                  />
                </View>
              </Card>
            ))}
          </>
        )}
        {step === 1 && (
          <>
            <Button
              secondary
              label="Fill sample values"
              onPress={() => {
                setAge(String(demoRequest.age));
                setDraft(requestToDraft(demoRequest));
                setEnabled(sections);
                setActive("biomarker");
                setError("");
              }}
            />
            <T style={[s.small, { color: c.muted, marginBottom: 12 }]}>
              Loads the example age and all three data sources.
            </T>
            <View
              style={{
                flexDirection: "row",
                gap: 8,
                flexWrap: "wrap",
                marginBottom: 18,
              }}
            >
              {enabled.map((section) => (
                <Pressable
                  key={section}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active === section }}
                  onPress={() => {
                    setActive(section);
                    setError("");
                  }}
                  style={{
                    padding: 12,
                    borderRadius: 24,
                    backgroundColor: active === section ? c.purple : c.card,
                  }}
                >
                  <T
                    style={{
                      color: active === section ? c.buttonText : c.text,
                      fontSize: 12,
                    }}
                  >
                    {labels[section]}
                  </T>
                </Pressable>
              ))}
            </View>
            <Card>
              <T style={{ color: c.muted, fontSize: 12, marginBottom: 20 }}>
                {active === "activity"
                  ? "Use preprocessed MIMS summaries. Do not enter step counts."
                  : active === "sleep"
                    ? "Use at least four nights. All sleep measurements are in minutes."
                    : "Enter whatever your latest checkup included. Every field is optional."}
              </T>
              {fields[active]
                .filter(
                  (f) => active !== "biomarker" || more || f.group !== "more",
                )
                .map((f) =>
                  f.choices ? (
                    <View key={f.key} style={{ marginBottom: 22 }}>
                      <T style={{ marginBottom: 10 }}>{f.label}</T>
                      <View
                        style={{
                          flexDirection: "row",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        {f.choices.map((label, i) => (
                          <Pressable
                            key={label}
                            accessibilityRole="radio"
                            accessibilityState={{
                              checked: draft[f.key] === String(i + 1),
                            }}
                            onPress={() =>
                              setDraft((d) => ({
                                ...d,
                                [f.key]:
                                  d[f.key] === String(i + 1)
                                    ? ""
                                    : String(i + 1),
                              }))
                            }
                            style={{
                              minHeight: 44,
                              padding: 12,
                              borderRadius: 12,
                              borderWidth: 1,
                              borderColor:
                                draft[f.key] === String(i + 1)
                                  ? c.purple
                                  : c.border,
                              backgroundColor:
                                draft[f.key] === String(i + 1)
                                  ? c.purple
                                  : c.card,
                            }}
                          >
                            <T
                              style={{
                                color:
                                  draft[f.key] === String(i + 1)
                                    ? c.buttonText
                                    : c.text,
                              }}
                            >
                              {label}
                            </T>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : (
                    <Field
                      key={f.key}
                      label={fieldLabel(f)}
                      value={draft[f.key] ?? ""}
                      placeholder={
                        f.max === undefined
                          ? `${f.min} or higher`
                          : `${f.min}–${f.max}`
                      }
                      keyboardType="decimal-pad"
                      onChangeText={(v) =>
                        setDraft((d) => ({ ...d, [f.key]: v }))
                      }
                    />
                  ),
                )}
              {active === "biomarker" && (
                <Button
                  secondary
                  label={more ? "Hide more lab results" : "More lab results"}
                  onPress={() => setMore((v) => !v)}
                />
              )}
            </Card>
          </>
        )}
        {step === 2 && (
          <>
            <Card>
              <View style={s.row}>
                <T>Chronological age</T>
                <T style={s.bold}>{ageText} years</T>
              </View>
            </Card>
            {enabled.map((section) => (
              <Card key={section}>
                <T style={[s.bold, { color: c.purple, marginBottom: 12 }]}>
                  {labels[section]}
                </T>
                {fields[section]
                  .filter((f) => draft[f.key]?.trim())
                  .map((f) => (
                    <View key={f.key} style={[s.row, { paddingVertical: 8 }]}>
                      <T style={{ flex: 1, fontSize: 12, color: c.muted }}>
                        {fieldLabel(f)}
                      </T>
                      <T style={{ fontSize: 13 }}>
                        {f.choices
                          ? f.choices[Number(draft[f.key]) - 1]
                          : draft[f.key]}
                      </T>
                    </View>
                  ))}
              </Card>
            ))}
            <T style={{ fontSize: 12, color: c.muted, marginBottom: 16 }}>
              These entries will be sent to your configured analysis API. They
              remain in app memory for this session.
            </T>
          </>
        )}
      </Motion>
      {!!error && (
        <Card>
          <T accessibilityRole="alert" style={{ color: c.pink }}>
            {error}
          </T>
        </Card>
      )}
      {busy && <ActivityIndicator color={c.purple} />}
      <Button
        label={
          step === 2
            ? busy
              ? "Calculating your estimate…"
              : "Calculate biological age"
            : step === 0
              ? "Continue to measurements"
              : "Review my data"
        }
        onPress={step === 2 ? submit : next}
        disabled={busy}
      />
      <Button
        label={step === 0 ? "Cancel" : "Back"}
        secondary
        disabled={busy}
        onPress={() => {
          setError("");
          if (step === 0) onCancel();
          else {
            setStep(step - 1);
            onStepChange?.();
          }
        }}
      />
    </View>
  );
}
