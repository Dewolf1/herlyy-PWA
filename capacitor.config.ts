import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.herlyy.app',
  appName: 'Herlyy',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: ['generativelanguage.googleapis.com']
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com', 'apple.com']
    }
  }
};

export default config;
