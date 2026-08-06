import 'package:flutter/material.dart';

class FlashcardReviewPage extends StatelessWidget {
  final int deckId;
  
  const FlashcardReviewPage({super.key, required this.deckId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('Review Deck $deckId - TODO')),
    );
  }
}
