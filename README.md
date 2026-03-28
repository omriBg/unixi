# Unixi Mobile Assignment App

React Native (Expo) app that implements QR scanning, backend user resolution, password validation, and a 2-tab main app experience.

## Features

- QR scanning screen using camera (`expo-camera`)
- Backend resolve flow via `POST /qr/resolve`
- Authentication screen with password validation via `POST /auth/validate`
- Explicit authentication success and failure screens
- Main app with two tabs:
  - Home: user profile information
  - Device Info: device and app metadata

## Prerequisites

- Node.js 18+
- npm
- Expo Go app (for physical device) or emulator/simulator
- Mock API server from `unixi_mobile_mock_api`

## Run Mock API

### Docker (default port 8080)

From the mock API directory:

```bash
docker build -t unixi-mock-api .
docker run --rm -p 8080:8080 unixi-mock-api
```

Health check:

```bash
curl http://localhost:8080/health
```

### Python venv on port 8082 (`qr_demo_1` + backend 8082)

Some demo QRs use `qr_demo_1` with `api_base_url` (or equivalent) pointing at **port 8082**. For that flow, run the mock API locally on 8082 from `unixi_mobile_mock_api`:

```bash
cd /Users/omri/Desktop/unixi_mobile_mock_api
source .venv/bin/activate
PORT=8082 python main.py
```

(Adjust `cd` if your mock API repo is elsewhere.) Point the app at the same host/port (e.g. `EXPO_PUBLIC_API_BASE_URL=http://localhost:8082` on simulator, or `http://10.0.2.2:8082` on Android emulator) if the QR does not override the base URL.

## Run Mobile App

From this project directory:

```bash
npm install
npm run ios
# or
npm run android
# or
npm run web
```

## Security

- Passwords are only kept in memory for the auth request and are never written to persistent storage.
- Release builds refuse `http://` API base URLs; use `EXPO_PUBLIC_API_BASE_URL` with `https://` (or a tunnel) for real deployments. Local mock API over HTTP is intended for development only.

## API Base URL

The app uses:

- Android emulator default: `http://10.0.2.2:8080`
- iOS simulator/web default: `http://localhost:8080`

To override, set:

```bash
EXPO_PUBLIC_API_BASE_URL=http://<your-host-ip>:8080
```

Use this especially when testing on a physical device.

## Demo Data

QR tokens:

- `qr_demo_1` — resolves to an existing user; often paired with mock API on **8080** (Docker) or **8082** (Python `PORT=8082` above).
- `qr_demo_2`
- `qr_demo_3` — **no existing user** in the mock data (use to exercise “unknown / not registered” behavior after scan).

Credentials:

- `u_1001` + `unixi123`
- `u_1002` + `password`

## Expected Flow

1. Scan QR token.
2. App resolves QR and receives user details.
3. App shows authentication screen with user email.
4. User enters password.
5. On success -> success screen -> main app tabs.
6. On failure -> error screen with retry options.

## QR Payload Formats

The scanner supports multiple QR payload styles:

- Plain token: `qr_demo_1`
- JSON payload:
  - `{"qr_token":"qr_demo_1","api_base_url":"http://10.0.2.2:8080","app_id":"demo-app"}`
- URL payload:
  - `https://api.example.com/connect?qr_token=qr_demo_1&app_id=demo-app`

If `api_base_url` (or URL origin) is provided in the QR, the app uses it as the backend target for both `/qr/resolve` and `/auth/validate`.
