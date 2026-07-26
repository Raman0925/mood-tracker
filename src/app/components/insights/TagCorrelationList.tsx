import {TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface TagCorrelationItem {
  tagLabel: string;
  average: number;
}

export interface TagCorrelationListProps {
  items: TagCorrelationItem[];
}

/** Rows of tag -> average mood, ordered by the caller (screen decides sort). */
export function TagCorrelationList(props: TagCorrelationListProps) {
  const {items} = props;
  const {themed, theme} = useAppTheme();

  return (
    <View style={themed($list)}>
      {items.map(item => {
        const colorIndex = Math.min(4, Math.max(0, Math.round(item.average) - 1));
        return (
          <View key={item.tagLabel} style={themed($row)}>
            <View
              style={[$dot, {backgroundColor: theme.colors.moodScale[colorIndex]}]}
            />
            <Text text={item.tagLabel} style={themed($label)} />
            <Text text={item.average.toFixed(1)} weight="medium" />
          </View>
        );
      })}
    </View>
  );
}

const $list: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});

const $row: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xs,
});

const $dot: ViewStyle = {
  width: 10,
  height: 10,
  borderRadius: 5,
};

const $label: ThemedStyle<TextStyle> = () => ({
  flex: 1,
});
