import 'package:freezed_annotation/freezed_annotation.dart';

part 'course.freezed.dart';
part 'course.g.dart';

/// Course entity
@freezed
class Course with _$Course {
  const factory Course({
    required int id,
    required String title,
    String? description,
    required int sourceLanguageId,
    required int targetLanguageId,
    int? dialectId,
    required String imageSrc,
    @Default('beginner') String difficulty,
    int? estimatedHours,
    @Default(true) bool isActive,
  }) = _Course;
  
  factory Course.fromJson(Map<String, dynamic> json) => _$CourseFromJson(json);
}

/// Unit entity
@freezed
class Unit with _$Unit {
  const factory Unit({
    required int id,
    required int courseId,
    required String title,
    required String description,
    required int order,
    Map<String, dynamic>? guidebookContent,
    String? imageSrc,
    String? themeColor,
  }) = _Unit;
  
  factory Unit.fromJson(Map<String, dynamic> json) => _$UnitFromJson(json);
}

/// Lesson entity
@freezed
class Lesson with _$Lesson {
  const factory Lesson({
    required int id,
    required int unitId,
    required String title,
    required int order,
    @Default(10) int xpReward,
    @Default('standard') String type, // standard, review, story, checkpoint
  }) = _Lesson;
  
  factory Lesson.fromJson(Map<String, dynamic> json) => _$LessonFromJson(json);
}

/// Unit with lessons for display
@freezed
class UnitWithLessons with _$UnitWithLessons {
  const factory UnitWithLessons({
    required Unit unit,
    required List<LessonWithProgress> lessons,
  }) = _UnitWithLessons;
}

/// Lesson with progress info
@freezed
class LessonWithProgress with _$LessonWithProgress {
  const factory LessonWithProgress({
    required Lesson lesson,
    @Default(false) bool completed,
    @Default(0) int percentage,
    @Default(false) bool isCurrent,
    @Default(false) bool isLocked,
  }) = _LessonWithProgress;
}
