import {Easing} from 'react-native-reanimated';

/**
 * Motion tokens.
 *
 * Two rules drive everything here:
 *
 * 1. Anything the user *directly manipulates* (a pressed button, a selected
 *    mood node) animates with a spring, because springs are interruptible and
 *    feel physical. Anything that merely *appears* (a screen, a card) uses a
 *    timing curve, because springs on entrances read as bouncy and cheap.
 * 2. Durations stay under 400ms. Above that, animation stops feeling
 *    responsive and starts feeling like latency.
 */
export const timing = {
  /** Legacy alias retained for existing call sites. */
  quick: 300,

  instant: 120,
  fast: 180,
  normal: 260,
  slow: 380,

  /** Delay between items in a staggered list entrance. */
  stagger: 55,
} as const;

/**
 * Standard easing: a decelerate curve. Fast out of the gate, gentle landing —
 * the same shape iOS and Material both use for entering elements.
 */
export const easing = {
  standard: Easing.bezier(0.22, 1, 0.36, 1),
  decelerate: Easing.out(Easing.cubic),
  accelerate: Easing.in(Easing.cubic),
  linear: Easing.linear,
} as const;

/** Spring presets tuned so nothing overshoots more than once. */
export const springs = {
  /** Press feedback — snappy, no visible wobble. */
  press: {damping: 18, stiffness: 320, mass: 0.7},
  /** Selection and layout changes — a single, soft settle. */
  gentle: {damping: 16, stiffness: 160, mass: 0.9},
  /** Celebratory emphasis (streaks). One deliberate bounce. */
  bouncy: {damping: 11, stiffness: 180, mass: 0.9},
} as const;

export type Timing = typeof timing;
export type Easings = typeof easing;
export type Springs = typeof springs;
