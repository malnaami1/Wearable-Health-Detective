import React from "react";
import { View, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { Card, T, Title, Link, s, useTheme } from "./ui";
import { Prediction, RequestData, gapLabel } from "./model";
export function Dashboard({
  prediction,
  data,
  preview,
  onOpen,
}: {
  prediction: Prediction | null;
  data: RequestData | null;
  preview: boolean;
  onOpen: (screen: "entry" | "factors" | "activity" | "markers") => void;
}) {
  const c = useTheme();
  const b = data?.biomarker;
  const markerSummary = b
    ? [
        b.bmi !== undefined ? `BMI ${b.bmi}` : "",
        b.glucose !== undefined ? `glucose ${b.glucose} mg/dL` : "",
        b.systolic_bp !== undefined && b.diastolic_bp !== undefined
          ? `BP ${b.systolic_bp}/${b.diastolic_bp} mmHg`
          : b.systolic_bp !== undefined
            ? `Systolic BP ${b.systolic_bp} mmHg`
            : b.diastolic_bp !== undefined
              ? `Diastolic BP ${b.diastolic_bp} mmHg`
              : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Biological age details"
        onPress={() => onOpen(prediction ? "factors" : "entry")}
        style={({ pressed }) => ({
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
          marginBottom: 18,
        })}
      >
        <LinearGradient
          colors={["#403460", "#65518c", "#8872aa"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 30, padding: 24, overflow: "hidden" }}
        >
          <View style={s.row}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Ionicons name="sparkles-outline" size={18} color="#e4d7fa" />
              <T style={{ color: "#eee5fc", fontFamily: "Inter_600SemiBold" }}>
                Biological age
              </T>
            </View>
            <View
              style={{
                borderRadius: 20,
                backgroundColor: "#ffffff18",
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <T style={{ color: "#eee5fc", fontSize: 10, letterSpacing: 1 }}>
                {preview ? "PREVIEW" : prediction ? "ESTIMATE" : "GET STARTED"}
              </T>
            </View>
          </View>
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              height: 214,
            }}
          >
            <Svg width={206} height={206} style={{ position: "absolute" }}>
              <Circle
                cx={103}
                cy={103}
                r={94}
                stroke="#ffffff18"
                strokeWidth={1}
                fill="none"
              />
              <Circle
                cx={103}
                cy={103}
                r={81}
                stroke="#d5c5ee"
                strokeOpacity={0.6}
                strokeWidth={2}
                strokeDasharray="3 9"
                fill="none"
              />
              <Circle cx={170} cy={38} r={6} fill="#ffd4b4" />
              <Circle cx={15} cy={136} r={4} fill="#b9d9e4" />
            </Svg>
            <T
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 70,
                lineHeight: 83,
                color: "#fff",
                letterSpacing: -3,
              }}
            >
              {prediction ? prediction.predicted_biological_age : "—"}
            </T>
            <T style={{ color: "#e4d7fa", fontSize: 13, letterSpacing: 2 }}>
              YEARS
            </T>
          </View>
          <T
            style={{
              color: "#fff",
              textAlign: "center",
              fontSize: 13,
              marginBottom: 22,
            }}
          >
            {prediction
              ? gapLabel(prediction.gap)
              : "Your health story starts with your data."}
          </T>
          <View
            style={{
              borderTopWidth: 1,
              borderColor: "#ffffff24",
              paddingTop: 18,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <T style={{ color: "#d8cbe8", fontSize: 11 }}>
                Chronological age
              </T>
              <T
                style={{
                  color: "#fff",
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 18,
                  marginTop: 4,
                }}
              >
                {prediction?.chronological_age ?? "—"} years
              </T>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <T style={{ color: "#fff", fontSize: 12 }}>
                {prediction ? "Explore factors" : "Add your data"}
              </T>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </View>
          </View>
        </LinearGradient>
      </Pressable>
      <View style={s.row}>
        <Title>Your daily picture</Title>
        <Link label="Update" onPress={() => onOpen("entry")} />
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card
          label="Open activity"
          onPress={() => onOpen("activity")}
          style={{ flex: 1, backgroundColor: c.activity, padding: 18 }}
        >
          <Ionicons name="walk-outline" color={c.orange} size={24} />
          <T style={{ color: c.muted, fontSize: 12, marginTop: 14 }}>
            Movement
          </T>
          <T style={[s.number, { fontSize: 28, marginTop: 4 }]}>
            {data?.activity?.avg_active_minutes ?? "—"}
          </T>
          <T style={{ color: c.muted, fontSize: 11 }}>active min / day</T>
        </Card>
        <Card
          label="Open sleep summary"
          onPress={() => onOpen("activity")}
          style={{ flex: 1, padding: 18 }}
        >
          <Ionicons name="moon-outline" color={c.purple} size={24} />
          <T style={{ color: c.muted, fontSize: 12, marginTop: 14 }}>Sleep</T>
          <T style={[s.number, { fontSize: 28, marginTop: 4 }]}>
            {data?.sleep ? (data.sleep.mean_sleep_min / 60).toFixed(1) : "—"}
          </T>
          <T style={{ color: c.muted, fontSize: 11 }}>hours / night</T>
        </Card>
      </View>
      <Card label="Open biomarkers" onPress={() => onOpen("markers")}>
        <View style={s.row}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 15,
              backgroundColor: c.blue + "18",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="pulse-outline" size={23} color={c.blue} />
          </View>
          <View style={{ flex: 1 }}>
            <T style={s.bold}>Your biomarkers</T>
            <T style={{ fontSize: 12, color: c.muted, marginTop: 3 }}>
              {markerSummary ||
                (b
                  ? "View entered measurements"
                  : "Add measurements when you’re ready")}
            </T>
          </View>
          <Ionicons name="chevron-forward" size={18} color={c.muted} />
        </View>
      </Card>
    </>
  );
}
