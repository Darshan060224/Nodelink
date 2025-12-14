/**
 * Avatar Component
 * User avatar with online status indicator
 */
import React from 'react';
import { StyleSheet, Image, Pressable } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

import Text from './Text';
import View from './View';

/**
 * User avatar with optional status indicator
 * @param {object} props - Component props
 * @param {string} props.size - Avatar size (xs, sm, md, lg, xl)
 * @param {string} props.source - Image source
 * @param {string} props.name - User name for fallback
 * @param {string} props.status - User status (online, away, busy, offline)
 * @param {function} props.onPress - Optional press handler
 * @param {object} props.style - Additional styles
 */
const Avatar = ({
  size = 'md',
  source,
  name = '',
  status,
  onPress,
  style,
  ...props
}) => {
  const { theme } = useTheme();

  // Get avatar size based on size prop
  const getAvatarSize = () => {
    switch (size) {
      case 'xs':
        return 24;
      case 'sm':
        return 32;
      case 'lg':
        return 56;
      case 'xl':
        return 80;
      default:
        return 40; // md
    }
  };

  // Get status indicator size based on avatar size
  const getStatusSize = () => {
    switch (size) {
      case 'xs':
        return 8;
      case 'sm':
        return 10;
      case 'lg':
        return 14;
      case 'xl':
        return 16;
      default:
        return 12; // md
    }
  };

  // Get status indicator color
  const getStatusColor = () => {
    if (!status) return null;

    return theme.status[status] || theme.status.offline;
  };

  // Get initials from name
  const getInitials = () => {
    if (!name) return '';

    const nameParts = name.trim().split(' ');
    if (nameParts.length >= 2) {
      return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
    }

    return name.substring(0, 2).toUpperCase();
  };

  const avatarSize = getAvatarSize();
  const statusSize = getStatusSize();
  const statusColor = getStatusColor();

  const avatarContent = source ? (
    <Image
      source={typeof source === 'string' ? { uri: source } : source}
      style={[styles.image, { width: avatarSize, height: avatarSize }]}
      resizeMode="cover"
    />
  ) : (
    <View
      style={[
        styles.initialContainer,
        {
          width: avatarSize,
          height: avatarSize,
          backgroundColor: theme.accent.secondary,
        },
      ]}
    >
      <Text
        variant="body1"
        style={{
          color: '#fff',
          fontSize: avatarSize * 0.4,
          fontWeight: 'bold',
        }}
      >
        {getInitials()}
      </Text>
    </View>
  );

  const renderAvatar = () => (
    <View
      style={[
        styles.container,
        {
          width: avatarSize,
          height: avatarSize,
          borderRadius: avatarSize / 2,
        },
        style,
      ]}
      {...props}
    >
      {avatarContent}

      {/* Status indicator */}
      {status && (
        <View
          style={[
            styles.status,
            {
              width: statusSize,
              height: statusSize,
              backgroundColor: statusColor,
              borderColor: theme.background.primary,
              borderWidth: Math.max(1, statusSize / 8),
              right: 0,
              bottom: 0,
            },
          ]}
        />
      )}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{renderAvatar()}</Pressable>;
  }

  return renderAvatar();
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initialContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    position: 'absolute',
    borderRadius: 100,
  },
});

export default Avatar;
