# VanaCare HIS — React Native (Expo)

This folder contains the complete **React Native + Expo** version of VanaCare HIS, ready to test on your local PC with Expo Go, an Android emulator, or iOS simulator.

## Run locally with Expo

```bash
cd expo-app
npm install
npx expo start
```

From the Expo CLI menu:
- Press **`a`** to open in an Android emulator
- Press **`i`** to open in an iOS simulator (macOS)
- Scan the **QR code** with the **Expo Go** app on your phone or tablet
- Press **`w`** to preview in a web browser

## Included screens

- **Admission & Orders** — Admission clinical note (ICD-10 search, vitals, condition selector, sign & lock), Medication orders (quick picks, Drug Master autocomplete, Penicillin allergy conflict banner, order summary), and Investigations (LIS/RIS chips, search, priority, clinical notes).
- **Ward Round** — Native `react-native-svg` vitals sparklines, log vitals modal, MAR dose status rings, 24h fluid balance donut with intake/output logger, LIS/RIS results, and SOAP round note.
- **MAR** — Dynamic dose status rings, horizontally scrollable time-slot MAR grid, and Five Rights administration sign-off drawer (given, hold, omit/refused, undo).
- **Patient Switcher & New Admission** — Persistent tablet sidebar (collapsible drawer on phones) and modal to admit new Ward 3 patients.

All state persists locally via `@react-native-async-storage/async-storage`.
