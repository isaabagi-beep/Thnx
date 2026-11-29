// Resets to false every time the app's JS context restarts (cold launch),
// but NOT on simple navigation within the app or on background/foreground
// resume — used to show the Thnx + quote opening ritual once per launch.
let launchRitualPlayed = false;

export function hasPlayedLaunchRitual(): boolean {
  return launchRitualPlayed;
}

export function markLaunchRitualPlayed(): void {
  launchRitualPlayed = true;
}
