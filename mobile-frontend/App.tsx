import { router, usePathname, Slot } from "expo-router";
import { Motion } from "./src/Motion";
import { ExpandOverlay, ExpandRect } from "./src/Expand";
import { Orbit, OrbitHandle, Rect } from "./src/Orbit";
import { MetricDetail } from "./src/MetricDetail";
import { Roadmap, HabitOpen } from "./src/Roadmap";
import { HabitDetail } from "./src/HabitDetail";
import { Metric, MetricKey, buildMetrics, greeting } from "./src/metrics";
import { Glass } from "./src/Glass";
import { Intro, LOGO_H, LOGO_W } from "./src/Intro";
import { Reveal } from "./src/Reveal";
import { PixelIcon, PixelIconName } from "./src/PixelIcon";
import React, { useState, useRef } from "react";
import {
  Animated,
  Image,
  View,
  ScrollView,
  Pressable,
  Switch,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFonts, SpaceMono_400Regular, SpaceMono_700Bold } from "@expo-google-fonts/space-mono";
import { GeistPixel_400Regular } from "@expo-google-fonts/geist-pixel";
import { themes } from "./src/theme";
import {
  ThemeContext,
  T,
  Title,
  Card,
  Button,
  Link,
  Field,
  s,
  useTheme,
} from "./src/ui";
import { DataForm } from "./src/DataForm";
import { Results } from "./src/Results";
import { useHabits } from "./src/useHabits";
import {
  Analysis,
  RequestData,
} from "./src/model";

type Screen =
  | "login"
  | "signup"
  | "summary"
  | "profile"
  | "editProfile"
  | "entry"
  | "factors"
  | "about"
  | "habits"
  | "welcome";
