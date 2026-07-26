import {ReactNode} from 'react';
import {TouchableOpacity, View, ViewStyle, TextStyle} from 'react-native';
import {useSafeAreaInsetsStyle} from '../utils/useSafeAreaInsetsStyle';
import {useAppTheme} from '../utils/useAppTheme';
import {Text} from './Text';
import type {ThemedStyle} from '../theme';
import type {TxKeyPath} from '../i18n';

export interface HeaderProps {
  /** Text to display, or i18n key via `titleTx`. */
  title?: string;
  titleTx?: TxKeyPath;
  /** Rendered on the left, e.g. a back button. */
  leftIcon?: ReactNode;
  onLeftPress?: () => void;
  /** Rendered on the right, e.g. an action button. */
  rightIcon?: ReactNode;
  onRightPress?: () => void;
  style?: ViewStyle;
}

/**
 * A simple, themed screen header. Pass it to `useHeader` or render it directly
 * as the `header` of a react-navigation screen.
 */
export function Header(props: HeaderProps) {
  const {title, titleTx, leftIcon, onLeftPress, rightIcon, onRightPress, style} =
    props;
  const {themed} = useAppTheme();
  const $safeAreaInsets = useSafeAreaInsetsStyle(['top']);

  return (
    <View style={[themed($container), $safeAreaInsets, style]}>
      <View style={$side}>
        {leftIcon ? (
          <TouchableOpacity onPress={onLeftPress} hitSlop={12}>
            {leftIcon}
          </TouchableOpacity>
        ) : null}
      </View>

      <Text
        text={title}
        tx={titleTx}
        preset="subheading"
        numberOfLines={1}
        style={themed($title)}
      />

      <View style={[$side, $sideRight]}>
        {rightIcon ? (
          <TouchableOpacity onPress={onRightPress} hitSlop={12}>
            {rightIcon}
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: theme.spacing.sm,
  paddingBottom: theme.spacing.sm,
  backgroundColor: theme.colors.background,
});

const $title: ThemedStyle<TextStyle> = () => ({
  flex: 1,
  textAlign: 'center',
});

const $side: ViewStyle = {
  minWidth: 32,
  alignItems: 'flex-start',
};

const $sideRight: ViewStyle = {
  alignItems: 'flex-end',
};
