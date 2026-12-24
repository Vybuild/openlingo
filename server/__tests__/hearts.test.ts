/**
 * Hearts System Unit Tests
 * 
 * Tests the hearts/lives freemium mechanic
 */

import { describe, it, expect } from 'vitest';
import {
  consumeHeart,
  calculateCurrentHearts,
  calculateNextHeartTime,
  refillHearts,
  canAttemptChallenge,
  MAX_HEARTS,
  HEART_REGEN_INTERVAL_MS
} from '../lib/hearts';

describe('Hearts System', () => {
  describe('HRT-001: Consume heart', () => {
    it('should decrease hearts by 1', () => {
      const state = {
        hearts: 5,
        lastHeartLoss: null
      };
      
      const result = consumeHeart(state);
      
      expect(result.hearts).toBe(4);
      expect(result.isOutOfHearts).toBe(false);
    });
  });

  describe('HRT-002: Out of hearts', () => {
    it('should flag when hearts reach 0', () => {
      const state = {
        hearts: 1,
        lastHeartLoss: null
      };
      
      const result = consumeHeart(state);
      
      expect(result.hearts).toBe(0);
      expect(result.isOutOfHearts).toBe(true);
    });
  });

  describe('HRT-003: Cannot go negative', () => {
    it('should not allow hearts below 0', () => {
      const state = {
        hearts: 0,
        lastHeartLoss: new Date()
      };
      
      const result = consumeHeart(state);
      
      expect(result.hearts).toBe(0);
      expect(result.isOutOfHearts).toBe(true);
    });
  });

  describe('HRT-004: Refill hearts', () => {
    it('should refill to max hearts', () => {
      const result = refillHearts();
      
      expect(result.hearts).toBe(MAX_HEARTS);
      expect(result.isOutOfHearts).toBe(false);
      expect(result.nextHeartAt).toBeNull();
    });
  });

  describe('HRT-005: Heart regeneration', () => {
    it('should regenerate 1 heart after 30 minutes', () => {
      const thirtyMinutesAgo = new Date(Date.now() - HEART_REGEN_INTERVAL_MS);
      const state = {
        hearts: 2,
        lastHeartLoss: thirtyMinutesAgo
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(3);
    });

    it('should regenerate multiple hearts over time', () => {
      const twoHoursAgo = new Date(Date.now() - 4 * HEART_REGEN_INTERVAL_MS);
      const state = {
        hearts: 1,
        lastHeartLoss: twoHoursAgo
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(5); // 1 + 4 regenerated
    });
  });

  describe('HRT-006: Regen cap', () => {
    it('should cap regeneration at max hearts', () => {
      const longTimeAgo = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day
      const state = {
        hearts: 3,
        lastHeartLoss: longTimeAgo
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(MAX_HEARTS);
    });

    it('should not exceed max even with many elapsed intervals', () => {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const state = {
        hearts: 1,
        lastHeartLoss: weekAgo
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(MAX_HEARTS);
      expect(currentHearts).not.toBe(MAX_HEARTS + 100); // Not 9 or higher
    });
  });

  describe('calculateNextHeartTime', () => {
    it('should return null when at max hearts', () => {
      const state = {
        hearts: MAX_HEARTS,
        lastHeartLoss: null
      };
      
      const nextTime = calculateNextHeartTime(state);
      
      expect(nextTime).toBeNull();
    });

    it('should return future date when hearts are low', () => {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const state = {
        hearts: 3,
        lastHeartLoss: tenMinutesAgo
      };
      
      const nextTime = calculateNextHeartTime(state);
      
      expect(nextTime).not.toBeNull();
      expect(nextTime!.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('canAttemptChallenge', () => {
    it('should allow attempt when hearts available', () => {
      const state = {
        hearts: 1,
        lastHeartLoss: null
      };
      
      expect(canAttemptChallenge(state)).toBe(true);
    });

    it('should not allow attempt when out of hearts', () => {
      const state = {
        hearts: 0,
        lastHeartLoss: new Date() // Just lost
      };
      
      expect(canAttemptChallenge(state)).toBe(false);
    });

    it('should allow attempt after hearts regenerated', () => {
      const longTimeAgo = new Date(Date.now() - HEART_REGEN_INTERVAL_MS * 2);
      const state = {
        hearts: 0,
        lastHeartLoss: longTimeAgo
      };
      
      expect(canAttemptChallenge(state)).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should handle null lastHeartLoss', () => {
      const state = {
        hearts: 3,
        lastHeartLoss: null
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(3);
    });

    it('should handle state at exactly max hearts', () => {
      const state = {
        hearts: MAX_HEARTS,
        lastHeartLoss: null
      };
      
      const currentHearts = calculateCurrentHearts(state);
      
      expect(currentHearts).toBe(MAX_HEARTS);
    });
  });
});
