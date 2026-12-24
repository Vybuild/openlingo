# OpenLingo - System Requirements Specification (SRS)

**Document Version:** 1.0  
**Date:** February 2026  
**Project:** OpenLingo - Open Source Language Learning Platform

---

## 1. Introduction

### 1.1 Purpose
This document specifies the system requirements for OpenLingo, an open-source language learning platform focused on Indian regional languages with extensible support for global languages.

### 1.2 Scope
OpenLingo provides:
- Interactive language learning through gamified exercises
- Spaced repetition for optimal retention
- Support for 22+ Indian languages
- Cross-platform availability (Web, iOS, Android)
- Offline-first capability
- Community-driven content creation

### 1.3 Definitions & Acronyms
| Term | Definition |
|------|------------|
| SRS | Spaced Repetition System |
| FSRS | Free Spaced Repetition Scheduler |
| XP | Experience Points |
| TTS | Text-to-Speech |
| ASR | Automatic Speech Recognition |
| NMT | Neural Machine Translation |

---

## 2. System Overview

### 2.1 System Context
```
┌─────────────────────────────────────────────────────────────────────────┐
│                           SYSTEM CONTEXT                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────┐     ┌───────────────────┐     ┌─────────────────┐        │
│   │  User   │────▶│    OpenLingo      │◀───▶│  AI4Bharat APIs │        │
│   │ (Mobile │     │   Application     │     │  - IndicTrans2  │        │
│   │  /Web)  │     │                   │     │  - IndicASR     │        │
│   └─────────┘     └───────────────────┘     └─────────────────┘        │
│        │                   │                                           │
│        │                   ▼                                           │
│        │          ┌───────────────────┐                                │
│        │          │   PostgreSQL DB   │                                │
│        │          │   (Cloud)         │                                │
│        │          └───────────────────┘                                │
│        │                   │                                           │
│        ▼                   ▼                                           │
│   ┌─────────────────────────────────────┐                              │
│   │        Local Storage (SQLite)        │                              │
│   │        for Offline Support           │                              │
│   └─────────────────────────────────────┘                              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 User Classes
| User Class | Description | Privileges |
|------------|-------------|------------|
| Learner | Primary user learning languages | Access courses, track progress |
| Content Creator | Creates and edits course content | Course CRUD, content moderation |
| Administrator | Manages platform and users | Full system access |
| Guest | Unauthenticated visitor | View landing, limited demo |

---

## 3. Functional Requirements

### 3.1 User Management (UM)

#### UM-001: User Registration
**Priority:** High  
**Description:** Users shall be able to create accounts using email or OAuth providers.

| Input | Process | Output |
|-------|---------|--------|
| Email, Password | Validate, hash password, create record | User account, confirmation email |
| OAuth token | Verify with provider, create/link account | User account |

**Acceptance Criteria:**
- [ ] Email validation with confirmation link
- [ ] Password minimum 8 characters with complexity rules
- [ ] OAuth support for Google, Apple, GitHub
- [ ] Duplicate email prevention

#### UM-002: User Authentication
**Priority:** High  
**Description:** Users shall be able to securely authenticate.

**Acceptance Criteria:**
- [ ] JWT-based session management
- [ ] Refresh token rotation
- [ ] Session timeout after 30 days of inactivity
- [ ] Multi-device session support

#### UM-003: Profile Management
**Priority:** Medium  
**Description:** Users shall be able to manage their profile settings.

**Acceptance Criteria:**
- [ ] Update display name and avatar
- [ ] Change password with old password verification
- [ ] Set daily learning goal (10/20/30/50 XP)
- [ ] Configure notification preferences

---

### 3.2 Course Management (CM)

#### CM-001: Course Selection
**Priority:** High  
**Description:** Users shall be able to browse and select available language courses.

**Supported Languages (Phase 1):**
| Language | ISO Code | Script |
|----------|----------|--------|
| Hindi | hi | Devanagari |
| Tamil | ta | Tamil |
| Telugu | te | Telugu |
| Bengali | bn | Bengali |
| Marathi | mr | Devanagari |
| Gujarati | gu | Gujarati |
| Kannada | kn | Kannada |
| Malayalam | ml | Malayalam |
| Punjabi | pa | Gurmukhi |
| Odia | or | Odia |
| Spanish | es | Latin |
| French | fr | Latin |

**Acceptance Criteria:**
- [ ] Display course cards with language name, flag, difficulty
- [ ] Show number of learners per course
- [ ] Allow course switching without data loss
- [ ] Support multiple active courses

#### CM-002: Course Progress Tracking
**Priority:** High  
**Description:** System shall track user progress through courses.

**Data Points:**
```typescript
interface CourseProgress {
  userId: string;
  courseId: number;
  completedUnits: number[];
  completedLessons: number[];
  totalXP: number;
  currentStreak: number;
  lastPracticeDate: Date;
}
```

**Acceptance Criteria:**
- [ ] Track completed lessons with timestamps
- [ ] Calculate overall course completion percentage
- [ ] Persist progress across devices
- [ ] Support progress reset per course

---

### 3.3 Lesson System (LS)

#### LS-001: Lesson Structure
**Priority:** High  
**Description:** Lessons shall contain progressive challenges teaching new vocabulary and grammar.

**Lesson Flow:**
```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Intro    │───▶│Challenge │───▶│Challenge │───▶│ Complete │
│ (vocab)  │    │    1     │    │   2-N    │    │ (XP/stats)│
└──────────┘    └──────────┘    └──────────┘    └──────────┘
```

**Acceptance Criteria:**
- [ ] Minimum 5 challenges per lesson
- [ ] Progressive difficulty within lesson
- [ ] Immediate feedback on answers
- [ ] Allow lesson retry after completion

#### LS-002: Challenge Types
**Priority:** High  
**Description:** System shall support multiple challenge types.

| Type | Description | User Input |
|------|-------------|------------|
| SELECT | Choose correct translation from options | Tap selection |
| ASSIST | Select words to form sentence | Multi-tap selections |
| TYPE | Type the translation | Keyboard input |
| LISTEN | Transcribe audio | Keyboard input |
| SPEAK | Pronounce word/sentence | Voice input |
| MATCH | Match pairs | Drag and drop |

**Acceptance Criteria:**
- [ ] Each type has distinct UI component
- [ ] Audio playback for pronunciation
- [ ] Visual feedback for correct/incorrect
- [ ] Hint system (costs hearts)

#### LS-003: Hearts System
**Priority:** High  
**Description:** Users have limited hearts that deplete on wrong answers.

**Rules:**
- Maximum hearts: 5
- Hearts lost per wrong answer: 1
- Heart regeneration: 1 per 30 minutes
- Heart refill options: Wait, watch ad, premium subscription

**Acceptance Criteria:**
- [ ] Display current hearts in lesson header
- [ ] Animation on heart loss
- [ ] Block lesson start with 0 hearts
- [ ] Heart refill via practice (review old lessons)

---

### 3.4 Spaced Repetition System (SR)

#### SR-001: FSRS Algorithm Implementation
**Priority:** High  
**Description:** System shall implement the FSRS algorithm for optimal review scheduling.

**FSRS Parameters:**
```typescript
interface FSRSCard {
  difficulty: number;     // 0-10 scale
  stability: number;      // Days until 90% retention
  retrievability: number; // Current memory strength (0-1)
  lastReview: Date;
  nextReview: Date;
  reps: number;
  lapses: number;
}

