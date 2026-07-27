import {ReactNode} from 'react';
import {StyleProp, ViewStyle} from 'react-native';
import Animated, {FadeIn, FadeInDown} from 'react-native-reanimated';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';

export interface FadeInViewProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Position in a staggered sequence; multiplied by the stagger token. */
  index?: number;
  /** Extra delay in ms on top of the stagger. */
  delay?: number;
  /** Vertical travel. 0 fades in place. */
  translateY?: number;
}

/**
 * Staggered entrance wrapper.
 *
 * Screens feel expensive when their content arrives in sequence rather than
 * all at once — the eye gets a reading order for free. The stagger is capped
 * at ~8 items so the last card on a long screen never waits noticeably; past
 * that point everything lands together.
 */
export function FadeInView(props: FadeInViewProps) {
  const {children, style, index = 0, delay = 0, translateY = 14} = props;
  const {theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  if (reduceMotion) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }

  const totalDelay = Math.min(index, 8) * theme.timing.stagger + delay;

  const entering =
    translateY === 0
      ? FadeIn.duration(theme.timing.normal).delay(totalDelay)
      : FadeInDown.duration(theme.timing.normal)
          .delay(totalDelay)
          .withInitialValues({transform: [{translateY}]});

  return (
    <Animated.View style={style} entering={entering}>
      {children}
    </Animated.View>
  );
}
