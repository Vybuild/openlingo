/**
 * FSRS Algorithm Unit Tests
 * 
 * Tests the Free Spaced Repetition Scheduler implementation
 * Reference: Anki FSRS algorithm
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { 
  FSRSEngine, 
  Rating, 
  State, 
  DEFAULT_PARAMETERS,
  type FSRSCard 
} from '../lib/fsrs';

describe('FSRSEngine', () => {
  let engine: FSRSEngine;
  
  beforeEach(() => {
    engine = new FSRSEngine();
  });

  describe('createCard', () => {
    it('should create a new card with default values', () => {
      const card = engine.createCard();
      
      expect(card.difficulty).toBe(0);
      expect(card.stability).toBe(0);
      expect(card.lastReview).toBeNull();
      expect(card.reps).toBe(0);
      expect(card.lapses).toBe(0);
      expect(card.state).toBe(State.New);
      expect(card.scheduledDays).toBe(0);
    });
  });

  describe('FSRS-001: New card with Good rating', () => {
    it('should transition to review state with positive stability', () => {
      const card = engine.createCard();
      const result = engine.nextState(card, Rating.Good);
      
      expect(result.state).toBe(State.Review);
      expect(result.stability).toBeGreaterThan(0);
      expect(result.reps).toBe(1);
      expect(result.lapses).toBe(0);
      expect(result.lastReview).toBeInstanceOf(Date);
    });

    it('should have stability matching w2 parameter', () => {
      const card = engine.createCard();
      const result = engine.nextState(card, Rating.Good);
      
      // Good rating uses w[2] = 2.4 for initial stability
      expect(result.stability).toBeCloseTo(DEFAULT_PARAMETERS.w[2], 1);
    });
  });

  describe('FSRS-002: New card with Again rating', () => {
    it('should transition to learning state with lapse', () => {
      const card = engine.createCard();
      const result = engine.nextState(card, Rating.Again);
      
      expect(result.state).toBe(State.Learning);
      expect(result.lapses).toBe(1);
      expect(result.scheduledDays).toBe(0);
    });

    it('should have low initial stability', () => {
      const card = engine.createCard();
      const result = engine.nextState(card, Rating.Again);
      
      // Again rating uses w[0] = 0.4 for initial stability
      expect(result.stability).toBeCloseTo(DEFAULT_PARAMETERS.w[0], 1);
    });
  });

  describe('FSRS-003: Review card recall success', () => {
    it('should increase stability after successful recall', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 10,
        lastReview: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        reps: 1,
        lapses: 0,
        state: State.Review,
        scheduledDays: 1
      };
      
      const result = engine.nextState(card, Rating.Good);
      
      expect(result.stability).toBeGreaterThan(card.stability);
      expect(result.state).toBe(State.Review);
      expect(result.reps).toBe(2);
    });
  });

  describe('FSRS-004: Review card lapse', () => {
    it('should increment lapses and enter relearning state', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 10,
        lastReview: new Date(Date.now() - 24 * 60 * 60 * 1000),
        reps: 5,
        lapses: 0,
        state: State.Review,
        scheduledDays: 1
      };
      
      const result = engine.nextState(card, Rating.Again);
      
      expect(result.lapses).toBe(1);
      expect(result.state).toBe(State.Relearning);
      expect(result.scheduledDays).toBe(0);
    });
  });

  describe('FSRS-005: Difficulty bounds', () => {
    it('should clamp difficulty to minimum of 1', () => {
      const card = engine.createCard();
      // Easy rating should produce low difficulty
      const result = engine.nextState(card, Rating.Easy);
      
      expect(result.difficulty).toBeGreaterThanOrEqual(1);
    });

    it('should clamp difficulty to maximum of 10', () => {
      // Start with high difficulty card
      const card: FSRSCard = {
        difficulty: 10,
        stability: 5,
        lastReview: new Date(Date.now() - 24 * 60 * 60 * 1000),
        reps: 10,
        lapses: 5,
        state: State.Review,
        scheduledDays: 1
      };
      
      // Again should try to increase difficulty
      const result = engine.nextState(card, Rating.Again);
      
      expect(result.difficulty).toBeLessThanOrEqual(10);
    });
  });

  describe('FSRS-006: Stability calculation', () => {
    it('should calculate stability based on formula', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 5,
        lastReview: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        reps: 3,
        lapses: 0,
        state: State.Review,
        scheduledDays: 5
      };
      
      const result = engine.nextState(card, Rating.Good);
      
      // Stability should be a positive number
      expect(result.stability).toBeGreaterThan(0);
      // Stability should be finite
      expect(Number.isFinite(result.stability)).toBe(true);
    });
  });

  describe('FSRS-007: Interval calculation', () => {
    it('should return positive integer days', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 10,
        lastReview: new Date(),
        reps: 1,
        lapses: 0,
        state: State.Review,
        scheduledDays: 1
      };
      
      const result = engine.nextState(card, Rating.Good);
      
      expect(result.scheduledDays).toBeGreaterThan(0);
      expect(Number.isInteger(result.scheduledDays)).toBe(true);
    });
  });

  describe('FSRS-008: Maximum interval', () => {
    it('should cap interval at maximumInterval', () => {
      // Card with very high stability
      const card: FSRSCard = {
        difficulty: 1, // Low difficulty
        stability: 1000, // Very high stability
        lastReview: new Date(),
        reps: 50,
        lapses: 0,
        state: State.Review,
        scheduledDays: 365
      };
      
      const result = engine.nextState(card, Rating.Easy);
      
      expect(result.scheduledDays).toBeLessThanOrEqual(DEFAULT_PARAMETERS.maximumInterval);
    });
  });

  describe('retrievability', () => {
    it('should return 1 at time 0', () => {
      const r = engine.retrievability(0, 10);
      expect(r).toBeCloseTo(1, 2);
    });

    it('should decrease over time', () => {
      const r1 = engine.retrievability(1, 10);
      const r5 = engine.retrievability(5, 10);
      const r10 = engine.retrievability(10, 10);
      
      expect(r1).toBeGreaterThan(r5);
      expect(r5).toBeGreaterThan(r10);
    });

    it('should return 0 for zero stability', () => {
      const r = engine.retrievability(5, 0);
      expect(r).toBe(0);
    });
  });

  describe('getSchedulingCards', () => {
    it('should return all four rating options', () => {
      const card = engine.createCard();
      const options = engine.getSchedulingCards(card);
      
      expect(options[Rating.Again]).toBeDefined();
      expect(options[Rating.Hard]).toBeDefined();
      expect(options[Rating.Good]).toBeDefined();
      expect(options[Rating.Easy]).toBeDefined();
    });

    it('should have increasing intervals for better ratings', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 10,
        lastReview: new Date(),
        reps: 3,
        lapses: 0,
        state: State.Review,
        scheduledDays: 5
      };
      
      const options = engine.getSchedulingCards(card);
      
      expect(options[Rating.Again].scheduledDays).toBeLessThanOrEqual(
        options[Rating.Hard].scheduledDays
      );
      expect(options[Rating.Hard].scheduledDays).toBeLessThanOrEqual(
        options[Rating.Good].scheduledDays
      );
      expect(options[Rating.Good].scheduledDays).toBeLessThanOrEqual(
        options[Rating.Easy].scheduledDays
      );
    });
  });

  describe('Custom parameters', () => {
    it('should accept custom parameters', () => {
      const customEngine = new FSRSEngine({
        requestRetention: 0.85,
        maximumInterval: 180
      });
      
      const card = customEngine.createCard();
      const result = customEngine.nextState(card, Rating.Good);
      
      expect(result.scheduledDays).toBeLessThanOrEqual(180);
    });
  });
});
