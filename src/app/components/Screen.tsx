import {useScrollToTop} from '@react-navigation/native';
import {ReactNode, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  ScrollView,
  ScrollViewProps,
  StatusBar,
  StatusBarProps,
  StatusBarStyle,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import {Edge, SafeAreaView} from 'react-native-safe-area-context';
import {$styles} from '../theme';
import {useAppTheme} from '../utils/useAppTheme';

export const DEFAULT_BOTTOM_OFFSET = 50;

interface BaseScreenProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  backgroundColor?: string;
  statusBarStyle?: StatusBarStyle;
  keyboardOffset?: number;
  statusBarProps?: StatusBarProps;
  safeAreaViewProps?: React.ComponentProps<typeof SafeAreaView>;
  safeAreaEdges?: Edge[];
  useSafeArea?: boolean;
}

interface FixedScreenProps extends BaseScreenProps {
  preset?: 'fixed';
}
interface ScrollScreenProps extends BaseScreenProps {
  preset?: 'scroll';
  keyboardShouldPersistTaps?: 'handled' | 'always' | 'never';
  screenScrollViewProps?: ScrollViewProps;
}
interface AutoScreenProps extends Omit<ScrollScreenProps, 'preset'> {
  preset?: 'auto';
  scrollEnabledToggleThreshold?: {percent?: number; point?: number};
}
export type ScreenProps =
  | ScrollScreenProps
  | FixedScreenProps
  | AutoScreenProps;
type ScreenPreset = 'fixed' | 'scroll' | 'auto';

function isNonScrolling(preset?: ScreenPreset) {
  return !preset || preset === 'fixed';
}

function useAutoPreset(props: AutoScreenProps) {
  const {scrollEnabledToggleThreshold} = props;
  const {percent = 0.92, point = 0} = scrollEnabledToggleThreshold || {};
  const viewH = useRef<number | null>(null);
  const contentH = useRef<number | null>(null);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  function update() {
    if (viewH.current == null || contentH.current == null) {
      return;
    }
    const fits = point
      ? contentH.current < viewH.current - point
      : contentH.current < viewH.current * percent;
    if (scrollEnabled && fits) {
      setScrollEnabled(false);
    }
    if (!scrollEnabled && !fits) {
      setScrollEnabled(true);
    }
  }

  function onContentSizeChange(_: number, h: number) {
    contentH.current = h;
    update();
  }
  function onLayout(e: LayoutChangeEvent) {
    viewH.current = e.nativeEvent.layout.height;
    update();
  }
  if (props.preset === 'auto') {
    update();
  }

  return {
    scrollEnabled: props.preset === 'auto' ? scrollEnabled : true,
    onContentSizeChange,
    onLayout,
  };
}

function ScreenWithoutScrolling(props: ScreenProps) {
  const {style, contentContainerStyle, children, preset} = props;
  return (
    <View style={[$outerStyle, style]}>
      <View
        style={[
          $innerStyle,
          preset === 'fixed' && $justifyFlexEnd,
          contentContainerStyle,
        ]}>
        {children}
      </View>
    </View>
  );
}

function ScreenWithScrolling(props: ScreenProps) {
  const {
    keyboardShouldPersistTaps = 'handled',
    contentContainerStyle: scrollContentContainerStyle,
    screenScrollViewProps,
    style,
    children,
  } = props as ScrollScreenProps;

  const ref = useRef<ScrollView>(null);
  useScrollToTop(ref as React.RefObject<any>);

  const {scrollEnabled, onContentSizeChange, onLayout} = useAutoPreset(
    props as AutoScreenProps,
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      scrollEnabled={scrollEnabled}
      ref={ref}
      {...screenScrollViewProps}
      onLayout={e => {
        onLayout(e);
        screenScrollViewProps?.onLayout?.(e);
      }}
      onContentSizeChange={(w, h) => {
        onContentSizeChange(w, h);
        screenScrollViewProps?.onContentSizeChange?.(w, h);
      }}
      style={[$outerStyle, screenScrollViewProps?.style, style]}
      contentContainerStyle={[
        $innerStyle,
        screenScrollViewProps?.contentContainerStyle,
        scrollContentContainerStyle,
      ]}>
      {children}
    </ScrollView>
  );
}

function BackgroundWrapper({
  backgroundColor,
  children,
  style,
  statusBarProps,
}: {
  backgroundColor?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  statusBarProps?: {style: StatusBarStyle; props?: StatusBarProps};
}) {
  // Reads from the live theme rather than the static light palette, so the
  // page ground actually flips in dark mode.
  const {theme} = useAppTheme();

  return (
    <View
      style={[
        style,
        $containerStyle,
        {backgroundColor: backgroundColor || theme.colors.background},
      ]}>
      <StatusBar
        barStyle={statusBarProps?.style || 'dark-content'}
        {...statusBarProps?.props}
      />
      {children}
    </View>
  );
}

/**
 * A screen wrapper handling safe areas, status bar, and an optional scroll
 * container. See `preset`: `"fixed"` (default), `"scroll"`, or `"auto"`
 * (switches to scroll only when content overflows).
 */
export function Screen(props: ScreenProps) {
  const {themeContext} = useAppTheme();

  const {
    keyboardOffset = 0,
    // Defaults to the bottom edge only. Every screen in this app opens with
    // either `HeroHeader` or `Header`, both of which apply the top inset
    // themselves so their gradient/background can run under the status bar.
    // Insetting here as well would double the padding and cut the wash short.
    safeAreaEdges = ['bottom'],
    useSafeArea = true,
    safeAreaViewProps,
    statusBarProps,
    statusBarStyle,
    backgroundColor,
    style,
  } = props;

  const WrapperComponent = useSafeArea ? SafeAreaView : View;
  const wrapperProps = useSafeArea
    ? {edges: safeAreaEdges, ...safeAreaViewProps}
    : {};

  return (
    <BackgroundWrapper
      backgroundColor={backgroundColor}
      style={style}
      statusBarProps={{
        style:
          statusBarStyle ||
          (themeContext === 'dark' ? 'light-content' : 'dark-content'),
        props: statusBarProps,
      }}>
      <WrapperComponent style={$containerStyle} {...wrapperProps}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={keyboardOffset}
          style={$styles.flex1}>
          {isNonScrolling(props.preset) ? (
            <ScreenWithoutScrolling {...props} />
          ) : (
            <ScreenWithScrolling {...props} />
          )}
        </KeyboardAvoidingView>
      </WrapperComponent>
    </BackgroundWrapper>
  );
}

const $containerStyle: ViewStyle = {
  flex: 1,
  height: '100%',
  width: '100%',
};
const $outerStyle: ViewStyle = {
  flex: 1,
  height: '100%',
  width: '100%',
};
const $justifyFlexEnd: ViewStyle = {
  justifyContent: 'flex-end',
};
const $innerStyle: ViewStyle = {
  justifyContent: 'flex-start',
  alignItems: 'stretch',
};
