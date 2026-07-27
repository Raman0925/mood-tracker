import {ReactNode} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import Animated, {FadeIn} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Optional glyph/emoji rendered in the halo above the copy. */
  glyph?: string;
}

/**
 * A calm placeholder for empty lists and screens.
 *
 * The concentric halo behind the glyph is doing deliberate work: an empty
 * screen with nothing but centred text reads as broken, whereas a soft
 * circular motif reads as "nothing here yet, by design". The tone stays
 * observational rather than nagging — this app has no streak pressure.
 */
export function EmptyState(props: EmptyStateProps) {
  const {title, description, action, glyph = '◍'} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  return (
    <Animated.View
      style={themed($container)}
      entering={reduceMotion ? undefined : FadeIn.duration(theme.timing.normal)}>
      <View style={themed($haloOuter)}>
        <View style={themed($haloInner)}>
          <Text text={glyph} size="h2" style={themed($glyph)} />
        </View>
      </View>

      <Text preset="subheading" text={title} style={themed($title)} />
      {description ? (
        <Text text={description} style={themed($description)} />
      ) : null}
      {action}
    </Animated.View>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: theme.spacing.xl,
  paddingHorizontal: theme.spacing.md,
  gap: theme.spacing.xs,
});

const $haloOuter: ThemedStyle<ViewStyle> = theme => ({
  width: 96,
  height: 96,
  borderRadius: theme.radius.pill,
  backgroundColor: theme.colors.tintSoft,
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing.xs,
});

const $haloInner: ThemedStyle<ViewStyle> = theme => ({
  width: 64,
  height: 64,
  borderRadius: theme.radius.pill,
  backgroundColor: theme.colors.cardBackground,
  alignItems: 'center',
  justifyContent: 'center',
});

const $glyph: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.tint,
});

const $title: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});

const $description: ThemedStyle<TextStyle> = theme => ({
  textAlign: 'center',
  color: theme.colors.textDim,
  marginBottom: theme.spacing.xs,
  maxWidth: 300,
});
