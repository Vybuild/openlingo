# OpenLingo - PlantUML Diagrams

This document contains all architectural diagrams for OpenLingo in PlantUML format.

---

## 1. System Context Diagram

```plantuml
@startuml System_Context
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - System Context Diagram

actor "Learner" as learner
actor "Content Creator" as creator
actor "Admin" as admin

rectangle "OpenLingo Platform" as openlingo {
  [Web Application]
  [Mobile App (Flutter)]
  [Mobile App (React Native)]
  [API Server]
}

cloud "External Services" {
  [AI4Bharat IndicTrans2] as translate
  [AI4Bharat IndicASR] as asr
  [Push Notification Service] as push
  [OAuth Providers] as oauth
}

database "PostgreSQL" as db
database "Redis Cache" as cache
storage "Object Storage\n(Audio/Images)" as storage

learner --> [Web Application] : Uses
learner --> [Mobile App (Flutter)] : Uses
learner --> [Mobile App (React Native)] : Uses
creator --> [Web Application] : Creates Content
admin --> [Web Application] : Manages

[Web Application] --> [API Server]
[Mobile App (Flutter)] --> [API Server]
[Mobile App (React Native)] --> [API Server]

[API Server] --> db : Stores Data
[API Server] --> cache : Caches Sessions
[API Server] --> storage : Media Files
[API Server] --> translate : Translation
[API Server] --> asr : Speech Recognition
[API Server] --> push : Notifications
[API Server] --> oauth : Authentication

@enduml
```

---

## 2. Component Diagram

```plantuml
@startuml Component_Diagram
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Component Architecture

package "Client Layer" {
  [React Web App] as web
  [Flutter App] as flutter
  [React Native App] as rn
}

package "API Gateway" {
  [Express.js Server] as api
  [Rate Limiter] as rate
  [Auth Middleware] as auth
}

package "Business Logic" {
  [User Service] as userSvc
  [Course Service] as courseSvc
  [Lesson Service] as lessonSvc
  [Progress Service] as progressSvc
  [FSRS Engine] as fsrs
  [Gamification Engine] as game
}

package "Data Access Layer" {
  [Drizzle ORM] as orm
  [Cache Manager] as cacheManager
}

package "External Integrations" {
  [Translation Client] as transClient
  [ASR Client] as asrClient
  [Notification Client] as notifClient
}

database "PostgreSQL" as db
database "Redis" as redis

web --> api
flutter --> api
rn --> api

api --> rate
rate --> auth
auth --> userSvc
auth --> courseSvc
auth --> lessonSvc
auth --> progressSvc

progressSvc --> fsrs
progressSvc --> game

userSvc --> orm
courseSvc --> orm
lessonSvc --> orm
progressSvc --> orm

orm --> db
cacheManager --> redis

lessonSvc --> transClient
lessonSvc --> asrClient
userSvc --> notifClient

@enduml
```

---

## 3. Class Diagram - Domain Models

