import {useState} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {Button, Screen, Text, TextField} from '../components';
import {settingsStore} from '../models/SettingsStore';
import {useAppTheme} from '../utils/useAppTheme';
import {useReduceMotion} from '../utils/useReduceMotion';
import type {ThemedStyle} from '../theme';

const SLIDES = [
  {
    glyph: '◍',
    title: 'Mira',
    body: 'A quiet place to notice how your days feel — nothing more, nothing less.',
  },
  {
    glyph: '◑',
    title: 'Ten seconds a day',
    body: "Pick a mood, add a note if you want one, and you're done. No streak pressure, no judgment.",
  },
  {
    glyph: '◕',
    title: 'Reflection, not scoring',
    body: "Over time you'll see gentle patterns — what tends to lift a day, what tends to weigh on it.",
  },
] as const;

/**
 * Onboarding.
 *
 * Full-bleed gradient, one idea per slide, and an escape hatch on every step.
 * The pill-style progress indicator (active dot widens rather than a new dot
 * lighting up) reads as a progress bar and a page count at once, which is the
 * dominant pattern in premium onboarding for good reason.
 */
export function OnboardingScreen() {
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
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
    <Screen preset="fixed" useSafeArea={false}>
      <LinearGradient
        colors={[...theme.colors.gradients.hero]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={themed($fill)}>
        <View style={themed($container)}>
          <View style={themed($content)}>
            <Animated.View
              key={`glyph-${step}`}
              entering={reduceMotion ? undefined : FadeIn.duration(320)}
              exiting={reduceMotion ? undefined : FadeOut.duration(140)}
              style={themed($halo)}>
              <Text text={slide.glyph} size="display" style={themed($glyph)} />
            </Animated.View>

            <Animated.View
              key={`copy-${step}`}
              entering={
                reduceMotion ? undefined : FadeInDown.duration(320).delay(60)
              }
              exiting={reduceMotion ? undefined : FadeOut.duration(140)}
              style={themed($copy)}>
              <Text preset="display" text={slide.title} style={themed($title)} />
              <Text text={slide.body} style={themed($bodyCopy)} />
            </Animated.View>

            {isLastStep ? (
              <Animated.View
                entering={
                  reduceMotion ? undefined : FadeInDown.duration(320).delay(160)
                }>
                <TextField
                  label="What should we call you? (optional)"
                  placeholder="Your name"
                  value={name}
                  onChangeText={setName}
                  containerStyle={themed($nameField)}
                  returnKeyType="done"
                  onSubmitEditing={handleNext}
                />
              </Animated.View>
            ) : null}
          </View>

          <View style={themed($footer)}>
            <View style={themed($dots)}>
              {SLIDES.map((_, index) => (
                <ProgressDot
                  key={index}
                  active={index === step}
                  reduceMotion={reduceMotion}
                />
              ))}
            </View>

            <Button
              label={isLastStep ? 'Get started' : 'Next'}
              size="lg"
              fullWidth
              variant="secondary"
              onPress={handleNext}
            />

            {!isLastStep ? (
              <Button
                label="Skip"
                variant="ghost"
                onPress={() => setStep(SLIDES.length - 1)}
                textStyle={themed($skip)}
              />
            ) : null}
          </View>
        </View>
      </LinearGradient>
    </Screen>
  );
}

function ProgressDot(props: {active: boolean; reduceMotion: boolean}) {
  const {active, reduceMotion} = props;
  const {themed, theme} = useAppTheme();
  const width = useSharedValue(active ? 26 : 8);

  width.value = reduceMotion
    ? withTiming(active ? 26 : 8, {duration: 0})
    : withSpring(active ? 26 : 8, theme.springs.gentle);

  const animated = useAnimatedStyle(() => ({
    width: width.value,
    opacity: active ? 1 : 0.4,
  }));

  return <Animated.View style={[themed($dot), animated]} />;
}

const $fill: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.md,
  paddingTop: theme.spacing.xxxl,
  paddingBottom: theme.spacing.xl,
  justifyContent: 'space-between',
});

const $content: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.md,
});

const $halo: ThemedStyle<ViewStyle> = theme => ({
  width: 88,
  height: 88,
  borderRadius: theme.radius.pill,
  backgroundColor: 'rgba(255,255,255,0.14)',
  alignItems: 'center',
  justifyContent: 'center',
});

const $glyph: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
});

const $copy: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});

const $title: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
});

const $bodyCopy: ThemedStyle<TextStyle> = () => ({
  color: 'rgba(255,255,255,0.8)',
  fontSize: 17,
  lineHeight: 26,
  maxWidth: 340,
});

const $nameField: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.xs,
});

const $footer: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.ssm,
});

const $dots: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  justifyContent: 'center',
  gap: theme.spacing.xxs,
  marginBottom: theme.spacing.xs,
});

const $dot: ThemedStyle<ViewStyle> = theme => ({
  height: 8,
  borderRadius: theme.radius.pill,
  backgroundColor: '#FFFFFF',
});

const $skip: ThemedStyle<TextStyle> = () => ({
  color: 'rgba(255,255,255,0.72)',
});
