/**
 * Web-specific entry point for the NodeLink app
 * Handles compatibility with web platform
 */

// Import standard React and React Native components
import { registerRootComponent } from 'expo';

// Import our main App component
import App from './App';

// Register the root component
registerRootComponent(App);