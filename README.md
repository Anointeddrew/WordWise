# WordWise — Expo SDK 54 / Expo Go

Fresh React Native JavaScript starter project.

## Features
- 30 English vocabulary words with meaning, example, synonym and part of speech
- Search by word or meaning
- Text-to-speech pronunciation
- Favourite words
- Mark words as learned
- Multiple-choice quiz
- Progress screen
- No login, backend, API keys, Expo Router or development client

## Install
Extract this ZIP into a **new folder**, open that folder in VS Code, then run:

```bash
npm install
npx expo install --fix
npx expo start --go
```

Scan the QR code using Expo Go. If your Wi-Fi blocks local connections, use `npx expo start --go --tunnel`.

## Versions
Expo SDK 54, React 19.1.0, React Native 0.81.5.

This project uses Expo's standard AppEntry.js entry point and does not include a custom Babel config. The progress counters are kept in app memory in this starter build; they reset when the app process is closed.
