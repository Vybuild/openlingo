import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

class FlashcardsPage extends StatelessWidget {
  const FlashcardsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Flashcards'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              // TODO: Create new deck
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Due cards summary
          _buildDueCardsSummary(),
          const SizedBox(height: 24),
          
          // Deck list header
          Text('Your Decks', style: AppTypography.headlineSmall),
          const SizedBox(height: 16),
          
          // Deck cards
          _buildDeckCard(
            title: 'Hindi Basics',
            cardCount: 50,
            dueCount: 12,
            color: AppColors.primary,
          ),
          const SizedBox(height: 12),
          _buildDeckCard(
            title: 'Common Phrases',
            cardCount: 30,
            dueCount: 5,
            color: AppColors.secondary,
          ),
          const SizedBox(height: 12),
          _buildDeckCard(
            title: 'Frequency 1000',
            cardCount: 100,
            dueCount: 0,
            color: AppColors.purple,
          ),
        ],
      ),
    );
  }
  
  Widget _buildDueCardsSummary() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.primary, AppColors.primaryDark],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.style, color: Colors.white, size: 28),
              const SizedBox(width: 12),
              Text(
                'Cards Due Today',
                style: AppTypography.titleLarge.copyWith(color: Colors.white),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            '17',
            style: AppTypography.displayLarge.copyWith(color: Colors.white),
          ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: () {
              // TODO: Start review
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: AppColors.primary,
            ),
            child: const Text('Review Now'),
          ),
        ],
      ),
    );
  }
  
  Widget _buildDeckCard({
    required String title,
    required int cardCount,
    required int dueCount,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 2),
      ),
      child: Row(
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(Icons.style, color: color, size: 28),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppTypography.titleMedium),
                const SizedBox(height: 4),
                Text(
                  '$cardCount cards',
                  style: AppTypography.bodySmall,
                ),
              ],
            ),
          ),
          if (dueCount > 0)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: AppColors.orange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                '$dueCount due',
                style: AppTypography.labelMedium.copyWith(color: AppColors.orange),
              ),
            ),
          const SizedBox(width: 8),
          const Icon(Icons.chevron_right, color: AppColors.textDisabled),
        ],
      ),
    );
  }
}
