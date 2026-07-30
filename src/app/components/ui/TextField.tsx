import {forwardRef, useCallback, useState} from 'react';
import {
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  helper?: string;
  error?: string;
  /** Shows a live `n/max` counter. Requires `maxLength`. */
  showCounter?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  props,
  ref,
) {
  const {
    label,
    helper,
    error,
    showCounter,
    containerStyle,
    style,
    onFocus,
    onBlur,
    value,
    maxLength,
    ...rest
  } = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);

  const animate = useCallback(
    (to: number) => {
      focus.value = withTiming(to, {
        duration: reduceMotion ? 0 : theme.timing.fast,
      });
    },
    [focus, reduceMotion, theme.timing.fast],
  );

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    event => {
      setFocused(true);
      animate(1);
      onFocus?.(event);
    },
    [animate, onFocus],
  );

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    event => {
      setFocused(false);
      animate(0);
      onBlur?.(event);
    },
    [animate, onBlur],
  );

  /**
   * The focus ring animates border colour and a soft tinted background rather
   * than snapping. Colour interpolation runs on the UI thread, so it stays
   * smooth even while the keyboard animation is competing for the JS thread.
   */
  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: error
      ? theme.colors.error
      : interpolateColor(
          focus.value,
          [0, 1],
          [theme.colors.border, theme.colors.tint],
        ),
    backgroundColor: interpolateColor(
      focus.value,
      [0, 1],
      [theme.colors.cardBackground, theme.colors.tintSoft],
    ),
  }));

  const counter =
    showCounter && maxLength ? `${value?.length ?? 0}/${maxLength}` : null;

  return (
    <View style={containerStyle}>
      {label ? (
        <Text preset="formLabel" text={label} style={themed($label)} />
      ) : null}

      <Animated.View style={[themed($inputShell), animatedBorder]}>
        <TextInput
          ref={ref}
          value={value}
          maxLength={maxLength}
          placeholderTextColor={theme.colors.textDim}
          selectionColor={theme.colors.tint}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[themed($input), style]}
          {...rest}
        />
      </Animated.View>

      <View style={themed($footerRow)}>
        <View style={$footerCopy}>
          {error ? (
            <Text preset="formHelper" text={error} style={themed($errorText)} />
          ) : helper ? (
            <Text preset="formHelper" text={helper} />
          ) : null}
        </View>
        {counter ? (
          <Text
            preset="formHelper"
            text={counter}
            style={focused ? themed($counterActive) : undefined}
          />
        ) : null}
      </View>
    </View>
  );
});

const $label: ThemedStyle<TextStyle> = theme => ({
  marginBottom: theme.spacing.xxs,
});

const $inputShell: ThemedStyle<ViewStyle> = theme => ({
  borderWidth: 1.5,
  borderRadius: theme.radius.md,
  overflow: 'hidden',
});

const $input: ThemedStyle<TextStyle> = theme => ({
  minHeight: 48,
  paddingHorizontal: theme.spacing.sm,
  paddingVertical: theme.spacing.xs,
  color: theme.colors.text,
  fontSize: 16,
});

const $footerRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginTop: theme.spacing.xxs,
  gap: theme.spacing.xs,
});

const $footerCopy: ViewStyle = {
  flex: 1,
};

const $errorText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});

const $counterActive: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.tint,
});
