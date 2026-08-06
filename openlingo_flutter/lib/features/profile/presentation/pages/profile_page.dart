import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        slivers: [
          // Profile header
          SliverAppBar(
            expandedHeight: 200,
            pinned: true,
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    colors: [AppColors.primary, AppColors.primaryDark],
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                  ),
                ),
                child: SafeArea(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const CircleAvatar(
                        radius: 40,
                        backgroundColor: Colors.white,
                        child: Icon(Icons.person, size: 48, color: AppColors.primary),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Language Learner',
                        style: AppTypography.headlineMedium.copyWith(color: Colors.white),
                      ),
                      Text(
                        'Joined January 2026',
                        style: AppTypography.bodyMedium.copyWith(color: Colors.white70),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
          
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Stats
                  _buildStatsRow(),
                  const SizedBox(height: 24),
                  
                  // Current courses
                  Text('Your Courses', style: AppTypography.headlineSmall),
                  const SizedBox(height: 12),
                  _buildCourseCard(
                    language: 'Hindi',
                    flag: '🇮🇳',
                    level: 'Intermediate',
                    progress: 0.45,
                  ),
                  const SizedBox(height: 24),
                  
                  // Achievements
                  Text('Achievements', style: AppTypography.headlineSmall),
                  const SizedBox(height: 12),
                  _buildAchievementsGrid(),
                  const SizedBox(height: 24),
                  
                  // Settings
                  Text('Settings', style: AppTypography.headlineSmall),
                  const SizedBox(height: 12),
                  _buildSettingsSection(),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildStatsRow() {
    return Row(
      children: [
        Expanded(child: _buildStatCard('5', 'Day Streak', Icons.local_fire_department, AppColors.orange)),
        const SizedBox(width: 12),
        Expanded(child: _buildStatCard('1,250', 'Total XP', Icons.star, AppColors.gold)),
        const SizedBox(width: 12),
        Expanded(child: _buildStatCard('Gold', 'League', Icons.emoji_events, AppColors.gold)),
      ],
    );
  }
  
  Widget _buildStatCard(String value, String label, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 2),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(value, style: AppTypography.titleLarge),
          Text(label, style: AppTypography.bodySmall),
        ],
      ),
    );
  }
  
  Widget _buildCourseCard({
    required String language,
    required String flag,
    required String level,
    required double progress,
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
          Text(flag, style: const TextStyle(fontSize: 40)),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(language, style: AppTypography.titleMedium),
                const SizedBox(height: 4),
                Text(level, style: AppTypography.bodySmall),
                const SizedBox(height: 8),
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: LinearProgressIndicator(
                    value: progress,
                    minHeight: 8,
                    backgroundColor: AppColors.border,
                    valueColor: const AlwaysStoppedAnimation(AppColors.primary),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildAchievementsGrid() {
    return Wrap(
      spacing: 12,
      runSpacing: 12,
      children: [
        _buildAchievementBadge(Icons.local_fire_department, '7 Day Streak', true),
        _buildAchievementBadge(Icons.star, '100 XP', true),
        _buildAchievementBadge(Icons.school, 'First Lesson', true),
        _buildAchievementBadge(Icons.emoji_events, 'Top 10', false),
        _buildAchievementBadge(Icons.all_inclusive, '30 Day Streak', false),
        _buildAchievementBadge(Icons.bolt, 'Perfect Week', false),
      ],
    );
  }
  
  Widget _buildAchievementBadge(IconData icon, String label, bool unlocked) {
    return Container(
      width: 100,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: unlocked ? AppColors.gold.withOpacity(0.1) : AppColors.border.withOpacity(0.5),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: unlocked ? AppColors.gold : AppColors.border,
          width: 2,
        ),
      ),
      child: Column(
        children: [
          Icon(
            icon,
            color: unlocked ? AppColors.gold : AppColors.textDisabled,
            size: 28,
          ),
          const SizedBox(height: 8),
          Text(
            label,
            style: AppTypography.labelSmall.copyWith(
              color: unlocked ? AppColors.textPrimary : AppColors.textDisabled,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
  
  Widget _buildSettingsSection() {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 2),
      ),
      child: Column(
        children: [
          _buildSettingsTile(Icons.notifications, 'Notifications', true),
          const Divider(height: 1),
          _buildSettingsTile(Icons.dark_mode, 'Dark Mode', false),
          const Divider(height: 1),
          _buildSettingsTile(Icons.translate, 'Script Preference', null),
          const Divider(height: 1),
          _buildSettingsTile(Icons.flag, 'Daily Goal', null),
          const Divider(height: 1),
          _buildSettingsTile(Icons.logout, 'Log Out', null, isDestructive: true),
        ],
      ),
    );
  }
  
  Widget _buildSettingsTile(IconData icon, String title, bool? switchValue, {bool isDestructive = false}) {
    return ListTile(
      leading: Icon(
        icon,
        color: isDestructive ? AppColors.error : AppColors.textPrimary,
      ),
      title: Text(
        title,
        style: AppTypography.bodyLarge.copyWith(
          color: isDestructive ? AppColors.error : AppColors.textPrimary,
        ),
      ),
      trailing: switchValue != null
        ? Switch(
            value: switchValue,
            onChanged: (value) {},
            activeColor: AppColors.primary,
          )
        : const Icon(Icons.chevron_right, color: AppColors.textDisabled),
      onTap: () {},
    );
  }
}
