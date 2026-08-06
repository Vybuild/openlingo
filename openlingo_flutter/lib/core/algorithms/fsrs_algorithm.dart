import 'dart:math';

/// FSRS (Free Spaced Repetition Scheduler) Algorithm Implementation
/// Based on the open-source FSRS algorithm for optimal memory retention
/// 
/// This is a simplified implementation. For production, consider using
/// the official fsrs-dart package.

class FsrsAlgorithm {
  // Default parameters (can be personalized per user)
  static const double defaultRequestRetention = 0.9;
  static const int defaultMaximumInterval = 36500; // 100 years in days
  static const List<double> defaultWeights = [
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61
  ];
  
  final double requestRetention;
  final int maximumInterval;
  final List<double> weights;
  
  FsrsAlgorithm({
    this.requestRetention = defaultRequestRetention,
    this.maximumInterval = defaultMaximumInterval,
    List<double>? weights,
  }) : weights = weights ?? defaultWeights;
  
  /// Calculate the next review schedule based on rating
  FsrsScheduleResult schedule(FsrsCard card, FsrsRating rating, DateTime now) {
    final state = card.state;
    
    switch (state) {
      case FsrsState.newCard:
        return _scheduleNew(card, rating, now);
      case FsrsState.learning:
      case FsrsState.relearning:
        return _scheduleLearning(card, rating, now, state);
      case FsrsState.review:
        return _scheduleReview(card, rating, now);
    }
  }
  
  FsrsScheduleResult _scheduleNew(FsrsCard card, FsrsRating rating, DateTime now) {
    final stability = _initStability(rating);
    final difficulty = _initDifficulty(rating);
    
    int interval;
    FsrsState nextState;
    
    switch (rating) {
      case FsrsRating.again:
        interval = 1; // 1 minute
        nextState = FsrsState.learning;
        break;
      case FsrsRating.hard:
        interval = 5; // 5 minutes
        nextState = FsrsState.learning;
        break;
      case FsrsRating.good:
        interval = 10; // 10 minutes
        nextState = FsrsState.learning;
        break;
      case FsrsRating.easy:
        interval = _nextInterval(stability);
        nextState = FsrsState.review;
        break;
    }
    
    return FsrsScheduleResult(
      card: card.copyWith(
        stability: stability,
        difficulty: difficulty,
        reps: card.reps + 1,
        lapses: rating == FsrsRating.again ? card.lapses + 1 : card.lapses,
        state: nextState,
        lastReview: now,
      ),
      scheduledDays: interval,
      nextReview: now.add(Duration(minutes: interval)),
    );
  }
  
  FsrsScheduleResult _scheduleLearning(
    FsrsCard card, 
    FsrsRating rating, 
    DateTime now,
    FsrsState currentState,
  ) {
    int interval;
    FsrsState nextState;
    double stability = card.stability;
    double difficulty = card.difficulty;
    
    switch (rating) {
      case FsrsRating.again:
        interval = 1;
        nextState = currentState;
        stability = _initStability(rating);
        break;
      case FsrsRating.hard:
        interval = 5;
        nextState = currentState;
        break;
      case FsrsRating.good:
        interval = 10;
        nextState = currentState == FsrsState.learning 
          ? FsrsState.review 
          : FsrsState.review;
        if (nextState == FsrsState.review) {
          interval = _nextInterval(stability);
        }
        break;
      case FsrsRating.easy:
        interval = _nextInterval(stability * 1.3);
        nextState = FsrsState.review;
        break;
    }
    
    return FsrsScheduleResult(
      card: card.copyWith(
        stability: stability,
        difficulty: difficulty,
        reps: card.reps + 1,
        lapses: rating == FsrsRating.again ? card.lapses + 1 : card.lapses,
        state: nextState,
        lastReview: now,
      ),
      scheduledDays: interval,
      nextReview: now.add(Duration(minutes: interval)),
    );
  }
  
