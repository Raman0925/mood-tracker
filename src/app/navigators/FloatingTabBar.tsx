import {useEffect} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AnimatedPressable} from '../components/ui/AnimatedPressable';
import {useAppTheme} from '../utils/useAppTheme';
import {useReduceMotion} from '../utils/useReduceMotion';
import type {ThemedStyle} from '../theme';

/**
 * Glyphs stand in for an icon set. Swap these for real icons (registered in
 * `Icon.tsx`) without touching the layout or animation below.
 */
const TAB_GLYPHS: Record<string, string> = {
  Home: '◈',
  History: '☰',
  Calendar: '▦',
  Insights: '◔',
  Settings: '⚙',
};

/**
 * A floating, self-contained tab bar.
 *
 * Detaching the bar from the screen edge and floating it on a rounded,
 * shadowed pill is the single clearest "this is a designed app" signal in
 * mobile navigation — it reads as a physical control resting above the
 * content rather than a system chrome strip bolted to the bottom.
 *
 * The active tab is marked by a gradient pill that springs between positions
 * and a label that expands into place, so the transition carries direction:
 * you can see *which way* you moved through the app, not just where you
 * landed.
 */
export function FloatingTabBar(props: BottomTabBarProps) {
  const {state, descriptors, navigation} = props;
  const {themed, theme} = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        themed($wrapper),
        {paddingBottom: Math.max(insets.bottom, theme.spacing.ssm)},
      ]}
      pointerEvents="box-none">
      <View style={[themed($bar), theme.elevation('xl')]}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const focused = state.index === index;
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;

          function onPress() {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          }

          function onLongPress() {
            navigation.emit({type: 'tabLongPress', target: route.key});
          }

          return (
            <TabItem
              key={route.key}
              label={label}
              glyph={TAB_GLYPHS[route.name] ?? '•'}
              focused={focused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

interface TabItemProps {
  label: string;
  glyph: string;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

function TabItem(props: TabItemProps) {
  const {label, glyph, focused, onPress, onLongPress} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? withTiming(focused ? 1 : 0, {duration: 0})
      : withSpring(focused ? 1 : 0, theme.springs.gentle);
  }, [focused, reduceMotion, progress, theme.springs.gentle]);

  const $pill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{scale: interpolate(progress.value, [0, 1], [0.7, 1])}],
  }));

  const $glyph = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.tintInactive, theme.colors.textInverse],
    ),
    transform: [{translateY: interpolate(progress.value, [0, 1], [0, -1])}],
  }));

  // The label only exists on the active tab, so its width animates from zero
  // rather than the row reflowing — that keeps the inactive tabs still.
  const $label = useAnimatedStyle(() => ({
    opacity: progress.value,
    maxWidth: interpolate(progress.value, [0, 1], [0, 72]),
    marginLeft: interpolate(progress.value, [0, 1], [0, 6]),
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={{selected: focused}}
      accessibilityLabel={label}
      pressScale={0.9}
      style={themed($item)}>
      <Animated.View style={[themed($pillBase), $pill]}>
        <LinearGradient
          colors={[...theme.colors.gradients.primary]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={themed($pillFill)}
        />
      </Animated.View>

      <View style={themed($itemContent)}>
        <Animated.Text style={[themed($glyphBase), $glyph]}>
          {glyph}
        </Animated.Text>
        <Animated.Text
          numberOfLines={1}
          style={[themed($labelBase), $label]}>
          {label}
        </Animated.Text>
      </View>
    </AnimatedPressable>
  );
}

const $wrapper: ThemedStyle<ViewStyle> = theme => ({
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  paddingHorizontal: theme.spacing.ssm,
  alignItems: 'center',
});

const $bar: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: theme.colors.cardBackground,
  borderRadius: theme.radius.pill,
  paddingHorizontal: theme.spacing.xxs,
  paddingVertical: theme.spacing.xxs,
  borderWidth: theme.isDark ? 1 : 0,
  borderColor: theme.colors.border,
  alignSelf: 'stretch',
});

const $item: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  minHeight: 48,
  alignItems: 'center',
  justifyContent: 'center',
  paddingHorizontal: theme.spacing.xxxs,
});

const $itemContent: ThemedStyle<ViewStyle> = () => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
});

const $pillBase: ThemedStyle<ViewStyle> = theme => ({
  ...({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  } as ViewStyle),
  borderRadius: theme.radius.pill,
  overflow: 'hidden',
});

const $pillFill: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $glyphBase: ThemedStyle<TextStyle> = theme => ({
  fontSize: 17,
  color: theme.colors.tintInactive,
});

const $labelBase: ThemedStyle<TextStyle> = () => ({
  fontSize: 12,
  fontWeight: '600',
  letterSpacing: 0.1,
  color: '#FFFFFF',
  overflow: 'hidden',
});
