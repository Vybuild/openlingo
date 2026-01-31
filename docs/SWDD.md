# OpenLingo - Software Design Document (SWDD)

**Document Version:** 1.0  
**Date:** February 2026  
**Status:** Draft

---

## 1. Introduction

### 1.1 Purpose
This Software Design Document (SWDD) describes the detailed design of OpenLingo components, interfaces, and data structures. It serves as a blueprint for developers implementing the system.

### 1.2 Scope
This document covers:
- Detailed component designs
- Interface specifications
- Data structure definitions
- Algorithm descriptions
- Error handling strategies

### 1.3 References
- [SRS.md](./SRS.md) - System Requirements Specification
- [SWAD.md](./SWAD.md) - Software Architecture Document
- [shared/schema.ts](../shared/schema.ts) - Database schema definitions

---

## 2. System Design Overview

### 2.1 Design Principles

| Principle | Application |
|-----------|-------------|
| **Single Responsibility** | Each service handles one domain |
| **Dependency Inversion** | Depend on abstractions, not concretions |
| **Interface Segregation** | Small, focused interfaces |
| **Don't Repeat Yourself** | Shared code in `shared/` package |
| **Fail Fast** | Validate inputs at boundaries |

### 2.2 Design Patterns Used

| Pattern | Usage |
|---------|-------|
| Repository | Data access abstraction |
| Strategy | FSRS algorithm variants |
| Observer | Progress tracking events |
| Factory | Challenge type creation |
| Adapter | External API integration |

---

## 3. Component Detailed Design

### 3.1 User Service

#### 3.1.1 Class Diagram

```typescript
// User Service Interface
interface IUserService {
  authenticate(credentials: Credentials): Promise<AuthResult>;
  register(userData: CreateUserDTO): Promise<User>;
  getProfile(userId: string): Promise<UserProfile>;
  updateProfile(userId: string, updates: UpdateProfileDTO): Promise<UserProfile>;
  deleteAccount(userId: string): Promise<void>;
}

// Implementation
class UserService implements IUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authProvider: IAuthProvider,
    private readonly cacheService: ICacheService
  ) {}

  async authenticate(credentials: Credentials): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(credentials.email);
    if (!user) throw new AuthenticationError('Invalid credentials');
    
    const isValid = await this.authProvider.verifyPassword(
      credentials.password,
      user.passwordHash
    );
    if (!isValid) throw new AuthenticationError('Invalid credentials');
    
    const tokens = await this.authProvider.generateTokens(user);
    await this.cacheService.set(`session:${user.id}`, tokens.refreshToken, 86400);
    
    return { user, tokens };
  }
  
  // ... other methods
}
```

#### 3.1.2 Sequence: User Registration

```
Client                UserService              Repository            AuthProvider
  │                       │                        │                      │
  │  register(userData)   │                        │                      │
  │──────────────────────▶│                        │                      │
  │                       │  validate(userData)    │                      │
  │                       │──────────────────────▶ │                      │
  │                       │                        │                      │
  │                       │  findByEmail(email)    │                      │
  │                       │───────────────────────▶│                      │
  │                       │        null            │                      │
  │                       │◀───────────────────────│                      │
  │                       │                        │                      │
  │                       │  hashPassword(pwd)     │                      │
  │                       │────────────────────────────────────────────▶ │
  │                       │        hash            │                      │
  │                       │◀────────────────────────────────────────────│
  │                       │                        │                      │
  │                       │  create(user)          │                      │
  │                       │───────────────────────▶│                      │
  │                       │        user            │                      │
  │                       │◀───────────────────────│                      │
  │                       │                        │                      │
  │                       │  sendConfirmation()    │                      │
  │                       │─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ▶│                      │
  │                       │                        │                      │
  │       user            │                        │                      │
  │◀──────────────────────│                        │                      │
```

---

### 3.2 Course Service

#### 3.2.1 Data Transfer Objects

```typescript
// Request DTOs
interface CreateCourseDTO {
  title: string;
  description?: string;
  sourceLanguage: string;
  targetLanguage: string;
  imageSrc?: string;
}

interface CreateUnitDTO {
  courseId: number;
  title: string;
  description?: string;
  order: number;
}

interface CreateLessonDTO {
  unitId: number;
  title: string;
  order: number;
}

// Response DTOs
interface CourseWithProgress {
  id: number;
  title: string;
  imageSrc: string;
  description: string;
  totalLessons: number;
  completedLessons: number;
  progress: number; // 0-100
}

interface UnitWithLessons {
  id: number;
  title: string;
  description: string;
  order: number;
  lessons: LessonWithProgress[];
}

interface LessonWithProgress {
  id: number;
  title: string;
  order: number;
  completed: boolean;
  locked: boolean; // Based on prerequisites
  bestScore?: number;
}
```

