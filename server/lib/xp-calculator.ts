/**
 * XP (Experience Points) Calculator
 * Calculates points earned for lesson completion with bonuses
 */

export interface XPCalculationInput {
  score: number;           // 0-100 percentage
  currentStreak: number;   // Current streak days
  dailyXpBefore: number;   // XP earned today before this lesson
  dailyGoal: number;       // User's daily goal
  lessonPreviouslyCompleted: boolean;
}

export interface XPCalculationResult {
  baseXp: number;
  perfectBonus: number;
  streakBonus: number;
  dailyGoalBonus: number;
  totalXp: number;
  crossedDailyGoal: boolean;
}

// Constants
export const BASE_XP = 10;
export const PERFECT_BONUS = 5;
export const DAILY_GOAL_BONUS = 10;
export const STREAK_BONUS_PER_WEEK = 1;
export const MAX_STREAK_BONUS_PERCENT = 0.5; // 50% max
export const PRACTICE_XP_MULTIPLIER = 0.5; // 50% for already completed lessons

/**
 * Calculate XP earned for completing a lesson
 */
export function calculateXP(input: XPCalculationInput): XPCalculationResult {
  const { 
    score, 
    currentStreak, 
    dailyXpBefore, 
    dailyGoal,
    lessonPreviouslyCompleted 
  } = input;

  // Base XP (reduced for practice/already completed)
  let baseXp = BASE_XP;
  if (lessonPreviouslyCompleted) {
    baseXp = Math.floor(BASE_XP * PRACTICE_XP_MULTIPLIER);
  }

  // Perfect score bonus
  const perfectBonus = score === 100 ? PERFECT_BONUS : 0;

  // Streak bonus: +1 XP per week of streak, capped at 50% of base
  const weeksStreaking = Math.floor(currentStreak / 7);
  const maxStreakBonus = Math.floor(baseXp * MAX_STREAK_BONUS_PERCENT);
  const streakBonus = Math.min(weeksStreaking * STREAK_BONUS_PER_WEEK, maxStreakBonus);

  // Calculate total before daily goal check
  const xpWithoutGoal = baseXp + perfectBonus + streakBonus;

  // Daily goal bonus (only if this lesson crosses the threshold)
  const dailyXpAfter = dailyXpBefore + xpWithoutGoal;
  const crossedDailyGoal = dailyXpBefore < dailyGoal && dailyXpAfter >= dailyGoal;
  const dailyGoalBonus = crossedDailyGoal ? DAILY_GOAL_BONUS : 0;

  // Total
  const totalXp = xpWithoutGoal + dailyGoalBonus;

  return {
    baseXp,
    perfectBonus,
    streakBonus,
    dailyGoalBonus,
    totalXp,
    crossedDailyGoal
  };
}

/**
 * Calculate score as percentage based on correct/incorrect answers
 */
export function calculateScore(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}
