import type {NavigatorScreenParams} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {MainTabParamList} from './MainTabParamList';

/**
 * The top-level app stack. Add new full-screen routes (modals, flows
 * that live outside the tab bar) here.
 */
export type AppStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  /**
   * `score` pre-selects a mood so Home can hand off a one-tap log straight
   * into the form with the arc already answered.
   */
  EntryForm:
    | {mode: 'add' | 'edit'; entryId?: string; date?: string; score?: number}
    | undefined;
  EntryDetail: {entryId: string};
};

/**
 * Screens nested inside tab navigators still need to reach stack-level
 * routes (`EntryForm`, `EntryDetail`) — react-navigation forwards
 * unhandled route names up to the parent, so typing against the stack's
 * param list here is sufficient without a CompositeNavigationProp.
 */
export type RootNavigationProp = NativeStackNavigationProp<AppStackParamList>;
