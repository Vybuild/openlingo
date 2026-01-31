/**
 * FSRS (Free Spaced Repetition Scheduler) Algorithm Implementation
 * Based on the Anki FSRS algorithm by Jarrett Ye
 * 
 * Reference: https://github.com/open-spaced-repetition/fsrs4anki
 */

export enum Rating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4
}

export enum State {
  New = 'new',
  Learning = 'learning',
  Review = 'review',
  Relearning = 'relearning'
}

export interface FSRSCard {
  difficulty: number;
  stability: number;
  lastReview: Date | null;
  reps: number;
  lapses: number;
  state: State;
  scheduledDays: number;
}

export interface ReviewLog {
  rating: Rating;
  scheduledDays: number;
  elapsedDays: number;
  review: Date;
  state: State;
}

export interface FSRSParameters {
  requestRetention: number;
  maximumInterval: number;
  w: number[]; // 17 parameters
}

export const DEFAULT_PARAMETERS: FSRSParameters = {
  requestRetention: 0.9,
  maximumInterval: 365,
  w: [
    0.4, 0.6, 2.4, 5.8,    // w0-w3: initial stability for Again, Hard, Good, Easy
    4.93, 0.94, 0.86, 0.01, // w4-w7: difficulty parameters
    1.49, 0.14, 0.94,       // w8-w10: stability parameters
    2.18, 0.05, 0.34, 1.26, // w11-w14: difficulty decay
    0.29, 2.61              // w15-w16: forgetting parameters
  ]
};

export class FSRSEngine {
  private params: FSRSParameters;

  constructor(params: Partial<FSRSParameters> = {}) {
    this.params = { ...DEFAULT_PARAMETERS, ...params };
  }

  /**
   * Create a new card with default values
   */
  createCard(): FSRSCard {
    return {
      difficulty: 0,
      stability: 0,
      lastReview: null,
      reps: 0,
      lapses: 0,
      state: State.New,
      scheduledDays: 0
    };
  }

  /**
   * Calculate the next state after a review
   */
  nextState(card: FSRSCard, rating: Rating, now: Date = new Date()): FSRSCard {
    const newCard = { ...card };
    
    if (card.state === State.New) {
      return this.handleNewCard(newCard, rating, now);
    }
    
    return this.handleReviewCard(newCard, rating, now);
  }

  private handleNewCard(card: FSRSCard, rating: Rating, now: Date): FSRSCard {
    card.reps = 1;
    card.lastReview = now;

    // Initial stability based on rating (w0-w3)
    const initialStability = this.params.w[rating - 1];
    card.stability = Math.max(initialStability, 0.1);

    // Initial difficulty based on rating
    card.difficulty = this.initDifficulty(rating);

    if (rating === Rating.Again) {
      card.state = State.Learning;
      card.lapses = 1;
      card.scheduledDays = 0; // Same day
    } else if (rating === Rating.Hard) {
      card.state = State.Learning;
      card.scheduledDays = 1;
    } else {
      card.state = State.Review;
      card.scheduledDays = this.nextInterval(card.stability);
    }

    return card;
  }

  private handleReviewCard(card: FSRSCard, rating: Rating, now: Date): FSRSCard {
    const elapsedDays = this.daysBetween(card.lastReview!, now);
    const retrievability = this.retrievability(elapsedDays, card.stability);
    
    card.reps += 1;
    card.lastReview = now;

    // Update difficulty
    card.difficulty = this.nextDifficulty(card.difficulty, rating);

    if (rating === Rating.Again) {
      card.lapses += 1;
      card.state = State.Relearning;
      card.stability = this.nextForgetStability(
        card.difficulty,
        card.stability,
        retrievability
      );
      card.scheduledDays = 0;
    } else {
      card.state = State.Review;
      card.stability = this.nextRecallStability(
        card.difficulty,
        card.stability,
        retrievability,
        rating
      );
      card.scheduledDays = this.nextInterval(card.stability);
    }

    return card;
  }

