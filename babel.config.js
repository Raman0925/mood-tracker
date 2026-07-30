module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@/*': './src/app/*',
        },
      },
    ],
    // react-native-worklets/plugin must be listed last.
    'react-native-worklets/plugin',
  ],
};
