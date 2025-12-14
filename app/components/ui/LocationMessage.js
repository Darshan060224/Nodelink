/**
 * LocationMessage.js
 * Component for displaying and sharing location messages in chat
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import { View, Text } from './index';
import { useTheme } from '../../theme/ThemeProvider';

const { width } = Dimensions.get('window');
const MAP_WIDTH = width * 0.7;
const MAP_HEIGHT = 150;

const LocationMessage = ({ 
  location = null, 
  onSend = null, 
  preview = false,
  title = "Shared Location"
}) => {
  const { colors, spacing } = useTheme();
  const [currentLocation, setCurrentLocation] = useState(location);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(!location);

  useEffect(() => {
    if (!location && onSend) {
      (async () => {
        setLoading(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          setLoading(false);
          return;
        }

        try {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setCurrentLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          });
        } catch (error) {
          setErrorMsg('Could not fetch location');
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [location]);

  const handleSend = () => {
    if (onSend && currentLocation) {
      onSend({
        type: 'location',
        content: currentLocation,
        title: title,
      });
    }
  };

  if (errorMsg) {
    return (
      <View style={[
        styles.container, 
        { backgroundColor: colors.error, padding: spacing.medium }
      ]}>
        <Text style={{ color: colors.onError }}>{errorMsg}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[
        styles.container, 
        { backgroundColor: colors.cardBackground, padding: spacing.medium }
      ]}>
        <Text>Loading location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {currentLocation && (
        <>
          <MapView
            style={[
              styles.map,
              { borderRadius: spacing.small }
            ]}
            region={currentLocation}
            scrollEnabled={!preview}
            zoomEnabled={!preview}
            pitchEnabled={!preview}
            rotateEnabled={!preview}
          >
            <Marker coordinate={currentLocation} />
          </MapView>
          
          <View style={styles.titleContainer}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text 
              numberOfLines={1} 
              style={[styles.title, { color: colors.text }]}
            >
              {title || "Shared Location"}
            </Text>
          </View>

          {onSend && (
            <TouchableOpacity 
              style={[
                styles.sendButton,
                { backgroundColor: colors.primary }
              ]}
              onPress={handleSend}
            >
              <Text style={{ color: colors.onPrimary }}>
                Share Location
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 12,
    marginVertical: 4,
  },
  map: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    marginLeft: 6,
    fontWeight: '600',
  },
  sendButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  }
});

export default LocationMessage;