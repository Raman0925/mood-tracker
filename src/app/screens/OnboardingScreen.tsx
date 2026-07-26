import {useState} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import {Button, Screen, Text, TextField} from '../components';
import {settingsStore} from '../models/SettingsStore';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

const SLIDES = [
  {
    title: 'Mira',
    body: 'A quiet place to notice how your days feel — nothing more, nothing less.',
  },
  {
    title: 'Ten seconds a day',
    body: 'Pick a mood, add a note if you want one, and you\'re done. No streak pressure, no judgment.',
  },
  {
    title: 'Reflection, not scoring',
    body: 'Over time you\'ll see gentle patterns — what tends to lift a day, what tends to weigh on it.',
  },
] as const;

export function OnboardingScreen() {
  const {themed, theme} = useAppTheme();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  const isLastStep = step === SLIDES.length - 1;
  const slide = SLIDES[step];

  function handleNext() {
    if (isLastStep) {
      settingsStore.completeOnboarding(name.trim() || undefined);
      return;
    }
    setStep(current => current + 1);
  }

  return (
    <Screen preset="fixed" style={themed($container)}>
      <View style={themed($content)}>
        <Text preset="heading" text={slide.title} />
        <Text text={slide.body} style={themed($body)} />

        {isLastStep ? (
          <TextField
            label="What should we call you? (optional)"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            containerStyle={themed($nameField)}
          />
        ) : null}
      </View>

      <View style={themed($footer)}>
        <View style={themed($dots)}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                $dot,
                {
                  backgroundColor:
                    index === step ? theme.colors.tint : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>
        <Button
          label={isLastStep ? 'Get started' : 'Next'}
          onPress={handleNext}
        />
      </View>
    </Screen>
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.md,
  justifyContent: 'space-between',
});

const $content: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.xl,
  gap: theme.spacing.xs,
});

const $body: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $nameField: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.md,
});

const $footer: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.sm,
  paddingBottom: theme.spacing.md,
});

const $dots: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  justifyContent: 'center',
  gap: theme.spacing.xxs,
});

const $dot: ViewStyle = {
  width: 8,
  height: 8,
  borderRadius: 4,
};
