# Wearable Health Detective

## Overview

Wearable Health Detective is a mobile application that presents biological-age estimates using biomarker, physical-activity, and sleep measurements. Users can explore an example profile or enter their own measurements and request an estimate from a FastAPI machine-learning backend.

The frontend is built with React Native, Expo, and TypeScript. It includes light and dark themes, a health dashboard, guided data entry, and a breakdown of the factors associated with each estimate. The frontend displays backend-generated explanations and habit suggestions, with an interactive home-screen widget preview.

## Features and screens

### Welcome and account screens

- **Preview the app:** opens an example profile without requiring a backend connection.
- **Start with my own data:** opens a guest session with empty health-data states.
- Sign-in and account-creation forms include email, password, and profile fields.
- The sign-in screen supports showing and hiding the password.
- Authentication and password recovery are not connected. Their controls display an explanatory message rather than creating or authenticating an account.

### Summary dashboard

- Biological-age card showing the estimate, chronological age, and age difference.
- Decorative orbital rings around the estimate; these are not a score or confidence indicator.
- Movement card showing average active minutes per day.
- Sleep card showing average hours per night.
- Biomarker shortcut showing BMI, blood glucose, and blood pressure when available.
- Access to contributing factors, health-data entry, and Profile.
- A chart of up to seven successful calculations from the current session.
- Clearly labeled preview data and empty states when no measurements are available.

### Activity

- Average daily movement in MIMS per valid minute for entered activity data.
- Average active minutes per day.
- An illustrative seven-day chart in preview mode only.
- Sleep summary showing average duration and the shortest-to-longest duration range.
- Access to contributing factors and measurement entry.

Daily activity history and step-count integration are not connected. MIMS measurements and step counts are not interchangeable.

### Biomarkers

- All entered biomarkers, including body measurements, blood pressure, glucose, cholesterol and other labs.
- Units displayed alongside measurements.
- Access to contributing factors and measurement entry.
- Forty supported biomarker fields, with common fields shown first and additional labs expandable.

### Guided health-data entry

The form has three steps:

1. **Choose:** enter chronological age and select available data sources.
2. **Measure:** enter measurements using separate Biomarkers, Activity, and Sleep tabs.
3. **Review:** check the selected inputs and submit them for calculation.

Users must provide at least one data source. Biomarkers may be partial; enabled sleep and activity sections must be complete. The Measure step includes a Fill sample values button for the laptop demo. Disabled sources are excluded from the request. Entries remain in the form while switching between source tabs and steps. Loading states and error messages provide feedback during calculation.

### Contributing factors

- Estimated biological age and its difference from chronological age.
- Individual factors, their measured values, source modalities, and contributions in years.
- Plain-English explanation, horizontal biomarker bars, collapsible sleep/activity detail, other contributions, and missing-input suggestions.
- Negative contributions lower the estimate; positive contributions raise it.

These values describe model associations, not proven causes of aging.

### Habits and widget preview

- Habit cards show the backend recommendation title, detail and frequency.
- Daily check-offs and streaks persist locally using AsyncStorage; matching titles keep their progress when the recommendation list changes.
- Small and medium home-screen widget previews share check-offs with the Habits tab. These are in-app previews, not native widgets.
- Preview habits are separate from real suggestions. Estimates and submitted health measurements remain in memory, so the widget requires a new estimate after reload. The saved habit list and streaks remain available.
- Habit suggestions are not medical advice.

### Profile and preferences

- Editable session name and chronological age.
- Shortcuts to Activity and Biomarkers.
- Light/dark appearance toggle.
- Editable backend API address.
- Information about the estimate and its limitations.
- An end-session action that clears entered profile and health data.

Changing chronological age clears the previous estimate and session history so the result can be recalculated.

### Interface and navigation

