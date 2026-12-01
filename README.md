# Wearable Health Detective

## Overview

Wearable Health Detective is a mobile application that presents biological-age estimates using biomarker, physical-activity, and sleep measurements. Users can explore an example profile or enter their own measurements and request an estimate from a FastAPI machine-learning backend.

The frontend is built with React Native, Expo, and TypeScript. It includes light and dark themes, a health dashboard, guided data entry, and a breakdown of the factors associated with each estimate. The frontend does not include a recommendation layer.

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
- Biomarker shortcut showing BMI and fasting glucose when available.
- Access to contributing factors, health-data entry, and Profile.
- A chart of up to seven successful calculations from the current session.
- Clearly labeled preview data and empty states when no measurements are available.

### Activity

- Average daily movement in MIMS per valid minute for entered activity data.
- Average active minutes per day.
- Example step counts and a seven-day chart in preview mode only.
- Sleep summary showing average duration and the shortest-to-longest duration range.
- Access to contributing factors and measurement entry.

Daily activity history and step-count integration are not connected. MIMS measurements and step counts are not interchangeable.

### Biomarkers

- BMI, fasting glucose, two-hour glucose, and insulin for submitted biomarker data.
- Units displayed alongside measurements.
- Access to contributing factors and measurement entry.
- Blood pressure and cholesterol appear as examples in preview mode only. They are not accepted by the current prediction request schema.

### Guided health-data entry

The form has three steps:

1. **Choose:** enter chronological age and select available data sources.
2. **Measure:** enter measurements using separate Biomarkers, Activity, and Sleep tabs.
3. **Review:** check the selected inputs and submit them for calculation.

Users must provide at least one complete data source. Disabled sources are excluded from the request. Entries remain in the form while switching between source tabs and steps. Loading states and error messages provide feedback during calculation.

### Contributing factors

- Estimated biological age and its difference from chronological age.
- Individual factors, their measured values, source modalities, and contributions in years.
- Remaining contributions and the weights used for available models.
- Negative contributions lower the estimate; positive contributions raise it.

These values describe model associations, not proven causes of aging.

### Profile and preferences

- Editable session name and chronological age.
- Shortcuts to Activity and Biomarkers.
- Light/dark appearance toggle.
- Editable backend API address.
- Information about the estimate and its limitations.
- An end-session action that clears entered profile and health data.

Changing chronological age clears the previous estimate and session history so the result can be recalculated.

### Interface and navigation

- Three primary tabs: **Summary**, **Activity**, and **Markers**.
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
| FastAPI | Separate prediction backend |
| ESLint | Code linting |
| Node.js test runner | Validation and API-client tests |

Exact dependency versions are recorded in `package.json` and `package-lock.json`.

## Getting started

### Requirements

- Node.js and npm; Node.js 24 is the development runtime used for this project.
- VS Code or another code editor.
- An Expo Go installation compatible with SDK 58, or a compatible development build, for physical-device testing.
- The separate FastAPI backend and trained model artifacts for real predictions.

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
| `npx expo export --platform all` | Export Android, iOS, and web bundles |

The package also defines `npm run lint` through Expo. Direct ESLint invocation is available if Expo's lint wrapper reports a version-detection error. Bundle exports are not installable app-store binaries.

## Backend connection

From the separate `capstone-backend-ml-pipeline` directory, install the Python dependencies and start the API:

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The backend requires trained model artifacts under `app/ml/artifacts/`, including the modality model `.pkl` files and `ensemble.json`. The supplied backend source archive does not include those artifacts or the processed datasets.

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
EXPO_PUBLIC_API_URL=http://192.168.1.20:8000
```

Replace the example IP with the backend computer's address. Restart Expo after editing `.env`. The in-app address takes effect for the next request. `EXPO_PUBLIC_API_URL` is public configuration and must not contain secret credentials.

The supplied backend allows browser requests from `http://localhost:3000` and `http://localhost:5173`. Other browser origins require corresponding CORS configuration.

## Prediction inputs

Chronological age must be a whole number from **18 to 80**. At least one of the following sections is required, and every field in an enabled section must be completed.

### Biomarkers

| Field | Unit or allowed values |
| --- | --- |
| Sex used by the model | Male = 1; Female = 2 |
| Vigorous work activity | Yes = 1; No = 2 |
| BMI | 10–80 kg/m² |
| Fasting glucose | 30–600 mg/dL |
| Diabetes diagnosis | Yes = 1; No = 2; Borderline = 3 |
| Two-hour glucose | 30–700 mg/dL |
| Insulin | 0–300 µU/mL |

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

The frontend sends selected measurements to **`POST /predict`**. For example, a sleep-only request is:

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
| `chronological_age` | Age supplied in the request |
| `predicted_biological_age` | Model estimate |
| `gap` | Biological age minus chronological age |
| `factors` | Named factors with values, impacts in years, and optional sources |
| `other_years` | Remaining contribution to the age gap |
| `model_predictions` | Individual model predictions |
| `weights_used` | Weights used to combine available models |

The client checks the response structure and handles validation failures, missing models, network failures, and a 30-second timeout. Failed requests do not fall back to demo predictions.

The frontend does not call `/explain` or `/recommendations`, even though those routes exist in the separate backend.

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
| `src/api.ts` | Prediction requests, response validation, and error handling |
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

- Health measurements, profile fields, theme selection, and prediction history are held in app memory. They do not persist across reloads.
- Ending the session clears profile and health data. The backend address and appearance selection remain available within the running app session.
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
npx expo export --platform all
```

TypeScript checks, ESLint checks, the ten automated validation/API tests, and Android/iOS/web bundle exports have passed in the development environment. API tests use mocked HTTP responses. Physical-device behavior and rendered visual layouts have not been verified, and real inference requires the backend datasets or trained artifacts.

Manual testing should cover preview navigation, both themes, guest data entry, all modality combinations, review and submission, returned factors, clearing a session, invalid ages, incomplete inputs, inconsistent sleep durations, and an unavailable backend.

## Troubleshooting

| Issue | Check |
| --- | --- |
| `npm ci` cannot find the lockfile | Open the terminal inside `mobile-frontend`, where `package.json` and `package-lock.json` are located. |
| Expo reports an SDK mismatch | Use an Expo client or development build compatible with the project's SDK 58. |
| Phone cannot reach the API | Check the computer's LAN IP, shared network, firewall access, and backend binding to `0.0.0.0`. |
| Backend models are not ready | Confirm the trained model artifacts and `ensemble.json` exist. |
| Browser request is blocked by CORS | Check that the browser origin is allowed by the backend. |
| Prediction rejects an input | Complete every field in enabled sections and use the listed units and ranges. |
| Sign-in does not create a session | Account authentication is not connected; use preview or guest mode. |
| Measurements disappear after reload | Data is currently stored in memory only. |
