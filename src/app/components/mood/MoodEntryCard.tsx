import {Pressable, TextStyle, View, ViewStyle} from 'react-native';
import {Card} from '../ui/Card';
import {Text} from '../Text';
import {TagChip} from './TagChip';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface MoodEntryCardProps {
  moodScore: number;
  moodLabel: string;
  dateLabel: string;
  note?: string;
  tagLabels?: string[];
  onPress?: () => void;
}

/** Read-only summary of a single logged day, used in History and Calendar detail. */
export function MoodEntryCard(props: MoodEntryCardProps) {
  const {moodScore, moodLabel, dateLabel, note, tagLabels = [], onPress} = props;
  const {themed, theme} = useAppTheme();
  const dotColor = theme.colors.moodScale[Math.max(0, Math.min(4, moodScore - 1))];

  const body = (
    <Card>
      <View style={themed($header)}>
        <View style={[$dot, {backgroundColor: dotColor}]} />
        <Text text={moodLabel} weight="medium" style={themed($moodLabel)} />
        <Text text={dateLabel} size="xs" style={themed($date)} />
      </View>
      {note ? (
        <Text text={note} numberOfLines={2} style={themed($note)} />
      ) : null}
      {tagLabels.length > 0 ? (
        <View style={themed($tagRow)}>
          {tagLabels.map(label => (
            <TagChip key={label} label={label} />
          ))}
        </View>
      ) : null}
    </Card>
  );

  if (!onPress) {
    return body;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${moodLabel} mood, ${dateLabel}`}>
      {body}
    </Pressable>
  );
}

const $dot: ViewStyle = {
  width: 12,
  height: 12,
  borderRadius: 6,
};

const $header: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xxs,
});

const $moodLabel: ThemedStyle<TextStyle> = () => ({
  flex: 1,
});

const $date: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $note: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxs,
});

const $tagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxxs,
  marginTop: theme.spacing.xs,
});
