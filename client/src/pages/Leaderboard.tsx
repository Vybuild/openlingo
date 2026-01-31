import { useState } from "react";
import { Sidebar, MobileHeader, MobileBottomNav } from "@/components/Sidebar";
import { UserProgress } from "@/components/UserProgress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeaderboard, useWeeklyLeaderboard } from "@/hooks/use-leaderboard";
import { useAuth } from "@/hooks/use-auth";
import { Flame, Trophy, Loader2 } from "lucide-react";

export default function Leaderboard() {
  const [tab, setTab] = useState<"all-time" | "weekly">("all-time");
  const { user } = useAuth();
  
  const { data: allTimeData, isLoading: loadingAllTime } = useLeaderboard(50);
  const { data: weeklyData, isLoading: loadingWeekly } = useWeeklyLeaderboard(50);
  
  const isLoading = tab === "all-time" ? loadingAllTime : loadingWeekly;
  const leaderboardData = tab === "all-time" ? allTimeData : weeklyData;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Trophy className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Trophy className="h-5 w-5 text-amber-600" />;
    return <span className="text-gray-500 font-semibold">{rank}</span>;
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
      <MobileHeader />
      <div className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen z-10">
        <Sidebar />
      </div>

      <main className="flex-1 lg:pl-10 pt-[80px] lg:pt-6 pb-24 lg:pb-10 px-4 max-w-[1056px] mx-auto flex gap-12">
        <div className="flex-1 w-full max-w-[600px] flex flex-col gap-6">
          <div className="sticky top-[80px] lg:top-0 bg-white pt-4 pb-4 z-20">
            <h1 className="text-2xl font-bold text-gray-900">Leaderboard</h1>
            <p className="text-gray-500 mt-1">See where you stand among the community</p>
            
            <Tabs value={tab} onValueChange={(v) => setTab(v as "all-time" | "weekly")} className="mt-4">
              <TabsList className="bg-gray-100/80">
                <TabsTrigger value="all-time" className="data-[state=active]:bg-white">
                  All Time
                </TabsTrigger>
                <TabsTrigger value="weekly" className="data-[state=active]:bg-white">
                  This Week
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          <Separator className="bg-gray-100" />
          
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#007AFF]" />
            </div>
          ) : leaderboardData && leaderboardData.length > 0 ? (
            <div className="flex flex-col gap-1">
              {leaderboardData.map((entry) => {
                const isCurrentUser = user?.id === entry.userId;
                return (
                  <div 
                    key={entry.userId}
                    className={`flex items-center p-4 rounded-2xl transition-all duration-200 ${
                      isCurrentUser 
                        ? "bg-[#007AFF]/5 border border-[#007AFF]/20" 
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-10 flex items-center justify-center">
                      {getRankIcon(entry.rank)}
                    </div>
                    
                    <Avatar className={`h-12 w-12 mx-4 ${isCurrentUser ? "ring-2 ring-[#007AFF] ring-offset-2" : ""}`}>
                      <AvatarImage src={entry.userImageSrc} />
                      <AvatarFallback className="bg-[#007AFF]/10 text-[#007AFF] font-semibold">
                        {entry.userName[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className={`font-semibold ${isCurrentUser ? "text-[#007AFF]" : "text-gray-900"}`}>
                        {entry.userName} {isCurrentUser && "(You)"}
                      </div>
                      {entry.currentStreak > 0 && (
                        <div className="flex items-center gap-1 text-sm text-orange-500">
                          <Flame className="h-3.5 w-3.5" />
                          <span>{entry.currentStreak} day streak</span>
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {tab === "weekly" ? entry.weeklyXp ?? 0 : entry.points} XP
                      </div>
                      {tab === "weekly" && (
                        <div className="text-xs text-gray-500">this week</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No leaderboard data yet. Start learning to appear here!
            </div>
          )}
        </div>

        <div className="hidden xl:flex flex-col w-[368px] sticky top-6 h-fit gap-6">
          <UserProgress />
          
          <div className="bg-gradient-to-br from-[#007AFF]/5 to-[#007AFF]/10 rounded-2xl p-6 text-center">
            <Trophy className="h-12 w-12 text-[#007AFF] mx-auto mb-3" />
            <h3 className="font-bold text-gray-900">Climb the Ranks</h3>
            <p className="text-gray-600 text-sm mt-2">
              Complete lessons and practice daily to earn XP and reach the top!
            </p>
          </div>
        </div>
      </main>
      
      <MobileBottomNav />
    </div>
  );
}