  FsrsScheduleResult _scheduleReview(FsrsCard card, FsrsRating rating, DateTime now) {
    final elapsedDays = card.lastReview != null 
      ? now.difference(card.lastReview!).inDays 
      : 0;
    
    final retrievability = _forgettingCurve(elapsedDays.toDouble(), card.stability);
    
    double newStability;
    double newDifficulty;
    int interval;
    FsrsState nextState;
    int lapses = card.lapses;
    
    switch (rating) {
      case FsrsRating.again:
        newStability = _initStability(FsrsRating.again);
        newDifficulty = _nextDifficulty(card.difficulty, rating);
        interval = 1;
        nextState = FsrsState.relearning;
        lapses++;
        break;
      case FsrsRating.hard:
        newStability = _nextRecallStability(card.stability, card.difficulty, retrievability, rating);
        newDifficulty = _nextDifficulty(card.difficulty, rating);
        interval = _nextInterval(newStability * 0.8);
        nextState = FsrsState.review;
        break;
      case FsrsRating.good:
        newStability = _nextRecallStability(card.stability, card.difficulty, retrievability, rating);
        newDifficulty = _nextDifficulty(card.difficulty, rating);
        interval = _nextInterval(newStability);
        nextState = FsrsState.review;
        break;
      case FsrsRating.easy:
        newStability = _nextRecallStability(card.stability, card.difficulty, retrievability, rating);
        newDifficulty = _nextDifficulty(card.difficulty, rating);
        interval = _nextInterval(newStability * 1.3);
        nextState = FsrsState.review;
        break;
    }
    
    return FsrsScheduleResult(
      card: card.copyWith(
        stability: newStability,
        difficulty: newDifficulty,
        reps: card.reps + 1,
        lapses: lapses,
        state: nextState,
        lastReview: now,
        elapsedDays: elapsedDays,
      ),
      scheduledDays: interval,
      nextReview: now.add(Duration(days: interval)),
    );
  }
  
  // FSRS formulas
  
  double _initStability(FsrsRating rating) {
    return weights[rating.index];
  }
  
  double _initDifficulty(FsrsRating rating) {
    return weights[4] - weights[5] * (rating.index - 3);
  }
  
  double _forgettingCurve(double elapsedDays, double stability) {
    return pow(1 + elapsedDays / (9 * stability), -1).toDouble();
  }
  
  int _nextInterval(double stability) {
    final interval = (9 * stability * (1 / requestRetention - 1)).round();
    return min(max(interval, 1), maximumInterval);
  }
  
  double _nextDifficulty(double difficulty, FsrsRating rating) {
    final nextD = difficulty - weights[6] * (rating.index - 3);
    return _constrainDifficulty(nextD);
  }
  
  double _constrainDifficulty(double d) {
    return min(max(d, 1), 10);
  }
  
  double _nextRecallStability(
    double stability,
    double difficulty,
    double retrievability,
    FsrsRating rating,
  ) {
    final hardPenalty = rating == FsrsRating.hard ? weights[15] : 1;
    final easyBonus = rating == FsrsRating.easy ? weights[16] : 1;
    
    return stability * (
      exp(weights[8]) *
      (11 - difficulty) *
      pow(stability, -weights[9]) *
      (exp(weights[10] * (1 - retrievability)) - 1) *
      hardPenalty *
      easyBonus
    );
  }
}

/// Card state for FSRS
enum FsrsState {
  newCard,
  learning,
  review,
  relearning,
}

/// Rating for FSRS
enum FsrsRating {
  again, // 0
  hard,  // 1
  good,  // 2
  easy,  // 3
}

/// FSRS Card model
class FsrsCard {
  final double stability;
  final double difficulty;
  final int elapsedDays;
  final int scheduledDays;
  final int reps;
  final int lapses;
  final FsrsState state;
  final DateTime? lastReview;
  
  const FsrsCard({
    this.stability = 0,
    this.difficulty = 0,
    this.elapsedDays = 0,
    this.scheduledDays = 0,
    this.reps = 0,
    this.lapses = 0,
    this.state = FsrsState.newCard,
    this.lastReview,
  });
  
  FsrsCard copyWith({
    double? stability,
    double? difficulty,
    int? elapsedDays,
    int? scheduledDays,
    int? reps,
    int? lapses,
    FsrsState? state,
    DateTime? lastReview,
  }) {
    return FsrsCard(
      stability: stability ?? this.stability,
      difficulty: difficulty ?? this.difficulty,
      elapsedDays: elapsedDays ?? this.elapsedDays,
      scheduledDays: scheduledDays ?? this.scheduledDays,
      reps: reps ?? this.reps,
      lapses: lapses ?? this.lapses,
      state: state ?? this.state,
      lastReview: lastReview ?? this.lastReview,
    );
  }
  
  /// Create a new card
  factory FsrsCard.newCard() => const FsrsCard();
}

/// Result of FSRS scheduling
class FsrsScheduleResult {
  final FsrsCard card;
  final int scheduledDays;
  final DateTime nextReview;
  
  const FsrsScheduleResult({
    required this.card,
    required this.scheduledDays,
    required this.nextReview,
  });
}