#### 3.2.2 Course Unlock Logic

```typescript
class CourseService {
  /**
   * Determines which lessons are unlocked for a user.
   * Rules:
   * 1. First lesson of first unit is always unlocked
   * 2. A lesson unlocks when the previous lesson is completed
   * 3. First lesson of a new unit unlocks when all lessons in previous unit are complete
   */
  async getUnitsWithProgress(userId: string, courseId: number): Promise<UnitWithLessons[]> {
    const units = await this.courseRepository.getUnits(courseId);
    const progress = await this.progressRepository.getLessonProgress(userId, courseId);
    
    const completedLessonIds = new Set(
      progress.filter(p => p.completed).map(p => p.lessonId)
    );
    
    let previousCompleted = true; // First lesson is unlocked
    
    return units.map((unit, unitIndex) => ({
      ...unit,
      lessons: unit.lessons.map((lesson, lessonIndex) => {
        const isFirstInUnit = lessonIndex === 0;
        const isFirstUnit = unitIndex === 0;
        
        // Check if previous lesson/unit was completed
        let isLocked = !previousCompleted;
        
        if (isFirstInUnit && !isFirstUnit) {
          // First lesson of new unit: check if all previous unit lessons complete
          const prevUnit = units[unitIndex - 1];
          const prevUnitComplete = prevUnit.lessons.every(l => 
            completedLessonIds.has(l.id)
          );
          isLocked = !prevUnitComplete;
        }
        
        const completed = completedLessonIds.has(lesson.id);
        previousCompleted = completed;
        
        return {
          ...lesson,
          completed,
          locked: isLocked,
          bestScore: progress.find(p => p.lessonId === lesson.id)?.score
        };
      })
    }));
  }
}
```

---

### 3.3 Lesson Service

#### 3.3.1 Challenge Factory

```typescript
// Challenge Type Enum
enum ChallengeType {
  SELECT = 'SELECT',     // Multiple choice
  ASSIST = 'ASSIST',     // Word bank sentence building
  TYPE = 'TYPE',         // Free text input
  LISTEN = 'LISTEN',     // Audio transcription
  SPEAK = 'SPEAK',       // Pronunciation check
  MATCH = 'MATCH'        // Pair matching
}

// Base Challenge Interface
interface Challenge {
  id: number;
  lessonId: number;
  type: ChallengeType;
  question: string;
  order: number;
}

// Type-specific Challenge Extensions
interface SelectChallenge extends Challenge {
  type: ChallengeType.SELECT;
  options: ChallengeOption[];
}

interface AssistChallenge extends Challenge {
  type: ChallengeType.ASSIST;
  wordBank: string[];
  correctSequence: string[];
}

interface TypeChallenge extends Challenge {
  type: ChallengeType.TYPE;
  acceptableAnswers: string[];
  hint?: string;
}

interface ListenChallenge extends Challenge {
  type: ChallengeType.LISTEN;
  audioUrl: string;
  transcript: string;
  acceptableTranscripts: string[];
}

interface SpeakChallenge extends Challenge {
  type: ChallengeType.SPEAK;
  textToSpeak: string;
  referenceAudioUrl: string;
  minimumAccuracy: number; // 0-100
}

interface MatchChallenge extends Challenge {
  type: ChallengeType.MATCH;
  pairs: Array<{ left: string; right: string; imageUrl?: string }>;
}

// Challenge Factory
class ChallengeFactory {
  static create(data: ChallengeData): Challenge {
    switch (data.type) {
      case ChallengeType.SELECT:
        return new SelectChallengeValidator(data);
      case ChallengeType.TYPE:
        return new TypeChallengeValidator(data);
      // ... other types
      default:
        throw new Error(`Unknown challenge type: ${data.type}`);
    }
  }
}
```

#### 3.3.2 Answer Validation

