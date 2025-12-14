/**
 * ThemeSelector.js
 * Component for selecting and customizing chat themes and backgrounds
 */

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImagePickerCompat as ImagePicker } from '../../utils/platform-compat';
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ImageBackground,
  Switch,
  ScrollView,
} from 'react-native';

import { useTheme, lightTheme, darkTheme } from '../../theme/ThemeProvider';

import { View, Text, Card } from './index';

// Predefined color schemes
const COLOR_SCHEMES = [
  {
    name: 'Default',
    colors: {
      primary: lightTheme.colors.primary,
      secondary: lightTheme.colors.secondary,
    },
  },
  { name: 'Ocean', colors: { primary: '#0277BD', secondary: '#039BE5' } },
  { name: 'Forest', colors: { primary: '#2E7D32', secondary: '#4CAF50' } },
  { name: 'Sunset', colors: { primary: '#D84315', secondary: '#FF9800' } },
  { name: 'Berry', colors: { primary: '#7B1FA2', secondary: '#9C27B0' } },
  { name: 'Midnight', colors: { primary: '#283593', secondary: '#3949AB' } },
];

// Predefined chat backgrounds
const BACKGROUNDS = [
  { id: 'none', name: 'None', uri: null },
  {
    id: 'pattern1',
    name: 'Dots',
    uri: 'https://source.unsplash.com/random/800x1600/?pattern,dots',
  },
  {
    id: 'pattern2',
    name: 'Gradient',
    uri: 'https://source.unsplash.com/random/800x1600/?gradient',
  },
  {
    id: 'nature1',
    name: 'Nature',
    uri: 'https://source.unsplash.com/random/800x1600/?nature,minimal',
  },
  {
    id: 'abstract1',
    name: 'Abstract',
    uri: 'https://source.unsplash.com/random/800x1600/?abstract,minimal',
  },
];

const STORAGE_KEYS = {
  THEME: '@app_theme_selection',
  BACKGROUND: '@app_chat_background',
  CUSTOM_BACKGROUND: '@app_custom_background',
};

