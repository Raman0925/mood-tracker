import {TextStyle, ViewStyle} from 'react-native';
import {Card} from '../ui/Card';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface StatCardProps {
  label: string;
  value: string;
  accentColor?: string;
}

export function StatCard(props: StatCardProps) {
  const {label, value, accentColor} = props;
  const {themed} = useAppTheme();

  return (
    <Card style={themed($card)}>
      <Text
        text={value}
        preset="heading"
        size="xl"
        style={[themed($value), accentColor ? {color: accentColor} : undefined]}
      />
      <Text text={label} size="xs" style={themed($label)} />
    </Card>
  );
}

const $card: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  alignItems: 'center',
  gap: theme.spacing.xxxs,
});

const $value: ThemedStyle<TextStyle> = () => ({});

const $label: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
  textAlign: 'center',
});
