import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.aerocab.driver',
  appName: 'AeroRider',
  webDir: 'dist',
  server: { androidScheme: 'https' },
};

export default config;
