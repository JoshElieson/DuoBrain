# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

Build all DuoBrain UI and logic with future Expo Web support in mind.

Do not use native-only APIs unless absolutely necessary. Keep core logic, data models, services, and state platform-agnostic. Use React Native components and Expo-compatible libraries where possible. Avoid hardcoding phone-only assumptions into business logic.

When designing screens, make layouts responsive enough to eventually support:
- iPhone
- Android phones
- tablets
- browser/mobile web
- desktop web

Do not implement the web app yet unless asked. But structure components so that a future web version can reuse the same screens, types, puzzle logic, auth logic, chat logic, and backend services.

If a feature requires platform-specific code, isolate it behind a service or adapter layer.
