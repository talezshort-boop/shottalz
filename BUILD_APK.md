# Building APK for Short Talex

This guide will help you build an APK file for your Android app.

## Prerequisites

1. **Expo Account**: You need a free Expo account
2. **EAS CLI**: Install the EAS CLI tool

## Step-by-Step Instructions

### 1. Install EAS CLI

Open your terminal in the project directory and run:

```bash
npm install -g eas-cli
```

### 2. Login to Expo

```bash
eas login
```

If you don't have an account, create one at https://expo.dev/signup

### 3. Configure EAS (First time only)

```bash
eas build:configure
```

This will create/update the `eas.json` file (already created for you).

### 4. Build APK

You have two options:

#### Option A: Preview/Development APK (Recommended for testing)
```bash
npm run build:android
```
or
```bash
eas build --platform android --profile preview
```

#### Option B: Production APK
```bash
npm run build:android:prod
```
or
```bash
eas build --platform android --profile production
```

### 5. Wait for Build

- The build will be processed in the cloud (takes 10-20 minutes)
- You'll get a URL to track the build progress
- Once complete, you'll receive a download link for your APK

### 6. Download APK

- Visit the build URL provided
- Download the APK file
- Install it on your Android device

## Alternative: Local Build (Advanced)

If you want to build locally instead of using cloud builds:

1. Install Android Studio and set up Android SDK
2. Run: `npx expo prebuild`
3. Run: `cd android && ./gradlew assembleRelease`
4. APK will be in `android/app/build/outputs/apk/release/`

## Notes

- **Preview profile**: Builds APK for testing (faster, no signing)
- **Production profile**: Builds signed APK ready for Play Store
- First build may take longer
- You need internet connection for cloud builds

## Troubleshooting

- If build fails, check the build logs on expo.dev
- Make sure all dependencies are installed: `npm install`
- Ensure your `app.json` has correct package name and version
