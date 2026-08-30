import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.logbookprime.app',
  appName: 'Logbook Prime',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  android: { allowMixedContent: false },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#FF6B35',
      sound: 'beep.wav'
    },
    SplashScreen: {
      launchShowDuration: 400,
      backgroundColor: '#0E0D0B',
      showSpinner: false
    }
  }
};

export default config;
