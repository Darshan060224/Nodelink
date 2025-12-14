const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configure Metro to handle all file types properly
config.resolver.assetExts.push(
  // Add any additional asset extensions
  'db',
  'mp3',
  'ttf',
  'obj',
  'png',
  'jpg'
);

config.resolver.sourceExts.push(
  // Add any additional source extensions
  'jsx',
  'js',
  'ts',
  'tsx',
  'json'
);

module.exports = config;
