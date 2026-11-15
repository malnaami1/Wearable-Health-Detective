import { router, usePathname, Slot } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Dashboard } from "./src/Dashboard";
import { Motion } from "./src/Motion";
import React, { useState, useRef } from "react";
import {
  View,
  ScrollView,
  Pressable,
  Switch,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { themes } from "./src/theme";
import {
  ThemeContext,
  T,
  Title,
  Card,
  Button,
  Link,
  Field,
  Bars,
  s,
  useTheme,
} from "./src/ui";
import { DataForm } from "./src/DataForm";
import {
  Prediction,
  RequestData,
  demoPrediction,
  demoRequest,
  gapLabel,
} from "./src/model";

type Screen =
  | "login"
  | "signup"
  | "summary"
  | "activity"
  | "markers"
  | "profile"
  | "editProfile"
  | "entry"
  | "factors"
  | "about";
const tabs = ["summary", "activity", "markers"] as const;
const days = ["M", "T", "W", "T", "F", "S", "S"];
export default function App() {
  const [dark, setDark] = useState(false);
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  if (!loaded && !error)
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={dark ? themes.dark : themes.light}>
        <MobileApp dark={dark} setDark={setDark} />
        <Slot />
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}
function MobileApp({
  dark,
  setDark,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
}) {
  const c = useTheme();
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const inset = useSafeAreaInsets();
  const route = usePathname().replace("/", "");
  const screen: Screen = (
    [
      "signup",
      "summary",
      "activity",
      "markers",
      "profile",
      "editProfile",
      "entry",
      "factors",
      "about",
    ].includes(route)
      ? route
      : "login"
  ) as Screen;
  const [preview, setPreview] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [apiUrl, setApiUrl] = useState(process.env.EXPO_PUBLIC_API_URL ?? "");
  const [request, setRequest] = useState<RequestData | null>(null);
  const [result, setResult] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<{ age: number; date: string }[]>([]);
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState("");
  function go(next: Screen) {
    setNotice("");
    router.replace((next === "login" ? "/" : `/${next}`) as any);
  }
  function startDemo() {
    setPreview(true);
    setPassword("");
    setResult(null);
    setRequest(null);
    setHistory([]);
    go("summary");
  }
  function startFresh() {
    setPreview(false);
    setPassword("");
    setResult(null);
    setRequest(null);
    setHistory([]);
    go("summary");
  }
  function endSession() {
    setPreview(false);
    setResult(null);
    setRequest(null);
    setHistory([]);
    setName("");
    setAge("");
    setEmail("");
    setPassword("");
    go("login");
  }
  const data = preview ? demoRequest : request;
  const prediction = preview ? demoPrediction : result;
  const auth = screen === "login" || screen === "signup";
  const fullGradient = auth || screen === "profile" || screen === "editProfile";
  const main = tabs.includes(screen as (typeof tabs)[number]);
  const title: Record<Screen, string> = {
    login: "Welcome back",
    signup: "Create account",
    summary: "Summary",
    activity: "Activity patterns",
    markers: "Biomarkers",
    profile: "Profile",
    editProfile: "Edit profile",
    entry: "Your health data",
    factors: "Contributing factors",
    about: "About the estimate",
  };
  const subtitle: Partial<Record<Screen, string>> = {
    login: "See your health trends in one place.",
    signup: "Start with the basics. You can add health data later.",
    activity: "Understand your movement trends",
    markers: "The measurements behind your estimate",
    profile: "Your profile and data",
    entry: "Use the measurements you have",
    factors: "How each input relates to your estimate",
  };
  const muted = { color: c.muted };
  const colors = dark
    ? ["#bdaef5", "#f4bd98", "#a7cff2"]
    : ["#bda8e4", "#e8ad8a", "#8fbede", "#e7a8c4"];
  const authInfo = () =>
    setNotice(
      "Account sign-in is not connected yet. Use Preview the app to explore, or Continue without an account to enter data. Passwords are never saved or sent.",
    );
  function formSaved(req: RequestData, p: Prediction) {
    setPreview(false);
    setRequest(req);
    setResult(p);
    setAge(String(req.age));
    setHistory((h) =>
      [
        ...h,
        {
          age: p.predicted_biological_age,
          date: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ].slice(-7),
    );
    go("summary");
  }
  function detailLink() {
    return (
      <Link
        label="Explore contributing factors"
        onPress={() => go("factors")}
        color={c.blue}
      />
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 520,
          alignSelf: "center",
          backgroundColor: c.bg,
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={c.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: fullGradient ? "100%" : 300,
            opacity: dark ? 0.5 : 0.35,
          }}
        />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            ref={scrollRef}
            key={screen}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: Math.max(inset.top, 24),
              paddingBottom: 24,
            }}
          >
            <Motion identity={screen}>
              <View style={s.section}>
                {screen === "summary" ? (
                  <View style={{ paddingTop: 22, marginBottom: 24 }}>
                    <View style={s.row}>
                      <View style={{ flex: 1 }}>
                        <T
                          style={{
                            fontSize: 10,
                            letterSpacing: 2,
                            color: c.purple,
                            fontFamily: "Inter_600SemiBold",
                          }}
                        >
                          WEARABLE HEALTH DETECTIVE
                        </T>
                        <T style={[s.heading, { marginTop: 12, fontSize: 32 }]}>
                          A little more you.
                        </T>
                        <T style={{ color: c.muted, marginTop: 6 }}>
                          Your health, in perspective.
                        </T>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Open profile"
                        onPress={() => go("profile")}
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 23,
                          backgroundColor: c.card,
                          alignItems: "center",
                          justifyContent: "center",
                          borderWidth: 1,
                          borderColor: c.border,
                        }}
                      >
                        <Ionicons
                          name="person-outline"
                          size={21}
                          color={c.purple}
                        />
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View
                    style={{
                      paddingTop: screen === "login" ? 38 : 8,
                      marginBottom: 24,
                    }}
                  >
                    {!main && screen !== "login" && (
                      <Link
                        label="‹  Back"
                        onPress={() =>
                          go(screen === "signup" ? "login" : "summary")
                        }
                      />
                    )}
                    {screen === "login" && (
                      <View style={{ marginBottom: 36 }}>
                        <View
                          style={{
                            width: 64,
                            height: 64,
                            borderRadius: 22,
                            backgroundColor: c.purple,
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 20,
                          }}
                        >
                          <Ionicons
                            name="pulse"
                            size={34}
                            color={c.buttonText}
                          />
                        </View>
                        <T
                          style={{
                            color: c.purple,
                            fontSize: 11,
                            letterSpacing: 2,
                            fontFamily: "Inter_600SemiBold",
                          }}
                        >
                          WEARABLE HEALTH DETECTIVE
                        </T>
                      </View>
                    )}
                    <T
                      accessibilityRole="header"
                      style={[
                        s.heading,
                        auth && { fontSize: 36, lineHeight: 44 },
                      ]}
                    >
                      {screen === "login"
                        ? "Get to know\nyour healthier self."
                        : title[screen]}
                    </T>
                    {subtitle[screen] && (
                      <T style={[muted, { marginTop: 10 }]}>
                        {subtitle[screen]}
                      </T>
                    )}
                  </View>
                )}
                {screen === "login" && (
                  <View style={{ paddingTop: 4 }}>
                    <Button label="Preview the app" onPress={startDemo} />
                    <Link label="Start with my own data" onPress={startFresh} />
                    <T
                      style={{
                        color: c.muted,
                        fontSize: 10,
                        letterSpacing: 2,
                        marginTop: 24,
                        marginBottom: 20,
                      }}
                    >
                      ACCOUNT SCREEN PREVIEW
                    </T>
                    <Field
                      label="Email"
                      placeholder="name@example.com"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    <Field
                      label="Password"
                      placeholder="Enter password"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <View style={s.row}>
                      <Link
                        label={showPassword ? "Hide password" : "Show password"}
                        onPress={() => setShowPassword(!showPassword)}
                      />
                      <Link label="Forgot password?" onPress={authInfo} />
                    </View>
                    <Button label="Sign in" onPress={authInfo} />
                    <View style={{ alignItems: "center", marginVertical: 16 }}>
                      <Link
                        label="New here?  Create an account"
                        onPress={() => go("signup")}
                      />
                    </View>
                    <T style={[s.small, muted]}>
                      Frontend preview · Account services are not connected.
                    </T>
                    <Button
                      label="Preview the app"
                      secondary
                      onPress={startDemo}
                    />
                    <Link
                      label="Continue without an account"
                      onPress={startFresh}
                    />
                  </View>
                )}
                {screen === "signup" && (
                  <>
                    <Field
                      label="Full name"
                      placeholder="Your name"
                      value={name}
                      onChangeText={setName}
                    />
                    <Field
                      label="Email"
                      placeholder="name@example.com"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    <Field
                      label="Password"
                      placeholder="Create password"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      autoCapitalize="none"
                    />
                    <Field
                      label="Chronological age"
                      placeholder="Your age"
                      value={age}
                      onChangeText={setAge}
                      keyboardType="number-pad"
                    />
                    <T style={[muted, s.small, { marginVertical: 16 }]}>
                      Your age helps compare the model estimate with your actual
                      age. Account creation is not connected yet.
                    </T>
                    <Button label="Create account" onPress={authInfo} />
                    <Link
                      label="Continue without an account"
                      onPress={() => {
                        if (
                          !name.trim() ||
                          !/^\d+$/.test(age) ||
                          Number(age) < 18 ||
                          Number(age) > 80
                        ) {
                          setNotice(
                            "Enter your name and an age from 18 to 80 to continue.",
                          );
                          return;
                        }
                        startFresh();
                      }}
                    />
                    <Link
                      label="Already have an account?  Sign in"
                      onPress={() => go("login")}
                    />
                  </>
                )}
                {screen === "summary" && (
                  <>
                    <Dashboard
                      prediction={prediction}
                      data={data}
                      preview={preview}
                      onOpen={go}
                    />
                    {preview ? (
                      <>
                        <T style={[s.small, muted]}>
                          Preview mode · All values and charts are illustrative.
                        </T>
                        <Link label="Use my own data" onPress={startFresh} />
                      </>
                    ) : (
                      <>
                        <Button
                          label={
                            result ? "Update health data" : "Add health data"
                          }
                          onPress={() => go("entry")}
                        />
                        {history.length > 0 && (
                          <>
                            <Title>Estimates this session</Title>
                            <Card>
                              <Bars
                                values={history.map((h) => h.age)}
                                labels={history.map((h) => h.date)}
                                colors={colors}
                              />
                              <T style={[s.small, muted]}>
                                Biological age in years · {history.length}{" "}
                                calculation{history.length === 1 ? "" : "s"}
                              </T>
                            </Card>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
                {screen === "activity" && (
                  <>
                    <Card
                      style={{ backgroundColor: c.activity, minHeight: 215 }}
                    >
                      <T style={[s.small, muted]}>AVERAGE DAILY ACTIVITY</T>
                      <T style={s.big}>
                        {preview
                          ? "7,240"
                          : (data?.activity?.avg_daily_activity ?? "—")}
                      </T>
                      <T style={muted}>
                        {preview
                          ? "steps per day · example"
                          : "MIMS per valid minute"}
                      </T>
                      {preview ? (
                        <View
                          style={{
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: c.border,
                            marginVertical: 22,
                          }}
                        >
                          <View
                            style={{
                              height: 10,
                              width: "72%",
                              borderRadius: 5,
                              backgroundColor: c.orange,
                            }}
                          />
                        </View>
                      ) : (
                        <View style={s.gap} />
                      )}
                      <T style={[muted, s.small]}>
                        {preview
                          ? "Your recent movement patterns"
                          : data?.activity
                            ? `${data.activity.avg_active_minutes} active minutes per day`
                            : "No activity measurements entered yet."}
                      </T>
                    </Card>
                    <Title>Activity over time</Title>
                    <Card style={{ minHeight: 220 }}>
                      <T style={s.bold}>
                        {preview ? "Last 7 days · example" : "Daily history"}
                      </T>
                      {preview ? (
                        <Bars
                          values={[80, 100, 67, 114, 91, 128, 104]}
                          colors={colors}
                          labels={days}
                        />
                      ) : (
                        <T style={[muted, { marginTop: 30 }]}>
                          Daily history is not available yet. The current API
                          accepts summary measurements, not individual days or
                          step counts.
                        </T>
                      )}
                    </Card>
                    <Title>What this means</Title>
                    <Card>
                      <T style={s.bold}>
                        Activity is one input to your age estimate.
                      </T>
                      <T style={[s.small, muted, { marginVertical: 12 }]}>
                        See how the available measurements contribute.
                      </T>
                      {detailLink()}
                    </Card>
                    <Card>
                      <T style={s.bold}>Sleep summary</T>
                      <T style={[s.number, { marginTop: 10 }]}>
                        {data?.sleep
                          ? (data.sleep.mean_sleep_min / 60).toFixed(1)
                          : "—"}{" "}
                        <T style={muted}>hours</T>
                      </T>
                      <T style={[s.small, muted]}>
                        {data?.sleep
                          ? `Range: ${data.sleep.min_sleep_min}–${data.sleep.max_sleep_min} minutes`
                          : "No sleep data entered."}
                      </T>
                    </Card>
                    <Button
                      label="Update health data"
                      onPress={() => go("entry")}
                    />
                  </>
                )}
                {screen === "markers" && (
                  <>
                    <Title>Recent measurements</Title>
                    {(preview
                      ? [
                          ["Blood pressure", "118/76", "mmHg · example"],
                          ["Cholesterol", "186", "mg/dL · example"],
                          ["BMI", "23.8", "kg/m²"],
                          ["Glucose", "92", "mg/dL"],
                        ]
                      : [
                          ["BMI", data?.biomarker?.bmi, "kg/m²"],
                          [
                            "Fasting glucose",
                            data?.biomarker?.fasting_glucose,
                            "mg/dL",
                          ],
                          [
                            "2-hour glucose",
                            data?.biomarker?.glucose_2hr,
                            "mg/dL",
                          ],
                          ["Insulin", data?.biomarker?.insulin, "µU/mL"],
                        ]
                    ).map(([label, value, unit]) => (
                      <Card key={String(label)} style={{ minHeight: 98 }}>
                        <T style={muted}>{label}</T>
                        <View style={s.row}>
                          <T style={s.number}>{value ?? "—"}</T>
                          <T style={[muted, s.small]}>{unit}</T>
                        </View>
                      </Card>
                    ))}
                    <View style={s.gap} />
                    <Card>
                      <T style={s.bold}>How these relate to your estimate</T>
                      <T style={[muted, s.small, { marginVertical: 18 }]}>
                        The model uses the supported measurements you provide.
                        Blood pressure and cholesterol are design examples; the
                        supplied model does not accept them.
                      </T>
                      {detailLink()}
                    </Card>
                    <Button
                      label="Update health data"
                      onPress={() => go("entry")}
                    />
                  </>
                )}
                {screen === "entry" && (
                  <DataForm
                    initial={preview ? null : request}
                    age={age}
                    baseUrl={apiUrl}
                    onStepChange={() =>
                      scrollRef.current?.scrollTo({ y: 0, animated: false })
                    }
                    onSave={formSaved}
                    onCancel={() => go("summary")}
                  />
                )}
                {screen === "factors" && (
                  <>
                    {prediction ? (
                      <>
                        <Card>
                          <T style={{ color: c.purple }}>
                            Biological age {preview ? "· example" : ""}
                          </T>
                          <T style={s.big}>
                            {prediction.predicted_biological_age}
                          </T>
                          <T>{gapLabel(prediction.gap)}</T>
                        </Card>
                        <Title>Model contributions</Title>
                        <T style={[muted, s.small, { marginBottom: 16 }]}>
                          Negative values lower the estimate; positive values
                          raise it. These are model associations, not causes.
                        </T>
                        {prediction.factors.map((f, i) => (
                          <Card key={`${f.name}-${i}`}>
                            <View style={s.row}>
                              <T style={[s.bold, { flex: 1 }]}>{f.name}</T>
                              <T
                                style={{
                                  color: f.impact_years < 0 ? c.blue : c.orange,
                                }}
                              >
                                {f.impact_years > 0 ? "+" : ""}
                                {f.impact_years.toFixed(2)} yr
                              </T>
                            </View>
                            <T style={[muted, s.small]}>
                              Value: {f.value} · {f.source ?? "Model"}
                            </T>
                          </Card>
                        ))}
                        <Card>
                          <T>
                            Other contributions:{" "}
                            {prediction.other_years.toFixed(2)} years
                          </T>
                          <T style={[muted, s.small, { marginTop: 12 }]}>
                            Model weights:{" "}
                            {Object.entries(prediction.weights_used)
                              .map(([k, v]) => `${k} ${(v * 100).toFixed(1)}%`)
                              .join(" · ")}
                          </T>
                        </Card>
                      </>
                    ) : (
                      <Card>
                        <T>No estimate yet. Add your data first.</T>
                        <Button
                          label="Add health data"
                          onPress={() => go("entry")}
                        />
                      </Card>
                    )}
                    <Link
                      label="About the estimate"
                      onPress={() => go("about")}
                    />
                  </>
                )}
                {screen === "profile" && (
                  <>
                    <Card>
                      <View style={s.row}>
                        <View
                          style={{
                            width: 58,
                            height: 58,
                            borderRadius: 29,
                            backgroundColor: c.purple,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <T style={{ fontSize: 27, color: c.buttonText }}>
                            {(name || "M")[0].toUpperCase()}
                          </T>
                        </View>
                        <View style={{ flex: 1 }}>
                          <T
                            style={{
                              fontFamily: "Inter_700Bold",
                              fontSize: 22,
                            }}
                          >
                            {name || (preview ? "Manaar" : "Guest")}
                          </T>
                          <T style={[s.small, muted]}>
                            {preview
                              ? "Preview profile"
                              : "Session profile · not an account"}
                          </T>
                          <Link
                            label="Edit profile"
                            onPress={() => {
                              setEditName(name);
                              setEditAge(age);
                              go("editProfile");
                            }}
                          />
                        </View>
                      </View>
                    </Card>
                    <Title>Health data</Title>
                    <Card>
                      <Link
                        label="Activity patterns"
                        color={c.blue}
                        onPress={() => go("activity")}
                      />
                      <T style={[s.small, muted]}>
                        Manual summaries · wearable connection not added
                      </T>
                      <View
                        style={{
                          height: 1,
                          backgroundColor: c.border,
                          marginVertical: 16,
                        }}
                      />
                      <Link
                        label="Biomarkers"
                        color={c.orange}
                        onPress={() => go("markers")}
                      />
                      <T style={[s.small, muted]}>
                        BMI, glucose, insulin and questionnaire inputs
                      </T>
                    </Card>
                    <Title>Preferences</Title>
                    <Card>
                      <View style={s.row}>
                        <T>Dark mode</T>
                        <Switch
                          accessibilityLabel="Dark mode"
                          value={dark}
                          onValueChange={setDark}
                          trackColor={{ true: c.purple }}
                        />
                      </View>
                      <View
                        style={{
                          height: 1,
                          backgroundColor: c.border,
                          marginVertical: 16,
                        }}
                      />
                      <Link
                        label="About the estimate"
                        onPress={() => go("about")}
                      />
                    </Card>
                    <Title>Backend connection</Title>
                    <Card>
                      <Field
                        label="API address"
                        placeholder="http://192.168.1.20:8000"
                        value={apiUrl}
                        onChangeText={setApiUrl}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                      />
                      <T style={[s.small, muted]}>
                        Use your computer’s network IP for a physical phone.
                        This address applies immediately to your next
                        prediction.
                      </T>
                    </Card>
                    <Link
                      label="End session and clear data"
                      color={c.pink}
                      onPress={endSession}
                    />
                  </>
                )}
                {screen === "editProfile" && (
                  <>
                    <Field
                      label="Full name"
                      value={editName}
                      onChangeText={setEditName}
                    />
                    <Field
                      label="Chronological age"
                      value={editAge}
                      onChangeText={setEditAge}
                      keyboardType="number-pad"
                    />
                    <T style={[s.small, muted]}>
                      Changing your age clears the previous estimate so you can
                      recalculate. Your profile lasts for this session only.
                    </T>
                    <Button
                      label="Save profile"
                      onPress={() => {
                        if (
                          !editName.trim() ||
                          !/^\d+$/.test(editAge) ||
                          Number(editAge) < 18 ||
                          Number(editAge) > 80
                        ) {
                          setNotice(
                            "Enter a name and whole-number age from 18 to 80.",
                          );
                          return;
                        }
                        setName(editName.trim());
                        if (editAge !== age) {
                          setAge(editAge);
                          setResult(null);
                          setHistory([]);
                          setPreview(false);
                          if (request)
                            setRequest({ ...request, age: Number(editAge) });
                        }
                        go("profile");
                      }}
                    />
                  </>
                )}
                {screen === "about" && (
                  <Card>
                    <T style={s.bold}>A research estimate</T>
                    <T style={{ marginTop: 16 }}>
                      This capstone estimates age from biomarker, activity and
                      sleep inputs. It is not a diagnosis or a validated measure
                      of how long someone will live.
                    </T>
                    <T style={{ marginTop: 16 }}>
                      The model was trained on adults aged 18–80. The backend
                      corrects age-related prediction bias using chronological
                      age. A younger estimate does not prove better health.
                    </T>
                    <T style={{ marginTop: 16 }}>
                      Only sections you enter are sent to the prediction API.
                      Your current entries and results remain in app memory and
                      are cleared when you end the session or reload.
                    </T>
                    <T style={{ marginTop: 16 }}>
                      Account services, wearable syncing and saved history are
                      not connected in this starter. No recommendation service
                      is called.
                    </T>
                  </Card>
                )}
                {!!notice && (
                  <Card>
                    <T accessibilityRole="alert" style={{ color: c.pink }}>
                      {notice}
                    </T>
                  </Card>
                )}
              </View>
            </Motion>
          </ScrollView>
        </KeyboardAvoidingView>
        {!auth && (
          <View
            style={{
              paddingBottom: Math.max(inset.bottom, 8),
              backgroundColor: c.card,
              borderTopWidth: 1,
              borderColor: c.border,
              flexDirection: "row",
            }}
          >
            {tabs.map((tab, i) => {
              const color =
                screen === tab ? [c.purple, c.orange, c.blue][i] : c.muted;
              return (
                <Pressable
                  key={tab}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: screen === tab }}
                  onPress={() => go(tab)}
                  style={{
                    flex: 1,
                    minHeight: 76,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <View
                    style={{
                      backgroundColor:
                        screen === tab ? color + "18" : "transparent",
                      paddingHorizontal: 22,
                      paddingVertical: 7,
                      borderRadius: 18,
                    }}
                  >
                    <Ionicons
                      name={
                        (
                          [
                            "grid-outline",
                            "walk-outline",
                            "pulse-outline",
                          ] as const
                        )[i]
                      }
                      color={color}
                      size={22}
                    />
                  </View>
                  <T style={{ fontSize: 11, color }}>
                    {tab === "summary"
                      ? "Summary"
                      : tab === "activity"
                        ? "Activity"
                        : "Markers"}
                  </T>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