- Four primary tabs: **Summary**, **Activity**, **Markers**, and **Habits**.
- Pastel backgrounds, a violet estimate card, rounded cards, and Inter typography.
- Navigation icons, button press feedback, and input focus borders.
- Short fade and slide transitions that respect the device's Reduce Motion setting.
- Scrollable content, keyboard-aware layout, and safe-area handling.
- Expo Router route files with a shared persistent layout that owns session state and screen rendering.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React Native 0.88.1 | Mobile interface components |
| React 19.3.0 | Component rendering and state |
| Expo SDK 58 | Development environment and platform packages |
| TypeScript | Types and static checking |
| Expo Router | Route handling |
| React Native Web and React DOM | Browser development preview |
| Expo Linear Gradient | Gradient backgrounds and cards |
| Expo Vector Icons | Interface and navigation icons |
| React Native SVG | Decorative dashboard graphics |
| Expo Font and Inter font package | Typography |
| React Native Animated | Screen and form transitions |
| React Native Safe Area Context | Device inset handling |
| FastAPI | Separate analysis backend |
| AsyncStorage | Saves habit suggestions and check-offs locally |
| ESLint | Code linting |
| Node.js test runner | Validation and API-client tests |

Exact dependency versions are recorded in `package.json` and `package-lock.json`.

## Getting started

### Requirements

- Node.js and npm; Node.js 24 is the development runtime used for this project.
- VS Code or another code editor.
- An Expo Go installation compatible with SDK 58, or a compatible development build, for physical-device testing.
- The separate FastAPI backend and trained model artifacts for real predictions.

### Run the laptop demo

1. Obtain the completed backend and its trained `app/ml/artifacts/` folder from Ruba. The source ZIP omits these files. The combined prediction uses `combined.json` and `combined_model.pkl`. Use the model-training environment (handoff: Python 3.14, scikit-learn 1.9.1).
2. In a terminal in the backend directory, activate its virtual environment, install `requirements.txt` if needed, and run `python -m uvicorn app.main:app --port 8000`. Open http://localhost:8000/docs and confirm POST /analyze is listed.
3. Open the existing frontend's `mobile-frontend` directory in another terminal. Create a file named `.env` containing `EXPO_PUBLIC_API_URL=http://localhost:8000`.
4. Run `npm ci`, then `npm run web`. Open http://localhost:5173 and use the phone-size device toolbar in Chrome if desired.
5. Select Start with my own data, Add health data, enter age 45, continue to Measure, click Fill sample values, review and calculate. A successful response contains the age estimate, factors, explanation and habits.
6. Open Contributing factors, then Habits. Check a habit in either the widget preview or the list and watch the same progress update.

Without an Anthropic key the backend supplies fallback explanation/recommendation wording. Never put a backend API secret in the public frontend environment file.

### Run the frontend

Open the `mobile-frontend` folder in VS Code. Run these commands in a terminal inside that folder:

```sh
npm ci
npm start
```

For a physical device, keep the phone and computer on the same Wi-Fi network and open the project using a compatible Expo client. Choose **Preview the app** to explore the interface without the backend.

To run the browser preview:

```sh
npm run web
```

The browser development server uses port `5173`.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies from the lockfile |
| `npm start` | Start the Expo development server |
| `npm run android` | Start Expo and open the Android target |
| `npm run ios` | Start Expo and open the iOS target; a local iOS simulator requires macOS |
| `npm run web` | Start the browser preview on port 5173 |
| `npm run typecheck` | Run TypeScript checking |
| `npm test` | Run the validation and API-client tests |
| `npx eslint App.tsx src` | Run ESLint directly |
| `npx expo export --platform web` | Export Android, iOS, and web bundles |

The package also defines `npm run lint` through Expo. Direct ESLint invocation is available if Expo's lint wrapper reports a version-detection error. Bundle exports are not installable app-store binaries.

## Backend connection

From the separate `capstone-backend` directory, install the Python dependencies and start the API:

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The backend requires trained model artifacts under `app/ml/artifacts/`, including `combined_model.pkl` and `combined.json`. The supplied backend source archive does not include those artifacts or the processed datasets.

With the required processed datasets available, the backend's training and evaluation commands are:

```sh
python -m app.ml.train
python -m app.ml.evaluate
```

### Set the API address

Open **Profile → Backend connection → API address** in the app.

| Environment | API address |
| --- | --- |
| Physical phone | `http://YOUR_COMPUTER_LAN_IP:8000` |
| Browser on the backend computer | `http://localhost:8000` |
| Android emulator | `http://10.0.2.2:8000` |
| iOS simulator on the backend Mac | `http://localhost:8000` |

On Windows, use `ipconfig` to find the computer's local IPv4 address. A physical phone must use the computer's network address, not `localhost`.

Alternatively, create a `.env` file in `mobile-frontend` using `.env.example` as a reference:

```env
EXPO_PUBLIC_API_URL=http://localhost:8000
```

