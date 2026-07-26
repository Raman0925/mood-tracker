import {View, ActivityIndicator, ViewStyle} from 'react-native';
import {Screen} from './Screen';
import type {ScreenProps} from './Screen';
import {useAppTheme} from '../utils/useAppTheme';
import {ThemedStyle} from '../theme';

interface LoadingScreenProps extends Omit<ScreenProps, 'children'> {
  indicatorColor?: string;
  indicatorSize?: 'small' | 'large';
}

export function LoadingScreen({
  indicatorColor,
  indicatorSize = 'large',
  ...screenProps
}: LoadingScreenProps) {
  const {themed, theme} = useAppTheme();

  return (
    <Screen {...screenProps}>
      <View style={themed($loadingContainer)}>
        <ActivityIndicator
          size={indicatorSize}
          color={indicatorColor ?? theme.colors.tint}
        />
      </View>
    </Screen>
  );
}

const $loadingContainer: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
});
