# OpenLingo Architecture Review & Flutter Port Plan

**Date:** February 1, 2026  
**Reviewer:** Software Architect  
**Branch:** flutter-port

---

## Executive Summary

OpenLingo is an open-source language learning platform inspired by Duolingo. The current implementation is a React/TypeScript web app with an Express backend. This document identifies critical architectural gaps and provides a comprehensive plan for porting to Flutter while building an extensible foundation.

---

## Current Architecture Analysis

### Tech Stack
- **Frontend:** React + TypeScript + TailwindCSS + Wouter (routing)
- **Backend:** Express.js + TypeScript
- **Database:** PostgreSQL with Drizzle ORM
- **Auth:** Replit-specific OAuth integration
- **State:** React Query for server state

### Data Model (Current)
```
Users → UserProgress → Courses → Units → Lessons → Challenges → ChallengeOptions
                                                              → ChallengeProgress
```

---

## 🚨 CRITICAL GAPS & FLAWS IDENTIFIED

### 1. **HARDCODED VALUES & MVP SHORTCUTS**

| Location | Issue | Severity |
|----------|-------|----------|
| `server/routes.ts:32` | Hardcoded `courseId: 1` for units | **HIGH** |
| `server/routes.ts:52-53` | Hardcoded default progress values | MEDIUM |
| `storage.ts:46` | `completed: false` hardcoded, no real completion tracking | **HIGH** |
| `Lesson.tsx:69` | Hardcoded "10 XP" reward | LOW |

### 2. **MISSING CORE FEATURES**

| Feature | Status | Impact |
|---------|--------|--------|
| Spaced Repetition System (SRS) | ❌ Missing | **CRITICAL** - Core for language learning |
| Hearts/Lives System | ❌ Not Functional | HIGH - User engagement |
| Streak Tracking | ❌ Missing | HIGH - Retention |
| Audio Playback | ❌ Not Implemented | HIGH - Pronunciation learning |
| Offline Support | ❌ Missing | **CRITICAL** for mobile |
| Multi-course Progress | ❌ Missing | HIGH - User has one global progress |

### 3. **DATA MODEL DEFICIENCIES**

**Current Limitations:**
- No support for **flashcards** (needs separate card/deck model)
- No support for **vocabulary/word banks**
- No **sentence patterns** or **phrase structures**
- No **frequency dictionary** concept
- No **regional dialect/variant** tagging
- No **content versioning** or **localization** support
- No **user preferences** for learning style
- **ChallengeProgress** doesn't track review dates for SRS

### 4. **AUTHENTICATION ISSUES**

- Tightly coupled to Replit Auth (not portable)
- No email/password fallback
- No social auth options (Google, Apple)
- No guest/anonymous mode for trial

### 5. **API DESIGN PROBLEMS**

- No API versioning (`/api/v1/...`)
- No pagination for lists
- No rate limiting
- No proper error codes/messages
- Missing endpoints for your planned features

### 6. **SCALABILITY CONCERNS**

- N+1 query problem in `storage.ts` (loops with individual queries)
- No caching layer
- No content delivery optimization
- Seed data in routes file (should be migration/separate)

---

## 🎯 YOUR PLANNED FEATURES - REQUIREMENTS MAPPING

| Feature | Data Model Needed | API Endpoints | Priority |
|---------|------------------|---------------|----------|
| **Flashcards** | Decks, Cards, CardProgress, ReviewSchedule | CRUD + Review queue | P0 |
| **Regional Indian Languages** | Languages, Dialects, Scripts, Transliterations | Language selection, script toggle | P0 |
| **Common Sentences** | Phrases, Categories, UsageContexts | Browse, search, practice | P1 |
| **Frequency Dictionaries** | Words, FrequencyRank, Definitions, Examples | Ranked word lists, quiz | P1 |
| **Urban Slang** | SlangTerms, Regions, Generations, Formality | Browse, contribute, vote | P2 |
| **Vernacular** | LocalPhrases, Regions, AudioVariants | Regional selection | P2 |

---

## 🏗️ RECOMMENDED ARCHITECTURE FOR FLUTTER PORT

### 1. Clean Architecture Pattern
```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION                         │
│  (Flutter Widgets, BLoC/Riverpod, UI Components)       │
├─────────────────────────────────────────────────────────┤
│                     DOMAIN                              │
│  (Entities, Use Cases, Repository Interfaces)          │
├─────────────────────────────────────────────────────────┤
│                      DATA                               │
│  (Repository Impl, Data Sources, Models, API Client)   │
├─────────────────────────────────────────────────────────┤
│                    CORE/SHARED                          │
│  (Utils, Constants, Errors, DI, Themes)                │
└─────────────────────────────────────────────────────────┘
```

