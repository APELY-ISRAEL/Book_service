/** Timings of the intro screen (ms), in playback order. */
export const IntroTiming = {
  logoDelay: 150,
  titleDelay: 650,
  taglineDelay: 950,
  progressDelay: 900,
  /** Total time before moving on to the welcome screen. */
  total: 2800,
  /** Shorter stay when the user asked the OS to reduce motion. */
  totalReducedMotion: 1200,
  ringPeriod: 2400,
  fade: 450,
} as const;
