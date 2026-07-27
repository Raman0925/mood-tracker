import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {observer} from 'mobx-react-lite';
import {useThemeProvider} from '../utils/useAppTheme';
import {settingsStore} from '../models/SettingsStore';
import {MainTabNavigator} from './MainTabNavigator';
import {EntryFormScreen} from '../screens/EntryFormScreen';
import {EntryDetailScreen} from '../screens/EntryDetailScreen';
import {OnboardingScreen} from '../screens/OnboardingScreen';
import type {AppStackParamList} from './AppStackParamList';

const Stack = createNativeStackNavigator<AppStackParamList>();

/**
 * The root navigator. Wraps react-navigation's `NavigationContainer`, wires
 * up the light/dark theme, and gates the whole app behind onboarding until
 * `settingsStore.hasCompletedOnboarding` is set.
 */
export const AppNavigator = observer(function AppNavigator() {
  const {
    navigationTheme,
    ThemeProvider,
    themeScheme,
    themeOverride,
    setThemeContextOverride,
  } = useThemeProvider();

  return (
    <ThemeProvider
      value={{themeScheme, themeOverride, setThemeContextOverride}}>
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          {settingsStore.hasCompletedOnboarding ? (
            <Stack.Group>
              <Stack.Screen name="MainTabs" component={MainTabNavigator} />
              <Stack.Screen
                name="EntryForm"
                component={EntryFormScreen}
                options={{presentation: 'modal'}}
              />
              <Stack.Screen name="EntryDetail" component={EntryDetailScreen} />
            </Stack.Group>
          ) : (
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
});
