import {ReactNode} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {AnimatedPressable} from './AnimatedPressable';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface SectionHeaderProps {
  title: string;
  /** Small explanatory line beneath the title. */
  caption?: string;
  /** Text of an optional trailing action. */
  actionLabel?: string;
  onActionPress?: () => void;
  trailing?: ReactNode;
}

/** Consistent section label + optional inline action, used across screens. */
export function SectionHeader(props: SectionHeaderProps) {
  const {title, caption, actionLabel, onActionPress, trailing} = props;
  const {themed} = useAppTheme();

  return (
    <View style={themed($row)}>
      <View style={themed($copy)}>
        <Text preset="subheading" text={title} />
        {caption ? <Text preset="caption" text={caption} /> : null}
      </View>

      {actionLabel && onActionPress ? (
        <AnimatedPressable onPress={onActionPress} pressScale={0.94} hitSlop={8}>
          <Text
            text={actionLabel}
            weight="semibold"
            size="caption"
            style={themed($action)}
          />
        </AnimatedPressable>
      ) : (
        trailing
      )}
    </View>
  );
}

const $row: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing.xs,
});

const $copy: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $action: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.tint,
});
