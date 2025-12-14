import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

// Use the new animated login screen with wire-drawing effect
import AnimatedLoginScreen from '../screens/AnimatedLoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

const Stack = createStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#f5f5f5' },
      }}
    >
      <Stack.Screen name="Login" component={AnimatedLoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