interface FSRSResponse {
  again: 1;  // Complete failure
  hard: 2;   // Significant difficulty
  good: 3;   // Correct with effort
  easy: 4;   // Effortless recall
}
```

**Acceptance Criteria:**
- [ ] Calculate next review date based on response
- [ ] Adjust difficulty based on performance pattern
- [ ] Support manual scheduling override
- [ ] Export/import learning history

#### SR-002: Review Sessions
**Priority:** Medium  
**Description:** Users shall be able to review due items outside regular lessons.

**Acceptance Criteria:**
- [ ] Show count of items due for review
- [ ] Mix new and review items in sessions
- [ ] Prioritize overdue items
- [ ] Allow filtered review (by unit/difficulty)

---

### 3.5 Gamification (GM)

#### GM-001: Experience Points (XP)
**Priority:** High  
**Description:** Users earn XP for completing learning activities.

| Activity | Base XP | Multipliers |
|----------|---------|-------------|
| Complete lesson | 10 XP | +5 XP perfect score |
| Complete review | 5 XP | +2 XP no mistakes |
| Daily goal reached | 10 XP | - |
| Streak milestone | 50 XP | Per 7 days |

**Acceptance Criteria:**
- [ ] Real-time XP counter during lessons
- [ ] Daily XP progress bar
- [ ] Weekly/monthly XP totals
- [ ] XP history graph

#### GM-002: Streak System
**Priority:** High  
**Description:** System tracks consecutive days of learning.

**Streak Rules:**
- Minimum XP to maintain streak: 10 XP
- Streak freeze: Protects one missed day (purchasable)
- Streak repair: Restore broken streak within 24h (premium)

**Acceptance Criteria:**
- [ ] Display current streak prominently
- [ ] Streak milestone celebrations (7, 30, 100, 365 days)
- [ ] Push notification for streak at risk
- [ ] Streak calendar visualization

#### GM-003: Leaderboards
**Priority:** Medium  
**Description:** Users can compete on weekly leaderboards.

**League System:**
| League | Promotion | Demotion |
|--------|-----------|----------|
| Bronze | Top 10 | - |
| Silver | Top 10 | Bottom 5 |
| Gold | Top 10 | Bottom 5 |
| Platinum | Top 10 | Bottom 5 |
| Diamond | Top 3 | Bottom 5 |
| Obsidian | - | Bottom 5 |

**Acceptance Criteria:**
- [ ] Weekly league reset on Sunday
- [ ] Show user rank and nearby competitors
- [ ] Animate promotions/demotions
- [ ] Friend leaderboards

---

### 3.6 Content Features (CF)

#### CF-001: Flashcard Decks
**Priority:** Medium  
**Description:** Users can create custom flashcard decks.

**Acceptance Criteria:**
- [ ] Create/edit/delete personal decks
- [ ] Add cards with front/back/audio/image
- [ ] Import from CSV/Anki format
- [ ] Share decks with community

#### CF-002: Frequency Dictionaries
**Priority:** Medium  
**Description:** System provides word frequency data for prioritized learning.

**Data Structure:**
```typescript
interface FrequencyWord {
  word: string;
  frequency: number;      // Per million words
  rank: number;           // 1 = most common
  partOfSpeech: string;
  examples: string[];
  audio: string;          // URL to pronunciation
}
```

**Acceptance Criteria:**
- [ ] Top 1000/5000/10000 word lists
- [ ] Filter by part of speech
- [ ] Mark words as known/learning
- [ ] Frequency-sorted vocabulary view

#### CF-003: Regional Variants & Slang
**Priority:** Low  
**Description:** Support regional language variants and colloquial expressions.

**Acceptance Criteria:**
- [ ] Tag content by region (e.g., Mumbai Hindi vs Delhi Hindi)
- [ ] Separate slang/vernacular section
- [ ] Community-contributed phrases
- [ ] Formality level indicators

---

### 3.7 Accessibility (AC)

#### AC-001: Screen Reader Support
**Priority:** High  
**Description:** Application shall be fully accessible via screen readers.

**Acceptance Criteria:**
- [ ] All interactive elements have labels
- [ ] Focus management for keyboard navigation
- [ ] ARIA attributes on dynamic content
- [ ] VoiceOver/TalkBack tested

#### AC-002: Visual Accessibility
**Priority:** Medium  
**Description:** Support users with visual impairments.

**Acceptance Criteria:**
- [ ] High contrast mode
- [ ] Adjustable font sizes
- [ ] Color-blind friendly palette
- [ ] No information conveyed by color alone

---

## 4. Non-Functional Requirements

### 4.1 Performance (PF)

#### PF-001: Response Time
| Operation | Target | Maximum |
|-----------|--------|---------|
| Page load | <1s | 3s |
| API response | <200ms | 500ms |
| Offline sync | <5s | 15s |
| Audio playback | <100ms | 300ms |

#### PF-002: Scalability
- Support 100,000+ concurrent users
- Handle 1M+ API requests/day
- Database: 10M+ users, 100M+ progress records

### 4.2 Reliability (RL)

#### RL-001: Availability
- Target uptime: 99.9% (8.76 hours downtime/year)
- Planned maintenance: Sunday 2-4 AM UTC

#### RL-002: Data Durability
- Database backups: Every 6 hours
- Point-in-time recovery: 30 days
- Geo-redundant storage

### 4.3 Security (SC)

#### SC-001: Data Protection
- Encryption at rest: AES-256
- Encryption in transit: TLS 1.3
- Password hashing: Argon2id
- PII anonymization in logs

#### SC-002: Authentication Security
- Rate limiting: 5 failed attempts → 15 min lockout
- Session invalidation on password change
- CSRF protection on all forms
- Content Security Policy headers

### 4.4 Compatibility (CP)

#### CP-001: Platform Support
| Platform | Minimum Version |
|----------|-----------------|
| iOS | 14.0 |
| Android | API 24 (7.0) |
| Web | Chrome 90+, Firefox 88+, Safari 14+ |

#### CP-002: Offline Capability
- Full lesson functionality offline
- Sync on reconnection
- Conflict resolution: Server wins with merge

---

## 5. Data Requirements

### 5.1 Database Schema (High-Level)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   users     │────▶│userProgress │◀────│  courses    │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │
       │                   │                   ▼
       │                   │            ┌─────────────┐
       │                   │            │   units     │
       │                   │            └─────────────┘
       │                   │                   │
       │                   ▼                   ▼
       │            ┌─────────────┐     ┌─────────────┐
       │            │lessonProgress│◀───│  lessons    │
       │            └─────────────┘     └─────────────┘
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  flashcards │     │challengeProgress│◀│ challenges  │
└─────────────┘     └─────────────┘     └─────────────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │challengeOpts│
                                        └─────────────┘
```