For the laptop demo leave localhost unchanged; replace it only for another environment. Restart Expo after editing `.env`. The in-app address takes effect for the next request. `EXPO_PUBLIC_API_URL` is public configuration and must not contain secret credentials.

The supplied backend allows browser requests from `http://localhost:3000` and `http://localhost:5173`. Other browser origins require corresponding CORS configuration.

## Prediction inputs

Chronological age must be a whole number from **18 to 80**. At least one section is required. All 40 biomarker fields are individually optional, but an enabled biomarker section needs at least one measurement. Every field in an enabled sleep or activity section is required.

### Biomarkers

These are API input bounds, not clinical ranges. Blank values are omitted.

| API key | Allowed range | Unit |
| --- | --- | --- |
| `sex` | 1–2 | code (1 = male, 2 = female) |
| `bmi` | 10–80 | kg/m^2 |
| `waist_cm` | 40–200 | cm |
| `systolic_bp` | 60–260 | mmHg |
| `diastolic_bp` | 0–160 | mmHg |
| `pulse` | 30–200 | beats per minute |
| `glucose` | 20–800 | mg/dL |
| `bun` | 1–150 | mg/dL |
| `creatinine` | 0.1–20 | mg/dL |
| `sodium` | 100–180 | mmol/L |
| `potassium` | 1.5–9 | mmol/L |
| `chloride` | 70–140 | mmol/L |
| `bicarbonate` | 5–50 | mmol/L |
| `calcium` | 4–16 | mg/dL |
| `albumin` | 1–7 | g/dL |
| `total_protein` | 3–12 | g/dL |
| `globulin` | 0.5–8 | g/dL |
| `alt` | 1–2000 | U/L |
| `ast` | 1–2000 | U/L |
| `alk_phos` | 5–1500 | U/L |
| `bilirubin` | 0–30 | mg/dL |
| `total_cholesterol` | 50–700 | mg/dL |
| `hdl` | 5–200 | mg/dL |
| `triglycerides` | 10–5000 | mg/dL |
| `wbc` | 0.5–100 | 1000 cells/uL |
| `lymphocytes_pct` | 0–100 | % |
| `monocytes_pct` | 0–100 | % |
| `neutrophils_pct` | 0–100 | % |
| `eosinophils_pct` | 0–100 | % |
| `basophils_pct` | 0–100 | % |
| `rbc` | 1–10 | million cells/uL |
| `hemoglobin` | 3–25 | g/dL |
| `hematocrit` | 10–75 | % |
| `mcv` | 50–130 | fL |
| `mch` | 10–50 | pg |
| `mchc` | 20–45 | g/dL |
| `rdw` | 8–30 | % |
| `platelets` | 10–1500 | 1000 cells/uL |
| `mpv` | 4–20 | fL |
| `hba1c` | 3–20 | % |

### Activity

| Field | Unit or allowed range |
| --- | --- |
| Average daily activity | Nonnegative MIMS per valid minute |
| Activity variability | Nonnegative standard deviation of daily activity |
| Average active minutes | 0–1440 minutes per day |

### Sleep

| Field | Unit or allowed range |
| --- | --- |
| Average sleep | 0–1440 minutes |
| Shortest sleep | 0–1440 minutes |
| Longest sleep | 0–1440 minutes |
| Sleep variability | 0–1440 minutes; standard deviation |

Sleep summaries should represent at least four nights. The form accepts summary measurements rather than raw nightly records, so the number of nights is not automatically verified. The shortest duration must not exceed the average, and the average must not exceed the longest duration.

These ranges reflect the software input schema, not clinical reference ranges.

## API integration

The frontend sends selected measurements to **`POST /analyze`**. For example, a sleep-only request is:

```json
{
  "age": 35,
  "sleep": {
    "mean_sleep_min": 470,
    "min_sleep_min": 400,
    "max_sleep_min": 560,
    "std_sleep_min": 55
  }
}
```

The response contains:

| Property | Description |
| --- | --- |
| `prediction.chronological_age` | Age supplied in the request |
| `prediction.predicted_biological_age` | Model estimate |
| `prediction.gap` | Biological age minus chronological age |
| `prediction.factors` | Named factors with measured values, impacts in years and sources |
| `prediction.other_years` | Remaining contribution to the age gap |
| `prediction.raw_prediction` | Estimate before age-bias correction |
| `prediction.missing_inputs` | Field/section keys for additional measurements |
| `explanation` | Plain-English interpretation from the backend |
| `recommendations` | Habit titles, details and frequencies |

