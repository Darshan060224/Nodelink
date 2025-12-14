import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const authContext = useAuth();
  const [username, setUsername] = useState('');
  
  console.log('LoginScreen render - authContext.username:', authContext?.username);

  const handleLogin = () => {
    console.log('🔵 BUTTON CLICKED - Starting login...');
    const name = username.trim() || 'TestUser';
    console.log('Will login with:', name);
    
    // Call signIn directly without async/await to see if that helps
    if (authContext && authContext.signIn) {
      authContext.signIn(name).then(result => {
        console.log('Login result:', result);
      }).catch(err => {
        console.error('Login error:', err);
      });
    } else {
      console.error('❌ No signIn function available!');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Simple Login</Text>
        <Text style={styles.subtitle}>Testing - No loops!</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        
        <View style={{ marginTop: 20, padding: 10, backgroundColor: '#f0f0f0' }}>
          <Text style={{ color: '#333', fontSize: 16, fontWeight: 'bold' }}>
            DEBUG INFO:
          </Text>
          <Text style={{ color: '#666' }}>
            Current username: {authContext?.username || 'NONE'}
          </Text>
          <Text style={{ color: '#666' }}>
            isLoading: {authContext?.isLoading ? 'YES' : 'NO'}
          </Text>
          <Text style={{ color: authContext?.username ? 'green' : 'red', fontWeight: 'bold' }}>
            {authContext?.username ? '✅ SHOULD NAVIGATE TO TABS!' : '❌ Not logged in'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  formContainer: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'white',
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#2196F3',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
