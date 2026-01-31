import 'package:freezed_annotation/freezed_annotation.dart';

part 'flashcard.freezed.dart';
part 'flashcard.g.dart';

/// Flashcard deck entity
@freezed
class FlashcardDeck with _$FlashcardDeck {
  const factory FlashcardDeck({
    required int id,
    String? userId,
    required int languageId,
    required String name,
    String? description,
    String? imageSrc,
    @Default(false) bool isPublic,
    @Default(false) bool isSystem,
    @Default(0) int cardCount,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) = _FlashcardDeck;
  
  factory FlashcardDeck.fromJson(Map<String, dynamic> json) => _$FlashcardDeckFromJson(json);
}

/// Flashcard entity
@freezed
class Flashcard with _$Flashcard {
  const factory Flashcard({
    required int id,
    required int deckId,
    int? vocabularyId,
    required String front,
    required String back,
    String? frontAudioSrc,
    String? backAudioSrc,
    String? imageSrc,
    String? hint,
    String? notes,
    List<String>? tags,
    @Default(0) int order,
  }) = _Flashcard;
  
  factory Flashcard.fromJson(Map<String, dynamic> json) => _$FlashcardFromJson(json);
}

/// Flashcard with SRS schedule
@freezed
class FlashcardWithSrs with _$FlashcardWithSrs {
  const factory FlashcardWithSrs({
    required Flashcard flashcard,
    required SrsSchedule schedule,
  }) = _FlashcardWithSrs;
}

/// SRS Schedule (FSRS algorithm compatible)
@freezed
class SrsSchedule with _$SrsSchedule {
  const factory SrsSchedule({
    required int id,
    required String userId,
    required String itemType, // "flashcard", "vocabulary"
    required int itemId,
    @Default(0.0) double stability,
    @Default(0.3) double difficulty,
    @Default(0) int elapsedDays,
    @Default(0) int scheduledDays,
    @Default(0) int reps,
    @Default(0) int lapses,
    @Default(0) int state, // 0=new, 1=learning, 2=review, 3=relearning
    DateTime? lastReviewedAt,
    DateTime? nextReviewAt,
  }) = _SrsSchedule;
  
  factory SrsSchedule.fromJson(Map<String, dynamic> json) => _$SrsScheduleFromJson(json);
}

/// Review rating for SRS
enum ReviewRating {
  again,   // 0 - Complete blackout, wrong response
  hard,    // 1 - Incorrect response, but upon seeing the correct answer, remembered
  good,    // 2 - Correct response with serious difficulty
  easy,    // 3 - Correct response with no difficulty
}

/// Review session state
@freezed
class ReviewSession with _$ReviewSession {
  const factory ReviewSession({
    required int deckId,
    required List<FlashcardWithSrs> cards,
    @Default(0) int currentIndex,
    @Default(0) int correctCount,
    @Default(0) int incorrectCount,
    @Default(false) bool isComplete,
    DateTime? startedAt,
  }) = _ReviewSession;
  
  const ReviewSession._();
  
  FlashcardWithSrs? get currentCard =>
    currentIndex < cards.length ? cards[currentIndex] : null;
  
  int get totalCards => cards.length;
  
  double get progress => totalCards > 0 ? currentIndex / totalCards : 0;
  
  int get remainingCards => totalCards - currentIndex;
}
