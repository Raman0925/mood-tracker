import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {CalendarScreen} from '../screens/CalendarScreen';
import {HistoryScreen} from '../screens/HistoryScreen';
import {HomeScreen} from '../screens/HomeScreen';
import {InsightsScreen} from '../screens/InsightsScreen';
import {SettingsScreen} from '../screens/SettingsScreen';
import {useAppTheme} from '../utils/useAppTheme';
import type {MainTabParamList} from './MainTabParamList';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const {theme} = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.tint,
        tabBarInactiveTintColor: theme.colors.tintInactive,
        tabBarStyle: {backgroundColor: theme.colors.background},
      }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
