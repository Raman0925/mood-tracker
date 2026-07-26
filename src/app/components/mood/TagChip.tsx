import {Pressable, StyleProp, TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface TagChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** A small pill for a tag — interactive when `onPress` is given, static otherwise. */
export function TagChip(props: TagChipProps) {
  const {label, selected = false, onPress, style} = props;
  const {themed} = useAppTheme();

  const content = (
    <Text
      text={label}
      size="xs"
      weight={selected ? 'medium' : 'normal'}
      style={themed(selected ? $textSelected : $text)}
    />
  );

  if (!onPress) {
    return (
      <View style={[themed($chip), selected && themed($chipSelected), style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{checked: selected}}
      accessibilityLabel={label}
      hitSlop={6}
      style={[themed($chip), selected && themed($chipSelected), style]}>
      {content}
    </Pressable>
  );
}

const $chip: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 32,
  paddingHorizontal: theme.spacing.xs,
  paddingVertical: theme.spacing.xxxs,
  borderRadius: 999,
  backgroundColor: theme.colors.background,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center',
  justifyContent: 'center',
});

const $chipSelected: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.tint,
  borderColor: theme.colors.tint,
});

const $text: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $textSelected: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.cardBackground,
});
