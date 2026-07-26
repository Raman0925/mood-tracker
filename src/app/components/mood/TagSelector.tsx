import {StyleProp, View, ViewStyle} from 'react-native';
import {TagChip} from './TagChip';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface SelectableTag {
  id: string;
  label: string;
}

export interface TagSelectorProps {
  tags: SelectableTag[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  style?: StyleProp<ViewStyle>;
}

/** A wrapping row of toggleable tag chips. Custom-tag creation lives in the screen, not here. */
export function TagSelector(props: TagSelectorProps) {
  const {tags, selectedIds, onToggle, style} = props;
  const {themed} = useAppTheme();

  return (
    <View style={[themed($wrap), style]}>
      {tags.map(tag => (
        <TagChip
          key={tag.id}
          label={tag.label}
          selected={selectedIds.includes(tag.id)}
          onPress={() => onToggle(tag.id)}
        />
      ))}
    </View>
  );
}

const $wrap: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxs,
});
