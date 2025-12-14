/**
 * SettingsScreen.js
 * Settings screen with user preferences, appearance and theme customization
 */

import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
  Modal,
  Pressable,
  ColorSchemeName,
  Image,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { ColorPicker } from 'react-native-color-picker';
import { useTheme } from '../theme/ThemeProvider';
import { useSettings } from '../context/SettingsContext';

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();
  const {
    username,
    updateUsername,
    notifications,
    toggleNotifications,
    appLayout,
    changeAppLayout,
    themeType,
    themeOptions,
    changeThemeType,
    updateThemeOptions,
    resetSettings,
  } = useSettings();

  // Local state
  const [usernameText, setUsernameText] = useState(username);
  const [isSaving, setIsSaving] = useState(false);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(themeType);
  const [showPreview, setShowPreview] = useState(false);

  // Username update handler
  const handleUsernameUpdate = async () => {
    if (usernameText.trim() === username) return;

    setIsSaving(true);
    const result = await updateUsername(usernameText.trim());
    setIsSaving(false);

    if (result.success) {
      Alert.alert('Success', 'Username updated successfully');
    } else {
      Alert.alert('Error', result.error || 'Failed to update username');
      setUsernameText(username);
    }
  };

  // Layout change handler
  const handleLayoutChange = async (layout) => {
    const success = await changeAppLayout(layout);
    if (!success) {
      Alert.alert('Error', 'Failed to change layout');
    }
  };

  // Theme type change handler
  const handleThemeTypeChange = async (type) => {
    setSelectedTheme(type);
    const success = await changeThemeType(type);
    if (!success) {
      Alert.alert('Error', 'Failed to change theme');
      setSelectedTheme(themeType);
    }
  };

  // Bubble intensity change handler
  const handleBubbleIntensityChange = async (value) => {
    const newOptions = {
      ...themeOptions,
      bubbles: {
        ...themeOptions.bubbles,
        intensity: value,
      },
    };
    
    const success = await updateThemeOptions(newOptions);
    if (!success) {
      Alert.alert('Error', 'Failed to update bubble intensity');
    }
  };

  // Heart color change handler
  const handleHeartColorChange = async (color) => {
    const newOptions = {
      ...themeOptions,
      hearts: {
        ...themeOptions.hearts,
        color,
      },
    };
    
    const success = await updateThemeOptions(newOptions);
    if (success) {
      setColorPickerVisible(false);
    } else {
      Alert.alert('Error', 'Failed to update heart color');
    }
  };

  // Multi-color toggle handler
  const handleMultiColorToggle = async (value) => {
    const newOptions = {
      ...themeOptions,
      hearts: {
        ...themeOptions.hearts,
        multiColor: value,
      },
    };
    
    const success = await updateThemeOptions(newOptions);
    if (!success) {
      Alert.alert('Error', 'Failed to update multi-color setting');
    }
  };

  // Heart effect toggle for alphabet theme
  const handleHeartEffectToggle = async (value) => {
    const newOptions = {
      ...themeOptions,
      alphabet: {
        ...themeOptions.alphabet,
        useHearts: value,
      },
    };
    
    const success = await updateThemeOptions(newOptions);
    if (!success) {
      Alert.alert('Error', 'Failed to update heart effect setting');
    }
  };

  // Reset settings handler
  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            const success = await resetSettings();
            if (success) {
              Alert.alert('Success', 'Settings have been reset to default');
              setUsernameText(username);
              setSelectedTheme('default');
            } else {
              Alert.alert('Error', 'Failed to reset settings');
            }
          },
        },
      ]
    );
  };

  // Color theme for styles
  const colors = isDarkMode ? theme.darkColors : theme.colors;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* User Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            User Settings
          </Text>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: colors.text }]}>Username</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.background, color: colors.text },
              ]}
              value={usernameText}
              onChangeText={setUsernameText}
              placeholder="Enter username"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleUsernameUpdate}
              disabled={isSaving || usernameText.trim() === username}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* App Preferences Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            App Preferences
          </Text>

          <View style={styles.preferenceRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Notifications
            </Text>
            <Switch
              value={notifications}
              onValueChange={toggleNotifications}
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={'#f4f3f4'}
            />
          </View>
          
          <View style={styles.divider} />

          <Text style={[styles.subSectionTitle, { color: colors.text }]}>
            Layout Style
          </Text>
          
          <View style={styles.layoutOptions}>
            <TouchableOpacity
              style={[
                styles.layoutOption,
                appLayout === 'list' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleLayoutChange('list')}
            >
              <Ionicons
                name="list"
                size={24}
                color={appLayout === 'list' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.layoutText,
                  { color: colors.text },
                  appLayout === 'list' && { color: colors.primary },
                ]}
              >
                List
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.layoutOption,
                appLayout === 'grid' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleLayoutChange('grid')}
            >
              <Ionicons
                name="grid"
                size={24}
                color={appLayout === 'grid' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.layoutText,
                  { color: colors.text },
                  appLayout === 'grid' && { color: colors.primary },
                ]}
              >
                Grid
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.layoutOption,
                appLayout === 'compact' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleLayoutChange('compact')}
            >
              <Ionicons
                name="contract"
                size={24}
                color={appLayout === 'compact' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.layoutText,
                  { color: colors.text },
                  appLayout === 'compact' && { color: colors.primary },
                ]}
              >
                Compact
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Theme Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Theme & Animation
          </Text>

          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[
                styles.themeOption,
                selectedTheme === 'default' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleThemeTypeChange('default')}
            >
              <Ionicons
                name="color-palette"
                size={24}
                color={selectedTheme === 'default' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.themeText,
                  { color: colors.text },
                  selectedTheme === 'default' && { color: colors.primary },
                ]}
              >
                Default
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeOption,
                selectedTheme === 'bubble' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleThemeTypeChange('bubble')}
            >
              <Ionicons
                name="ellipse"
                size={24}
                color={selectedTheme === 'bubble' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.themeText,
                  { color: colors.text },
                  selectedTheme === 'bubble' && { color: colors.primary },
                ]}
              >
                Bubbles
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeOption,
                selectedTheme === 'heart' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleThemeTypeChange('heart')}
            >
              <Ionicons
                name="heart"
                size={24}
                color={selectedTheme === 'heart' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.themeText,
                  { color: colors.text },
                  selectedTheme === 'heart' && { color: colors.primary },
                ]}
              >
                Hearts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeOption,
                selectedTheme === 'alphabet' && {
                  borderColor: colors.primary,
                  backgroundColor: `${colors.primary}30`,
                },
              ]}
              onPress={() => handleThemeTypeChange('alphabet')}
            >
              <Ionicons
                name="text"
                size={24}
                color={selectedTheme === 'alphabet' ? colors.primary : colors.text}
              />
              <Text
                style={[
                  styles.themeText,
                  { color: colors.text },
                  selectedTheme === 'alphabet' && { color: colors.primary },
                ]}
              >
                Alphabet
              </Text>
            </TouchableOpacity>
          </View>

          {/* Theme-specific settings */}
          {selectedTheme === 'bubble' && (
            <View style={styles.themeSettings}>
              <Text style={[styles.subSectionTitle, { color: colors.text }]}>
                Bubble Settings
              </Text>
              <Text style={[styles.label, { color: colors.text }]}>
                Bubble Intensity: {Math.round(themeOptions.bubbles.intensity)}
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={themeOptions.bubbles.intensity}
                onValueChange={handleBubbleIntensityChange}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor="#000000"
                thumbTintColor={colors.primary}
              />
            </View>
          )}

          {selectedTheme === 'heart' && (
            <View style={styles.themeSettings}>
              <Text style={[styles.subSectionTitle, { color: colors.text }]}>
                Heart Settings
              </Text>

              <View style={styles.preferenceRow}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Multi-color Hearts
                </Text>
                <Switch
                  value={themeOptions.hearts.multiColor}
                  onValueChange={handleMultiColorToggle}
                  trackColor={{ false: '#767577', true: colors.primary }}
                  thumbColor={'#f4f3f4'}
                />
              </View>

              {!themeOptions.hearts.multiColor && (
                <View style={styles.colorPickerRow}>
                  <Text style={[styles.label, { color: colors.text }]}>
                    Heart Color
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.colorPreview,
                      { backgroundColor: themeOptions.hearts.color },
                    ]}
                    onPress={() => setColorPickerVisible(true)}
                  />
                </View>
              )}
            </View>
          )}

          {selectedTheme === 'alphabet' && (
            <View style={styles.themeSettings}>
              <Text style={[styles.subSectionTitle, { color: colors.text }]}>
                Alphabet Settings
              </Text>

              <View style={styles.preferenceRow}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Use Heart Floating Effect
                </Text>
                <Switch
                  value={themeOptions.alphabet.useHearts}
                  onValueChange={handleHeartEffectToggle}
                  trackColor={{ false: '#767577', true: colors.primary }}
                  thumbColor={'#f4f3f4'}
                />
              </View>

              <Text style={[styles.note, { color: colors.text }]}>
                Letters from your username will float on the screen.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.previewButton}
            onPress={() => setShowPreview(!showPreview)}
          >
            <Text style={styles.previewButtonText}>
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Reset Button */}
        <TouchableOpacity
          style={[styles.resetButton, { backgroundColor: colors.danger }]}
          onPress={handleResetSettings}
        >
          <Text style={styles.resetButtonText}>Reset All Settings</Text>
        </TouchableOpacity>

        {/* Version info */}
        <Text style={[styles.versionText, { color: colors.placeholder }]}>
          NodeLink v1.0.0
        </Text>
      </ScrollView>

      {/* Color Picker Modal */}
      <Modal
        visible={colorPickerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setColorPickerVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Choose Heart Color
            </Text>
            <ColorPicker
              onColorSelected={handleHeartColorChange}
              style={{ flex: 1 }}
              defaultColor={themeOptions.hearts.color}
            />
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: colors.danger }]}
              onPress={() => setColorPickerVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Preview Indicator */}
      {showPreview && (
        <View style={styles.previewIndicator}>
          <Text style={styles.previewIndicatorText}>Theme Preview Mode</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 10,
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  section: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 10,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    height: 45,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  saveButton: {
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 15,
  },
  layoutOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  layoutOption: {
    width: '30%',
    height: 80,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  layoutText: {
    marginTop: 8,
    fontSize: 14,
  },
  themeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  themeOption: {
    width: '48%',
    height: 80,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    marginBottom: 10,
  },
  themeText: {
    marginTop: 8,
    fontSize: 14,
  },
  themeSettings: {
    marginTop: 10,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  colorPickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  colorPreview: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  note: {
    fontStyle: 'italic',
    fontSize: 12,
    marginTop: 5,
  },
  previewButton: {
    marginTop: 15,
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  previewButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  resetButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    marginBottom: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    height: 400,
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  cancelButton: {
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  previewIndicator: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 20,
    paddingHorizontal: 15,
  },
  previewIndicatorText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default SettingsScreen;