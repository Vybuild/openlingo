import { Sidebar, MobileHeader, MobileBottomNav } from "@/components/Sidebar";
import { UserProgress } from "@/components/UserProgress";
import { UnitBanner } from "@/components/UnitBanner";
import { LessonButton } from "@/components/LessonButton";
import { useUnits } from "@/hooks/use-units";
import { useUserProgress, useUpsertUserProgress } from "@/hooks/use-user-progress";
import { useCourses } from "@/hooks/use-courses";
import { useDueCount } from "@/hooks/use-practice";
import { api } from "@shared/routes";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Redirect, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function Learn() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: userProgress, isLoading: isProgressLoading } = useUserProgress();
  const { data: units, isLoading: isUnitsLoading } = useUnits();
  const { data: dueCount = 0 } = useDueCount();
  const { data: courses } = useCourses();
  const upsertProgress = useUpsertUserProgress();
  const queryClient = useQueryClient();

  const switchCourse = (courseId: number) => {
    if (courseId === userProgress?.activeCourseId) return;
    upsertProgress.mutate(
      { activeCourseId: courseId },
      {
        onSuccess: () => {
          // Units and the review queue are course-scoped; refetch both.
          queryClient.invalidateQueries({ queryKey: [api.units.list.path] });
          queryClient.invalidateQueries({ queryKey: ["practice", "due-count"] });
        },
      }
    );
  };

  if (isAuthLoading || isProgressLoading || isUnitsLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/" />;
  }
  
  // If user has no progress record, we might want to create one or redirect. 
  // For now we assume a valid state or handle creation in background.
  if (!userProgress) {
    // Ideally render a setup screen or loading while creating
    return null;
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <MobileHeader />
      
      {/* Sidebar */}
      <div className="hidden lg:block w-[280px] shrink-0 sticky top-0 h-screen z-10">
        <Sidebar className="h-full" />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-10 pt-[80px] lg:pt-8 pb-24 lg:pb-10 px-6 max-w-[1040px] mx-auto flex gap-10">
        
        {/* Feed */}
        <div className="flex-1 w-full max-w-[640px] flex flex-col gap-12">
          {courses && courses.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {courses.map((course) => (
                <button
                  key={course.id}
                  onClick={() => switchCourse(course.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl border-2 px-4 py-2 font-bold transition",
                    course.id === userProgress?.activeCourseId
                      ? "border-blue-400 bg-blue-50 text-blue-600"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <img src={course.imageSrc} alt="" className="w-6 h-6 rounded" />
                  {course.title}
                </button>
              ))}
            </div>
          )}
          {dueCount > 0 && (
            <Link href="/practice">
              <a className="flex items-center gap-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 transition hover:border-amber-500 cursor-pointer">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400 text-2xl text-white">
                  ⟳
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">Review</h2>
                  <p className="text-sm text-slate-500">
                    {dueCount} {dueCount === 1 ? "item" : "items"} due for spaced review
                  </p>
                </div>
              </a>
            </Link>
          )}
          {units?.map((unit) => (
            <div key={unit.id} className="flex flex-col gap-8">
              <UnitBanner title={unit.title} description={unit.description} />
              
              <div className="flex flex-col items-center gap-5 relative py-2">
                 {unit.lessons.map((lesson, index) => {
                    // Logic to determine state
                    const isCompleted = lesson.completed;
                    // For simplicity, we assume strictly sequential order logic in this mock
                    // In a real app, find the first uncompleted lesson
                    const firstUncompletedIndex = unit.lessons.findIndex(l => !l.completed);
                    const isCurrent = index === (firstUncompletedIndex === -1 ? -1 : firstUncompletedIndex); // -1 if all done
                    const isLocked = !isCompleted && !isCurrent;

                    return (
                      <LessonButton 
                        key={lesson.id}
                        id={lesson.id}
                        index={index}
                        totalCount={unit.lessons.length}
                        current={isCurrent}
                        locked={isLocked}
                        percentage={isCompleted ? 100 : 0}
                      />
                    );
                 })}
              </div>
            </div>
          ))}
        </div>

        {/* Right Sidebar (Desktop only) */}
          <div className="hidden xl:flex flex-col w-[340px] sticky top-8 h-fit gap-6">
           <UserProgress />
           
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
             <div className="space-y-1">
              <h3 className="font-semibold text-slate-900 text-lg">OpenLingo Plus</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                No ads, personalized practice, and unlimited hearts. Just learning.
              </p>
             </div>
             <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-medium shadow-md hover:shadow-lg transition-all active:scale-[0.98] text-sm">
               Start Free Trial
             </button>
            </div>
        </div>
        
      </main>

      {/* Mobile Nav */}
      <MobileBottomNav />
    </div>
  );
}
