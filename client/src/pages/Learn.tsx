import { Sidebar, MobileHeader, MobileBottomNav } from "@/components/Sidebar";
import { UserProgress } from "@/components/UserProgress";
import { UnitBanner } from "@/components/UnitBanner";
import { LessonButton } from "@/components/LessonButton";
import { useUnits } from "@/hooks/use-units";
import { useUserProgress } from "@/hooks/use-user-progress";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function Learn() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: userProgress, isLoading: isProgressLoading } = useUserProgress();
  const { data: units, isLoading: isUnitsLoading } = useUnits();

  if (isAuthLoading || isProgressLoading || isUnitsLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 text-green-500 animate-spin" />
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
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
      {/* Mobile Header */}
      <MobileHeader />
      
      {/* Sidebar */}
      <div className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen z-10">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-10 pt-[80px] lg:pt-6 pb-24 lg:pb-10 px-4 max-w-[1056px] mx-auto flex gap-12">
        
        {/* Feed */}
        <div className="flex-1 w-full max-w-[600px] flex flex-col gap-10">
          {units?.map((unit) => (
            <div key={unit.id} className="flex flex-col gap-10">
              <UnitBanner title={unit.title} description={unit.description} />
              
              <div className="flex flex-col items-center gap-6 relative">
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
        <div className="hidden xl:flex flex-col w-[368px] sticky top-6 h-fit gap-6">
           <UserProgress />
           
           <div className="border-2 border-slate-200 rounded-2xl p-4 flex flex-col gap-4">
             <h3 className="font-bold text-slate-700 text-lg">Try Super for free</h3>
             <img 
               src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=800&q=80" 
               alt="Super Preview"
               className="rounded-xl w-full h-32 object-cover" 
             />
             <p className="text-slate-500 font-semibold leading-relaxed">
                No ads, personalized practice, and unlimited hearts!
             </p>
             <button className="btn-super w-full py-3">
                Upgrade to Super
             </button>
           </div>
        </div>
        
      </main>

      {/* Mobile Nav */}
      <MobileBottomNav />
    </div>
  );
}