const tabs = ["summary", "habits", "profile"] as const;
export default function App() {
  const [dark, setDark] = useState(true);
  const [loaded, error] = useFonts({
    SpaceMono_400Regular,
    SpaceMono_700Bold,
    GeistPixel_400Regular,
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
      "habits",
      "profile",
      "editProfile",
      "entry",
      "factors",
      "about",
      "welcome",
    ].includes(route)
      ? route
      : "login"
  ) as Screen;
  const [preview, setPreview] = useState(false);
  const [introDone, setIntroDone] = useState(true);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [expanding, setExpanding] = useState<{
    rect: ExpandRect;
    target: Screen;
  } | null>(null);
  const orbit = useRef<OrbitHandle | null>(null);
  const [zoom] = useState(() => new Animated.Value(0));
  const [metricOpen, setMetricOpen] = useState<{
    key: MetricKey;
    source: Rect | null;
  } | null>(null);
  const [focusKey, setFocusKey] = useState<MetricKey | null>(null);
  const [habitOpen, setHabitOpen] = useState<HabitOpen | null>(null);
  const [apiUrl, setApiUrl] = useState(
    process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000",
  );
  const [request, setRequest] = useState<RequestData | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const habitStore = useHabits(preview);
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState("");
  function go(next: Screen) {
    setNotice("");
    router.replace((next === "login" ? "/" : `/${next}`) as any);
  }
  function expandTo(target: Screen, rect: ExpandRect) {
    setExpanding({ rect, target });
  }
  function startDemo() {
    setPreview(false);
    setPassword("");
    setAnalysis(null);
    setRequest(null);
    setIntroDone(false);
    go("welcome");
  }
  function startFresh() {
    setPreview(false);
    setPassword("");
    setAnalysis(null);
    setRequest(null);
    go("summary");
  }
  function endSession() {
    setPreview(false);
    setAnalysis(null);
    setRequest(null);
    habitStore.clear();
    setName("");
    setAge("");
    setEmail("");
    setPassword("");
    go("login");
  }
  const data = request;
  const currentAnalysis = analysis;
  const prediction = currentAnalysis?.prediction ?? null;
  const metrics: Metric[] = buildMetrics(data, prediction);
  const recommendations = currentAnalysis?.recommendations ?? [];
  const habitRecs = habitStore.recommendations;
  function openMetric(key: MetricKey, source: Rect | null) {
    setFocusKey(key);
    setMetricOpen({ key, source });
  }
  const auth = screen === "login" || screen === "signup" || screen === "welcome";
  const main = tabs.includes(screen as (typeof tabs)[number]);
  const title: Record<Screen, string> = {
    login: "Welcome back",
    signup: "Create account",
    summary: "Home",
    profile: "Profile",
    editProfile: "Edit profile",
    entry: "Your health data",
    factors: "Contributing factors",
    about: "About the estimate",
    habits: "Habits",
    welcome: "Welcome",
  };
  const subtitle: Partial<Record<Screen, string>> = {
  };
  const muted = { color: c.muted };
  const logoSource = dark
    ? require("./assets/vitae-logo-light.png")
    : require("./assets/vitae-logo.png");
  const authInfo = () =>
    setNotice(
      "Account sign-in is not connected yet. Use Get started to try the app, or Continue without an account to enter data. Passwords are never saved or sent.",
    );
  function formSaved(req: RequestData, result: Analysis, demo = false) {
    setPreview(demo);
    habitStore.updateRecommendations(result.recommendations);
    setRequest(req);
    setAnalysis(result);
    setAge(String(req.age));
    go("summary");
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
                  <View style={{ paddingTop: 8, marginBottom: 8 }}>
                    <Image
                      accessibilityLabel="Vitae"
                      source={logoSource}
                      resizeMode="contain"
                      style={{ width: LOGO_W, height: LOGO_H, marginBottom: 14 }}
                    />
                    <T
                      accessibilityRole="header"
                      style={[s.heading, { fontSize: 32, lineHeight: 42 }]}
                    >
                      Good{" "}
                      <T
                        style={[
                          s.heading,
                          {
                            fontSize: 32,
                            lineHeight: 42,
                            textDecorationLine: "underline",
                            textDecorationColor: c.purple,
                          },
                        ]}
                      >
                        {greeting(new Date())}
                      </T>
                      {name.trim() ? `, ${name.trim().split(" ")[0]}!` : "!"}
                    </T>
                  </View>
                ) : screen === "welcome" ? null : (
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
                          go(screen === "signup" ? "login" : screen === "editProfile" ? "profile" : "summary")
                        }
                      />
                    )}
                    {screen === "login" && (
                      <View style={{ marginBottom: 28 }}>
                        <Image
                          accessibilityLabel="Vitae"
                          source={
                            dark
                              ? require("./assets/vitae-logo-light.png")
                              : require("./assets/vitae-logo.png")
                          }
                          resizeMode="contain"
                          style={{ width: 210, height: 75 }}
                        />
                      </View>
                    )}
                    <T
                      accessibilityRole="header"
                      style={[
                        s.heading,
                        auth && { fontSize: 36, lineHeight: 44 },
                        screen === "login" && {
                          fontFamily: "SpaceMono_700Bold",
                          fontSize: 26,
                          lineHeight: 34,
                        },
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
                    <Button
                      label="Get started"
                      secondary
                      onPress={startDemo}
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
                    <Orbit
                      metrics={metrics}
                      prediction={prediction}
                      preview={preview}
                      zoom={zoom}
                      focusKey={focusKey}
                      handle={orbit}
                      onMetric={openMetric}
                      onCenter={(rect) =>
                        rect ? expandTo("factors", rect) : go("factors")
                      }
                    />
                    {recommendations.length > 0 && (
                      <>
                        <Title>Suggested for you</Title>
                        {recommendations.slice(0, 3).map((r) => (
                          <Card key={r.title}>
                            <View style={s.row}>
                              <T style={[s.bold, { flex: 1 }]}>{r.title}</T>
                              <T style={{ color: c.purple, fontSize: 11 }}>{r.frequency}</T>
                            </View>
                          </Card>
                        ))}
                      </>
                    )}
                    {preview && (
                      <T style={[s.small, muted, { textAlign: "center" }]}>
                        Demo estimate · backend not connected
                      </T>
                    )}
                    <Button
                      label={analysis ? "Update health data" : "Add health data"}
                      onPress={() => go("entry")}
                    />
                  </>
                )}
                {screen === "welcome" && (
                  <View style={{ paddingTop: 8 }}>
                    <Image
                      accessibilityLabel="Vitae"
                      source={logoSource}
                      resizeMode="contain"
                      style={{ width: LOGO_W, height: LOGO_H }}
                    />
                    {introDone && (
                      <Reveal>
                        <T
                          accessibilityRole="header"
                          style={[s.heading, { fontSize: 36, lineHeight: 44, marginTop: 56 }]}
                        >
                          Welcome to Vitae
                        </T>
                        <T style={{ fontSize: 15, lineHeight: 23, marginTop: 12, marginBottom: 28 }}>
                          Are you ready to turn back your biological clock?
                        </T>
                        <Field
                          label="What should we call you?"
                          value={name}
                          onChangeText={setName}
                          autoCapitalize="words"
                          autoComplete="given-name"
                        />
                        <Button label="I'm ready" onPress={() => go("entry")} />
                      </Reveal>
                    )}
                  </View>
                )}
                {screen === "entry" && (
                  <DataForm
                    initial={request}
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
                    <Results
                      analysis={currentAnalysis}
                      preview={preview}
                      onEdit={() => go("entry")}
                    />
                    <Link
                      label="About the estimate"
                      onPress={() => go("about")}
                    />
                  </>
                )}
                {screen === "habits" && (
                  <Roadmap
                    recommendations={habitRecs}
                    progress={habitStore.progress}
                    metrics={metrics}
                    ready={preview || habitStore.ready}
                    storageError={!preview && habitStore.storageError}
                    onOpen={setHabitOpen}
                    onEdit={() => go("entry")}
                  />
                )}
                {screen === "profile" && (
                  <>
                    <Card>
                      <View style={s.row}>
                        <Glass
                          color={c.purple}
                          radius={29}
                          style={{
                            width: 58,
                            height: 58,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <T
                            style={{
                              fontFamily: "GeistPixel_400Regular",
                              fontSize: 28,
                              lineHeight: 34,
                              color: "#fff",
                            }}
                          >
                            {(name || "G")[0].toUpperCase()}
                          </T>
                        </Glass>
                        <View style={{ flex: 1 }}>
                          <T
                            style={{
                              fontFamily: "SpaceMono_700Bold",
                              fontSize: 22,
                            }}
                          >
                            {name || "Guest"}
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
                    <Title>Your data</Title>
                    <Card>
                      <Link
                        label="Activity"
                        color={c.blue}
                        onPress={() => openMetric("activity", null)}
                      />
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
                        onPress={() => openMetric("pressure", null)}
                      />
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
                        placeholder="http://localhost:8000"
                        value={apiUrl}
                        onChangeText={setApiUrl}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                      />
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
                          setAnalysis(null);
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
                      Account services and wearable syncing are not connected.
                      Habit suggestions are based on your results, not medical
                      advice. The habit list and check-offs are saved on this
                      device until you end the session.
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
                screen === tab
                  ? [c.purple, c.orange, c.blue][i]
                  : c.muted;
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
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderRadius: 18,
                    }}
                  >
                    <PixelIcon
                      name={(["home", "habits", "profile"] as PixelIconName[])[i]}
                      color={color}
                      size={26}
                    />
                  </View>
                  <T style={{ fontSize: 11, color }}>
                    {tab === "summary" ? "Home" : tab === "habits" ? "Habits" : "Profile"}
                  </T>
                </Pressable>
              );
            })}
          </View>
        )}
        {screen === "welcome" && !introDone && (
          <Intro
            finalLeft={20}
            finalTop={Math.max(inset.top, 24) + 8}
            onDone={() => setIntroDone(true)}
          />
        )}
        {metricOpen && (
          <MetricDetail
            metrics={metrics}
            startKey={metricOpen.key}
            source={metricOpen.source}
            recommendations={recommendations}
            zoom={zoom}
            orbit={orbit}
            onIndexChange={setFocusKey}
            onAdd={() => {
              setMetricOpen(null);
              zoom.setValue(0);
              go("entry");
            }}
            onClosed={() => setMetricOpen(null)}
          />
        )}
        {habitOpen &&
          (() => {
            const rec = habitRecs.find((r) => r.title === habitOpen.title);
            if (!rec) return null;
            return (
              <HabitDetail
                open={habitOpen}
                rec={rec}
                progress={habitStore.progress[rec.title]}
                metrics={metrics}
                ready={preview || habitStore.ready}
                onToggle={() => habitStore.toggle(rec.title)}
                onClosed={() => setHabitOpen(null)}
              />
            );
          })()}
        <ExpandOverlay
          rect={expanding?.rect ?? null}
          bg={c.bg}
          onCovered={() => {
            if (expanding) go(expanding.target);
          }}
          onDone={() => setExpanding(null)}
        />
      </View>
    </View>
  );
}