### 5.2 Data Retention
| Data Type | Retention Period |
|-----------|------------------|
| User account | Until deletion + 30 days |
| Learning progress | Indefinite |
| Session logs | 90 days |
| Analytics | 2 years (anonymized) |

---

## 6. Interface Requirements

### 6.1 External Interfaces

#### AI4Bharat Translation API
```typescript
interface TranslationRequest {
  text: string;
  sourceLang: string;  // e.g., "eng_Latn"
  targetLang: string;  // e.g., "hin_Deva"
}

interface TranslationResponse {
  translation: string;
  confidence: number;
}
```

#### AI4Bharat ASR API
```typescript
interface ASRRequest {
  audio: Blob;
  language: string;
  sampleRate: number;
}

interface ASRResponse {
  transcript: string;
  confidence: number;
  wordTimestamps: WordTimestamp[];
}
```

### 6.2 Internal APIs
See [shared/routes.ts](../shared/routes.ts) for complete API specification.

---

## 7. Verification Matrix

| Requirement | Test Type | Priority | Status |
|-------------|-----------|----------|--------|
| UM-001 | Integration | High | 🔴 Not Started |
| UM-002 | Unit, Integration | High | 🔴 Not Started |
| CM-001 | E2E | High | 🔴 Not Started |
| LS-001 | E2E | High | 🔴 Not Started |
| LS-002 | Unit, E2E | High | 🔴 Not Started |
| LS-003 | Unit | High | 🔴 Not Started |
| SR-001 | Unit | High | 🔴 Not Started |
| GM-001 | Unit, Integration | High | 🔴 Not Started |
| GM-002 | Unit | High | 🔴 Not Started |
| PF-001 | Performance | High | 🔴 Not Started |
| SC-001 | Security | High | 🔴 Not Started |

---

## 8. Appendices

### A. Glossary
- **Challenge**: A single question/exercise within a lesson
- **Deck**: A collection of flashcards
- **FSRS**: Free Spaced Repetition Scheduler algorithm
- **Hearts**: Limited resource consumed on wrong answers
- **League**: Competitive weekly ranking group
- **Streak**: Consecutive days with learning activity
- **Unit**: A group of related lessons within a course
- **XP**: Experience points earned through learning

### B. References
- [FSRS Algorithm Paper](https://github.com/open-spaced-repetition/fsrs4anki)
- [AI4Bharat Documentation](https://ai4bharat.iitm.ac.in/)
- [Anki Manual](https://docs.ankiweb.net/)

---

*Document maintained by OpenLingo Architecture Team*
