/**
 * MapCompat.js
 * Cross-platform map component that works on web and mobile
 */

import React, { useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';

// Web-only imports
let GoogleMapReact = null;
if (Platform.OS === 'web') {
  try {
    GoogleMapReact = require('google-map-react').default;
  } catch (e) {
    console.warn('google-map-react is not installed. Web maps will show a placeholder.');
  }
}

// The Marker component for web maps
const WebMarker = ({ lat, lng, children }) => (
  <div
    style={{
      position: 'absolute',
      transform: 'translate(-50%, -100%)',
    }}
  >
    {children}
  </div>
);

/**
 * Cross-platform map component
 * On native platforms, uses react-native-maps
 * On web, uses google-map-react or a placeholder
 */
const MapCompat = (props) => {
  const { style, initialRegion, region, onRegionChange, children } = props;
  
  // For web platform
  if (Platform.OS === 'web') {
    // Extract any markers from children
    const markers = React.Children.map(children, (child) => {
      // Skip non-marker children
      if (!child || child.type?.displayName !== 'MapMarker') {
        return null;
      }
      
      // Extract coordinate from the marker
      const { coordinate, children: markerChildren } = child.props;
      
      return (
        <WebMarker lat={coordinate.latitude} lng={coordinate.longitude}>
          {markerChildren || <div className="map-marker">📍</div>}
        </WebMarker>
      );
    });
    
    // If Google Maps is available, use it
    if (GoogleMapReact) {
      const center = region || initialRegion || { 
        latitude: 37.7749, 
        longitude: -122.4194 
      };
      
      return (
        <div style={StyleSheet.flatten([styles.container, style])}>
          <GoogleMapReact
            bootstrapURLKeys={{ key: '' }} // Add your Google Maps API key here if needed
            center={{ lat: center.latitude, lng: center.longitude }}
            zoom={14}
            onChange={(newMap) => {
              if (onRegionChange) {
                onRegionChange({
                  latitude: newMap.center.lat,
                  longitude: newMap.center.lng,
                  latitudeDelta: 0.0922,
                  longitudeDelta: 0.0421,
                });
              }
            }}
          >
            {markers}
          </GoogleMapReact>
        </div>
      );
    }
    
    // Fallback if Google Maps isn't available
    return (
      <View style={[styles.container, styles.placeholder, style]}>
        <div className="map-placeholder">
          <p>Map Preview</p>
          <p>(Install google-map-react for web maps)</p>
        </div>
      </View>
    );
  }
  
  // For native platforms, use react-native-maps
  try {
    const NativeMapView = require('react-native-maps').default;
    return <NativeMapView {...props} style={[styles.container, style]} />;
  } catch (e) {
    // Fallback if react-native-maps isn't available
    return (
      <View style={[styles.container, styles.placeholder, style]}>
        <p>Map not available</p>
      </View>
    );
  }
};

// Define Marker component to match react-native-maps API
const MapMarker = (props) => {
  if (Platform.OS === 'web') {
    return null; // Handled by the parent MapCompat component
  }
  
  try {
    const { Marker } = require('react-native-maps');
    return <Marker {...props} />;
  } catch (e) {
    return null;
  }
};

MapMarker.displayName = 'MapMarker';
MapCompat.Marker = MapMarker;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});

export default MapCompat;