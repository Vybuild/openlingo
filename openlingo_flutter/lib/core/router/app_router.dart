import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/pages/login_page.dart';
import '../../features/auth/presentation/pages/onboarding_page.dart';
import '../../features/courses/presentation/pages/course_selection_page.dart';
import '../../features/home/presentation/pages/home_page.dart';
import '../../features/lessons/presentation/pages/lesson_page.dart';
import '../../features/flashcards/presentation/pages/flashcards_page.dart';
import '../../features/flashcards/presentation/pages/flashcard_review_page.dart';
import '../../features/vocabulary/presentation/pages/vocabulary_page.dart';
import '../../features/phrases/presentation/pages/phrases_page.dart';
import '../../features/leaderboard/presentation/pages/leaderboard_page.dart';
import '../../features/profile/presentation/pages/profile_page.dart';
import '../../shared/widgets/main_scaffold.dart';

/// Route names
class AppRoutes {
  static const String splash = '/';
  static const String onboarding = '/onboarding';
  static const String login = '/login';
  static const String courseSelection = '/course-selection';
  static const String home = '/home';
  static const String learn = '/learn';
  static const String lesson = '/lesson/:id';
  static const String flashcards = '/flashcards';
  static const String flashcardReview = '/flashcards/review/:deckId';
  static const String vocabulary = '/vocabulary';
  static const String phrases = '/phrases';
  static const String leaderboard = '/leaderboard';
  static const String profile = '/profile';
  static const String settings = '/settings';
}

/// Shell route keys for bottom navigation
final _shellNavigatorKey = GlobalKey<NavigatorState>();
final _rootNavigatorKey = GlobalKey<NavigatorState>();

/// Router provider
final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: AppRoutes.home,
    debugLogDiagnostics: true,
    
    routes: [
      // Onboarding & Auth (outside shell)
      GoRoute(
        path: AppRoutes.onboarding,
        builder: (context, state) => const OnboardingPage(),
      ),
      GoRoute(
        path: AppRoutes.login,
        builder: (context, state) => const LoginPage(),
      ),
      GoRoute(
        path: AppRoutes.courseSelection,
        builder: (context, state) => const CourseSelectionPage(),
      ),
      
      // Main app with bottom navigation shell
      ShellRoute(
        navigatorKey: _shellNavigatorKey,
        builder: (context, state, child) => MainScaffold(child: child),
        routes: [
          GoRoute(
            path: AppRoutes.home,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: HomePage(),
            ),
          ),
          GoRoute(
            path: AppRoutes.flashcards,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: FlashcardsPage(),
            ),
          ),
          GoRoute(
            path: AppRoutes.vocabulary,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: VocabularyPage(),
            ),
          ),
          GoRoute(
            path: AppRoutes.phrases,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: PhrasesPage(),
            ),
          ),
          GoRoute(
            path: AppRoutes.leaderboard,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: LeaderboardPage(),
            ),
          ),
          GoRoute(
            path: AppRoutes.profile,
            pageBuilder: (context, state) => const NoTransitionPage(
              child: ProfilePage(),
            ),
          ),
        ],
      ),
      
      // Full-screen routes (outside shell)
      GoRoute(
        path: AppRoutes.lesson,
        builder: (context, state) {
          final lessonId = int.parse(state.pathParameters['id']!);
          return LessonPage(lessonId: lessonId);
        },
      ),
      GoRoute(
        path: AppRoutes.flashcardReview,
        builder: (context, state) {
          final deckId = int.parse(state.pathParameters['deckId']!);
          return FlashcardReviewPage(deckId: deckId);
        },
      ),
    ],
    
    // Error handling
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.red),
            const SizedBox(height: 16),
            Text('Page not found: ${state.uri}'),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () => context.go(AppRoutes.home),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
    
    // Redirect logic
    redirect: (context, state) {
      // TODO: Add auth state checking
      // final isLoggedIn = ref.read(authStateProvider).isLoggedIn;
      // final isOnboarding = state.matchedLocation == AppRoutes.onboarding;
      // final isLogin = state.matchedLocation == AppRoutes.login;
      
      // if (!isLoggedIn && !isOnboarding && !isLogin) {
      //   return AppRoutes.onboarding;
      // }
      
      return null;
    },
  );
});
