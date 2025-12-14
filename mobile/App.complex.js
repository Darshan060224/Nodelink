import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Platform, AppState } from 'react-native';

import SplashScreen from './app/components/SplashScreen';
import ThemeManager from './app/components/ThemeManager';
import config from './app/config';
import { AuthProvider } from './app/context/AuthContext';
import { SettingsProvider } from './app/context/SettingsContext';
import { ThemeProvider } from './app/theme/ThemeProvider';
import userStore from './app/data/userStore';
import AppStack from './app/navigation/AppStack';
import AuthStack from './app/navigation/AuthStack';
import HomeScreen from './app/screens/HomeScreen';
import LoadingScreen from './app/screens/LoadingScreen';
import log from './app/utils/logger';
import { ErrorBoundary } from './app/components/ErrorBoundary';
import integrationValidator from './app/utils/integration-validator';
import integrationTestRunner from './app/utils/integration-test-runner';
import IntegrationStatusDisplay from './app/components/IntegrationStatusDisplay';

import {
  registerForPushNotifications,
  setupNotificationListeners,
} from './app/utils/notifications';

// Enhanced Sentry initialization with better error handling
let Sentry = null;
const initializeSentry = () => {
  try {
    // Try React Native Sentry first
    Sentry = require('@sentry/react-native');
  } catch (e) {
    try {
      // Fallback to Expo Sentry
      Sentry = require('sentry-expo');
    } catch (err) {
      // Create no-op Sentry for graceful fallback
      Sentry = {
        init: () => {},
        captureException: (error) => console.warn('Sentry not available:', error),
        captureMessage: (message) => console.warn('Sentry not available:', message),
        addBreadcrumb: () => {},
        configureScope: () => {},
      };
    }
  }

  // Initialize Sentry with enhanced configuration
  if (Sentry.init) {
    try {
      Sentry.init({
        dsn: config.SENTRY_DSN || undefined,
        tracesSampleRate: __DEV__ ? 1.0 : 0.1,
        enableNative: Platform.OS !== 'web',
        debug: __DEV__,
        environment: __DEV__ ? 'development' : 'production',
        beforeSend: (event) => {
          // Filter out development errors in production
          if (!__DEV__ && event.exception) {
            const error = event.exception.values?.[0];
            if (error?.type === 'ChunkLoadError' || error?.value?.includes('Loading chunk')) {
              return null; // Don't send chunk loading errors
            }
          }
          return event;
        },
      });
    } catch (error) {
      console.warn('Failed to initialize Sentry:', error);
    }
  }
};

// Initialize Sentry
initializeSentry();

// Initialize user store for development credentials
userStore
  .initializeUserStore()
  .then(() => {
    log.info('User store initialized successfully in App.js');

    // Print out available test users for debugging
    userStore.getAllUsers().then(users => {
      log.info(`Available test users: ${users.length}`);
      users.forEach(user => {
        log.info(`- ${user.username} (${user.email})`);
      });
    });
  })
  .catch(err => {
    log.warn('Failed to initialize user store:', err);
  });

// Temporarily disable integration tests to speed up app loading
// if (__DEV__) {
//   setTimeout(() => {
//     integrationTestRunner.runIntegrationTests().then((results) => {
//       if (!results.allPassed) {
//         console.log('🔧 Running auto-fix for integration issues...');
//         integrationTestRunner.autoFixIntegrations();
//       }
//     });
//   }, 3000); // Wait for app to be fully initialized
// }

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [showSplash, setShowSplash] = useState(false);
  const navigationRef = useRef();

  useEffect(() => {
    checkAuthState();
    setupNotifications();

    // We'll setup notification listeners after the NavigationContainer is mounted
    // and the navigationRef is populated
    const unsubscribe = null;

    // Add safety timeout for splash screen in case animation fails
    const splashTimeout = setTimeout(() => {
      if (showSplash) {
        setShowSplash(false);
      }
    }, 3000);

    // Cleanup function
    return () => {
      unsubscribe && unsubscribe();
      clearTimeout(splashTimeout);
    };
  }, []);

  const checkAuthState = async () => {
    try {
      // Bypass authentication completely - automatically authenticate all users
      console.log('Authentication bypass: Automatically logging in user');
      setIsAuthenticated(true);

      // We'll create a default username if needed
      const username = await AsyncStorage.getItem('username');
      if (!username) {
        // Set a default username
        await AsyncStorage.setItem('username', 'DefaultUser');
        console.log('Set default username: DefaultUser');
      }
    } catch (error) {
      Sentry.captureException(error);
      log.error('Auth state check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupNotifications = async () => {
    try {
      const token = await registerForPushNotifications();
      if (token) {
        await AsyncStorage.setItem('pushToken', token);

        // Here you would typically send this token to your backend
        // sendPushTokenToServer(token);
      }
    } catch (error) {
      Sentry.captureException(error);
      log.error('Notification setup error:', error);
    }
  };

  // Skip splash screen for now to debug
  // if (showSplash) {
  //   return (
  //     <SplashScreen
  //       onFinish={() => {
  //         try {
  //           log.info('SplashScreen animation completed, hiding splash screen');
  //           setShowSplash(false);
  //         } catch (err) {
  //           log.error('Error hiding splash screen:', err);
  //           // Force hide splash after a delay if there's an error
  //           setTimeout(() => {
  //             try {
  //               setShowSplash(false);
  //             } catch (finalError) {
  //               log.error(
  //                 'Final attempt to hide splash screen failed:',
  //                 finalError
  //               );
  //             }
  //           }, 500);
  //         }
  //       }}
  //     />
  //   );
  // }

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <SettingsProvider>
          <NavigationContainer
            ref={navigationRef}
            onReady={() => {
              // Setup notification listeners after navigation is ready
              if (navigationRef.current) {
                setupNotificationListeners(navigationRef.current);
                log.info(
                  'Notification listeners set up successfully with navigation'
                );
              }
            }}
          >
            {/* Theme Manager for animated themes */}
            <ThemeManager />
            
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {/* Main app flow */}
              {isAuthenticated ? (
                <Stack.Screen name="App" component={AppStack} />
              ) : (
                <Stack.Screen name="Auth" component={AuthStack} />
              )}

              {/* Home route for quick landing (optional) */}
              <Stack.Screen name="Home" component={HomeScreen} />
            </Stack.Navigator>
            
            {/* Integration Status Display - Temporarily Disabled */}
            {/* <IntegrationStatusDisplay /> */}
          </NavigationContainer>
        </SettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
