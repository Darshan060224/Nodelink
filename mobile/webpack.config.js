const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync({
    ...env,
    babel: {
      dangerouslyAddModulePathsToTranspile: [
        // Add any modules that need to be transpiled
        'expo-document-picker',
        'expo-local-authentication',
        'expo-location',
        'expo-av',
        'expo-haptics',
        'expo-file-system',
        'expo-constants',
        'expo-device',
        'expo-notifications',
        'react-native-maps',
        '@react-navigation',
        'react-native-gesture-handler',
        'react-native-safe-area-context',
      ],
    },
  }, argv);

  // Enhanced CSS handling
  config.module.rules.push({
    test: /\.css$/,
    use: [
      'style-loader',
      {
        loader: 'css-loader',
        options: {
          importLoaders: 1,
          modules: {
            auto: true,
            localIdentName: '[name]__[local]--[hash:base64:5]',
          },
        },
      },
    ],
  });

  // Add SCSS support
  config.module.rules.push({
    test: /\.scss$/,
    use: [
      'style-loader',
      'css-loader',
      'sass-loader',
    ],
  });

  // Improved alias configuration
  config.resolve.alias = {
    ...config.resolve.alias,
    '@': path.resolve(__dirname, 'app'),
    '@components': path.resolve(__dirname, 'app/components'),
    '@utils': path.resolve(__dirname, 'app/utils'),
    '@screens': path.resolve(__dirname, 'app/screens'),
    '@theme': path.resolve(__dirname, 'app/theme'),
    '@services': path.resolve(__dirname, 'app/services'),
  };

  // Enhanced fallbacks for Node.js modules
  config.resolve.fallback = {
    ...config.resolve.fallback,
    crypto: false,
    fs: false,
    path: false,
    os: false,
    events: require.resolve('events/'),
    stream: require.resolve('stream-browserify'),
    util: require.resolve('util/'),
    buffer: require.resolve('buffer/'),
    process: require.resolve('process/browser'),
  };

  // Optimization improvements
  config.optimization = {
    ...config.optimization,
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
          priority: 10,
        },
        common: {
          name: 'common',
          minChunks: 2,
          chunks: 'all',
          priority: 5,
          reuseExistingChunk: true,
        },
      },
    },
  };

  // Performance optimizations
  config.performance = {
    maxAssetSize: 512000,
    maxEntrypointSize: 512000,
    hints: env.production ? 'warning' : false,
  };

  // Enhanced DevServer configuration
  if (env.development) {
    config.devServer = {
      ...config.devServer,
      hot: true,
      liveReload: true,
      compress: true,
      historyApiFallback: true,
      client: {
        overlay: {
          errors: true,
          warnings: false,
        },
      },
    };
  }

  // Production optimizations
  if (env.production) {
    // Bundle analyzer (uncomment to analyze bundle size)
    // const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
    // config.plugins.push(new BundleAnalyzerPlugin());

    // Additional compression
    config.plugins.push(
      new (require('compression-webpack-plugin'))({
        algorithm: 'gzip',
        test: /\.(js|css|html|svg)$/,
        threshold: 8192,
        minRatio: 0.8,
      })
    );
  }

  return config;
};