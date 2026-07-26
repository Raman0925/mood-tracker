import {forwardRef} from 'react';
import {
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  helper?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  props,
  ref,
) {
  const {label, helper, error, containerStyle, style, ...rest} = props;
  const {themed, theme} = useAppTheme();

  return (
    <View style={containerStyle}>
      {label ? (
        <Text preset="formLabel" text={label} style={themed($label)} />
      ) : null}
      <TextInput
        ref={ref}
        placeholderTextColor={theme.colors.textDim}
        style={[themed($input), error && themed($inputError), style]}
        {...rest}
      />
      {error ? (
        <Text text={error} style={themed($errorText)} />
      ) : helper ? (
        <Text preset="formHelper" text={helper} style={themed($helperText)} />
      ) : null}
    </View>
  );
});

const $label: ThemedStyle<TextStyle> = theme => ({
  marginBottom: theme.spacing.xxs,
});

const $input: ThemedStyle<TextStyle> = theme => ({
  minHeight: 44,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 16,
  paddingHorizontal: theme.spacing.sm,
  paddingVertical: theme.spacing.xs,
  color: theme.colors.text,
  backgroundColor: theme.colors.cardBackground,
  fontSize: 16,
});

const $inputError: ThemedStyle<TextStyle> = theme => ({
  borderColor: theme.colors.error,
});

const $helperText: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxxs,
  color: theme.colors.textDim,
});

const $errorText: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxxs,
  color: theme.colors.error,
});