### 2. Recommended State Management
- **Riverpod** for dependency injection + state
- **flutter_bloc** for complex feature states
- **Hive/Isar** for local database (offline-first)

### 3. Key Flutter Packages
```yaml
dependencies:
  # State & DI
  flutter_riverpod: ^2.4.0
  flutter_bloc: ^8.1.0
  
  # Local Database (Offline-first)
  isar: ^3.1.0
  hive_flutter: ^1.1.0
  
  # Networking
  dio: ^5.4.0
  retrofit: ^4.0.0
  
  # Audio
  just_audio: ^0.9.36
  audio_session: ^0.1.18
  
  # Spaced Repetition
  fsrs: ^1.0.0  # Or implement SM-2 algorithm
  
  # UI
  flutter_animate: ^4.5.0
  confetti_widget: ^0.4.0
  
  # Localization
  easy_localization: ^3.0.0
  
  # TTS for pronunciation
  flutter_tts: ^3.8.0
```

---

## 📊 ENHANCED DATA MODEL (For Flutter + Features)

See `shared/schema_v2.ts` for the complete enhanced schema.

Key additions:
- `languages` table with dialect/script support
- `vocabulary` table for word banks
- `flashcard_decks` and `flashcards` tables
- `srs_schedule` for spaced repetition
- `phrases` for common sentences
- `content_tags` for regional/slang categorization

---

## 📁 RECOMMENDED FLUTTER PROJECT STRUCTURE

```
openlingo_flutter/
├── lib/
│   ├── main.dart
│   ├── app.dart
│   │
│   ├── core/
│   │   ├── constants/
│   │   ├── errors/
│   │   ├── network/
│   │   ├── storage/
│   │   ├── theme/
│   │   └── utils/
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── data/
│   │   │   ├── domain/
│   │   │   └── presentation/
│   │   │
│   │   ├── courses/
│   │   │   ├── data/
│   │   │   ├── domain/
│   │   │   └── presentation/
│   │   │
│   │   ├── lessons/
│   │   │   ├── data/
│   │   │   ├── domain/
│   │   │   └── presentation/
│   │   │
│   │   ├── flashcards/
│   │   │   ├── data/
│   │   │   ├── domain/
│   │   │   └── presentation/
│   │   │
│   │   ├── vocabulary/
│   │   ├── phrases/
│   │   └── leaderboard/
│   │
│   └── shared/
│       ├── widgets/
│       ├── models/
│       └── providers/
│
├── test/
├── assets/
│   ├── audio/
│   ├── images/
│   └── fonts/
│
└── pubspec.yaml
```

---

## 🔧 IMMEDIATE FIXES NEEDED (Current Codebase)

Before porting, these should be fixed:

1. **Remove hardcoded course ID** - Use user's active course
2. **Implement proper completion tracking** - Track in `challenge_progress`
3. **Add hearts consumption logic** - Deduct on wrong answer
4. **Extract seed data** - Move to proper migrations
5. **Add API versioning** - Prefix with `/api/v1`

---

## 🚀 MIGRATION STRATEGY

### Phase 1: Foundation (Week 1-2)
- [ ] Create Flutter project with clean architecture
- [ ] Set up local database (Isar)
- [ ] Implement auth system (multiple providers)
- [ ] Create base UI components (Duolingo-style)

### Phase 2: Core Learning (Week 3-4)
- [ ] Port courses/units/lessons
- [ ] Implement challenge types
- [ ] Add audio playback
- [ ] Build progress tracking

### Phase 3: Retention Features (Week 5-6)
- [ ] Implement SRS algorithm
- [ ] Build flashcard system
- [ ] Add streak tracking
- [ ] Implement hearts/lives properly

### Phase 4: Your Custom Features (Week 7-8+)
- [ ] Regional Indian languages setup
- [ ] Common sentences database
- [ ] Frequency dictionary integration
- [ ] Slang/vernacular content system

---

## 📝 NEXT STEPS

1. Review and approve this architecture
2. Create enhanced database schema (`schema_v2.ts`)
3. Initialize Flutter project with recommended structure
4. Begin Phase 1 implementation

---

*This review is designed to ensure OpenLingo can scale to support multiple languages, learning modes, and your planned features while maintaining code quality and user experience.*
