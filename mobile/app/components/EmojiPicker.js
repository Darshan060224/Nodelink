import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  useColorScheme,
} from 'react-native';

// Emoji categories with some sample emojis (you can expand this list)
const emojiCategories = [
  {
    title: 'Frequently Used',
    data: ['😊', '😂', '❤️', '👍', '🙏', '😭', '🥰', '😘'],
  },
  {
    title: 'Smileys & People',
    data: [
      '😀',
      '😃',
      '😄',
      '😁',
      '😆',
      '😅',
      '😂',
      '🤣',
      '😊',
      '😇',
      '🙂',
      '🙃',
      '😉',
      '😌',
      '😍',
      '🥰',
    ],
  },
  {
    title: 'Animals & Nature',
    data: [
      '🐶',
      '🐱',
      '🐭',
      '🐹',
      '🐰',
      '🦊',
      '🐻',
      '🐼',
      '🐨',
      '🐯',
      '🦁',
      '🐮',
      '🐷',
      '🐸',
    ],
  },
  {
    title: 'Food & Drink',
    data: [
      '🍎',
      '🍐',
      '🍊',
      '🍋',
      '🍌',
      '🍉',
      '🍇',
      '🍓',
      '🍈',
      '🍒',
      '🍑',
      '🥭',
      '🍍',
      '🥥',
    ],
  },
  {
    title: 'Activities',
    data: [
      '⚽️',
      '🏀',
      '🏈',
      '⚾️',
      '🥎',
      '🎾',
      '🏐',
      '🏉',
      '🎱',
      '🏓',
      '🏸',
      '🏒',
      '🏑',
      '🥅',
    ],
  },
];

export default function EmojiPicker({ visible, onClose, onEmojiSelect }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(0);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const filteredEmojis = searchQuery
    ? emojiCategories
        .flatMap(category => category.data)
        .filter(emoji => emoji.includes(searchQuery))
    : emojiCategories[activeCategory].data;

  const handleEmojiPress = useCallback(
    emoji => {
      onEmojiSelect?.(emoji);
      // Update frequently used emojis here if needed
    },
    [onEmojiSelect]
  );

  const renderEmoji = ({ item }) => (
    <TouchableOpacity
      style={styles.emojiButton}
      onPress={() => handleEmojiPress(item)}
    >
      <Text style={styles.emoji}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[
          styles.container,
          isDark ? styles.containerDark : styles.containerLight,
        ]}
      >
        <View style={styles.header}>
          <Text
            style={[styles.title, isDark ? styles.textDark : styles.textLight]}
          >
            Emojis
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text
              style={[
                styles.closeButtonText,
                isDark ? styles.textDark : styles.textLight,
              ]}
            >
              ✕
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={[
              styles.searchInput,
              isDark ? styles.searchInputDark : styles.searchInputLight,
            ]}
            placeholder="Search emojis..."
            placeholderTextColor={isDark ? '#999' : '#666'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {!searchQuery && (
          <FlatList
            horizontal
            data={emojiCategories}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[
                  styles.categoryTab,
                  activeCategory === index && styles.categoryTabActive,
                ]}
                onPress={() => setActiveCategory(index)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isDark ? styles.textDark : styles.textLight,
                  ]}
                >
                  {item.title}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item.title}
            showsHorizontalScrollIndicator={false}
            style={styles.categoryList}
          />
        )}

        <FlatList
          data={filteredEmojis}
          renderItem={renderEmoji}
          keyExtractor={(item, index) => `${item}-${index}`}
          numColumns={8}
          showsVerticalScrollIndicator={false}
          style={styles.emojiList}
        />
      </SafeAreaView>
    </Modal>
  );
}

const { width } = Dimensions.get('window');
const emojiSize = Math.floor(width / 8);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 'auto',
    height: '50%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5,
  },
  containerLight: {
    backgroundColor: '#FFFFFF',
  },
  containerDark: {
    backgroundColor: '#1C1C1E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  textLight: {
    color: '#000000',
  },
  textDark: {
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: '600',
  },
  searchContainer: {
    padding: 8,
  },
  searchInput: {
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  searchInputLight: {
    backgroundColor: '#F0F0F0',
    color: '#000000',
  },
  searchInputDark: {
    backgroundColor: '#2C2C2E',
    color: '#FFFFFF',
  },
  categoryList: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#CCCCCC',
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
  },
  emojiList: {
    flex: 1,
    padding: 8,
  },
  emojiButton: {
    width: emojiSize,
    height: emojiSize,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
  },
});
