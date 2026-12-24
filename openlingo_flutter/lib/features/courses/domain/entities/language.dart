import 'package:freezed_annotation/freezed_annotation.dart';

part 'language.freezed.dart';
part 'language.g.dart';

/// Language entity
@freezed
class Language with _$Language {
  const factory Language({
    required int id,
    required String code,
    required String name,
    required String nativeName,
    required List<String> scripts,
    required String defaultScript,
    String? flagEmoji,
    String? imageSrc,
    @Default(true) bool isActive,
  }) = _Language;
  
  factory Language.fromJson(Map<String, dynamic> json) => _$LanguageFromJson(json);
}

/// Dialect entity
@freezed
class Dialect with _$Dialect {
  const factory Dialect({
    required int id,
    required int languageId,
    required String code,
    required String name,
    required String region,
    String? description,
    @Default(false) bool isDefault,
  }) = _Dialect;
  
  factory Dialect.fromJson(Map<String, dynamic> json) => _$DialectFromJson(json);
}

/// Pre-defined Indian languages for quick setup
class IndianLanguages {
  static const hindi = Language(
    id: 1,
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    scripts: ['devanagari', 'latin'],
    defaultScript: 'devanagari',
    flagEmoji: '🇮🇳',
  );
  
  static const tamil = Language(
    id: 2,
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    scripts: ['tamil', 'latin'],
    defaultScript: 'tamil',
    flagEmoji: '🇮🇳',
  );
  
  static const telugu = Language(
    id: 3,
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    scripts: ['telugu', 'latin'],
    defaultScript: 'telugu',
    flagEmoji: '🇮🇳',
  );
  
  static const bengali = Language(
    id: 4,
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    scripts: ['bengali', 'latin'],
    defaultScript: 'bengali',
    flagEmoji: '🇮🇳',
  );
  
  static const marathi = Language(
    id: 5,
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    scripts: ['devanagari', 'latin'],
    defaultScript: 'devanagari',
    flagEmoji: '🇮🇳',
  );
  
  static const gujarati = Language(
    id: 6,
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    scripts: ['gujarati', 'latin'],
    defaultScript: 'gujarati',
    flagEmoji: '🇮🇳',
  );
  
  static const kannada = Language(
    id: 7,
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    scripts: ['kannada', 'latin'],
    defaultScript: 'kannada',
    flagEmoji: '🇮🇳',
  );
  
  static const malayalam = Language(
    id: 8,
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    scripts: ['malayalam', 'latin'],
    defaultScript: 'malayalam',
    flagEmoji: '🇮🇳',
  );
  
  static const punjabi = Language(
    id: 9,
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    scripts: ['gurmukhi', 'latin'],
    defaultScript: 'gurmukhi',
    flagEmoji: '🇮🇳',
  );
  
  static const odia = Language(
    id: 10,
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    scripts: ['odia', 'latin'],
    defaultScript: 'odia',
    flagEmoji: '🇮🇳',
  );
  
  static List<Language> get all => [
    hindi, tamil, telugu, bengali, marathi, 
    gujarati, kannada, malayalam, punjabi, odia,
  ];
}
