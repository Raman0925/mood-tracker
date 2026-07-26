import {ReactNode} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/** A calm placeholder for empty lists/screens — observational tone, not a dead end. */
export function EmptyState(props: EmptyStateProps) {
  const {title, description, action} = props;
  const {themed} = useAppTheme();

  return (
    <View style={themed($container)}>
      <Text preset="subheading" text={title} style={themed($title)} />
      {description ? (
        <Text text={description} style={themed($description)} />
      ) : null}
      {action}
    </View>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: theme.spacing.xl,
  paddingHorizontal: theme.spacing.md,
  gap: theme.spacing.xs,
});

const $title: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});

const $description: ThemedStyle<TextStyle> = theme => ({
  textAlign: 'center',
  color: theme.colors.textDim,
  marginBottom: theme.spacing.xs,
});
