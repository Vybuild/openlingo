# OpenLingo Flutter

Open-source language learning app inspired by Duolingo, built with Flutter for cross-platform support.

## 🌟 Features

### Core Learning
- **Structured Courses** - Progressive lessons organized by units
- **Challenge Types** - Multiple choice, word banks, listening, speaking
- **Spaced Repetition (FSRS)** - Scientifically-proven memory algorithm
- **Progress Tracking** - XP, streaks, hearts, achievements

### Your Custom Features
- **Flashcards** - Create and review custom decks with SRS
- **Regional Indian Languages** - Hindi, Tamil, Telugu, Bengali, and more
- **Common Sentences** - Everyday phrases by category
- **Frequency Dictionaries** - Learn most-used words first
- **Urban Slang** - Informal speech and colloquialisms
- **Vernacular** - Regional variations and dialects

### Technical
- **Offline-First** - Learn without internet using local database
- **Multiple Scripts** - Native script + transliteration support
- **Audio Support** - Pronunciation for all content
- **Dark Mode** - Eye-friendly learning at night

## 🏗️ Architecture

This project follows **Clean Architecture** principles:

```
lib/
├── main.dart                 # App entry point
├── app.dart                  # App configuration
│
├── core/                     # Core utilities
│   ├── algorithms/           # FSRS spaced repetition
│   ├── network/              # API client & interceptors
│   ├── router/               # GoRouter configuration
│   ├── storage/              # Local storage (Hive)
│   └── theme/                # App theme & colors
│
├── features/                 # Feature modules
│   ├── auth/                 # Authentication
│   ├── courses/              # Course management
│   ├── flashcards/           # Flashcard system
│   ├── home/                 # Main learning interface
│   ├── leaderboard/          # Rankings
│   ├── lessons/              # Lesson & challenges
│   ├── phrases/              # Common sentences
│   ├── profile/              # User profile
│   └── vocabulary/           # Word bank
│
└── shared/                   # Shared components
    ├── models/               # Shared data models
    ├── providers/            # Shared providers
    └── widgets/              # Reusable widgets
```

Each feature follows the pattern:
```
feature/
├── data/                     # Data layer
│   ├── datasources/          # Remote & local data sources
│   ├── models/               # Data transfer objects
│   └── repositories/         # Repository implementations
│
├── domain/                   # Domain layer
│   ├── entities/             # Business entities
│   ├── repositories/         # Repository interfaces
│   └── usecases/             # Business logic
│
└── presentation/             # Presentation layer
    ├── bloc/                 # State management
    ├── pages/                # Screen widgets
    └── widgets/              # Feature-specific widgets
```

## 🚀 Getting Started

### Prerequisites
- Flutter SDK 3.2.0+
- Dart 3.2.0+
- Android Studio / VS Code
- Xcode (for iOS)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/openlingo.git
cd openlingo/openlingo_flutter
```

2. Install dependencies:
```bash
flutter pub get
```

3. Generate code (for Freezed, JSON serialization):
```bash
dart run build_runner build --delete-conflicting-outputs
```

4. Run the app:
```bash
flutter run
```

### Backend Setup

The app can work with the existing Express backend or in offline mode:

```bash
# From project root
cd ..
npm install
npm run dev
```

## 📱 Supported Platforms

- ✅ Android
- ✅ iOS
- ✅ Web (PWA)
- ⏳ macOS (coming soon)
- ⏳ Windows (coming soon)

## 🌐 Supported Languages

### Indian Languages (Phase 1)
- 🇮🇳 Hindi (हिन्दी)
- 🇮🇳 Tamil (தமிழ்)
- 🇮🇳 Telugu (తెలుగు)
- 🇮🇳 Bengali (বাংলা)
- 🇮🇳 Marathi (मराठी)
- 🇮🇳 Gujarati (ગુજરાતી)
- 🇮🇳 Kannada (ಕನ್ನಡ)
- 🇮🇳 Malayalam (മലയാളം)
- 🇮🇳 Punjabi (ਪੰਜਾਬੀ)
- 🇮🇳 Odia (ଓଡ଼ିଆ)

### International (Phase 2)
- 🇪🇸 Spanish
- 🇫🇷 French
- 🇯🇵 Japanese
- 🇨🇳 Mandarin Chinese
- 🇰🇷 Korean

## 🔧 Configuration

### API Endpoint
Edit `lib/core/network/api_client.dart`:
```dart
class ApiConfig {
  static const String baseUrl = 'https://your-api.com/api/v1';
}
```

### Adding a New Language
1. Add language definition in `features/courses/domain/entities/language.dart`
2. Add translations in `assets/translations/[code].json`
3. Add fonts in `assets/fonts/` and update `pubspec.yaml`

## 📖 Content Management

### Adding Vocabulary
```dart
// Example: Adding Hindi vocabulary
final word = Vocabulary(
  languageId: 1, // Hindi
  word: 'पानी',
  transliteration: 'paani',
  translations: {'en': 'water'},
  frequencyRank: 42,
  frequencyBand: FrequencyBand.top100,
  audioSrc: 'assets/audio/hi/paani.mp3',
);
```

### Adding Phrases
```dart
final phrase = Phrase(
  languageId: 1,
  categoryId: 1, // Greetings
  phrase: 'आप कैसे हैं?',
  transliteration: 'Aap kaise hain?',
  translations: {'en': 'How are you?'},
  formalityLevel: FormalityLevel.formal,
);
```

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

### Areas Needing Help
- Content creation for Indian languages
- Audio recordings (native speakers)
- UI/UX improvements
- Performance optimization
- Testing

## 📄 License

MIT License - see [LICENSE](../LICENSE) for details.

## 🙏 Acknowledgments

- Inspired by [Duolingo](https://duolingo.com)
- FSRS Algorithm by [open-spaced-repetition](https://github.com/open-spaced-repetition/fsrs4anki)
- Icons by [Lucide](https://lucide.dev)
