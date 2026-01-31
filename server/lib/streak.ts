/**
 * Streak Manager
 * Handles user streak tracking and calculations
 */

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: Date | null;
  streakFreezes: number;
}

export interface StreakUpdateResult {
  currentStreak: number;
  longestStreak: number;
  streakMaintained: boolean;
  streakLost: boolean;
  usedFreeze: boolean;
  streakFreezes: number;
}

/**
 * Update streak after completing a practice session
 */
export function updateStreak(state: StreakState, now: Date = new Date()): StreakUpdateResult {
  const today = startOfDay(now);
  const lastPractice = state.lastPracticeDate ? startOfDay(state.lastPracticeDate) : null;

  // First practice ever
  if (!lastPractice) {
    const newStreak = 1;
    return {
      currentStreak: newStreak,
      longestStreak: Math.max(state.longestStreak, newStreak),
      streakMaintained: true,
      streakLost: false,
      usedFreeze: false,
      streakFreezes: state.streakFreezes
    };
  }

  const daysSinceLastPractice = daysBetween(lastPractice, today);

  // Already practiced today
  if (daysSinceLastPractice === 0) {
    return {
      currentStreak: state.currentStreak,
      longestStreak: state.longestStreak,
      streakMaintained: true,
      streakLost: false,
      usedFreeze: false,
      streakFreezes: state.streakFreezes
    };
  }

  // Practiced yesterday - continue streak
  if (daysSinceLastPractice === 1) {
    const newStreak = state.currentStreak + 1;
    return {
      currentStreak: newStreak,
      longestStreak: Math.max(state.longestStreak, newStreak),
      streakMaintained: true,
      streakLost: false,
      usedFreeze: false,
      streakFreezes: state.streakFreezes
    };
  }

  // Missed one day - can use freeze if available
  if (daysSinceLastPractice === 2 && state.streakFreezes > 0) {
    const newStreak = state.currentStreak + 1;
    return {
      currentStreak: newStreak,
      longestStreak: Math.max(state.longestStreak, newStreak),
      streakMaintained: true,
      streakLost: false,
      usedFreeze: true,
      streakFreezes: state.streakFreezes - 1
    };
  }

  // Streak lost - reset to 1
  return {
    currentStreak: 1,
    longestStreak: state.longestStreak, // Don't update longest
    streakMaintained: false,
    streakLost: true,
    usedFreeze: false,
    streakFreezes: state.streakFreezes
  };
}

/**
 * Check if streak is currently active (practiced today)
 */
export function isStreakActive(state: StreakState, now: Date = new Date()): boolean {
  if (!state.lastPracticeDate) return false;
  
  const today = startOfDay(now);
  const lastPractice = startOfDay(state.lastPracticeDate);
  
  return daysBetween(lastPractice, today) === 0;
}

/**
 * Check if streak will be lost if no practice today
 */
export function isStreakAtRisk(state: StreakState, now: Date = new Date()): boolean {
  if (!state.lastPracticeDate || state.currentStreak === 0) return false;
  
  const today = startOfDay(now);
  const lastPractice = startOfDay(state.lastPracticeDate);
  const daysSince = daysBetween(lastPractice, today);
  
  // At risk if last practiced yesterday and haven't practiced today
  return daysSince === 1;
}

/**
 * Get the streak status message
 */
export function getStreakStatus(state: StreakState, now: Date = new Date()): string {
  if (!state.lastPracticeDate || state.currentStreak === 0) {
    return 'Start your streak today!';
  }

  if (isStreakActive(state, now)) {
    return `${state.currentStreak} day streak! 🔥`;
  }

  if (isStreakAtRisk(state, now)) {
    return `${state.currentStreak} day streak at risk! Practice now!`;
  }

  return 'Streak lost. Start a new one today!';
}

/**
 * Award a streak freeze
 */
export function awardStreakFreeze(state: StreakState, maxFreezes: number = 2): StreakState {
  return {
    ...state,
    streakFreezes: Math.min(state.streakFreezes + 1, maxFreezes)
  };
}

// Helper functions

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysBetween(date1: Date, date2: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((date2.getTime() - date1.getTime()) / msPerDay);
}