  /**
   * Calculate initial difficulty (D0) based on first rating
   * D0(G) = w4 - (G - 3) * w5
   */
  private initDifficulty(rating: Rating): number {
    const { w } = this.params;
    const d = w[4] - (rating - 3) * w[5];
    return this.clampDifficulty(d);
  }

  /**
   * Calculate next difficulty after review
   * D' = w6 * D0(3) + (1 - w6) * (D - w7 * (G - 3))
   */
  private nextDifficulty(difficulty: number, rating: Rating): number {
    const { w } = this.params;
    const d0 = w[4]; // D0(3) = w4 when G=3
    const d = w[6] * d0 + (1 - w[6]) * (difficulty - w[7] * (rating - 3));
    return this.clampDifficulty(d);
  }

  /**
   * Clamp difficulty to valid range [1, 10]
   */
  private clampDifficulty(d: number): number {
    return Math.min(Math.max(d, 1), 10);
  }

  /**
   * Calculate retrievability (probability of recall)
   * R(t, S) = (1 + t / (9 * S))^(-1)
   */
  retrievability(elapsedDays: number, stability: number): number {
    if (stability <= 0) return 0;
    return Math.pow(1 + elapsedDays / (9 * stability), -1);
  }

  /**
   * Calculate next stability after successful recall
   * S'_r(D, S, R, G) = S * (e^w8 * (11 - D) * S^(-w9) * (e^(w10 * (1-R)) - 1) * h(G) + 1)
   */
  private nextRecallStability(
    difficulty: number,
    stability: number,
    retrievability: number,
    rating: Rating
  ): number {
    const { w } = this.params;
    
    // Hard penalty / Easy bonus multiplier
    let hardPenalty = 1;
    let easyBonus = 1;
    
    if (rating === Rating.Hard) {
      hardPenalty = w[15];
    } else if (rating === Rating.Easy) {
      easyBonus = w[16];
    }

    const s = stability * (
      Math.exp(w[8]) *
      (11 - difficulty) *
      Math.pow(stability, -w[9]) *
      (Math.exp(w[10] * (1 - retrievability)) - 1) *
      hardPenalty *
      easyBonus +
      1
    );

    return Math.min(s, this.params.maximumInterval);
  }

  /**
   * Calculate next stability after forgetting (lapse)
   * S'_f(D, S, R) = w11 * D^(-w12) * ((S + 1)^w13 - 1) * e^(w14 * (1-R))
   */
  private nextForgetStability(
    difficulty: number,
    stability: number,
    retrievability: number
  ): number {
    const { w } = this.params;
    
    const s = w[11] *
      Math.pow(difficulty, -w[12]) *
      (Math.pow(stability + 1, w[13]) - 1) *
      Math.exp(w[14] * (1 - retrievability));

    return Math.max(s, 0.1);
  }

  /**
   * Calculate next interval based on stability and requested retention
   * I(S, R) = S * 9 * (1/R - 1)
   */
  private nextInterval(stability: number): number {
    const { requestRetention, maximumInterval } = this.params;
    const interval = Math.round(stability * 9 * (1 / requestRetention - 1));
    return Math.min(Math.max(interval, 1), maximumInterval);
  }

  /**
   * Calculate days between two dates
   */
  private daysBetween(date1: Date, date2: Date): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.floor((date2.getTime() - date1.getTime()) / msPerDay);
  }

  /**
   * Get all scheduling options for preview
   */
  getSchedulingCards(card: FSRSCard, now: Date = new Date()): Record<Rating, FSRSCard> {
    return {
      [Rating.Again]: this.nextState(card, Rating.Again, now),
      [Rating.Hard]: this.nextState(card, Rating.Hard, now),
      [Rating.Good]: this.nextState(card, Rating.Good, now),
      [Rating.Easy]: this.nextState(card, Rating.Easy, now)
    };
  }
}

export const fsrs = new FSRSEngine();
