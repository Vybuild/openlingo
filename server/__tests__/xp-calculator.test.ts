/**
 * XP Calculator Unit Tests
 * 
 * Tests XP calculation logic including bonuses
 */

import { describe, it, expect } from 'vitest';
import {
  calculateXP,
  calculateScore,
  BASE_XP,
  PERFECT_BONUS,
  DAILY_GOAL_BONUS,
  PRACTICE_XP_MULTIPLIER
} from '../lib/xp-calculator';

describe('XP Calculator', () => {
  describe('XP-001: Base XP award', () => {
    it('should award base XP for lesson completion', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 0,
        dailyXpBefore: 0,
        dailyGoal: 50,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.baseXp).toBe(BASE_XP);
    });
  });

  describe('XP-002: Perfect score bonus', () => {
    it('should award perfect bonus for 100% score', () => {
      const result = calculateXP({
        score: 100,
        currentStreak: 0,
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.perfectBonus).toBe(PERFECT_BONUS);
    });

    it('should not award perfect bonus for non-perfect score', () => {
      const result = calculateXP({
        score: 99,
        currentStreak: 0,
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.perfectBonus).toBe(0);
    });
  });

  describe('XP-003: Streak bonus week 1', () => {
    it('should award streak bonus after one week', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 7,
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.streakBonus).toBeGreaterThan(0);
    });

    it('should not award streak bonus for less than a week', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 6,
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.streakBonus).toBe(0);
    });
  });

  describe('XP-004: Streak bonus cap', () => {
    it('should cap streak bonus at 50% of base XP', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 1000, // Very long streak
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: false
      });
      
      const maxBonus = Math.floor(BASE_XP * 0.5);
      expect(result.streakBonus).toBeLessThanOrEqual(maxBonus);
    });
  });

  describe('XP-005: Daily goal completion', () => {
    it('should award bonus when crossing daily goal threshold', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 0,
        dailyXpBefore: 45, // Just under 50 goal
        dailyGoal: 50,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.dailyGoalBonus).toBe(DAILY_GOAL_BONUS);
      expect(result.crossedDailyGoal).toBe(true);
    });

    it('should not award bonus if already met goal', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 0,
        dailyXpBefore: 60, // Already above 50 goal
        dailyGoal: 50,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.dailyGoalBonus).toBe(0);
      expect(result.crossedDailyGoal).toBe(false);
    });

    it('should not award bonus if lesson does not cross threshold', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 0,
        dailyXpBefore: 30, // Too far below 50 goal
        dailyGoal: 50,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.dailyGoalBonus).toBe(0);
      expect(result.crossedDailyGoal).toBe(false);
    });
  });

  describe('XP-006: Combined bonuses', () => {
    it('should apply all bonuses when conditions met', () => {
      const result = calculateXP({
        score: 100,           // Perfect
        currentStreak: 14,    // 2 weeks
        dailyXpBefore: 45,    // Will cross goal
        dailyGoal: 50,
        lessonPreviouslyCompleted: false
      });
      
      expect(result.baseXp).toBe(BASE_XP);
      expect(result.perfectBonus).toBe(PERFECT_BONUS);
      expect(result.streakBonus).toBeGreaterThan(0);
      expect(result.dailyGoalBonus).toBe(DAILY_GOAL_BONUS);
      expect(result.totalXp).toBe(
        result.baseXp + result.perfectBonus + result.streakBonus + result.dailyGoalBonus
      );
    });
  });

  describe('Practice XP reduction', () => {
    it('should reduce base XP for previously completed lessons', () => {
      const result = calculateXP({
        score: 80,
        currentStreak: 0,
        dailyXpBefore: 0,
        dailyGoal: 100,
        lessonPreviouslyCompleted: true
      });
      
      expect(result.baseXp).toBe(Math.floor(BASE_XP * PRACTICE_XP_MULTIPLIER));
    });
  });

  describe('calculateScore', () => {
    it('should calculate percentage correctly', () => {
      expect(calculateScore(8, 10)).toBe(80);
      expect(calculateScore(10, 10)).toBe(100);
      expect(calculateScore(0, 10)).toBe(0);
    });

    it('should handle edge case of zero total', () => {
      expect(calculateScore(0, 0)).toBe(0);
    });

    it('should round to nearest integer', () => {
      expect(calculateScore(1, 3)).toBe(33);
      expect(calculateScore(2, 3)).toBe(67);
    });
  });
});
