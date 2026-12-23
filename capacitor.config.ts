import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.brilink.treasury',
  appName: 'Trezva',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
