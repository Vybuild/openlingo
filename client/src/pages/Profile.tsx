import { Sidebar, MobileHeader, MobileBottomNav } from "@/components/Sidebar";
import { UserProgress } from "@/components/UserProgress";
import { useStats, useAchievements } from "@/hooks/use-stats";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Flame, 
  Zap, 
  Target, 
  BookOpen, 
  Trophy, 
  Star, 
  Award,
  Loader2,
  CheckCircle2
} from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const { data: stats, isLoading: loadingStats } = useStats();
  const { data: achievements, isLoading: loadingAchievements } = useAchievements();

  const statCards = stats ? [
    { label: "Total XP", value: stats.totalXp.toLocaleString(), icon: Zap, color: "text-[#007AFF]" },
    { label: "Lessons Done", value: stats.lessonsCompleted, icon: BookOpen, color: "text-emerald-500" },
    { label: "Perfect Lessons", value: stats.perfectLessons, icon: Star, color: "text-amber-500" },
    { label: "Current Streak", value: `${stats.currentStreak} days`, icon: Flame, color: "text-orange-500" },
    { label: "Longest Streak", value: `${stats.longestStreak} days`, icon: Trophy, color: "text-purple-500" },
    { label: "Accuracy", value: `${stats.accuracyRate}%`, icon: Target, color: "text-rose-500" },
  ] : [];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
      <MobileHeader />
      <div className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen z-10">
        <Sidebar />
      </div>

      <main className="flex-1 lg:pl-10 pt-[80px] lg:pt-6 pb-24 lg:pb-10 px-4 max-w-[1056px] mx-auto flex gap-12">
        <div className="flex-1 w-full max-w-[700px] flex flex-col gap-8">
          {/* Profile Header */}
          <div className="flex items-center gap-6 pt-4">
            <Avatar className="h-24 w-24 ring-4 ring-[#007AFF]/20 ring-offset-2">
              <AvatarImage src={user?.profileImageUrl || "/mascot.svg"} />
              <AvatarFallback className="text-2xl font-bold bg-[#007AFF]/10 text-[#007AFF]">
                {user?.firstName?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {user?.firstName || "Learner"}
              </h1>
              <p className="text-gray-500 mt-1">Language enthusiast</p>
              {stats && (
                <div className="flex items-center gap-4 mt-3">
                  <span className="flex items-center gap-1 text-sm">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="font-semibold text-gray-700">{stats.currentStreak}</span>
                    <span className="text-gray-500">day streak</span>
                  </span>
                  <span className="flex items-center gap-1 text-sm">
                    <Zap className="h-4 w-4 text-[#007AFF]" />
                    <span className="font-semibold text-gray-700">{stats.totalXp.toLocaleString()}</span>
                    <span className="text-gray-500">XP</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-gray-100" />

          {/* Stats Grid */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Statistics</h2>
            {loadingStats ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#007AFF]" />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {statCards.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-gray-50 rounded-2xl p-5 hover:bg-gray-100 transition-colors"
                  >
                    <stat.icon className={`h-6 w-6 ${stat.color} mb-2`} />
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <Separator className="bg-gray-100" />

          {/* Achievements */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements</h2>
            {loadingAchievements ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#007AFF]" />
              </div>
            ) : achievements && achievements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {achievements.map((achievement) => {
                  const isUnlocked = achievement.unlockedAt !== null;
                  const progressPercent = Math.min(
                    (achievement.progress / achievement.target) * 100,
                    100
                  );
                  
                  return (
                    <div
                      key={achievement.id}
                      className={`rounded-2xl p-5 border-2 transition-all ${
                        isUnlocked
                          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200"
                          : "bg-gray-50 border-gray-100"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`p-3 rounded-xl ${
                            isUnlocked ? "bg-amber-100" : "bg-gray-200"
                          }`}
                        >
                          {isUnlocked ? (
                            <Award className="h-6 w-6 text-amber-600" />
                          ) : (
                            <Award className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-semibold ${isUnlocked ? "text-gray-900" : "text-gray-600"}`}>
                              {achievement.title}
                            </h3>
                            {isUnlocked && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">
                            {achievement.description}
                          </p>
                          {!isUnlocked && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                                <span>Progress</span>
                                <span>{achievement.progress} / {achievement.target}</span>
                              </div>
                              <Progress 
                                value={progressPercent} 
                                className="h-2 bg-gray-200"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Start learning to unlock achievements!
              </div>
            )}
          </section>
        </div>

        <div className="hidden xl:flex flex-col w-[368px] sticky top-6 h-fit gap-6">
          <UserProgress />
        </div>
      </main>
      
      <MobileBottomNav />
    </div>
  );
}
