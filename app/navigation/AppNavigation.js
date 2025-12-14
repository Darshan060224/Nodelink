/**
 * AppNavigation.js
 * Main navigation configuration for the app
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoadingScreen from '../screens/LoadingScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ChatsListScreen from '../screens/ChatsListScreen';
import ContactsScreen from '../screens/ContactsScreen';
import EnhancedChatScreen from '../screens/EnhancedChatScreen';
import ProfileScreen from '../screens/ProfileScreen';

// UI Components
import { View, Text } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';
import { HapticTabBar } from '../components/haptic-tab';

// Stack Navigators
const MainStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const ChatStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Navigator
const AuthNavigator = () => {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

// Chat Navigator (for nested chat screens)
const ChatNavigator = () => {
  return (
    <ChatStack.Navigator>
      <ChatStack.Screen 
        name="ChatsList" 
        component={ChatsListScreen} 
        options={{ headerShown: false }}
      />
      <ChatStack.Screen 
        name="Chat" 
        component={EnhancedChatScreen}
        options={{ headerShown: false }}
      />
    </ChatStack.Navigator>
  );
};

// Tab Navigator
const TabNavigator = () => {
  const { colors, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
      tabBar={props => <HapticTabBar {...props} />}
    >
      <Tab.Screen 
        name="Chats" 
        component={ChatNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Contacts" 
        component={ContactsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Main App Navigator
const AppNavigation = () => {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Loading" component={LoadingScreen} />
      <MainStack.Screen name="Auth" component={AuthNavigator} />
      <MainStack.Screen name="Main" component={TabNavigator} />
    </MainStack.Navigator>
  );
};

export default AppNavigation;