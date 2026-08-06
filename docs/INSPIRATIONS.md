# OpenLingo - Inspirations & References

This document catalogs the open-source projects that have inspired and informed the architecture, features, and implementation of OpenLingo.

---

## 1. Anki (ankitects/anki)
**Repository:** https://github.com/ankitects/anki  
**Stars:** 26,000+ | **License:** AGPL-3.0  
**Languages:** Rust (46%), Python (29%), Svelte (11%), TypeScript (11%)

### What We Adopted
- **FSRS Algorithm**: The Free Spaced Repetition Scheduler - an AI-optimized algorithm that replaces the classic SM-2 algorithm
- **Card/Note Separation**: Cards are presentations, Notes are the underlying data
- **Sync Architecture**: Efficient delta-sync protocol for multi-device support
- **Media Management**: Checksummed media storage with lazy loading

### Key Technical Insights
```
- Rust backend for performance-critical operations
- Protocol Buffers for client-server communication
- SQLite with custom extensions for local storage
- Scheduler is stateless - all state derived from card history
```

### Features Relevant to OpenLingo
| Feature | Anki Implementation | OpenLingo Adaptation |
|---------|---------------------|---------------------|
| Spaced Repetition | FSRS/SM-2 algorithms | FSRS with language-specific tuning |
| Deck Management | Hierarchical decks | Courses → Units → Lessons |
| Card Types | Note types with templates | Challenge types (SELECT, ASSIST, TYPE) |
| Statistics | Learning curves, retention | XP, streaks, accuracy graphs |

---

## 2. AnkiDroid (ankidroid/Anki-Android)
**Repository:** https://github.com/ankidroid/Anki-Android  
**Stars:** 10,600+ | **License:** GPL-3.0  
**Languages:** Kotlin (96%), HTML, JavaScript

### What We Adopted
- **Offline-First Architecture**: Full functionality without internet
- **Background Sync**: Non-blocking synchronization
- **Widget System**: Home screen progress widgets
- **TTS Integration**: Text-to-speech for pronunciation

### Key Technical Insights
```kotlin
// AnkiDroid's efficient review scheduler pattern
class Scheduler {
    fun getCard(): Card? = withDeckLimits {
        newQueue.firstOrNull() ?: reviewQueue.firstOrNull() ?: learningQueue.firstOrNull()
    }
}
```

### Mobile-Specific Patterns
- Gesture navigation for card review
- Dark mode with OLED optimization
- Notification-based study reminders
- Widget for quick review access

---

## 3. LibreLingo (kantord/LibreLingo)
**Repository:** https://github.com/kantord/LibreLingo  
**Stars:** 2,600+ | **License:** AGPL-3.0  
**Languages:** Python (89%), TypeScript (7%), Svelte

### What We Adopted
- **YAML Course Format**: Human-readable course definitions
- **Community Ownership Model**: Courses are separate from the platform
- **Exercise Types**: Interactive practice patterns
- **Progress Sync**: Cross-device progress with PouchDB

### Course Structure Pattern
```yaml
# LibreLingo course.yaml structure
Course:
  name: Spanish for English speakers
  modules:
    - Basics:
        skills:
          - Greetings:
              words:
                - word: hola
                  translation: hello
                  images: [greeting.jpg]
              challenges:
                - type: cards
                - type: shortInput
```

### Features for OpenLingo
| Feature | LibreLingo | OpenLingo Implementation |
|---------|------------|-------------------------|
| Course Editor | YAML files | Admin dashboard + YAML export |
| Exercise Types | cards, shortInput, listening | SELECT, ASSIST, TYPE, LISTEN, SPEAK |
| Spaced Repetition | Basic SRS | FSRS algorithm |
| Offline Support | PouchDB | Hive/Isar (Flutter), AsyncStorage (RN) |

---

## 4. Varnamala/Words625 (rshrc/Words625)
**Repository:** https://github.com/rshrc/Words625  
**Stars:** 17 | **License:** GPL-3.0  
**Languages:** Dart/Flutter (87%)

### What We Adopted
- **Indian Language Focus**: Kannada as primary target
- **Flutter Architecture**: Clean architecture with dependency injection
- **JSON Game Levels**: Easily modifiable content files
- **Gamification Elements**: Streaks, leagues, achievements

### Flutter Architecture Pattern
```dart
// Varnamala's dependency injection pattern
@InjectableInit()
void configureDependencies() => getIt.init();

// Route configuration with auto_route
@MaterialAutoRouter(routes: [
  AutoRoute(page: HomePage, initial: true),
  AutoRoute(page: LessonPage),
  AutoRoute(page: QuizPage),
])
class AppRouter extends _$AppRouter {}
```

### Gamification Features
- Daily streaks with reminders
- League-based competition (planned)
- Achievement badges
- Character drawing exercises

---

## 5. AI4Bharat Projects