```plantuml
@startuml Class_Diagram
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Domain Model Class Diagram

class User {
  +id: string
  +email: string
  +displayName: string
  +avatarUrl: string
  +createdAt: DateTime
  +updatedAt: DateTime
  --
  +authenticate(): boolean
  +updateProfile(): void
}

class UserProgress {
  +userId: string
  +activeCourseId: number
  +hearts: number
  +points: number
  +currentStreak: number
  +longestStreak: number
  +lastPracticeDate: Date
  +dailyGoalXp: number
  +dailyXpEarned: number
  --
  +updateStreak(): void
  +consumeHeart(): boolean
  +refillHearts(): void
  +addXp(amount: number): void
}

class Course {
  +id: number
  +title: string
  +imageSrc: string
  +description: string
  +sourceLanguage: string
  +targetLanguage: string
  --
  +getUnits(): Unit[]
}

class Unit {
  +id: number
  +courseId: number
  +title: string
  +description: string
  +order: number
  --
  +getLessons(): Lesson[]
}

class Lesson {
  +id: number
  +unitId: number
  +title: string
  +order: number
  --
  +getChallenges(): Challenge[]
}

class Challenge {
  +id: number
  +lessonId: number
  +type: ChallengeType
  +question: string
  +order: number
  --
  +getOptions(): ChallengeOption[]
  +checkAnswer(answer: any): boolean
}

class ChallengeOption {
  +id: number
  +challengeId: number
  +text: string
  +correct: boolean
  +imageSrc?: string
  +audioSrc?: string
}

class LessonProgress {
  +id: number
  +userId: string
  +lessonId: number
  +completed: boolean
  +score: number
  +completedAt: DateTime
}

class ChallengeProgress {
  +id: number
  +userId: string
  +challengeId: number
  +completed: boolean
  +correctCount: number
  +incorrectCount: number
}

class FlashcardDeck {
  +id: number
  +userId: string
  +name: string
  +description: string
  +isPublic: boolean
  --
  +addCard(): Flashcard
  +getDueCards(): Flashcard[]
}

class Flashcard {
  +id: number
  +deckId: number
  +front: string
  +back: string
  +audioUrl?: string
  +imageUrl?: string
  +stability: number
  +difficulty: number
  +nextReview: DateTime
  --
  +review(rating: FSRSRating): void
}

enum ChallengeType {
  SELECT
  ASSIST
  TYPE
  LISTEN
  SPEAK
  MATCH
}

enum FSRSRating {
  AGAIN = 1
  HARD = 2
  GOOD = 3
  EASY = 4
}

User "1" -- "1" UserProgress
User "1" -- "*" LessonProgress
User "1" -- "*" ChallengeProgress
User "1" -- "*" FlashcardDeck

Course "1" -- "*" Unit
Unit "1" -- "*" Lesson
Lesson "1" -- "*" Challenge
Challenge "1" -- "*" ChallengeOption
Challenge -- ChallengeType

FlashcardDeck "1" -- "*" Flashcard
Flashcard -- FSRSRating

UserProgress "*" -- "1" Course : activeCourse

@enduml
```

---

## 4. Sequence Diagram - Lesson Flow

```plantuml
@startuml Lesson_Sequence
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Lesson Completion Flow

actor User
participant "Mobile App" as app
participant "API Server" as api
participant "Progress Service" as progress
participant "FSRS Engine" as fsrs
participant "Database" as db

User -> app: Start Lesson
app -> api: GET /api/v1/lessons/:id
api -> db: Fetch lesson with challenges
db --> api: Lesson data
api --> app: Lesson + Challenges

loop For each challenge
  User -> app: Select answer
  app -> app: Validate locally
  
  alt Correct Answer
    app -> app: Show success animation
    app -> api: POST /api/v1/challenges/:id/answer\n{correct: true}
    api -> progress: updateChallengeProgress(correct)
    progress -> fsrs: calculateNextReview(GOOD)
    fsrs --> progress: nextReviewDate
    progress -> db: Update challenge_progress
    api --> app: {hearts: 5, message: "Correct!"}
  else Wrong Answer
    app -> app: Show error + correct answer
    app -> api: POST /api/v1/challenges/:id/answer\n{correct: false}
    api -> progress: updateChallengeProgress(incorrect)
    progress -> progress: consumeHeart()
    progress -> fsrs: calculateNextReview(AGAIN)
    fsrs --> progress: nextReviewDate
    progress -> db: Update user_progress, challenge_progress
    api --> app: {hearts: 4, message: "Correct answer was..."}
  end
end

User -> app: Complete Lesson
app -> api: POST /api/v1/lessons/:id/complete
api -> progress: completeLesson(lessonId, score)
progress -> progress: calculateXP()
progress -> progress: updateStreak()
progress -> db: Update lesson_progress, user_progress
api --> app: {xpEarned: 15, streak: 7, totalPoints: 1250}
app -> app: Show celebration screen

@enduml
```

---

## 5. Sequence Diagram - FSRS Review

