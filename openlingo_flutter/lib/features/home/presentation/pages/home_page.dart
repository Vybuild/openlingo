import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

/// Home/Learn page - main learning interface
class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Row(
          children: [
            Image.asset(
              'assets/images/flag_india.png',
              width: 32,
              height: 32,
              errorBuilder: (_, __, ___) => const Icon(Icons.flag, color: AppColors.primary),
            ),
            const SizedBox(width: 8),
            const Text('Hindi'),
          ],
        ),
        actions: [
          // Streak
          _buildStatItem(Icons.local_fire_department, '5', AppColors.orange),
          // Hearts
          _buildStatItem(Icons.favorite, '5', AppColors.heart),
          const SizedBox(width: 8),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Daily goal progress
          _buildDailyGoalCard(),
          const SizedBox(height: 24),
          
          // Unit banner
          _buildUnitBanner(
            title: 'Unit 1',
            description: 'Learn the basics of Hindi',
            color: AppColors.primary,
          ),
          const SizedBox(height: 16),
          
          // Lessons path
          _buildLessonsPath(),
        ],
      ),
    );
  }
  
  Widget _buildStatItem(IconData icon, String value, Color color) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8),
      child: Row(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(width: 4),
          Text(
            value,
            style: AppTypography.titleMedium.copyWith(color: color),
          ),
        ],
      ),
    );
  }
  
  Widget _buildDailyGoalCard() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Daily Goal', style: AppTypography.titleMedium),
              Text('10/20 XP', style: AppTypography.bodyMedium.copyWith(color: AppColors.textSecondary)),
            ],
          ),
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(
              value: 0.5,
              minHeight: 12,
              backgroundColor: AppColors.border,
              valueColor: const AlwaysStoppedAnimation(AppColors.primary),
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildUnitBanner({
    required String title,
    required String description,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTypography.headlineMedium.copyWith(color: Colors.white),
                ),
                const SizedBox(height: 4),
                Text(
                  description,
                  style: AppTypography.bodyMedium.copyWith(color: Colors.white70),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white24,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(Icons.menu_book, color: Colors.white, size: 32),
          ),
        ],
      ),
    );
  }
  
  Widget _buildLessonsPath() {
    return Column(
      children: [
        _buildLessonButton(
          index: 0,
          title: 'Basics 1',
          isCompleted: true,
          isCurrent: false,
          isLocked: false,
        ),
        _buildLessonButton(
          index: 1,
          title: 'Greetings',
          isCompleted: false,
          isCurrent: true,
          isLocked: false,
        ),
        _buildLessonButton(
          index: 2,
          title: 'Family',
          isCompleted: false,
          isCurrent: false,
          isLocked: true,
        ),
        _buildLessonButton(
          index: 3,
          title: 'Numbers',
          isCompleted: false,
          isCurrent: false,
          isLocked: true,
        ),
      ],
    );
  }
  
  Widget _buildLessonButton({
    required int index,
    required String title,
    required bool isCompleted,
    required bool isCurrent,
    required bool isLocked,
  }) {
    // Create a winding path effect
    final offset = (index % 4 == 1 || index % 4 == 2) 
      ? 40.0 
      : -40.0;
    
    Color backgroundColor;
    Color borderColor;
    IconData icon;
    
    if (isCompleted) {
      backgroundColor = AppColors.primary;
      borderColor = AppColors.primaryDark;
      icon = Icons.check;
    } else if (isCurrent) {
      backgroundColor = AppColors.primary;
      borderColor = AppColors.primaryDark;
      icon = Icons.star;
    } else {
      backgroundColor = AppColors.textDisabled;
      borderColor = AppColors.textSecondary;
      icon = Icons.lock;
    }
    
    return Padding(
      padding: EdgeInsets.only(
        left: offset > 0 ? offset : 0,
        right: offset < 0 ? -offset : 0,
        bottom: 16,
      ),
      child: Column(
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: backgroundColor,
              shape: BoxShape.circle,
              border: Border.all(color: borderColor, width: 4),
              boxShadow: isCurrent ? [
                BoxShadow(
                  color: AppColors.primary.withOpacity(0.4),
                  blurRadius: 12,
                  spreadRadius: 2,
                ),
              ] : null,
            ),
            child: Icon(
              icon,
              color: Colors.white,
              size: 36,
            ),
          ),
          if (isCurrent) ...[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: AppColors.primary,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                'START',
                style: AppTypography.labelLarge.copyWith(color: Colors.white),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
