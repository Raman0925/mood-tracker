/* global jest */
// mobx-react-lite's CJS build references react-dom for a batching hook that
// isn't used on React Native; stub it so Jest's CJS resolution doesn't error.
jest.mock('react-dom', () => ({}), {virtual: true});

jest.mock('react-native-localize', () => ({
  getLocales: () => [{languageTag: 'en-US', languageCode: 'en', isRTL: false}],
  findBestLanguageTag: () => ({languageTag: 'en-US', isRTL: false}),
}));

jest.mock('react-native-mmkv', () => {
  const store = new Map();
  return {
    MMKV: jest.fn().mockImplementation(() => ({
      set: (key, value) => store.set(key, value),
      getString: key =>
        typeof store.get(key) === 'string' ? store.get(key) : undefined,
      getBoolean: key =>
        typeof store.get(key) === 'boolean' ? store.get(key) : undefined,
      delete: key => store.delete(key),
      clearAll: () => store.clear(),
    })),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const {View} = require('react-native');
  const inset = {top: 0, right: 0, bottom: 0, left: 0};
  const frame = {x: 0, y: 0, width: 390, height: 844};
  return {
    SafeAreaProvider: ({children}) => React.createElement(View, null, children),
    SafeAreaConsumer: ({children}) => children(inset),
    SafeAreaView: ({children}) => React.createElement(View, null, children),
    SafeAreaFrameContext: React.createContext(frame),
    SafeAreaInsetsContext: React.createContext(inset),
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: {insets: inset, frame},
  };
});
