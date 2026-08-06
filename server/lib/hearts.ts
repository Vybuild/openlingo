/**
 * Hearts System Manager
 * Handles hearts for the freemium mechanic
 */

export const MAX_HEARTS = 5;
export const HEART_REGEN_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes

export interface HeartsState {
  hearts: number;
  lastHeartLoss: Date | null;
}

export interface HeartsResult {
  hearts: number;
  isOutOfHearts: boolean;
  nextHeartAt: Date | null;
}

/**
 * Consume a heart when user makes a mistake
 */
export function consumeHeart(state: HeartsState, now: Date = new Date()): HeartsResult {
  const currentHearts = calculateCurrentHearts(state, now);
  
  if (currentHearts <= 0) {
    return {
      hearts: 0,
      isOutOfHearts: true,
      nextHeartAt: calculateNextHeartTime(state, now)
    };
  }

  const newHearts = Math.max(0, currentHearts - 1);
  
  return {
    hearts: newHearts,
    isOutOfHearts: newHearts === 0,
    nextHeartAt: newHearts < MAX_HEARTS ? calculateNextHeartTime(state, now) : null
  };
}

/**
 * Calculate current hearts including regeneration
 */
export function calculateCurrentHearts(state: HeartsState, now: Date = new Date()): number {
  if (!state.lastHeartLoss) {
    return state.hearts;
  }

  // If already at max, no regen needed
  if (state.hearts >= MAX_HEARTS) {
    return MAX_HEARTS;
  }

  // Calculate regenerated hearts
  const msSinceLastLoss = now.getTime() - state.lastHeartLoss.getTime();
  const heartsRegenerated = Math.floor(msSinceLastLoss / HEART_REGEN_INTERVAL_MS);
  
  // Cap at max hearts
  return Math.min(state.hearts + heartsRegenerated, MAX_HEARTS);
}

/**
 * Calculate when the next heart will be regenerated
 */
export function calculateNextHeartTime(state: HeartsState, now: Date = new Date()): Date | null {
  if (!state.lastHeartLoss || state.hearts >= MAX_HEARTS) {
    return null;
  }

  const msSinceLastLoss = now.getTime() - state.lastHeartLoss.getTime();
  const msUntilNextRegen = HEART_REGEN_INTERVAL_MS - (msSinceLastLoss % HEART_REGEN_INTERVAL_MS);
  
  return new Date(now.getTime() + msUntilNextRegen);
}

/**
 * Refill hearts to maximum
 */
export function refillHearts(): HeartsResult {
  return {
    hearts: MAX_HEARTS,
    isOutOfHearts: false,
    nextHeartAt: null
  };
}

/**
 * Check if user can attempt a challenge
 */
export function canAttemptChallenge(state: HeartsState, now: Date = new Date()): boolean {
  return calculateCurrentHearts(state, now) > 0;
}