```typescript
interface AnswerValidationResult {
  correct: boolean;
  message: string;
  correctAnswer?: string;
  score: number; // 0-100 for partial credit
}

class AnswerValidator {
  /**
   * Validates user answer against challenge.
   * Supports fuzzy matching for TYPE challenges.
   */
  static validate(
    challenge: Challenge,
    userAnswer: unknown
  ): AnswerValidationResult {
    switch (challenge.type) {
      case ChallengeType.SELECT:
        return this.validateSelect(challenge as SelectChallenge, userAnswer as number);
        
      case ChallengeType.TYPE:
        return this.validateType(challenge as TypeChallenge, userAnswer as string);
        
      case ChallengeType.ASSIST:
        return this.validateAssist(challenge as AssistChallenge, userAnswer as string[]);
        
      default:
        throw new Error(`Validation not implemented for: ${challenge.type}`);
    }
  }
  
  private static validateSelect(
    challenge: SelectChallenge,
    selectedOptionId: number
  ): AnswerValidationResult {
    const selected = challenge.options.find(o => o.id === selectedOptionId);
    const correct = challenge.options.find(o => o.correct);
    
    return {
      correct: selected?.correct ?? false,
      message: selected?.correct ? 'Correct!' : 'Incorrect',
      correctAnswer: correct?.text,
      score: selected?.correct ? 100 : 0
    };
  }
  
  private static validateType(
    challenge: TypeChallenge,
    userInput: string
  ): AnswerValidationResult {
    const normalized = this.normalizeText(userInput);
    
    // Check exact match first
    for (const answer of challenge.acceptableAnswers) {
      if (this.normalizeText(answer) === normalized) {
        return { correct: true, message: 'Perfect!', score: 100 };
      }
    }
    
    // Check fuzzy match (allow 1-2 typos based on word length)
    for (const answer of challenge.acceptableAnswers) {
      const distance = this.levenshteinDistance(normalized, this.normalizeText(answer));
      const maxAllowedDistance = Math.floor(answer.length / 5);
      
      if (distance <= maxAllowedDistance && distance > 0) {
        return {
          correct: true,
          message: 'Close enough! (minor typo)',
          correctAnswer: answer,
          score: 80
        };
      }
    }
    
    return {
      correct: false,
      message: 'Incorrect',
      correctAnswer: challenge.acceptableAnswers[0],
      score: 0
    };
  }
  
  private static normalizeText(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[.,!?;:'"]/g, '')
      .replace(/\s+/g, ' ');
  }
  
  private static levenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    
    return matrix[b.length][a.length];
  }
}
```

---

### 3.4 Progress Service

#### 3.4.1 XP Calculation

```typescript
interface XPCalculationResult {
  baseXP: number;
  bonuses: Array<{ reason: string; amount: number }>;
  totalXP: number;
}

class XPCalculator {
  private static readonly BASE_LESSON_XP = 10;
  private static readonly PERFECT_BONUS = 5;
  private static readonly STREAK_MULTIPLIER = 0.1; // 10% per 7 days
  private static readonly DAILY_GOAL_BONUS = 10;
  
  static calculateLessonXP(
    score: number,
    currentStreak: number,
    isFirstLessonToday: boolean,
    dailyXpEarned: number,
    dailyGoalXp: number
  ): XPCalculationResult {
    const bonuses: Array<{ reason: string; amount: number }> = [];
    let totalXP = this.BASE_LESSON_XP;
    
    // Perfect score bonus
    if (score === 100) {
      bonuses.push({ reason: 'Perfect score!', amount: this.PERFECT_BONUS });
      totalXP += this.PERFECT_BONUS;
    }
    
    // Streak bonus (capped at 50%)
    const streakWeeks = Math.floor(currentStreak / 7);
    if (streakWeeks > 0) {
      const streakBonus = Math.min(
        Math.round(this.BASE_LESSON_XP * this.STREAK_MULTIPLIER * streakWeeks),
        Math.round(this.BASE_LESSON_XP * 0.5)
      );
      if (streakBonus > 0) {
        bonuses.push({ 
          reason: `${currentStreak} day streak!`, 
          amount: streakBonus 
        });
        totalXP += streakBonus;
      }
    }
    
    // Daily goal completion bonus
    const newDailyXp = dailyXpEarned + totalXP;
    if (dailyXpEarned < dailyGoalXp && newDailyXp >= dailyGoalXp) {
      bonuses.push({ reason: 'Daily goal reached!', amount: this.DAILY_GOAL_BONUS });
      totalXP += this.DAILY_GOAL_BONUS;
    }
    
    return {
      baseXP: this.BASE_LESSON_XP,
      bonuses,
      totalXP
    };
  }
}
```

#### 3.4.2 Streak Management

