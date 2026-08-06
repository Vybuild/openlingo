import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useUserProgress } from '@/hooks/use-user-progress';
import { useUnits } from '@/hooks/use-units';
import { UserProgressCard } from '@/components/user-progress-card';
import { UnitBanner } from '@/components/unit-banner';
import { LessonButton } from '@/components/lesson-button';

export default function LearnScreen() {
  const router = useRouter();
  const { data: progress, isLoading: progressLoading } = useUserProgress();
  const { data: units, isLoading: unitsLoading } = useUnits(progress?.activeCourseId);

  if (progressLoading || unitsLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <Text className="text-text-secondary">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* User Progress Header */}
        <UserProgressCard progress={progress} />

        {/* Units and Lessons */}
        {units?.map((unit, unitIndex) => (
          <View key={unit.id} className="mb-8">
            <UnitBanner
              title={unit.title}
              description={unit.description}
              unitNumber={unitIndex + 1}
            />

            {/* Lessons Grid */}
            <View className="items-center px-4 mt-4">
              {unit.lessons.map((lesson, lessonIndex) => {
                const isLocked = !lesson.unlocked;
                const isCompleted = lesson.completed;
                const isCurrent = !isCompleted && !isLocked && 
                  (lessonIndex === 0 || unit.lessons[lessonIndex - 1]?.completed);

                return (
                  <LessonButton
                    key={lesson.id}
                    lessonNumber={lessonIndex + 1}
                    isLocked={isLocked}
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    onPress={() => {
                      if (!isLocked) {
                        router.push(`/lesson/${lesson.id}`);
                      }
                    }}
                    style={{
                      marginLeft: lessonIndex % 2 === 0 ? 0 : 60,
                      marginTop: lessonIndex === 0 ? 0 : -8,
                    }}
                  />
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
