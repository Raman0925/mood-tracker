import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useThemeProvider} from '../utils/useAppTheme';
import {MainTabNavigator} from './MainTabNavigator';
import type {AppStackParamList} from './AppStackParamList';

const Stack = createNativeStackNavigator<AppStackParamList>();

export interface AppNavigatorProps {
  initialRoute?: keyof AppStackParamList;
}

/**
 * The root navigator. Wraps react-navigation's `NavigationContainer` and
 * wires up the light/dark theme. Add new top-level routes to the stack
 * below and their params to `AppStackParamList`.
 */
export function AppNavigator(props: AppNavigatorProps) {
  const {initialRoute = 'MainTabs'} = props;
  const {navigationTheme, ThemeProvider, themeScheme, setThemeContextOverride} =
    useThemeProvider();

  return (
    <ThemeProvider value={{themeScheme, setThemeContextOverride}}>
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{headerShown: false}}>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
