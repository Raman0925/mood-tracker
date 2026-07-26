import {ReactNode} from 'react';
import {Platform, StyleProp, View, ViewStyle} from 'react-native';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface CardProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Soft-radius surface with a gentle shadow instead of a hairline border. */
export function Card(props: CardProps) {
  const {children, style} = props;
  const {themed} = useAppTheme();

  return <View style={[themed($card), style]}>{children}</View>;
}

const $card: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.cardBackground,
  borderRadius: 20,
  padding: theme.spacing.sm,
  ...Platform.select<ViewStyle>({
    ios: {
      shadowColor: theme.colors.text,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: theme.isDark ? 0.25 : 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
  }),
});
