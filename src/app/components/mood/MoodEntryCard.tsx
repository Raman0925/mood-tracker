import {TextStyle, View, ViewStyle} from 'react-native';
import {Card} from '../ui/Card';
import {FadeInView} from '../ui/FadeInView';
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
  /** Position in a staggered list, for the entrance animation. */
  index?: number;
  /** Larger treatment used for "today" on Home. */
  featured?: boolean;
}

/**
 * Read-only summary of a single logged day.
 *
 * The mood colour is carried by a vertical rail down the leading edge rather
 * than a dot. A rail scales with the card, survives long notes, and gives a
 * scrolling history a readable colour spine — you can see the shape of a week
 * without reading a single word.
 */
export function MoodEntryCard(props: MoodEntryCardProps) {
  const {
    moodScore,
    moodLabel,
    dateLabel,
    note,
    tagLabels = [],
    onPress,
    index = 0,
    featured = false,
  } = props;
  const {themed, theme} = useAppTheme();

  const moodColor =
    theme.colors.moodScale[Math.max(0, Math.min(4, moodScore - 1))];

  return (
    <FadeInView index={index}>
      <Card
        variant={featured ? 'glass' : 'elevated'}
        elevation={featured ? 'lg' : 'sm'}
        onPress={onPress}
        accessibilityLabel={`${moodLabel} mood, ${dateLabel}`}>
        <View style={themed($body)}>
          <View style={[themed($rail), {backgroundColor: moodColor}]} />

          <View style={themed($content)}>
            <View style={themed($headerRow)}>
              <Text
                text={moodLabel}
                weight="semibold"
                size={featured ? 'h3' : 'bodyLg'}
                style={themed($moodLabel)}
              />
              <Text preset="caption" text={dateLabel} />
            </View>

            {note ? (
              <Text
                text={note}
                numberOfLines={featured ? 4 : 2}
                style={themed($note)}
              />
            ) : null}

            {tagLabels.length > 0 ? (
              <View style={themed($tagRow)}>
                {tagLabels.map(label => (
                  <TagChip key={label} label={label} size="sm" />
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </Card>
    </FadeInView>
  );
}

const $body: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  gap: theme.spacing.ssm,
});

const $rail: ThemedStyle<ViewStyle> = theme => ({
  width: 4,
  borderRadius: theme.radius.pill,
});

const $content: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  gap: theme.spacing.xxs,
});

const $headerRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing.xs,
});

const $moodLabel: ThemedStyle<TextStyle> = () => ({
  flexShrink: 1,
});

const $note: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textSecondary,
});

const $tagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxs,
  marginTop: theme.spacing.xxs,
});
