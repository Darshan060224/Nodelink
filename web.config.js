/**
 * Web configuration for webpack
 * Enables proper handling of React Native components in web mode
 */
const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function(env, argv) {
  // Get the default Expo webpack config
  const config = await createExpoWebpackConfigAsync({
    ...env,
    babel: {
      dangerouslyAddModulePathsToTranspile: [
        // Add any modules that need to be transpiled
        'react-native-reanimated',
        'react-native-gesture-handler',
      ],
    },
  }, argv);

  // Add support for CSS files
  config.module.rules.push({
    test: /\.css$/,
    use: ['style-loader', 'css-loader'],
  });

  // Add path aliases for easier imports
  config.resolve.alias = {
    ...config.resolve.alias,
    // Add custom path aliases if needed
    '@components': path.resolve(__dirname, 'app/components'),
    '@screens': path.resolve(__dirname, 'app/screens'),
    '@utils': path.resolve(__dirname, 'app/utils'),
    '@context': path.resolve(__dirname, 'app/context'),
    '@services': path.resolve(__dirname, 'app/services'),
  };

  // Enable symlinks for proper resolution of packages
  config.resolve.symlinks = true;

  return config;
};