The client validates the entire response and handles 422 validation failures, 503 missing models, network failures, and a 30-second timeout. Failed requests do not fall back to preview values. No separate explanation or recommendation requests are necessary.

## Project organization

| File or directory | Responsibility |
| --- | --- |
| `App.tsx` | Shared screen layout, route-based screen selection, and session state |
| `src/app/_layout.tsx` | Expo Router root layout |
| `src/app/*.tsx` | Routes for welcome, account screens, dashboard, measurements, profile, factors, and information |
| `src/Dashboard.tsx` | Biological-age card and health-summary cards |
| `src/DataForm.tsx` | Three-step measurement entry and submission |
| `src/Motion.tsx` | Transitions with reduced-motion support |
| `src/ui.tsx` | Reusable text, cards, buttons, fields, and bar charts |
| `src/theme.ts` | Light and dark color palettes |
| `src/model.ts` | API types, field definitions, validation, and demo fixtures |
| `src/api.ts` | Analysis requests, response validation, and error handling |
| `src/Results.tsx` | Estimate, explanation, contribution chart, missing inputs |
| `src/Habits.tsx` | Recommendation cards, completion checkboxes, streaks |
| `src/WidgetPreview.tsx` | Small and medium in-app widget previews |
| `src/habits.ts` / `src/useHabits.ts` | Date/streak logic and shared persistent habit state |
| `tests/habits.test.mjs` | Habit streak and undo tests |
| `tests/model.test.mjs` | Input-validation and API-client tests |
| `assets/` | App icon and platform image assets |
| `app.json` | Expo application configuration |
| `package.json` | Dependencies and scripts |
| `package-lock.json` | Locked dependency versions |
| `tsconfig.json` | TypeScript configuration |
| `eslint.config.js` | Lint configuration |
| `.env.example` | Example public API configuration |

The active application entry point is `expo-router/entry` in `package.json`.

## Data handling and current scope

- Health measurements, profile fields, theme selection, results, and prediction history are held in app memory. They do not persist across reloads. Habit suggestions and completion dates/streaks persist in unencrypted device storage; use sample data for demos.
- Ending the session clears profile and health data and saved habits. The backend address and appearance selection remain available within the running app session.
- Selected health measurements and age are sent to the configured backend when the user submits a prediction.
- Password fields are interface previews; passwords are not sent to an authentication service or persisted.
- Database storage, real account authentication, password recovery, wearable synchronization, and hosted deployment are not implemented.
- Example charts and measurements are labeled as preview content.
- Biological-age estimates are research outputs, not diagnoses or validated predictions of lifespan. The backend applies an age-bias correction using chronological age.

## Testing

```sh
npm run typecheck
npx eslint App.tsx src
npm test
npx expo export --platform web
```

TypeScript and ESLint checks, 18 automated tests, and the web bundle export passed. API-client tests mock HTTP responses; actual inference must be verified with the trained model artifacts. Browser interaction, Safari, native-device behavior, and the backup demo recording still require manual verification.

Manual testing should cover preview navigation, both themes, guest data entry, all modality combinations, review and submission, returned factors, clearing a session, invalid ages, incomplete inputs, inconsistent sleep durations, and an unavailable backend.

## Troubleshooting

| Issue | Check |
| --- | --- |
| `npm ci` cannot find the lockfile | Open the terminal inside `mobile-frontend`, where `package.json` and `package-lock.json` are located. |
| Expo reports an SDK mismatch | Use an Expo client or development build compatible with the project's SDK 58. |
| Phone cannot reach the API | Check the computer's LAN IP, shared network, firewall access, and backend binding to `0.0.0.0`. |
| Backend models are not ready | Confirm the trained model artifacts, `combined_model.pkl` and `combined.json` exist. |
| Browser request is blocked by CORS | Check that the browser origin is allowed by the backend. |
| Prediction rejects an input | Complete enabled sleep/activity sections; enter at least one valid biomarker when biomarkers are enabled. |
| Sign-in does not create a session | Account authentication is not connected; use preview or guest mode. |
| Measurements disappear after reload | Measurements and estimates are session-only. Habit suggestions and check-offs are saved locally. |