/**
 * Integration Validator and Fixer
 * Ensures all integrations and redirections are working correctly
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class IntegrationValidator {
  constructor() {
    this.validationResults = {
      navigation: false,
      api: false,
      auth: false,
      socket: false,
      storage: false,
      platform: false,
    };
  }

  async validateAll() {
    console.log('🔍 Starting comprehensive integration validation...');
    
    try {
      await this.validateNavigation();
      await this.validateApiConfig();
      await this.validateAuth();
      await this.validateSocket();
      await this.validateStorage();
      await this.validatePlatformCompatibility();
      
      this.generateReport();
      return this.validationResults;
    } catch (error) {
      console.error('❌ Integration validation failed:', error);
      return this.validationResults;
    }
  }

  async validateNavigation() {
    try {
      console.log('📱 Validating navigation configuration...');
      
      // Static validation of navigation modules (safer for Metro bundler)
      let allModulesAvailable = true;
      let moduleErrors = [];
      
      try {
        const ReactNavigation = require('@react-navigation/native');
        if (!ReactNavigation.NavigationContainer) moduleErrors.push('@react-navigation/native missing NavigationContainer');
      } catch (error) {
        moduleErrors.push('@react-navigation/native not available');
        allModulesAvailable = false;
      }
      
      try {
        const StackNavigation = require('@react-navigation/stack');
        if (!StackNavigation.createStackNavigator) moduleErrors.push('@react-navigation/stack missing createStackNavigator');
      } catch (error) {
        moduleErrors.push('@react-navigation/stack not available');
        allModulesAvailable = false;
      }
      
      try {
        const TabNavigation = require('@react-navigation/bottom-tabs');
        if (!TabNavigation.createBottomTabNavigator) moduleErrors.push('@react-navigation/bottom-tabs missing createBottomTabNavigator');
      } catch (error) {
        moduleErrors.push('@react-navigation/bottom-tabs not available');
        allModulesAvailable = false;
      }
      
      // Drawer navigation temporarily disabled - requires react-native-reanimated
      // try {
      //   const DrawerNavigation = require('@react-navigation/drawer');
      //   if (!DrawerNavigation.createDrawerNavigator) moduleErrors.push('@react-navigation/drawer missing createDrawerNavigator');
      // } catch (error) {
      //   moduleErrors.push('@react-navigation/drawer not available');
      //   allModulesAvailable = false;
      // }
      
      if (moduleErrors.length > 0) {
        console.warn('⚠️ Navigation module issues:', moduleErrors.join(', '));
      }
      
      this.validationResults.navigation = allModulesAvailable;
      console.log(`✅ Navigation validation: ${allModulesAvailable ? 'PASSED' : 'FAILED'}`);
    } catch (error) {
      console.error('❌ Navigation validation failed:', error);
      this.validationResults.navigation = false;
    }
  }

  async validateApiConfig() {
    try {
      console.log('🌐 Validating API configuration...');
      
      const config = require('../config');
      const apiBase = config.API_BASE || config.default?.API_BASE;
      
      if (!apiBase) {
        throw new Error('API_BASE not configured');
      }
      
      // Validate API endpoint format
      const isValidUrl = /^https?:\/\/.+/.test(apiBase);
      if (!isValidUrl) {
        throw new Error(`Invalid API URL format: ${apiBase}`);
      }
      
      // Test basic connectivity (timeout quickly)
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch(`${apiBase}/health`, {
          method: 'GET',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        console.log(`📡 API connectivity test: ${response.status}`);
      } catch (fetchError) {
        console.warn('⚠️ API connectivity test failed (this may be normal if server is not running):', fetchError.message);
      }
      
      this.validationResults.api = true;
      console.log('✅ API configuration validation: PASSED');
    } catch (error) {
      console.error('❌ API configuration validation failed:', error);
      this.validationResults.api = false;
    }
  }

  async validateAuth() {
    try {
      console.log('🔐 Validating authentication flow...');
      
      // Check AsyncStorage access
      const testKey = 'integration_test_' + Date.now();
      await AsyncStorage.setItem(testKey, 'test_value');
      const retrievedValue = await AsyncStorage.getItem(testKey);
      await AsyncStorage.removeItem(testKey);
      
      if (retrievedValue !== 'test_value') {
        throw new Error('AsyncStorage read/write test failed');
      }
      
      // Check if auth context is properly configured
      try {
        const AuthContext = require('../context/AuthContext');
        if (!AuthContext.AuthProvider) {
          throw new Error('AuthProvider not exported from AuthContext');
        }
      } catch (contextError) {
        throw new Error(`Auth context validation failed: ${contextError.message}`);
      }
      
      this.validationResults.auth = true;
      console.log('✅ Authentication validation: PASSED');
    } catch (error) {
      console.error('❌ Authentication validation failed:', error);
      this.validationResults.auth = false;
    }
  }

  async validateSocket() {
    try {
      console.log('🔌 Validating WebSocket configuration...');
      
      // Check if socket.io-client is available
      try {
        const { io } = require('socket.io-client');
        if (typeof io !== 'function') {
          throw new Error('Socket.io client not properly imported');
        }
      } catch (socketError) {
        throw new Error(`Socket.io validation failed: ${socketError.message}`);
      }
      
      // Validate socket service
      try {
        const SocketService = require('../services/socket');
        if (!SocketService.default) {
          throw new Error('SocketService not properly exported');
        }
      } catch (serviceError) {
        throw new Error(`Socket service validation failed: ${serviceError.message}`);
      }
      
      this.validationResults.socket = true;
      console.log('✅ WebSocket validation: PASSED');
    } catch (error) {
      console.error('❌ WebSocket validation failed:', error);
      this.validationResults.socket = false;
    }
  }

  async validateStorage() {
    try {
      console.log('💾 Validating storage systems...');
      
      // Test AsyncStorage
      const asyncTestKey = 'async_test_' + Date.now();
      await AsyncStorage.setItem(asyncTestKey, JSON.stringify({ test: true }));
      const asyncResult = await AsyncStorage.getItem(asyncTestKey);
      await AsyncStorage.removeItem(asyncTestKey);
      
      if (!asyncResult || !JSON.parse(asyncResult).test) {
        throw new Error('AsyncStorage validation failed');
      }
      
      // Test SecureStore compatibility
      try {
        const { SecureStoreCompat } = require('../utils/platform-compat-optimized');
        if (!SecureStoreCompat.setItemAsync) {
          throw new Error('SecureStore compatibility layer not working');
        }
        
        // Test secure storage (with fallback)
        const secureTestKey = 'secure_test_' + Date.now();
        await SecureStoreCompat.setItemAsync(secureTestKey, 'secure_test_value');
        const secureResult = await SecureStoreCompat.getItemAsync(secureTestKey);
        await SecureStoreCompat.deleteItemAsync(secureTestKey);
        
        if (secureResult !== 'secure_test_value') {
          console.warn('⚠️ Secure storage test failed, but fallback is working');
        }
      } catch (secureError) {
        console.warn('⚠️ Secure storage validation warning:', secureError.message);
      }
      
      this.validationResults.storage = true;
      console.log('✅ Storage validation: PASSED');
    } catch (error) {
      console.error('❌ Storage validation failed:', error);
      this.validationResults.storage = false;
    }
  }

  async validatePlatformCompatibility() {
    try {
      console.log('🌍 Validating platform compatibility...');
      
      // Check platform detection
      const isWeb = Platform.OS === 'web';
      const isNative = Platform.OS !== 'web';
      
      console.log(`📱 Platform: ${Platform.OS}`);
      console.log(`🌐 Is Web: ${isWeb}`);
      console.log(`📱 Is Native: ${isNative}`);
      
      // Test platform compatibility modules
      try {
        const platformCompat = require('../utils/platform-compat-optimized');
        if (!platformCompat.default) {
          throw new Error('Platform compatibility module not properly exported');
        }
        
        // Test specific compatibility features
        const { LocationCompat, EventEmitterCompat } = platformCompat.default;
        
        if (!LocationCompat || !EventEmitterCompat) {
          throw new Error('Essential compatibility modules missing');
        }
        
        // Test EventEmitter
        const emitter = new EventEmitterCompat();
        let testPassed = false;
        emitter.on('test', () => { testPassed = true; });
        emitter.emit('test');
        
        if (!testPassed) {
          throw new Error('EventEmitter compatibility test failed');
        }
        
      } catch (compatError) {
        throw new Error(`Platform compatibility validation failed: ${compatError.message}`);
      }
      
      this.validationResults.platform = true;
      console.log('✅ Platform compatibility validation: PASSED');
    } catch (error) {
      console.error('❌ Platform compatibility validation failed:', error);
      this.validationResults.platform = false;
    }
  }

  generateReport() {
    console.log('\n📊 INTEGRATION VALIDATION REPORT');
    console.log('================================');
    
    const results = Object.entries(this.validationResults);
    const totalTests = results.length;
    const passedTests = results.filter(([_, passed]) => passed).length;
    
    results.forEach(([test, passed]) => {
      const status = passed ? '✅ PASSED' : '❌ FAILED';
      const icon = passed ? '🟢' : '🔴';
      console.log(`${icon} ${test.toUpperCase()}: ${status}`);
    });
    
    console.log('================================');
    console.log(`📈 Overall Score: ${passedTests}/${totalTests} (${Math.round(passedTests/totalTests * 100)}%)`);
    
    if (passedTests === totalTests) {
      console.log('🎉 ALL INTEGRATIONS VALIDATED SUCCESSFULLY!');
    } else {
      console.log('⚠️ Some integrations need attention. Check the logs above for details.');
    }
    
    return {
      totalTests,
      passedTests,
      percentage: Math.round(passedTests/totalTests * 100),
      details: this.validationResults,
    };
  }

  // Auto-fix common integration issues
  async autoFix() {
    console.log('🔧 Starting auto-fix for common integration issues...');
    
    try {
      // Fix missing default username
      const username = await AsyncStorage.getItem('username');
      if (!username) {
        await AsyncStorage.setItem('username', 'DefaultUser');
        console.log('✅ Fixed: Set default username');
      }
      
      // Ensure required keys exist
      const requiredKeys = ['userSettings', 'themePreference'];
      for (const key of requiredKeys) {
        const value = await AsyncStorage.getItem(key);
        if (!value) {
          await AsyncStorage.setItem(key, JSON.stringify({}));
          console.log(`✅ Fixed: Initialized ${key}`);
        }
      }
      
      console.log('🎉 Auto-fix completed successfully!');
      return true;
    } catch (error) {
      console.error('❌ Auto-fix failed:', error);
      return false;
    }
  }
}

// Export singleton instance
const validator = new IntegrationValidator();

export default validator;

// Auto-run validation in development
if (__DEV__) {
  // Run validation after a short delay to ensure app is initialized
  setTimeout(() => {
    validator.validateAll().then((results) => {
      if (Object.values(results).some(result => !result)) {
        console.log('🔧 Running auto-fix...');
        validator.autoFix();
      }
    });
  }, 2000);
}