```typescript
interface StreakUpdate {
  currentStreak: number;
  longestStreak: number;
  streakMaintained: boolean;
  streakExtended: boolean;
  streakBroken: boolean;
}

class StreakManager {
  /**
   * Updates streak based on practice activity.
   * 
   * Rules:
   * 1. Streak increases by 1 for first activity each day
   * 2. Streak resets to 0 if a day is missed
   * 3. Streak freeze (if available) prevents reset
   * 4. Longest streak is tracked separately
   */
  static updateStreak(
    currentStreak: number,
    longestStreak: number,
    lastPracticeDate: Date | null,
    hasStreakFreeze: boolean
  ): StreakUpdate {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (!lastPracticeDate) {
      // First ever practice
      return {
        currentStreak: 1,
        longestStreak: Math.max(1, longestStreak),
        streakMaintained: false,
        streakExtended: true,
        streakBroken: false
      };
    }
    
    const lastDate = new Date(lastPracticeDate);
    lastDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor(
      (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysDiff === 0) {
      // Same day - streak maintained, not extended
      return {
        currentStreak,
        longestStreak,
        streakMaintained: true,
        streakExtended: false,
        streakBroken: false
      };
    }
    
    if (daysDiff === 1) {
      // Consecutive day - extend streak
      const newStreak = currentStreak + 1;
      return {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, longestStreak),
        streakMaintained: true,
        streakExtended: true,
        streakBroken: false
      };
    }
    
    // Missed day(s)
    if (hasStreakFreeze && daysDiff === 2) {
      // Use streak freeze for 1 missed day
      return {
        currentStreak: currentStreak + 1,
        longestStreak: Math.max(currentStreak + 1, longestStreak),
        streakMaintained: true,
        streakExtended: true,
        streakBroken: false
      };
    }
    
    // Streak broken
    return {
      currentStreak: 1,
      longestStreak,
      streakMaintained: false,
      streakExtended: false,
      streakBroken: true
    };
  }
}
```

#### 3.4.3 Hearts System

```typescript
interface HeartsUpdate {
  hearts: number;
  heartsLost: number;
  isOutOfHearts: boolean;
  nextRegeneration?: Date;
}

class HeartsManager {
  private static readonly MAX_HEARTS = 5;
  private static readonly REGEN_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes
  
  /**
   * Consumes a heart on wrong answer.
   * Returns updated heart count and whether user is out of hearts.
   */
  static consumeHeart(currentHearts: number): HeartsUpdate {
    const newHearts = Math.max(0, currentHearts - 1);
    
    return {
      hearts: newHearts,
      heartsLost: 1,
      isOutOfHearts: newHearts === 0,
      nextRegeneration: newHearts < this.MAX_HEARTS 
        ? new Date(Date.now() + this.REGEN_INTERVAL_MS)
        : undefined
    };
  }
  
  /**
   * Calculates hearts after regeneration based on time elapsed.
   */
  static calculateRegeneratedHearts(
    currentHearts: number,
    lastHeartLostAt: Date
  ): number {
    if (currentHearts >= this.MAX_HEARTS) return this.MAX_HEARTS;
    
    const elapsedMs = Date.now() - lastHeartLostAt.getTime();
    const heartsRegenerated = Math.floor(elapsedMs / this.REGEN_INTERVAL_MS);
    
    return Math.min(currentHearts + heartsRegenerated, this.MAX_HEARTS);
  }
  
  /**
   * Refills hearts to max (via practice, ad, or premium).
   */
  static refillHearts(): HeartsUpdate {
    return {
      hearts: this.MAX_HEARTS,
      heartsLost: 0,
      isOutOfHearts: false
    };
  }
}
```

---

### 3.5 FSRS Engine

#### 3.5.1 Algorithm Implementation

