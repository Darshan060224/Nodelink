/**
 * Animated Input Field Component
 * Text input with floating label and animation effects
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View as RNView,
  TextInput,
  Animated,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import Text from './Text';
import View from './View';

/**
 * Animated input field with floating label
 * @param {object} props - Component props
 * @param {string} props.label - Input label
 * @param {string} props.placeholder - Input placeholder
 * @param {string} props.value - Input value
 * @param {function} props.onChangeText - Change handler
 * @param {boolean} props.secure - Whether input is secure entry
 * @param {string} props.error - Error message
 * @param {node} props.leftIcon - Optional left icon
 * @param {node} props.rightIcon - Optional right icon
 * @param {function} props.rightIconPress - Right icon press handler
 * @param {object} props.style - Additional container styles
 * @param {object} props.inputStyle - Additional input styles
 */
const Input = ({
  label,
  placeholder,
  value,
  onChangeText,
  secure = false,
  error,
  leftIcon,
  rightIcon,
  rightIconPress,
  style,
  inputStyle,
  ...props
}) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(secure);
  const animatedLabelPos = useRef(new Animated.Value(value ? 1 : 0)).current;
  const inputRef = useRef(null);
  
  // Update animation when value or focus changes
  useEffect(() => {
    Animated.timing(animatedLabelPos, {
      toValue: (isFocused || value) ? 1 : 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, animatedLabelPos]);
  
  // Toggle secure text entry
  const toggleSecureEntry = () => {
    setSecureTextEntry(prev => !prev);
  };
  
  // Label animation interpolations
  const labelFontSize = animatedLabelPos.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.fontSize.md, theme.fontSize.xs],
  });
  
  const labelTop = animatedLabelPos.interpolate({
    inputRange: [0, 1],
    outputRange: [16, -10],
  });

  // Handle input focus
  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);
  
  // Handle container press (focus input)
  const handleContainerPress = () => {
    inputRef.current?.focus();
  };

  return (
    <TouchableWithoutFeedback onPress={handleContainerPress}>
      <RNView style={[styles.container, style]}>
        <View
          variant="input"
          radius="md"
          border
          borderColor={error ? 'error' : isFocused ? 'strong' : 'medium'}
          style={[
            styles.inputContainer,
            {
              borderColor: error 
                ? theme.palette.error.main 
                : isFocused 
                  ? theme.accent.primary 
                  : theme.border.medium
            },
          ]}
        >
          {/* Floating label */}
          <Animated.Text
            style={[
              styles.label,
              {
                top: labelTop,
                fontSize: labelFontSize,
                color: error 
                  ? theme.palette.error.main 
                  : isFocused 
                    ? theme.accent.primary 
                    : theme.text.secondary,
                backgroundColor: theme.background.input,
              },
            ]}
          >
            {label}
          </Animated.Text>
          
          {/* Left icon */}
          {leftIcon && <RNView style={styles.leftIcon}>{leftIcon}</RNView>}
          
          {/* Input field */}
          <TextInput
            ref={inputRef}
            style={[
              styles.input,
              {
                color: theme.text.primary,
                paddingLeft: leftIcon ? 40 : 16,
                paddingRight: rightIcon ? 40 : 16,
              },
              inputStyle,
            ]}
            placeholder={isFocused ? placeholder : ''}
            placeholderTextColor={theme.text.hint}
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={secureTextEntry}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />
          
          {/* Right icon (can be used for secure text toggle) */}
          {rightIcon && (
            <TouchableWithoutFeedback onPress={rightIconPress || (secure ? toggleSecureEntry : null)}>
              <RNView style={styles.rightIcon}>{rightIcon}</RNView>
            </TouchableWithoutFeedback>
          )}
        </View>
        
        {/* Error message */}
        {error && (
          <Text
            variant="caption"
            style={{ color: theme.palette.error.main, marginTop: 4 }}
          >
            {error}
          </Text>
        )}
      </RNView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  inputContainer: {
    position: 'relative',
    width: '100%',
    height: 56,
    justifyContent: 'center',
  },
  input: {
    height: '100%',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 8,
    fontSize: 16,
  },
  label: {
    position: 'absolute',
    left: 12,
    paddingHorizontal: 4,
  },
  leftIcon: {
    position: 'absolute',
    left: 12,
    top: 16,
    zIndex: 1,
  },
  rightIcon: {
    position: 'absolute',
    right: 12,
    top: 16,
    zIndex: 1,
  },
});

export default Input;