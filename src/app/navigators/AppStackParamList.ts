import type {NavigatorScreenParams} from '@react-navigation/native';
import type {MainTabParamList} from './MainTabParamList';

/**
 * The top-level app stack. Add new full-screen routes (modals, flows
 * that live outside the tab bar) here.
 */
export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
};
