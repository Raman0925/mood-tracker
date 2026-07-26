import {ViewStyle} from 'react-native';
import {Screen, Text} from '../components';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

export function SettingsScreen() {
  const {themed} = useAppTheme();

  return (
    <Screen preset="fixed" style={themed($container)}>
      <Text preset="heading" text="Settings" />
    </Screen>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.md,
});
