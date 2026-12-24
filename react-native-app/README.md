# React Native App - OpenLingo Mobile

This directory contains the React Native port of OpenLingo for iOS and Android platforms.

## Project Structure

```
react-native-app/
├── src/
│   ├── app/                    # App entry and navigation
│   │   ├── App.tsx             # Root component
│   │   └── navigation/         # React Navigation setup
│   ├── components/             # Reusable UI components
│   │   ├── common/             # Generic components
│   │   ├── lesson/             # Lesson-related components
│   │   └── ui/                 # Base UI primitives
│   ├── features/               # Feature modules
│   │   ├── auth/               # Authentication
│   │   ├── courses/            # Course browsing
│   │   ├── learn/              # Learning flow
│   │   ├── lesson/             # Lesson execution
│   │   └── profile/            # User profile
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Core utilities
│   │   ├── api/                # API client
│   │   ├── storage/            # Async storage helpers
│   │   └── fsrs/               # FSRS algorithm
│   ├── stores/                 # Zustand stores
│   ├── theme/                  # Theming and styles
│   └── types/                  # TypeScript types
├── android/                    # Android native code
├── ios/                        # iOS native code
├── app.json                    # Expo config
├── package.json                # Dependencies
└── tsconfig.json               # TypeScript config
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- For iOS: macOS with Xcode 14+
- For Android: Android Studio with SDK 33+
- Expo CLI (recommended)

### Installation

```bash
cd react-native-app
npm install
cp .env.example .env
```

Point `EXPO_PUBLIC_API_URL` at a running OpenLingo server. The app signs in
with `POST /api/v1/auth/login` and `POST /api/v1/auth/register`, then sends
`Authorization: Bearer <token>` on later requests.

The API server must have email/password auth enabled (`AUTH_MODE=password`,
`AUTH_MODE=replit`, or development `AUTH_MODE=local`). After pulling schema
changes, run `npm run db:push` from the repo root so `users.password_hash`
exists.

### Running the App

```bash
# Start Expo development server
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android
```

## Architecture

This app follows a similar architecture to the Flutter port:

- **Clean Architecture** with feature-based organization
- **Zustand** for state management
- **React Query** for server state
- **React Navigation** for routing
- **NativeWind** (Tailwind CSS) for styling

## Key Features

- 📱 Cross-platform (iOS & Android)
- 🔄 Offline-first with sync
- 🎯 FSRS spaced repetition
- 🎮 Gamification (XP, streaks, hearts)
- 🔐 Secure authentication
- 🌐 Multi-language support

## Technology Stack

| Category | Library |
|----------|---------|
| Framework | React Native + Expo |
| State | Zustand + React Query |
| Navigation | React Navigation |
| Styling | NativeWind (Tailwind) |
| Storage | MMKV |
| HTTP | Axios |
| Forms | React Hook Form |
| Animation | Reanimated |

## Development

### Code Style

- ESLint + Prettier for linting
- TypeScript strict mode
- Path aliases configured

### Testing

```bash
npm test           # Run tests
npm run test:e2e   # End-to-end tests
```

## License

AGPL-3.0 - See [LICENSE](../LICENSE) for details.
