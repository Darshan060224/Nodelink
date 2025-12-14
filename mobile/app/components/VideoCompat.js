/**
 * VideoCompat.js
 * Cross-platform video component that works on both native and web platforms
 */

import React from 'react';
import { Platform } from 'react-native';

// This component provides a compatible Video component that works on both native and web
const VideoCompat = (props) => {
  if (Platform.OS === 'web') {
    // Use HTML video element for web
    return (
      <video
        src={props.source?.uri || props.source}
        controls={props.controls || false}
        autoPlay={props.shouldPlay || false}
        loop={props.isLooping || false}
        muted={props.isMuted || false}
        style={props.style || {}}
        poster={props.posterSource?.uri}
        onLoadStart={props.onLoadStart}
        onLoad={() => props.onLoad && props.onLoad({ duration: 0, naturalSize: { width: 0, height: 0 } })}
        onError={props.onError}
        onPlaybackStatusUpdate={props.onPlaybackStatusUpdate}
      />
    );
  } else {
    // Use Expo AV Video component for native
    const { Video } = require('expo-av');
    return <Video {...props} />;
  }
};

export default VideoCompat;