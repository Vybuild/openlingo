import 'package:freezed_annotation/freezed_annotation.dart';

part 'challenge.freezed.dart';
part 'challenge.g.dart';

/// Challenge types
enum ChallengeType {
  select,     // Multiple choice with images
  assist,     // Word bank sentence building
  translate,  // Free text translation
  listen,     // Listen and type
  speak,      // Speak and verify
  match,      // Match pairs
  fillBlank,  // Fill in the blank
  reorder,    // Reorder words/sentences
}

/// Challenge entity
@freezed
class Challenge with _$Challenge {
  const factory Challenge({
    required int id,
    required int lessonId,
    required ChallengeType type,
    required String question,
    String? questionAudioSrc,
    String? hint,
    String? explanation,
    required int order,
    @Default('beginner') String difficulty,
  }) = _Challenge;
  
  factory Challenge.fromJson(Map<String, dynamic> json) => _$ChallengeFromJson(json);
}

/// Challenge option entity
@freezed
class ChallengeOption with _$ChallengeOption {
  const factory ChallengeOption({
    required int id,
    required int challengeId,
    required String text,
    String? transliteration,
    required bool correct,
    String? imageSrc,
    String? audioSrc,
    @Default(0) int order,
  }) = _ChallengeOption;
  
  factory ChallengeOption.fromJson(Map<String, dynamic> json) => _$ChallengeOptionFromJson(json);
}

/// Challenge with options for display
@freezed
class ChallengeWithOptions with _$ChallengeWithOptions {
  const factory ChallengeWithOptions({
    required Challenge challenge,
    required List<ChallengeOption> options,
  }) = _ChallengeWithOptions;
  
  const ChallengeWithOptions._();
  
  /// Get the correct option(s)
  List<ChallengeOption> get correctOptions => 
    options.where((o) => o.correct).toList();
  
  /// Check if a selected option is correct
  bool isCorrect(int optionId) =>
    options.any((o) => o.id == optionId && o.correct);
}

/// Lesson with challenges
@freezed
class LessonWithChallenges with _$LessonWithChallenges {
  const factory LessonWithChallenges({
    required int id,
    required int unitId,
    required String title,
    required int order,
    required int xpReward,
    required List<ChallengeWithOptions> challenges,
  }) = _LessonWithChallenges;
  
  factory LessonWithChallenges.fromJson(Map<String, dynamic> json) =>
    _$LessonWithChallengesFromJson(json);
}