```typescript
/**
 * Free Spaced Repetition Scheduler (FSRS) v4 Implementation
 * Based on: https://github.com/open-spaced-repetition/fsrs4anki
 * 
 * Key concepts:
 * - Difficulty (D): How hard the card is (0-10)
 * - Stability (S): Days until memory strength drops to 90%
 * - Retrievability (R): Current memory strength (0-1)
 */

interface FSRSCard {
  difficulty: number;
  stability: number;
  lastReview: Date | null;
  reps: number;
  lapses: number;
  state: 'new' | 'learning' | 'review' | 'relearning';
}

interface FSRSParameters {
  w: number[]; // Model weights (17 parameters)
  requestRetention: number; // Target retention rate (default 0.9)
  maximumInterval: number; // Max days between reviews (default 36500)
}

const DEFAULT_PARAMETERS: FSRSParameters = {
  w: [
    0.4, 0.6, 2.4, 5.8,    // Initial stability for each rating
    4.93, 0.94, 0.86, 0.01, // Difficulty parameters
    1.49, 0.14, 0.94,       // Stability parameters
    2.18, 0.05, 0.34, 1.26, // Memory parameters
    0.29, 2.61              // Hard/Easy multipliers
  ],
  requestRetention: 0.9,
  maximumInterval: 36500
};

enum Rating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4
}

class FSRSEngine {
  private params: FSRSParameters;
  
  constructor(params: FSRSParameters = DEFAULT_PARAMETERS) {
    this.params = params;
  }
  
  /**
   * Calculates the next review state for a card.
   */
  nextState(card: FSRSCard, rating: Rating): FSRSCard {
    const now = new Date();
    
    if (card.state === 'new') {
      return this.handleNewCard(card, rating, now);
    }
    
    // Calculate retrievability
    const elapsedDays = card.lastReview 
      ? (now.getTime() - card.lastReview.getTime()) / (1000 * 60 * 60 * 24)
      : 0;
    const retrievability = Math.pow(
      1 + elapsedDays / (9 * card.stability),
      -1
    );
    
    // Update difficulty
    const newDifficulty = this.updateDifficulty(card.difficulty, rating);
    
    // Update stability
    const newStability = rating === Rating.Again
      ? this.calculateForgetStability(card.difficulty, card.stability, retrievability)
      : this.calculateRecallStability(
          card.difficulty, 
          card.stability, 
          retrievability, 
          rating
        );
    
    // Calculate next interval
    const interval = this.calculateInterval(newStability);
    
    return {
      difficulty: newDifficulty,
      stability: newStability,
      lastReview: now,
      reps: rating === Rating.Again ? card.reps : card.reps + 1,
      lapses: rating === Rating.Again ? card.lapses + 1 : card.lapses,
      state: rating === Rating.Again ? 'relearning' : 'review'
    };
  }
  
  private handleNewCard(card: FSRSCard, rating: Rating, now: Date): FSRSCard {
    const w = this.params.w;
    
    // Initial stability based on first rating
    const initialStability = w[rating - 1];
    
    // Initial difficulty
    const initialDifficulty = w[4] - (rating - 3) * w[5];
    
    return {
      difficulty: Math.max(1, Math.min(10, initialDifficulty)),
      stability: initialStability,
      lastReview: now,
      reps: 1,
      lapses: rating === Rating.Again ? 1 : 0,
      state: rating === Rating.Again ? 'learning' : 'review'
    };
  }
  
  private updateDifficulty(d: number, rating: Rating): number {
    const w = this.params.w;
    const newD = d - w[6] * (rating - 3);
    
    // Mean reversion
    const meanReverted = w[7] * (w[4] - newD) + newD;
    
    return Math.max(1, Math.min(10, meanReverted));
  }
  
  private calculateRecallStability(
    d: number, 
    s: number, 
    r: number, 
    rating: Rating
  ): number {
    const w = this.params.w;
    
    const hardPenalty = rating === Rating.Hard ? w[15] : 1;
    const easyBonus = rating === Rating.Easy ? w[16] : 1;
    
    return s * (
      1 + 
      Math.exp(w[8]) *
      (11 - d) *
      Math.pow(s, -w[9]) *
      (Math.exp((1 - r) * w[10]) - 1) *
      hardPenalty *
      easyBonus
    );
  }
  
  private calculateForgetStability(d: number, s: number, r: number): number {
    const w = this.params.w;
    
    return w[11] *
      Math.pow(d, -w[12]) *
      (Math.pow(s + 1, w[13]) - 1) *
      Math.exp((1 - r) * w[14]);
  }
  
  private calculateInterval(stability: number): number {
    const interval = Math.round(
      stability * Math.log(this.params.requestRetention) / Math.log(0.9)
    );
    
    return Math.min(Math.max(1, interval), this.params.maximumInterval);
  }
  
  /**
   * Gets the next review date for a card.
   */
  getNextReviewDate(card: FSRSCard): Date {
    const interval = this.calculateInterval(card.stability);
    const nextDate = new Date(card.lastReview || new Date());
    nextDate.setDate(nextDate.getDate() + interval);
    return nextDate;
  }
}
```

#### 3.5.2 Review Scheduling

