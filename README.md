# LearnFlow (miniLMS) 📚

LearnFlow is a premium, production-grade Mini LMS (Learning Management System) mobile app built with React Native and Expo. It features a minimalist pastel UI, offline support, and advanced list optimizations.

## 🚀 Features

- **Authentication**: Secure login/register with JWT and token refresh logic.
- **Course Catalog**: Searchable and filterable course list powered by `LegendList` for maximum performance.
- **Detail View**: Rich course overview with instructor info and one-tap enrollment.
- **Interactive WebView**: Local-hosted course content viewer with native-to-web bridge for progress tracking.
- **Offline Mode**: View cached courses even without internet connection.
- **Error Tracking**: Complete Sentry integration for real-time unhandled exception monitoring.
- **Smart Notifications**: Milestone achievements and inactivity reminders.
- **Profile Management**: User stats, avatar customization, and app settings.
- **AI Recommendation Engine**: "For You" picks powered securely via the OpenAI SDK (`gpt-4o-mini`).

## 🛠 Tech Stack

- **Framework**: Expo (SDK 54) with Expo Router
- **Language**: TypeScript (Strict Mode)
- **State Management**: Zustand
- **Data Fetching**: Axios + TanStack React Query
- **Styling**: NativeWind v4 (Tailwind CSS)
- **Animations**: Reanimated 2
- **Persistence**: SecureStore + AsyncStorage
- **Telemetry**: Sentry SDK for React Native

## 📂 Architecture

```text
learnflow/
├── app/                  # File-based routing (Expo Router)
│   ├── (auth)/           # Authentication flow
│   ├── (tabs)/           # Main application tabs
│   └── course/           # Course details and viewer
├── src/
│   ├── api/              # Axios client and API services
│   ├── components/       # UI primitives and feature-based components
│   ├── hooks/            # Custom reusable hooks
│   ├── services/         # Storage, Notifications, WebView bridge
│   ├── store/            # Zustand state containers
│   └── types/            # Global TypeScript definitions
│   └── utils/            # Helpers and constants
```

## ⚙️ Prerequisites

Before you start, make sure you have the following installed:
- Node.js (v18.x or above)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For Android: Android Studio and Android SDK (minSdk 24, targetSdk 36)
- For iOS: Xcode (requires macOS)

## 🔧 Installation & Setup

1. **Clone & Install Dependencies**
   ```bash
   git clone <repo-url>
   cd learnflow
   npm install
   ```

2. **Environment Variables**
   The project requires API Keys and environment settings.
   Create a `.env` file from `.env.example` in the root folder:
   ```bash
   cp .env.example .env
   ```
   **Configure your keys in `.env`**:
   ```env
   EXPO_PUBLIC_API_BASE_URL=https://api.freeapi.app
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
   EXPO_PUBLIC_SENTRY_DSN=your_sentry_dsn_here
   ```

3. **Configure Sentry CLI (For Release Builds)**
   If you are building the app for a production release, Sentry requires an authentication token to upload source maps.
   Create an `.env.local` file and add your Auth Token:
   ```env
   SENTRY_AUTH_TOKEN=your_sentry_auth_token_here
   ```

4. **Start Development Server**
   Start the Expo server locally:
   ```bash
   npm start
   ```
   *To run directly on connected emulators:*
   - Android: `npm run android`
   - iOS: `npm run ios`

## 📱 Generating Production Builds

### Android APK Generation
This app supports native builds if you need an APK. You can either use EAS or standard Gradle.

**Using Gradle (Local):**
```bash
cd android
./gradlew assembleRelease
```
*Note: The generated APK will be stored in `android/app/build/outputs/apk/release/app-release.apk`.*

**Using Expo Application Services (EAS):**
```bash
eas build --platform android --profile preview
```

## 🌉 WebView Bridge Protocol

The app uses a bidirectional bridge between Native and WebView:

- **Native → Web**: Injects course data via `postMessage`.
  - Type: `COURSE_DATA`
  - Payload: `{ title, instructor, ... }`
- **Web → Native**: Reports user activity.
  - Type: `PROGRESS_UPDATE`: Value `0.0` - `1.0`
  - Type: `CONTENT_READY`: Hides loading skeleton.
  - Type: `FINISH_COURSE`: Navigates user back.

## 💡 Decisions & Rationale

- **Zustand**: Lightweight alternative to Redux, easier to integrate with persistence.
- **LegendList**: Significant performance increase for large lists compared to FlatList.
- **NativeWind**: Unified styling across platforms using familiar Tailwind utility classes.
- **Strict TypeScript**: Ensures type safety and reduces runtime crashes in production.
