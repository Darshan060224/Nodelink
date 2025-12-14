/**
 * Map Component Compatibility
 * Provides a cross-platform map component for both web and native
 */
import React, { useState, useEffect } from 'react';
import { Platform, View, StyleSheet, Text } from 'react-native';

// Web-only imports
let GoogleMapReact;
if (Platform.OS === 'web') {
  try {
    GoogleMapReact = require('google-map-react');
  } catch (e) {
    // Google Maps React not installed, will use fallback
  }
}

// The actual component
const MapCompat = ({
  initialRegion,
  markers = [],
  onPress,
  style,
  apiKey,
  ...props
}) => {
  // For web
  if (Platform.OS === 'web') {
    if (!GoogleMapReact) {
      // Fallback when Google Maps React is not available
      return (
        <View style={[styles.container, style]}>
          <div style={styles.webMapFallback}>
            <Text>Map at coordinates: {initialRegion?.latitude}, {initialRegion?.longitude}</Text>
            {markers.length > 0 && (
              <Text>
                {markers.length} location marker{markers.length !== 1 ? 's' : ''}
              </Text>
            )}
          </div>
        </View>
      );
    }
    
    // Default center for Google Maps React
    const center = {
      lat: initialRegion?.latitude || 0,
      lng: initialRegion?.longitude || 0
    };
    
    const zoom = 14; // Default zoom level
    
    return (
      <div style={{ height: style?.height || 200, width: style?.width || '100%' }}>
        <GoogleMapReact
          bootstrapURLKeys={{ key: apiKey }}
          defaultCenter={center}
          defaultZoom={zoom}
          onClick={(event) => onPress && onPress({
            nativeEvent: {
              coordinate: {
                latitude: event.lat,
                longitude: event.lng
              }
            }
          })}
        >
          {markers.map((marker, index) => (
            <div
              key={index}
              lat={marker.coordinate.latitude}
              lng={marker.coordinate.longitude}
              style={styles.webMarker}
              title={marker.title || 'Marker'}
            >
              {marker.component || '📍'}
            </div>
          ))}
        </GoogleMapReact>
      </div>
    );
  }
  
  // For native platforms
  try {
    const MapView = require('react-native-maps').default;
    const Marker = require('react-native-maps').Marker;
    
    return (
      <MapView
        style={[styles.container, style]}
        initialRegion={initialRegion}
        onPress={onPress}
        {...props}
      >
        {markers.map((marker, index) => (
          <Marker
            key={index}
            coordinate={marker.coordinate}
            title={marker.title}
            description={marker.description}
          >
            {marker.component}
          </Marker>
        ))}
      </MapView>
    );
  } catch (error) {
    // Fallback when react-native-maps is not available
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.fallbackText}>
          Map not available. Please install react-native-maps.
        </Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    height: 200,
    width: '100%',
    backgroundColor: '#E5E5E5'
  },
  fallbackText: {
    textAlign: 'center',
    marginTop: 20
  },
  webMapFallback: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    width: '100%',
    backgroundColor: '#E5E5E5'
  },
  webMarker: {
    position: 'absolute',
    transform: 'translate(-50%, -100%)',
    cursor: 'pointer'
  }
});

export default MapCompat;