```typescript
interface ReviewSchedule {
  dueNow: FSRSCard[];
  dueToday: FSRSCard[];
  newCards: FSRSCard[];
  learning: FSRSCard[];
}

class ReviewScheduler {
  private readonly newCardsPerDay: number;
  private readonly maxReviewsPerDay: number;
  
  constructor(
    newCardsPerDay: number = 20,
    maxReviewsPerDay: number = 200
  ) {
    this.newCardsPerDay = newCardsPerDay;
    this.maxReviewsPerDay = maxReviewsPerDay;
  }
  
  /**
   * Gets cards due for review, prioritized by urgency.
   */
  getReviewQueue(
    cards: FSRSCard[],
    newCardsStudiedToday: number,
    reviewsDoneToday: number
  ): FSRSCard[] {
    const now = new Date();
    const queue: FSRSCard[] = [];
    
    // 1. Learning cards (short intervals) - highest priority
    const learning = cards
      .filter(c => c.state === 'learning' || c.state === 'relearning')
      .sort((a, b) => 
        (a.lastReview?.getTime() || 0) - (b.lastReview?.getTime() || 0)
      );
    queue.push(...learning);
    
    // 2. Review cards due now
    const overdue = cards
      .filter(c => {
        if (c.state !== 'review') return false;
        const nextReview = this.getNextReviewDate(c);
        return nextReview <= now;
      })
      .sort((a, b) => {
        // Sort by overdue-ness (most overdue first)
        const aOverdue = now.getTime() - this.getNextReviewDate(a).getTime();
        const bOverdue = now.getTime() - this.getNextReviewDate(b).getTime();
        return bOverdue - aOverdue;
      });
    
    const reviewsRemaining = this.maxReviewsPerDay - reviewsDoneToday;
    queue.push(...overdue.slice(0, reviewsRemaining));
    
    // 3. New cards
    const newCardsRemaining = this.newCardsPerDay - newCardsStudiedToday;
    if (newCardsRemaining > 0) {
      const newCards = cards
        .filter(c => c.state === 'new')
        .slice(0, newCardsRemaining);
      queue.push(...newCards);
    }
    
    return queue;
  }
  
  private getNextReviewDate(card: FSRSCard): Date {
    // Use FSRSEngine for accurate calculation
    const fsrs = new FSRSEngine();
    return fsrs.getNextReviewDate(card);
  }
}
```

---

### 3.6 Flashcard Service

#### 3.6.1 Deck Management

```typescript
interface FlashcardDeck {
  id: number;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  cardCount: number;
  dueCount: number;
  createdAt: Date;
  lastStudied?: Date;
}

interface Flashcard {
  id: number;
  deckId: number;
  front: string;
  back: string;
  audioUrl?: string;
  imageUrl?: string;
  tags: string[];
  fsrsState: FSRSCard;
  createdAt: Date;
  updatedAt: Date;
}

class FlashcardService {
  constructor(
    private readonly flashcardRepo: IFlashcardRepository,
    private readonly fsrsEngine: FSRSEngine
  ) {}
  
  async createDeck(userId: string, dto: CreateDeckDTO): Promise<FlashcardDeck> {
    return this.flashcardRepo.createDeck({
      userId,
      name: dto.name,
      description: dto.description,
      isPublic: dto.isPublic ?? false
    });
  }
  
  async addCard(deckId: number, dto: CreateCardDTO): Promise<Flashcard> {
    return this.flashcardRepo.createCard({
      deckId,
      front: dto.front,
      back: dto.back,
      audioUrl: dto.audioUrl,
      imageUrl: dto.imageUrl,
      tags: dto.tags ?? [],
      fsrsState: {
        difficulty: 0,
        stability: 0,
        lastReview: null,
        reps: 0,
        lapses: 0,
        state: 'new'
      }
    });
  }
  
  async reviewCard(cardId: number, rating: Rating): Promise<Flashcard> {
    const card = await this.flashcardRepo.getCard(cardId);
    if (!card) throw new NotFoundError('Card not found');
    
    const newState = this.fsrsEngine.nextState(card.fsrsState, rating);
    
    return this.flashcardRepo.updateCard(cardId, {
      fsrsState: newState,
      updatedAt: new Date()
    });
  }
  
  async getDueCards(deckId: number, limit: number = 20): Promise<Flashcard[]> {
    const cards = await this.flashcardRepo.getCardsByDeck(deckId);
    
    const scheduler = new ReviewScheduler();
    const queue = scheduler.getReviewQueue(
      cards.map(c => c.fsrsState),
      0, // newCardsStudiedToday - would come from daily stats
      0  // reviewsDoneToday - would come from daily stats
    );
    
    return cards
      .filter(c => queue.includes(c.fsrsState))
      .slice(0, limit);
  }
}
```

---

## 4. API Design

### 4.1 REST API Conventions

```
Base URL: /api/v1

Authentication: Bearer token in Authorization header

Common Headers:
  Content-Type: application/json
  Accept: application/json
  Accept-Language: en-US (for localized errors)

Error Response Format:
{
  "code": "ERROR_CODE",
  "message": "Human readable message",
  "details": { ... },
  "traceId": "abc123"
}

Pagination:
  ?page=1&limit=20
  
Response includes:
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### 4.2 API Endpoints

#### 4.2.1 Authentication

```typescript
// POST /api/v1/auth/register
interface RegisterRequest {
  email: string;
  password: string;
  displayName?: string;
}
interface RegisterResponse {
  user: User;
  message: string;
}

// POST /api/v1/auth/login
interface LoginRequest {
  email: string;
  password: string;
}
interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// POST /api/v1/auth/refresh
interface RefreshRequest {
  refreshToken: string;
}
interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

