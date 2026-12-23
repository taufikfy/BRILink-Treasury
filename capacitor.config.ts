import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.trezva.app',
  appName: 'Trezva',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
