import {ReactNode} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {FadeIn, FadeInDown} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import {useSafeAreaInsetsStyle} from '../../utils/useSafeAreaInsetsStyle';
import type {ThemedStyle} from '../../theme';

export interface HeroHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Rendered top-right — a streak pill, an avatar, an action. */
  trailing?: ReactNode;
  /** Rendered below the copy, still inside the gradient. */
  children?: ReactNode;
  /** Extends the wash further down for screens with a floating card overlap. */
  tall?: boolean;
}

/**
 * The gradient masthead that opens Home, Insights and Settings.
 *
 * Two details do most of the work here. First, the gradient runs corner to
 * corner rather than straight down — a diagonal reads as light falling across
 * a surface, a vertical one reads as a CSS default. Second, the bottom corners
 * are rounded and the content below overlaps into it, which creates real
 * depth layering instead of a flat coloured band.
 */
export function HeroHeader(props: HeroHeaderProps) {
  const {eyebrow, title, subtitle, trailing, children, tall = false} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const $topInset = useSafeAreaInsetsStyle(['top']);

  const entering = reduceMotion
    ? undefined
    : FadeInDown.duration(theme.timing.normal);

  return (
    <LinearGradient
      colors={[...theme.colors.gradients.hero]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={[themed($container), tall && themed($tall), $topInset]}>
      <View style={themed($row)}>
        <Animated.View style={themed($copy)} entering={entering}>
          {eyebrow ? (
            <Text preset="overline" text={eyebrow} style={themed($onWashDim)} />
          ) : null}
          <Text preset="heading" text={title} style={themed($onWash)} />
          {subtitle ? (
            <Text text={subtitle} style={themed($onWashDim)} />
          ) : null}
        </Animated.View>

        {trailing ? (
          <Animated.View
            entering={
              reduceMotion
                ? undefined
                : FadeIn.duration(theme.timing.normal).delay(
                    theme.timing.stagger,
                  )
            }>
            {trailing}
          </Animated.View>
        ) : null}
      </View>

      {children}
    </LinearGradient>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  paddingHorizontal: theme.spacing.sm,
  paddingTop: theme.spacing.sm,
  paddingBottom: theme.spacing.lg,
  borderBottomLeftRadius: theme.radius.xxl,
  borderBottomRightRadius: theme.radius.xxl,
  gap: theme.spacing.sm,
});

const $tall: ThemedStyle<ViewStyle> = theme => ({
  paddingBottom: theme.spacing.xxlg,
});

const $row: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: theme.spacing.xs,
});

const $copy: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  gap: theme.spacing.xxs,
});

// Text sits on the gradient, so it always uses inverse ink regardless of
// light/dark mode — the wash is dark in both.
const $onWash: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
});

const $onWashDim: ThemedStyle<TextStyle> = () => ({
  color: 'rgba(255,255,255,0.76)',
});
