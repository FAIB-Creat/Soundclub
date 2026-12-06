interface SounwayCapacitorConfig {
  appId: string;
  appName: string;
  version: string;
  webDir: string;
  bundledWebRuntime: boolean;
  server: {
    androidScheme: string;
  };
}

const config: SounwayCapacitorConfig = {
  appId: 'com.sounway.app',
  appName: 'Sounway',
  version: '4.6.1',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
};

export default config;
