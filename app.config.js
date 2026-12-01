// Settings for building the apps. app.json holds the basics; this adds what the live
// iPhone and Android apps need on top. A build is "live" when EXPO_PUBLIC_API_URL is set.
//
// APP_BUNDLE_ID is the app's permanent identity in both stores. It cannot be changed after
// the first upload, so confirm it before then.
module.exports = ({ config }) => {
  const live = !!process.env.EXPO_PUBLIC_API_URL;
  const id = process.env.APP_BUNDLE_ID ?? (live ? 'nz.co.brightdigital.nudge' : config.ios.bundleIdentifier);
  return {
    ...config,
    name: 'Nudge',
    // The word a link starts with when it opens the app directly, e.g. nudge://meet#c=...
    scheme: live ? 'nudge' : config.scheme,
    ios: {
      ...config.ios,
      bundleIdentifier: id,
      infoPlist: {
        ...config.ios.infoPlist,
        NSPhotoLibraryUsageDescription: 'Nudge shows the photos you choose on your profile.',
      },
    },
    android: {
      ...config.android,
      package: id,
      // Only what the app uses. The libraries would otherwise ask for the camera and the
      // microphone, which Nudge has no use for yet. No location and no contacts either.
      permissions: [],
      blockedPermissions: ['android.permission.CAMERA', 'android.permission.RECORD_AUDIO', 'android.permission.WRITE_EXTERNAL_STORAGE', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.SYSTEM_ALERT_WINDOW'],
    },
    plugins: [
      ...config.plugins,
      ['expo-image-picker', { photosPermission: 'Nudge shows the photos you choose on your profile.', cameraPermission: false, microphonePermission: false }],
    ],
  };
};
