// NODELINK - Real-Time Chat Application
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';

import { AuthProvider, useAuth } from './app/context/AuthContext';
import { SettingsProvider } from './app/context/SettingsContext';
import { RealTimeProvider } from './app/context/RealTimeContext';
import { ThemeProvider } from './app/theme/ThemeProvider';
import GradientBackground from './app/components/GradientBackground';
import AppStack from './app/navigation/AppStack';
import AuthStack from './app/navigation/AuthStack';
import socketService from './app/services/socket';

// AppContent with WebSocket connection
function AppContent() {
  const { username } = useAuth();
  const isAuthenticated = Boolean(username);
  
  // Connect WebSocket when authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      console.log('🌐 Connecting WebSocket...');
      socketService.connect().then(() => {
        console.log('✅ WebSocket connected');
      }).catch(err => {
        console.error('❌ WebSocket connection failed:', err);
      });
    } else {
      console.log('🔌 Disconnecting WebSocket...');
      socketService.disconnect();
    }
    
    return () => {
      if (!isAuthenticated) {
        socketService.disconnect();
      }
    };
  }, [isAuthenticated]);
  
  // Log auth state changes
  React.useEffect(() => {
    console.log('🎯 AppContent - Auth:', isAuthenticated, '| User:', username || 'none');
  }, [username, isAuthenticated]);
  
  console.log('🎨 Rendering:', isAuthenticated ? '✅ TABS' : '❌ LOGIN', '| user:', username || 'none');

  return (
    <GradientBackground>
      <NavigationContainer>
        {isAuthenticated ? <AppStack /> : <AuthStack />}
      </NavigationContainer>
    </GradientBackground>
  );
}

// Main App with full provider stack
export default function App() {
  console.log('📱 NodeLink Chat App starting...');
  
  return (
    <ThemeProvider>
      <AuthProvider>
        <SettingsProvider>
          <RealTimeProvider>
            <AppContent />
          </RealTimeProvider>
        </SettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
