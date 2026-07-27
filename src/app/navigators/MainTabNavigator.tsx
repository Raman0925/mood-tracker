import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {CalendarScreen} from '../screens/CalendarScreen';
import {HistoryScreen} from '../screens/HistoryScreen';
import {HomeScreen} from '../screens/HomeScreen';
import {InsightsScreen} from '../screens/InsightsScreen';
import {SettingsScreen} from '../screens/SettingsScreen';
import {FloatingTabBar} from './FloatingTabBar';
import type {MainTabParamList} from './MainTabParamList';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={tabBarProps => <FloatingTabBar {...tabBarProps} />}
      screenOptions={{
        headerShown: false,
        // The custom bar floats above the content, so react-navigation must
        // not also reserve layout space for a bar it isn't rendering.
        tabBarStyle: {position: 'absolute', borderTopWidth: 0},
      }}
      sceneContainerStyle={{backgroundColor: 'transparent'}}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