const ThemeSelector = ({ onClose }) => {
  const { colors, spacing, changeColors, isDark, setIsDark } = useTheme();
  const [selectedScheme, setSelectedScheme] = useState(0);
  const [selectedBackground, setSelectedBackground] = useState(0);
  const [customBackground, setCustomBackground] = useState(null);
  const [backgroundOpacity, setBackgroundOpacity] = useState(0.15);
  const [bubbleStyle, setBubbleStyle] = useState('default');
  const [fontStyle, setFontStyle] = useState('default');

  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme) {
        const theme = JSON.parse(savedTheme);
        setSelectedScheme(theme.schemeIndex || 0);
        setBubbleStyle(theme.bubbleStyle || 'default');
        setFontStyle(theme.fontStyle || 'default');
        if (theme.colors) {
          changeColors(theme.colors);
        }
      }

      const savedBg = await AsyncStorage.getItem(STORAGE_KEYS.BACKGROUND);
      if (savedBg) {
        const bg = JSON.parse(savedBg);
        setSelectedBackground(bg.index || 0);
        setBackgroundOpacity(bg.opacity || 0.15);
      }

      const customBg = await AsyncStorage.getItem(
        STORAGE_KEYS.CUSTOM_BACKGROUND
      );
      if (customBg) {
        setCustomBackground(customBg);
      }
    } catch (error) {
      console.error('Error loading theme settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      // Save theme settings
      const themeSettings = {
        schemeIndex: selectedScheme,
        colors: COLOR_SCHEMES[selectedScheme].colors,
        bubbleStyle,
        fontStyle,
      };
      await AsyncStorage.setItem(
        STORAGE_KEYS.THEME,
        JSON.stringify(themeSettings)
      );

      // Save background settings
      const bgSettings = {
        index: selectedBackground,
        opacity: backgroundOpacity,
      };
      await AsyncStorage.setItem(
        STORAGE_KEYS.BACKGROUND,
        JSON.stringify(bgSettings)
      );

      // Save custom background if it exists
      if (customBackground) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.CUSTOM_BACKGROUND,
          customBackground
        );
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.CUSTOM_BACKGROUND);
      }
    } catch (error) {
      console.error('Error saving theme settings:', error);
    }
  };

  const handleSchemeSelect = index => {
    setSelectedScheme(index);
    changeColors(COLOR_SCHEMES[index].colors);
  };

  const handleBackgroundSelect = index => {
    setSelectedBackground(index);
    if (index === 0) setCustomBackground(null);
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [9, 16],
    });

    if (!result.canceled) {
      setCustomBackground(result.assets[0].uri);
      setSelectedBackground(BACKGROUNDS.length); // Custom option
    }
  };

  const handleSave = () => {
    saveSettings();
    if (onClose) onClose();
  };

  const renderColorSchemeItem = ({ item, index }) => {
    const isSelected = selectedScheme === index;

    return (
      <TouchableOpacity
        style={[
          styles.colorScheme,
          {
            borderColor: isSelected ? colors.primary : 'transparent',
            marginRight: spacing.medium,
          },
        ]}
        onPress={() => handleSchemeSelect(index)}
      >
        <View style={styles.colorPreview}>
          <View
            style={[
              styles.colorSwatch,
              { backgroundColor: item.colors.primary },
            ]}
          />
          <View
            style={[
              styles.colorSwatch,
              { backgroundColor: item.colors.secondary },
            ]}
          />
        </View>
        <Text
          style={{
            color: colors.text,
            fontWeight: isSelected ? 'bold' : 'normal',
          }}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderBackgroundItem = ({ item, index }) => {
    const isSelected = selectedBackground === index;
    const isCustom = index === BACKGROUNDS.length && customBackground;

    return (
      <TouchableOpacity
        style={[
          styles.backgroundItem,
          {
            borderColor: isSelected ? colors.primary : 'transparent',
            marginRight: spacing.medium,
          },
        ]}
        onPress={() => handleBackgroundSelect(index)}
      >
        <View style={styles.backgroundPreview}>
          {item.uri ? (
            <ImageBackground
              source={{ uri: item.uri }}
              style={styles.backgroundImage}
              resizeMode="cover"
            />
          ) : isCustom ? (
            <ImageBackground
              source={{ uri: customBackground }}
              style={styles.backgroundImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.backgroundImage,
                { backgroundColor: colors.background },
              ]}
            />
          )}
        </View>
        <Text
          style={{
            color: colors.text,
            fontWeight: isSelected ? 'bold' : 'normal',
          }}
        >
          {isCustom ? 'Custom' : item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderBubbleStyleOption = (style, label) => {
    const isSelected = bubbleStyle === style;

    return (
      <TouchableOpacity
        style={[
          styles.optionButton,
          {
            backgroundColor: isSelected
              ? colors.primary
              : colors.cardBackground,
            marginRight: spacing.medium,
          },
        ]}
        onPress={() => setBubbleStyle(style)}
      >
        <Text
          style={{
            color: isSelected ? colors.onPrimary : colors.text,
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderFontStyleOption = (style, label) => {
    const isSelected = fontStyle === style;

    return (
      <TouchableOpacity
        style={[
          styles.optionButton,
          {
            backgroundColor: isSelected
              ? colors.primary
              : colors.cardBackground,
            marginRight: spacing.medium,
          },
        ]}
        onPress={() => setFontStyle(style)}
      >
        <Text
          style={{
            color: isSelected ? colors.onPrimary : colors.text,
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Card style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Customize Chat</Text>
          <TouchableOpacity onPress={handleSave}>
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Color Scheme Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color Scheme</Text>
          <FlatList
            horizontal
            data={COLOR_SCHEMES}
            renderItem={renderColorSchemeItem}
            keyExtractor={(item, index) => `color-${index}`}
            showsHorizontalScrollIndicator={false}
          />
        </View>

        {/* Dark Mode Toggle */}
        <View style={styles.section}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={setIsDark}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.cardBackground}
            />
          </View>
        </View>

        {/* Chat Background Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chat Background</Text>
          <FlatList
            horizontal
            data={[...BACKGROUNDS, { id: 'custom', name: 'Custom', uri: null }]}
            renderItem={renderBackgroundItem}
            keyExtractor={item => item.id}
            showsHorizontalScrollIndicator={false}
          />

          <TouchableOpacity
            style={[
              styles.customImageButton,
              {
                backgroundColor: colors.cardBackground,
                marginTop: spacing.medium,
              },
            ]}
            onPress={handlePickImage}
          >
            <Ionicons name="image" size={20} color={colors.primary} />
            <Text style={{ color: colors.text, marginLeft: 8 }}>
              Select Custom Background
            </Text>
          </TouchableOpacity>

          {/* Background opacity slider */}
          {(selectedBackground !== 0 || customBackground) && (
            <View style={styles.opacityContainer}>
              <Text style={{ color: colors.textSecondary }}>
                Background Opacity: {Math.round(backgroundOpacity * 100)}%
              </Text>
              {/* Add a slider component here for opacity control */}
            </View>
          )}
        </View>

        {/* Bubble Style Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bubble Style</Text>
          <View style={styles.optionsRow}>
            {renderBubbleStyleOption('default', 'Default')}
            {renderBubbleStyleOption('rounded', 'Rounded')}
            {renderBubbleStyleOption('sharp', 'Sharp')}
            {renderBubbleStyleOption('bubble', 'Bubble')}
          </View>
        </View>

        {/* Font Style Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Font Style</Text>
          <View style={styles.optionsRow}>
            {renderFontStyleOption('default', 'Default')}
            {renderFontStyleOption('compact', 'Compact')}
            {renderFontStyleOption('relaxed', 'Relaxed')}
          </View>
        </View>
      </ScrollView>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  colorScheme: {
    width: 80,
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 8,
    padding: 8,
  },
  colorPreview: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    marginHorizontal: 2,
    borderRadius: 4,
  },
  backgroundItem: {
    width: 100,
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 8,
    padding: 8,
  },
  backgroundPreview: {
    width: 80,
    height: 120,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 4,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  customImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  opacityContainer: {
    marginTop: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    fontSize: 16,
  },
  optionsRow: {
    flexDirection: 'row',
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
});

export default ThemeSelector;
