const path = require('path');

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add asset extensions
config.resolver.assetExts.push(
  // Images
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  // Fonts
  'ttf',
  'otf',
  'woff',
  'woff2'
);

// Configure asset resolution
config.resolver.extraNodeModules = {
  assets: path.resolve(__dirname, './assets'),
  images: path.resolve(__dirname, './assets/images'),
};

// Configure watchFolders to include assets directory
config.watchFolders = [
  path.resolve(__dirname, './assets'),
  path.resolve(__dirname, './assets/images'),
];

module.exports = config;
