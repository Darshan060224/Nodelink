module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Override babel-preset-expo's automatic Reanimated plugin inclusion
      // We're using React Native's built-in Animated API instead
    ],
    env: {
      production: {
        plugins: ['transform-remove-console'],
      },
    },
  };
};