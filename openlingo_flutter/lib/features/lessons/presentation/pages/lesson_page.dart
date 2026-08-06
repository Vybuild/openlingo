import 'package:flutter/material.dart';

class LessonPage extends StatelessWidget {
  final int lessonId;
  
  const LessonPage({super.key, required this.lessonId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('Lesson $lessonId - TODO')),
    );
  }
}
