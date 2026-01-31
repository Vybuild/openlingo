import 'package:freezed_annotation/freezed_annotation.dart';

part 'phrase.freezed.dart';
part 'phrase.g.dart';

/// Phrase category
@freezed
class PhraseCategory with _$PhraseCategory {
  const factory PhraseCategory({
    required int id,
    required String name,
    required String slug,
    String? description,
    String? imageSrc,
    @Default(0) int order,
    int? parentId,
  }) = _PhraseCategory;
  
  factory PhraseCategory.fromJson(Map<String, dynamic> json) => _$PhraseCategoryFromJson(json);
}

/// Formality level
enum FormalityLevel {
  formal,
  neutral,
  informal,
}

/// Phrase entity
@freezed
class Phrase with _$Phrase {
  const factory Phrase({
    required int id,
    required int languageId,
    int? categoryId,
    required String phrase,
    String? transliteration,
    String? audioSrc,
    required Map<String, String> translations,
    String? usageContext,
    FormalityLevel? formalityLevel,
    String? region,
    @Default('standard') String contentCategory,
    List<String>? tags,
    int? frequencyRank,
  }) = _Phrase;
  
  factory Phrase.fromJson(Map<String, dynamic> json) => _$PhraseFromJson(json);
}

/// Pre-defined phrase categories
class CommonPhraseCategories {
  static const greetings = PhraseCategory(
    id: 1,
    name: 'Greetings',
    slug: 'greetings',
    description: 'Common ways to say hello and goodbye',
    order: 1,
  );
  
  static const basicExpressions = PhraseCategory(
    id: 2,
    name: 'Basic Expressions',
    slug: 'basic-expressions',
    description: 'Essential everyday phrases',
    order: 2,
  );
  
  static const questions = PhraseCategory(
    id: 3,
    name: 'Questions',
    slug: 'questions',
    description: 'How to ask common questions',
    order: 3,
  );
  
  static const restaurant = PhraseCategory(
    id: 4,
    name: 'At the Restaurant',
    slug: 'restaurant',
    description: 'Ordering food and drinks',
    order: 4,
  );
  
  static const shopping = PhraseCategory(
    id: 5,
    name: 'Shopping',
    slug: 'shopping',
    description: 'Buying things and bargaining',
    order: 5,
  );
  
  static const directions = PhraseCategory(
    id: 6,
    name: 'Directions',
    slug: 'directions',
    description: 'Asking for and giving directions',
    order: 6,
  );
  
  static const emergencies = PhraseCategory(
    id: 7,
    name: 'Emergencies',
    slug: 'emergencies',
    description: 'Important emergency phrases',
    order: 7,
  );
  
  static const slangColloquial = PhraseCategory(
    id: 8,
    name: 'Slang & Colloquial',
    slug: 'slang-colloquial',
    description: 'Informal speech and slang',
    order: 8,
  );
  
  static const idioms = PhraseCategory(
    id: 9,
    name: 'Idioms & Proverbs',
    slug: 'idioms-proverbs',
    description: 'Common sayings and expressions',
    order: 9,
  );
  
  static const numbers = PhraseCategory(
    id: 10,
    name: 'Numbers & Time',
    slug: 'numbers-time',
    description: 'Counting and telling time',
    order: 10,
  );
  
  static List<PhraseCategory> get all => [
    greetings, basicExpressions, questions, restaurant, shopping,
    directions, emergencies, slangColloquial, idioms, numbers,
  ];
}