### 5.1 IndicTrans2
**Repository:** https://github.com/AI4Bharat/IndicTrans2  
**Stars:** 396 | **License:** MIT

**Purpose:** Neural machine translation for 22 scheduled Indian languages

**Supported Languages:**
| Script | Languages |
|--------|-----------|
| Devanagari | Hindi, Marathi, Sanskrit, Nepali, Konkani, Bodo, Dogri, Maithili |
| Bengali | Bengali, Assamese |
| Tamil | Tamil |
| Telugu | Telugu |
| Kannada | Kannada |
| Malayalam | Malayalam |
| Gujarati | Gujarati |
| Gurmukhi | Punjabi |
| Odia | Odia |
| Perso-Arabic | Urdu, Kashmiri, Sindhi |
| Ol Chiki | Santali |
| Meitei | Manipuri |

**Integration Points for OpenLingo:**
```python
# Translation API usage
from inference.engine import Model

model = Model(ckpt_dir, model_type="ctranslate2")
translations = model.batch_translate(
    sentences, 
    src_lang="eng_Latn", 
    tgt_lang="hin_Deva"
)
```

### 5.2 IndicConformer ASR
**Repository:** https://github.com/AI4Bharat/IndicConformerASR  
**Stars:** 51 | **License:** MIT

**Purpose:** Speech-to-text for all 22 official Indian languages

**Use Cases in OpenLingo:**
- Pronunciation feedback
- Speaking exercises validation
- Voice-to-text input for typing challenges

### 5.3 AI4Bharat Ecosystem
**Organization:** https://github.com/AI4Bharat  
**Repositories:** 122+ | **Focus:** Indic language AI

**Relevant Projects:**
| Project | Purpose | OpenLingo Use |
|---------|---------|---------------|
| IndicLLMSuite | LLM training data | Sentence generation |
| Chitralekha | Video transcription | Listening exercises |
| Shoonya | Data annotation | Content creation |
| indicnlp_catalog | NLP resources | Word lists, frequencies |

---

## Feature Mapping

### From References to OpenLingo

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FEATURE ADOPTION MAP                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Anki                    LibreLingo                Varnamala            │
│  ────                    ──────────                ─────────            │
│  • FSRS Algorithm    →   • YAML Courses      →    • Flutter UI         │
│  • Card Templates    →   • Exercise Types    →    • Gamification       │
│  • Sync Protocol     →   • Community Model   →    • Indian Languages   │
│                                                                         │
│                              ↓                                          │
│                                                                         │
│                    ┌─────────────────────┐                             │
│                    │     OpenLingo       │                             │
│                    │  ─────────────────  │                             │
│                    │  • FSRS + Language  │                             │
│                    │  • Multi-platform   │                             │
│                    │  • 22+ Indian langs │                             │
│                    │  • Community-driven │                             │
│                    └─────────────────────┘                             │
│                              ↑                                          │
│                                                                         │
│  AI4Bharat IndicTrans2      AI4Bharat ASR       AI4Bharat Resources    │
│  ─────────────────────      ─────────────       ────────────────────   │
│  • Translation API      →   • Speech-to-Text →  • Word Frequencies     │
│  • 22 Languages         →   • Pronunciation  →  • Sentence Corpora     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## License Compliance

| Project | License | Compliance Required |
|---------|---------|---------------------|
| Anki | AGPL-3.0 | Source code disclosure if modified |
| AnkiDroid | GPL-3.0 | Source code disclosure |
| LibreLingo | AGPL-3.0 | Source code disclosure if modified |
| Varnamala | GPL-3.0 | Source code disclosure |
| IndicTrans2 | MIT | Attribution only |
| IndicConformer | MIT | Attribution only |

**OpenLingo License Choice:** AGPL-3.0 (to comply with AGPL dependencies)

---

## Future Integration Roadmap

### Phase 1: Core Features (Current)
- [x] FSRS spaced repetition algorithm
- [x] Course/Unit/Lesson structure
- [x] Basic challenge types
- [ ] Offline-first architecture

### Phase 2: AI Integration (Q2 2026)
- [ ] IndicTrans2 for translation hints
- [ ] IndicConformer for pronunciation
- [ ] AI-generated sentence examples

### Phase 3: Advanced Features (Q3 2026)
- [ ] Community course creation (LibreLingo-style)
- [ ] Cross-device sync (Anki-style)
- [ ] Competitive leagues (Varnamala-style)

---

## Contributing Inspiration

We welcome contributions that draw from these and other open-source projects. When contributing:

1. **Cite Sources**: Reference the original project in PRs
2. **Respect Licenses**: Ensure compliance with upstream licenses
3. **Improve, Don't Just Copy**: Add value beyond the original implementation
4. **Document Patterns**: Add to this file when adopting new patterns

---

*Last Updated: February 2026*