```plantuml
@startuml FSRS_Sequence
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - FSRS Spaced Repetition Flow

participant "User" as user
participant "App" as app
participant "FSRS Engine" as fsrs
participant "Database" as db

user -> app: Open Review Session
app -> db: Query due cards\nWHERE nextReview <= NOW()
db --> app: Due cards list

loop For each due card
  app -> user: Display card front
  user -> app: Request reveal
  app -> user: Display card back
  user -> app: Rate recall (Again/Hard/Good/Easy)
  
  app -> fsrs: calculateNewState(card, rating)
  
  note right of fsrs
    FSRS Algorithm:
    1. Update difficulty
    2. Calculate new stability
    3. Compute next interval
    4. Set next review date
  end note
  
  fsrs -> fsrs: D' = D - w[6]*(rating-3)
  fsrs -> fsrs: S' = S * (1 + e^(w[8]) * (11-D) * S^(-w[9]) * (e^(w[10]*(1-R))-1))
  fsrs -> fsrs: I = S' * ln(0.9) / ln(R_target)
  
  fsrs --> app: {newDifficulty, newStability, nextReview}
  
  app -> db: UPDATE flashcards\nSET difficulty, stability, nextReview
end

app -> user: Session complete!\nCards reviewed: 20

@enduml
```

---

## 6. Sequence Diagram - Authentication

```plantuml
@startuml Auth_Sequence
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Authentication Flow

actor User
participant "Client App" as client
participant "API Server" as api
participant "Auth Service" as auth
participant "OAuth Provider" as oauth
participant "Database" as db
participant "Redis" as redis

== Email/Password Login ==

User -> client: Enter credentials
client -> api: POST /api/v1/auth/login\n{email, password}
api -> auth: validateCredentials()
auth -> db: SELECT user WHERE email = ?
db --> auth: User record
auth -> auth: verify(password, hashedPassword)

alt Valid credentials
  auth -> auth: generateTokens()
  auth -> redis: Store refresh token
  auth --> api: {accessToken, refreshToken}
  api --> client: 200 OK + tokens
  client -> client: Store tokens securely
else Invalid credentials
  auth --> api: Invalid credentials
  api --> client: 401 Unauthorized
end

== OAuth Login ==

User -> client: Click "Sign in with Google"
client -> oauth: Redirect to OAuth consent
oauth -> User: Show consent screen
User -> oauth: Grant permission
oauth -> client: Redirect with auth code
client -> api: POST /api/v1/auth/oauth\n{provider, code}
api -> oauth: Exchange code for tokens
oauth --> api: {access_token, id_token}
api -> auth: validateOAuthToken()
auth -> auth: extractUserInfo(id_token)
auth -> db: UPSERT user
db --> auth: User record
auth -> auth: generateTokens()
auth -> redis: Store refresh token
auth --> api: {accessToken, refreshToken}
api --> client: 200 OK + tokens

== Token Refresh ==

client -> api: POST /api/v1/auth/refresh\n{refreshToken}
api -> redis: Validate refresh token
redis --> api: Token valid
api -> auth: generateNewAccessToken()
auth --> api: {accessToken}
api -> redis: Rotate refresh token
api --> client: 200 OK + new tokens

@enduml
```

---

## 7. State Diagram - User Progress

```plantuml
@startuml Progress_State
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - User Learning State Machine

[*] --> NewUser : Registration

state NewUser {
  [*] --> CourseSelection
  CourseSelection --> FirstLesson : Select course
}

state ActiveLearner {
  [*] --> IdleLearning
  
  IdleLearning --> InLesson : Start lesson
  IdleLearning --> InReview : Start review
  IdleLearning --> Browsing : View progress
  
  InLesson --> LessonComplete : All challenges done
  InLesson --> OutOfHearts : Hearts = 0
  
  OutOfHearts --> IdleLearning : Hearts regenerate
  OutOfHearts --> InLesson : Refill hearts
  
  LessonComplete --> IdleLearning : Continue
  LessonComplete --> StreakUpdated : Daily first completion
  
  StreakUpdated --> IdleLearning : Dismiss
  
  InReview --> ReviewComplete : All cards reviewed
  ReviewComplete --> IdleLearning : Continue
  
  Browsing --> IdleLearning : Back
}

state StreakAtRisk {
  [*] --> ReminderSent
  ReminderSent --> IdleLearning : Complete activity
  ReminderSent --> StreakLost : Day ends
}

state InactiveLearner {
  [*] --> StreakLost
  StreakLost --> IdleLearning : Return to app
}

NewUser --> ActiveLearner : Complete first lesson

ActiveLearner --> StreakAtRisk : No activity + reminder time
StreakAtRisk --> ActiveLearner : Activity completed
StreakAtRisk --> InactiveLearner : No activity by midnight

InactiveLearner --> ActiveLearner : Return and practice

@enduml
```

