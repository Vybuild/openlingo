import 'package:freezed_annotation/freezed_annotation.dart';

part 'vocabulary.freezed.dart';
part 'vocabulary.g.dart';

/// Content category for words
enum ContentCategory {
  standard,
  slang,
  formal,
  colloquial,
  regional,
  archaic,
  technical,
}

/// Frequency band for words
enum FrequencyBand {
  top100,
  top500,
  top1000,
  top2500,
  top5000,
  top10000,
  rare,
}

/// Vocabulary word entity
@freezed
class Vocabulary with _$Vocabulary {
  const factory Vocabulary({
    required int id,
    required int languageId,
    required String word,
    String? transliteration,
    String? pronunciation,
    String? audioSrc,
    String? imageSrc,
    
    // Translations as map { "en": "house", "hi": "घर" }
    required Map<String, String> translations,
    
    // Grammar
    String? partOfSpeech,
    String? gender,
    String? number,
    
    // Frequency & Difficulty
    int? frequencyRank,
    FrequencyBand? frequencyBand,
    @Default('beginner') String difficulty,
    
    // Category
    @Default(ContentCategory.standard) ContentCategory category,
    String? region,
    
    // Examples
    List<ExampleSentence>? exampleSentences,
    
    // Metadata
    String? notes,
    List<String>? tags,
    @Default(true) bool isActive,
  }) = _Vocabulary;
  
  factory Vocabulary.fromJson(Map<String, dynamic> json) => _$VocabularyFromJson(json);
}

/// Example sentence
@freezed
class ExampleSentence with _$ExampleSentence {
  const factory ExampleSentence({
    required String source,
    required String target,
    String? transliteration,
    String? audioSrc,
  }) = _ExampleSentence;
  
  factory ExampleSentence.fromJson(Map<String, dynamic> json) => _$ExampleSentenceFromJson(json);
}

/// Vocabulary with SRS schedule info
@freezed
class VocabularyWithSrs with _$VocabularyWithSrs {
  const factory VocabularyWithSrs({
    required Vocabulary vocabulary,
    DateTime? nextReviewAt,
    @Default(0) int reps,
    @Default(SrsState.newItem) SrsState state,
  }) = _VocabularyWithSrs;
}

/// SRS state
enum SrsState {
  newItem,
  learning,
  review,
  relearning,
}
