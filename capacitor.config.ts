import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.brilink.treasury',
  appName: 'BRILink-Treasury',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
