import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';

class VocabularyPage extends StatelessWidget {
  const VocabularyPage({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        backgroundColor: AppColors.background,
        appBar: AppBar(
          title: const Text('Vocabulary'),
          bottom: const TabBar(
            indicatorColor: AppColors.primary,
            labelColor: AppColors.primary,
            unselectedLabelColor: AppColors.textSecondary,
            tabs: [
              Tab(text: 'Words'),
              Tab(text: 'Phrases'),
              Tab(text: 'Slang'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _buildWordsList(),
            _buildPhrasesList(),
            _buildSlangList(),
          ],
        ),
      ),
    );
  }
  
  Widget _buildWordsList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 20,
      itemBuilder: (context, index) {
        return _buildWordCard(
          word: 'नमस्ते',
          transliteration: 'namaste',
          translation: 'Hello',
          frequency: 'Top 100',
        );
      },
    );
  }
  
  Widget _buildPhrasesList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 15,
      itemBuilder: (context, index) {
        return _buildPhraseCard(
          phrase: 'आप कैसे हैं?',
          transliteration: 'Aap kaise hain?',
          translation: 'How are you?',
          category: 'Greetings',
        );
      },
    );
  }
  
  Widget _buildSlangList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 10,
      itemBuilder: (context, index) {
        return _buildWordCard(
          word: 'यार',
          transliteration: 'yaar',
          translation: 'Friend/Dude',
          frequency: 'Slang',
          isSlang: true,
        );
      },
    );
  }
  
  Widget _buildWordCard({
    required String word,
    required String transliteration,
    required String translation,
    required String frequency,
    bool isSlang = false,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 2),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(word, style: AppTypography.headlineSmall),
                    const SizedBox(width: 8),
                    IconButton(
                      icon: const Icon(Icons.volume_up, size: 20),
                      onPressed: () {},
                      constraints: const BoxConstraints(),
                      padding: EdgeInsets.zero,
                      color: AppColors.primary,
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  transliteration,
                  style: AppTypography.bodyMedium.copyWith(
                    color: AppColors.textSecondary,
                    fontStyle: FontStyle.italic,
                  ),
                ),
                const SizedBox(height: 4),
                Text(translation, style: AppTypography.bodyLarge),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: isSlang 
                ? AppColors.purple.withOpacity(0.1) 
                : AppColors.primary.withOpacity(0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              frequency,
              style: AppTypography.labelSmall.copyWith(
                color: isSlang ? AppColors.purple : AppColors.primary,
              ),
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildPhraseCard({
    required String phrase,
    required String transliteration,
    required String translation,
    required String category,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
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
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.secondary.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  category,
                  style: AppTypography.labelSmall.copyWith(color: AppColors.secondary),
                ),
              ),
              IconButton(
                icon: const Icon(Icons.volume_up, size: 20),
                onPressed: () {},
                constraints: const BoxConstraints(),
                padding: EdgeInsets.zero,
                color: AppColors.primary,
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(phrase, style: AppTypography.headlineSmall),
          const SizedBox(height: 4),
          Text(
            transliteration,
            style: AppTypography.bodyMedium.copyWith(
              color: AppColors.textSecondary,
              fontStyle: FontStyle.italic,
            ),
          ),
          const SizedBox(height: 8),
          Text(translation, style: AppTypography.bodyLarge),
        ],
      ),
    );
  }
}