---

## 8. Activity Diagram - Content Creation

```plantuml
@startuml Content_Creation
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Content Creation Workflow

start

:Content Creator logs in;

:Navigate to Course Editor;

if (Create new or edit existing?) then (Create New)
  :Enter course details;
  :Select source/target languages;
  :Upload course image;
  :Create course;
else (Edit Existing)
  :Select existing course;
endif

:Open Unit Editor;

repeat
  :Create/Edit Unit;
  :Add unit title and description;
  :Set unit order;
  
  repeat
    :Create/Edit Lesson;
    :Add lesson title;
    :Set lesson order;
    
    repeat
      :Add Challenge;
      
      switch (Challenge Type)
        case (SELECT)
          :Add question text;
          :Add 3-4 options;
          :Mark correct option;
          :Add images (optional);
          :Add audio (optional);
        case (TYPE)
          :Add prompt text;
          :Add acceptable answers;
          :Add hint (optional);
        case (LISTEN)
          :Upload audio file;
          :Add transcript;
          :Add acceptable variations;
        case (SPEAK)
          :Add text to pronounce;
          :Add reference audio;
        case (MATCH)
          :Add word pairs;
          :Add images (optional);
      endswitch
      
      :Preview challenge;
      
    repeat while (Add more challenges?) is (Yes)
    
    :Save lesson;
    
  repeat while (Add more lessons?) is (Yes)
  
  :Save unit;
  
repeat while (Add more units?) is (Yes)

:Submit for review;

if (Auto-validation passes?) then (Yes)
  :Publish course;
  :Notify subscribers;
else (No)
  :Show validation errors;
  :Return to editing;
endif

stop

@enduml
```

---

## 9. Deployment Diagram

```plantuml
@startuml Deployment
!theme plain
skinparam backgroundColor #FFFFFF

title OpenLingo - Deployment Architecture

node "Client Devices" {
  node "iOS Device" as ios {
    artifact "Flutter App" as flutter_ios
  }
  node "Android Device" as android {
    artifact "Flutter App" as flutter_android
    artifact "React Native App" as rn_android
  }
  node "Web Browser" as browser {
    artifact "React SPA" as react_web
  }
}

cloud "Vercel / Cloudflare" as cdn {
  artifact "Static Assets" as static
  artifact "Edge Functions" as edge
}

cloud "Railway / Fly.io" as backend {
  node "API Cluster" {
    artifact "Express.js API" as api1
    artifact "Express.js API" as api2
  }
  
  node "Background Workers" {
    artifact "Notification Worker" as notif_worker
    artifact "Sync Worker" as sync_worker
  }
}

cloud "Managed Services" {
  database "PostgreSQL\n(Neon/Supabase)" as db
  database "Redis\n(Upstash)" as redis
  storage "S3/R2\n(Media)" as s3
}

cloud "AI4Bharat Cloud" as ai4bharat {
  artifact "IndicTrans2 API" as trans_api
  artifact "IndicASR API" as asr_api
}

flutter_ios --> cdn : HTTPS
flutter_android --> cdn : HTTPS
rn_android --> cdn : HTTPS
react_web --> cdn : HTTPS

cdn --> api1 : Load balanced
cdn --> api2 : Load balanced

api1 --> db
api2 --> db
api1 --> redis
api2 --> redis
api1 --> s3
api2 --> s3

api1 --> trans_api : Translation
api2 --> asr_api : Speech

notif_worker --> redis : Job queue
sync_worker --> db : Batch updates

@enduml
```