// POST /api/v1/auth/logout
// No body required
interface LogoutResponse {
  message: string;
}
```

#### 4.2.2 Courses

```typescript
// GET /api/v1/courses
interface GetCoursesResponse {
  data: CourseWithProgress[];
}

// GET /api/v1/courses/:id
interface GetCourseResponse extends Course {
  totalLessons: number;
  totalUnits: number;
}

// GET /api/v1/courses/:id/units
interface GetUnitsResponse {
  data: UnitWithLessons[];
}
```

#### 4.2.3 Lessons

```typescript
// GET /api/v1/lessons/:id
interface GetLessonResponse extends Lesson {
  challenges: Challenge[];
}

// POST /api/v1/lessons/:id/complete
interface CompleteLessonRequest {
  score?: number;
  timeSpent?: number; // seconds
}
interface CompleteLessonResponse {
  xpEarned: number;
  bonuses: { reason: string; amount: number }[];
  totalPoints: number;
  currentStreak: number;
  dailyXpEarned: number;
  dailyGoalXp: number;
}
```

#### 4.2.4 Challenges

```typescript
// POST /api/v1/challenges/:id/answer
interface AnswerChallengeRequest {
  answer: unknown; // Type depends on challenge type
}
interface AnswerChallengeResponse {
  correct: boolean;
  message: string;
  correctAnswer?: string;
  hearts: number;
  score: number;
}
```

#### 4.2.5 User Progress

```typescript
// GET /api/v1/user-progress
interface GetProgressResponse extends UserProgress {}

// POST /api/v1/user-progress
interface UpdateProgressRequest {
  activeCourseId?: number;
  dailyGoalXp?: number;
}
interface UpdateProgressResponse extends UserProgress {}

// POST /api/v1/user-progress/refill-hearts
interface RefillHeartsResponse extends UserProgress {}
```

#### 4.2.6 Flashcards

```typescript
// GET /api/v1/flashcard-decks
interface GetDecksResponse {
  data: FlashcardDeck[];
}

// POST /api/v1/flashcard-decks
interface CreateDeckRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
}
interface CreateDeckResponse extends FlashcardDeck {}

// GET /api/v1/flashcard-decks/:id/cards
interface GetCardsResponse {
  data: Flashcard[];
}

// POST /api/v1/flashcard-decks/:id/cards
interface CreateCardRequest {
  front: string;
  back: string;
  audioUrl?: string;
  imageUrl?: string;
  tags?: string[];
}
interface CreateCardResponse extends Flashcard {}

// POST /api/v1/flashcards/:id/review
interface ReviewCardRequest {
  rating: 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
}
interface ReviewCardResponse extends Flashcard {}
```

---

## 5. Database Design

### 5.1 Table Definitions

See [shared/schema.ts](../shared/schema.ts) for complete Drizzle schema definitions.

### 5.2 Indexes

```sql
-- Performance indexes
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_lesson_progress_user_lesson ON lesson_progress(user_id, lesson_id);
CREATE INDEX idx_challenge_progress_user ON challenge_progress(user_id);
CREATE INDEX idx_flashcards_deck_next_review ON flashcards(deck_id, next_review);
CREATE INDEX idx_units_course_order ON units(course_id, "order");
CREATE INDEX idx_lessons_unit_order ON lessons(unit_id, "order");
CREATE INDEX idx_challenges_lesson_order ON challenges(lesson_id, "order");
```

### 5.3 Migrations Strategy

```typescript
// Migration naming: YYYYMMDDHHMMSS_description.ts
// Example: 20260201120000_add_flashcard_tables.ts

import { sql } from 'drizzle-orm';

