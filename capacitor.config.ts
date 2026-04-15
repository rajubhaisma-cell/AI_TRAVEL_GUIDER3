import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'First',
  webDir: 'www',
  server: {
    androidScheme: 'http'  // ← ADD THIS
  }
};

export default config;