/**
 * Streak System Unit Tests
 * 
 * Tests streak tracking and management
 */

import { describe, it, expect } from 'vitest';
import {
  updateStreak,
  isStreakActive,
  isStreakAtRisk,
  getStreakStatus,
  awardStreakFreeze,
  type StreakState
} from '../lib/streak';

// Helper to create dates
function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(12, 0, 0, 0); // Noon to avoid timezone issues
  return date;
}

function today(): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  return date;
}

describe('Streak System', () => {
  describe('STR-001: First practice', () => {
    it('should start streak at 1 for first practice', () => {
      const state: StreakState = {
        currentStreak: 0,
        longestStreak: 0,
        lastPracticeDate: null,
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(1);
      expect(result.streakMaintained).toBe(true);
      expect(result.streakLost).toBe(false);
    });
  });

  describe('STR-002: Consecutive day', () => {
    it('should increment streak when practiced yesterday', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(6);
      expect(result.longestStreak).toBe(6);
      expect(result.streakMaintained).toBe(true);
      expect(result.streakLost).toBe(false);
    });
  });

  describe('STR-003: Same day', () => {
    it('should not change streak when practiced same day', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 10,
        lastPracticeDate: today(),
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(5);
      expect(result.longestStreak).toBe(10);
      expect(result.streakMaintained).toBe(true);
    });
  });

  describe('STR-004: Missed day', () => {
    it('should reset streak when 2+ days passed', () => {
      const state: StreakState = {
        currentStreak: 10,
        longestStreak: 10,
        lastPracticeDate: daysAgo(2),
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(10); // Longest preserved
      expect(result.streakLost).toBe(true);
      expect(result.streakMaintained).toBe(false);
    });
  });

  describe('STR-005: Streak freeze used', () => {
    it('should use freeze when 2 days passed and freeze available', () => {
      const state: StreakState = {
        currentStreak: 10,
        longestStreak: 10,
        lastPracticeDate: daysAgo(2),
        streakFreezes: 1
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(11);
      expect(result.streakMaintained).toBe(true);
      expect(result.usedFreeze).toBe(true);
      expect(result.streakFreezes).toBe(0);
    });

    it('should not use freeze when 3+ days passed', () => {
      const state: StreakState = {
        currentStreak: 10,
        longestStreak: 10,
        lastPracticeDate: daysAgo(3),
        streakFreezes: 1
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(1); // Reset
      expect(result.usedFreeze).toBe(false);
      expect(result.streakFreezes).toBe(1); // Freeze not consumed
    });
  });

  describe('STR-006: Longest streak update', () => {
    it('should update longest streak when current exceeds it', () => {
      const state: StreakState = {
        currentStreak: 10,
        longestStreak: 10,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(11);
      expect(result.longestStreak).toBe(11);
    });

    it('should not update longest streak when current is lower', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 100,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      const result = updateStreak(state);
      
      expect(result.currentStreak).toBe(6);
      expect(result.longestStreak).toBe(100);
    });
  });

  describe('isStreakActive', () => {
    it('should return true when practiced today', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: today(),
        streakFreezes: 0
      };
      
      expect(isStreakActive(state)).toBe(true);
    });

    it('should return false when not practiced today', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      expect(isStreakActive(state)).toBe(false);
    });

    it('should return false when never practiced', () => {
      const state: StreakState = {
        currentStreak: 0,
        longestStreak: 0,
        lastPracticeDate: null,
        streakFreezes: 0
      };
      
      expect(isStreakActive(state)).toBe(false);
    });
  });

  describe('isStreakAtRisk', () => {
    it('should return true when last practiced yesterday', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      expect(isStreakAtRisk(state)).toBe(true);
    });

    it('should return false when practiced today', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: today(),
        streakFreezes: 0
      };
      
      expect(isStreakAtRisk(state)).toBe(false);
    });

    it('should return false when streak already lost', () => {
      const state: StreakState = {
        currentStreak: 0,
        longestStreak: 5,
        lastPracticeDate: daysAgo(5),
        streakFreezes: 0
      };
      
      expect(isStreakAtRisk(state)).toBe(false);
    });
  });

  describe('getStreakStatus', () => {
    it('should return encouraging message for new users', () => {
      const state: StreakState = {
        currentStreak: 0,
        longestStreak: 0,
        lastPracticeDate: null,
        streakFreezes: 0
      };
      
      expect(getStreakStatus(state)).toBe('Start your streak today!');
    });

    it('should show active streak with fire emoji', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: today(),
        streakFreezes: 0
      };
      
      expect(getStreakStatus(state)).toContain('5 day streak');
      expect(getStreakStatus(state)).toContain('🔥');
    });

    it('should warn about at-risk streak', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: daysAgo(1),
        streakFreezes: 0
      };
      
      expect(getStreakStatus(state)).toContain('at risk');
    });
  });

  describe('awardStreakFreeze', () => {
    it('should add a streak freeze', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: today(),
        streakFreezes: 0
      };
      
      const result = awardStreakFreeze(state);
      
      expect(result.streakFreezes).toBe(1);
    });

    it('should cap at maximum freezes', () => {
      const state: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastPracticeDate: today(),
        streakFreezes: 2
      };
      
      const result = awardStreakFreeze(state, 2);
      
      expect(result.streakFreezes).toBe(2);
    });
  });
});
