/**
 * Daily reminder scheduling. Not wired to a real notification backend yet —
 * @notifee/react-native isn't installed (it needs native pod/gradle linking
 * this environment can't run). The interface below is what SettingsScreen
 * calls; swap the bodies for real Notifee calls once the package is added.
 */

export async function scheduleDailyReminder(time: string): Promise<void> {
  console.warn(
    `[notifications] scheduleDailyReminder(${time}) is a stub — install @notifee/react-native and implement scheduling to enable real reminders.`,
  );
}

export async function cancelReminder(): Promise<void> {
  console.warn(
    '[notifications] cancelReminder is a stub — install @notifee/react-native to enable real reminders.',
  );
}
