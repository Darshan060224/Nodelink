import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useReducer, useEffect } from 'react';

import log from '../utils/logger';
import { secureStorage } from '../utils/secure-storage';

const AuthContext = createContext({
  username: null,
  isLoading: false,
  signIn: (username) => Promise.resolve({ success: false }),
  signOut: () => {},
});

// Simplified reducer that only handles username
const authReducer = (prevState, action) => {
  console.log('🔄 Reducer called:', action.type, 'username:', action.username);
  
  switch (action.type) {
    case 'RESTORE_USER':
      // Don't update if username is the same to prevent loops
      if (prevState.username === action.username) {
        console.log('⏭️ SKIPPING - Username unchanged');
        return prevState;
      }
      return {
        ...prevState,
        username: action.username,
        isLoading: false,
      };
    case 'SIGN_IN':
      // Don't update if username is the same to prevent loops
      if (prevState.username === action.username) {
        console.log('⏭️ SKIPPING - Already signed in with same username');
        return prevState;
      }
      return {
        ...prevState,
        isSignout: false,
        username: action.username,
      };
    case 'SIGN_OUT':
      return {
        ...prevState,
        isSignout: true,
        username: null,
      };
    default:
      return prevState;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    isLoading: false, // No loading - start immediately
    isSignout: false,
    username: null, // Always start with no username
  });
  
  const isSigningInRef = React.useRef(false);
  const hasBootstrappedRef = React.useRef(false);

  // NO AUTO-RESTORE - User must login every time
  useEffect(() => {
    console.log('🚫 Auto-restore DISABLED - User must login');
  }, []);

  // Sign in function
  const signIn = React.useCallback(async (username = 'DefaultUser') => {
    console.log('🔵 signIn called with:', username);
    
    // Prevent multiple calls
    if (isSigningInRef.current) {
      console.log('⏭️ Already signing in, skipping');
      return { success: false };
    }
    
    isSigningInRef.current = true;
    
    try {
      const name = (username && username.trim()) || 'DefaultUser';
      console.log('💾 Saving username to storage:', name);

      // Save to AsyncStorage
      await AsyncStorage.setItem('username', name);
      await secureStorage.setItem('accessToken', `token-${name}`, {});
      
      console.log('✅ Dispatching SIGN_IN for:', name);
      dispatch({
        type: 'SIGN_IN',
        username: name,
      });
      
      console.log('✅ Sign-in complete');
      
      // Reset guard after delay
      setTimeout(() => {
        isSigningInRef.current = false;
        console.log('🔓 Guard released');
      }, 2000);
      
      return { success: true };
    } catch (error) {
      console.error('❌ signIn error:', error);
      isSigningInRef.current = false;
      return { success: false, error: error.message };
    }
  }, []);

  // Sign out function
  const signOut = React.useCallback(async () => {
    try {
      console.log('🚪 Signing out...');
      await AsyncStorage.removeItem('username');
      await AsyncStorage.removeItem('accessToken');
      console.log('✅ User signed out');

      dispatch({
        type: 'SIGN_OUT',
      });
    } catch (error) {
      console.error('❌ Sign out error:', error);
    }
  }, []);

  // Memoize context value - only recreate when username changes
  const contextValue = React.useMemo(
    () => {
      console.log('📦 Context value updated - username:', state.username);
      return {
        username: state.username,
        isLoading: state.isLoading,
        signIn,
        signOut,
      };
    },
    [state.username, state.isLoading, signIn, signOut]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
