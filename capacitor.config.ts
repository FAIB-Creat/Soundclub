interface SoundwayCapacitorConfig {
  appId: string;
  appName: string;
  version: string;
  webDir: string;
  bundledWebRuntime: boolean;
  server: {
    androidScheme: string;
  };
}

const config: SoundwayCapacitorConfig = {
  appId: 'com.sounway.app',
  appName: 'Soundway',
  version: '4.6.6',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
};

export default config;