export async function up(db: PostgresJsDatabase) {
  await db.execute(sql`
    CREATE TABLE flashcard_decks (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(255) NOT NULL REFERENCES users(id),
      name VARCHAR(255) NOT NULL,
      description TEXT,
      is_public BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE flashcards (
      id SERIAL PRIMARY KEY,
      deck_id INTEGER NOT NULL REFERENCES flashcard_decks(id),
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      audio_url TEXT,
      image_url TEXT,
      difficulty REAL DEFAULT 0,
      stability REAL DEFAULT 0,
      last_review TIMESTAMP,
      next_review TIMESTAMP,
      reps INTEGER DEFAULT 0,
      lapses INTEGER DEFAULT 0,
      state VARCHAR(20) DEFAULT 'new',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
}

export async function down(db: PostgresJsDatabase) {
  await db.execute(sql`
    DROP TABLE IF EXISTS flashcards;
    DROP TABLE IF EXISTS flashcard_decks;
  `);
}
```

---

## 6. Error Handling

### 6.1 Error Classes

```typescript
// Base error class
abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly code: string;
  
  constructor(message: string, public readonly details?: unknown) {
    super(message);
    this.name = this.constructor.name;
  }
  
  toJSON() {
    return {
      code: this.code,
      message: this.message,
      details: this.details
    };
  }
}

// Specific error types
class ValidationError extends AppError {
  readonly statusCode = 400;
  readonly code = 'VALIDATION_ERROR';
}

class AuthenticationError extends AppError {
  readonly statusCode = 401;
  readonly code = 'AUTHENTICATION_ERROR';
}

class AuthorizationError extends AppError {
  readonly statusCode = 403;
  readonly code = 'AUTHORIZATION_ERROR';
}

class NotFoundError extends AppError {
  readonly statusCode = 404;
  readonly code = 'NOT_FOUND';
}

class ConflictError extends AppError {
  readonly statusCode = 409;
  readonly code = 'CONFLICT';
}

class RateLimitError extends AppError {
  readonly statusCode = 429;
  readonly code = 'RATE_LIMIT_EXCEEDED';
}

class ServiceUnavailableError extends AppError {
  readonly statusCode = 503;
  readonly code = 'SERVICE_UNAVAILABLE';
}
```

### 6.2 Error Handling Middleware

```typescript
function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const traceId = req.headers['x-trace-id'] || generateTraceId();
  
  // Log error
  logger.error({
    traceId,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
  
  // Handle known errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      ...err.toJSON(),
      traceId
    });
  }
  
  // Handle Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Invalid request data',
      details: err.errors,
      traceId
    });
  }
  
  // Handle unknown errors
  return res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
    traceId
  });
}
```

---

## 7. Testing Strategy

### 7.1 Test Categories

| Category | Coverage Target | Tools |
|----------|----------------|-------|
| Unit Tests | 80% | Vitest, Jest |
| Integration Tests | Key paths | Vitest, Supertest |
| E2E Tests | Critical flows | Playwright |
| Performance Tests | SLA validation | k6, Artillery |

### 7.2 Test Structure

```typescript
// Unit test example: FSRS Engine
describe('FSRSEngine', () => {
  let engine: FSRSEngine;
  
  beforeEach(() => {
    engine = new FSRSEngine();
  });
  
  describe('nextState', () => {
    it('should handle new card with Good rating', () => {
      const card: FSRSCard = {
        difficulty: 0,
        stability: 0,
        lastReview: null,
        reps: 0,
        lapses: 0,
        state: 'new'
      };
      
      const result = engine.nextState(card, Rating.Good);
      
      expect(result.state).toBe('review');
      expect(result.reps).toBe(1);
      expect(result.lapses).toBe(0);
      expect(result.stability).toBeGreaterThan(0);
      expect(result.lastReview).toBeInstanceOf(Date);
    });
    
    it('should increase lapses on Again rating', () => {
      const card: FSRSCard = {
        difficulty: 5,
        stability: 10,
        lastReview: new Date(Date.now() - 86400000), // 1 day ago
        reps: 5,
        lapses: 0,
        state: 'review'
      };
      
      const result = engine.nextState(card, Rating.Again);
      
      expect(result.lapses).toBe(1);
      expect(result.state).toBe('relearning');
    });
  });
});

// Integration test example: Lesson completion
describe('POST /api/v1/lessons/:id/complete', () => {
  it('should award XP and update streak', async () => {
    const user = await createTestUser();
    const lesson = await createTestLesson();
    
    const response = await request(app)
      .post(`/api/v1/lessons/${lesson.id}/complete`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ score: 100 });
    
    expect(response.status).toBe(200);
    expect(response.body.xpEarned).toBeGreaterThanOrEqual(10);
    expect(response.body.bonuses).toContainEqual(
      expect.objectContaining({ reason: 'Perfect score!' })
    );
  });
});
```

---

## 8. Appendices

### A. Coding Standards

```typescript
// File naming: kebab-case
// user-service.ts, flashcard-repository.ts

// Class naming: PascalCase
// UserService, FlashcardRepository

// Function naming: camelCase
// getUserById, calculateXP

// Constants: UPPER_SNAKE_CASE
// MAX_HEARTS, BASE_XP

// Interfaces: PascalCase with 'I' prefix for service interfaces
// IUserService, IFlashcardRepository

// Types: PascalCase
// UserDTO, CreateLessonRequest
```

### B. Glossary

| Term | Definition |
|------|------------|
| DTO | Data Transfer Object |
| FSRS | Free Spaced Repetition Scheduler |
| Rating | User's self-assessment of recall quality |
| Stability | Days until memory strength drops to 90% |
| Difficulty | How hard a card is to remember (0-10) |
| Retrievability | Current memory strength (0-1) |
| Lapse | Failed recall after successful reviews |

---

*Document maintained by OpenLingo Development Team*