---

## 10. Entity Relationship Diagram

```plantuml
@startuml ERD
!theme plain
skinparam backgroundColor #FFFFFF
skinparam linetype ortho

title OpenLingo - Entity Relationship Diagram

entity "users" as users {
  * id : varchar(255) <<PK>>
  --
  email : varchar(255)
  display_name : varchar(255)
  avatar_url : text
  created_at : timestamp
  updated_at : timestamp
}

entity "user_progress" as user_progress {
  * id : serial <<PK>>
  --
  * user_id : varchar(255) <<FK>>
  active_course_id : integer <<FK>>
  hearts : integer
  max_hearts : integer
  points : integer
  current_streak : integer
  longest_streak : integer
  last_practice_date : date
  daily_goal_xp : integer
  daily_xp_earned : integer
  created_at : timestamp
  updated_at : timestamp
}

entity "courses" as courses {
  * id : serial <<PK>>
  --
  title : varchar(255)
  image_src : text
  description : text
  source_language : varchar(10)
  target_language : varchar(10)
  created_at : timestamp
}

entity "units" as units {
  * id : serial <<PK>>
  --
  * course_id : integer <<FK>>
  title : varchar(255)
  description : text
  "order" : integer
}

entity "lessons" as lessons {
  * id : serial <<PK>>
  --
  * unit_id : integer <<FK>>
  title : varchar(255)
  "order" : integer
}

entity "challenges" as challenges {
  * id : serial <<PK>>
  --
  * lesson_id : integer <<FK>>
  type : challenge_type
  question : text
  "order" : integer
}

entity "challenge_options" as challenge_options {
  * id : serial <<PK>>
  --
  * challenge_id : integer <<FK>>
  text : text
  correct : boolean
  image_src : text
  audio_src : text
}

entity "lesson_progress" as lesson_progress {
  * id : serial <<PK>>
  --
  * user_id : varchar(255) <<FK>>
  * lesson_id : integer <<FK>>
  completed : boolean
  score : integer
  completed_at : timestamp
}

entity "challenge_progress" as challenge_progress {
  * id : serial <<PK>>
  --
  * user_id : varchar(255) <<FK>>
  * challenge_id : integer <<FK>>
  completed : boolean
  correct_count : integer
  incorrect_count : integer
}

entity "flashcard_decks" as flashcard_decks {
  * id : serial <<PK>>
  --
  * user_id : varchar(255) <<FK>>
  name : varchar(255)
  description : text
  is_public : boolean
  created_at : timestamp
}

entity "flashcards" as flashcards {
  * id : serial <<PK>>
  --
  * deck_id : integer <<FK>>
  front : text
  back : text
  audio_url : text
  image_url : text
  stability : real
  difficulty : real
  retrievability : real
  next_review : timestamp
  reps : integer
  lapses : integer
  created_at : timestamp
}

users ||--|| user_progress
users ||--o{ lesson_progress
users ||--o{ challenge_progress
users ||--o{ flashcard_decks

user_progress }o--|| courses

courses ||--o{ units
units ||--o{ lessons
lessons ||--o{ challenges
challenges ||--o{ challenge_options

lesson_progress }o--|| lessons
challenge_progress }o--|| challenges

flashcard_decks ||--o{ flashcards

@enduml
```

---

## How to Render

### Online Tools
1. [PlantUML Web Server](http://www.plantuml.com/plantuml/uml/)
2. [PlantText](https://www.planttext.com/)

### VS Code Extension
Install "PlantUML" extension by jebbs

### Command Line
```bash
# Install PlantUML
brew install plantuml

# Render all diagrams
plantuml docs/DIAGRAMS.md -o ./docs/images/
```

### Generate PNG/SVG
```bash
# PNG output
plantuml -tpng diagram.puml

# SVG output  
plantuml -tsvg diagram.puml
```

---

*Diagrams maintained by OpenLingo Architecture Team*
