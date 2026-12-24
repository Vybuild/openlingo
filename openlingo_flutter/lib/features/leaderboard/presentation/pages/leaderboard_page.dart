import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

class LeaderboardPage extends StatelessWidget {
  const LeaderboardPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Leaderboard'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // League banner
          _buildLeagueBanner(),
          const SizedBox(height: 24),
          
          // Rankings
          ...List.generate(10, (index) => _buildRankingItem(index + 1)),
        ],
      ),
    );
  }
  
  Widget _buildLeagueBanner() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.gold, Color(0xFFB8860B)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        children: [
          const Icon(Icons.emoji_events, color: Colors.white, size: 48),
          const SizedBox(height: 12),
          Text(
            'Gold League',
            style: AppTypography.headlineMedium.copyWith(color: Colors.white),
          ),
          const SizedBox(height: 4),
          Text(
            'Top 10 advance to Diamond',
            style: AppTypography.bodyMedium.copyWith(color: Colors.white70),
          ),
        ],
      ),
    );
  }
  
  Widget _buildRankingItem(int rank) {
    final isCurrentUser = rank == 3;
    
    Color? getRankColor() {
      switch (rank) {
        case 1: return AppColors.gold;
        case 2: return Colors.grey[400];
        case 3: return const Color(0xFFCD7F32);
        default: return null;
      }
    }
    
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isCurrentUser ? AppColors.primary.withOpacity(0.1) : AppColors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isCurrentUser ? AppColors.primary : AppColors.border,
          width: 2,
        ),
      ),
      child: Row(
        children: [
          // Rank
          SizedBox(
            width: 32,
            child: rank <= 3
              ? Icon(Icons.emoji_events, color: getRankColor(), size: 24)
              : Text(
                  '$rank',
                  style: AppTypography.titleMedium.copyWith(color: AppColors.textSecondary),
                  textAlign: TextAlign.center,
                ),
          ),
          const SizedBox(width: 12),
          
          // Avatar
          CircleAvatar(
            radius: 20,
            backgroundColor: AppColors.primary.withOpacity(0.2),
            child: Text(
              'U$rank',
              style: AppTypography.labelMedium.copyWith(color: AppColors.primary),
            ),
          ),
          const SizedBox(width: 12),
          
          // Name
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isCurrentUser ? 'You' : 'User $rank',
                  style: AppTypography.titleSmall.copyWith(
                    fontWeight: isCurrentUser ? FontWeight.bold : FontWeight.w600,
                  ),
                ),
                if (isCurrentUser)
                  Text(
                    'Keep it up!',
                    style: AppTypography.bodySmall.copyWith(color: AppColors.primary),
                  ),
              ],
            ),
          ),
          
          // XP
          Text(
            '${(11 - rank) * 150} XP',
            style: AppTypography.titleMedium.copyWith(
              color: isCurrentUser ? AppColors.primary : AppColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}
