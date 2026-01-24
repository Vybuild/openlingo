import { Sidebar, MobileHeader, MobileBottomNav } from "@/components/Sidebar";
import { UserProgress } from "@/components/UserProgress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

export default function Leaderboard() {
  const leaderboardData = [
    { name: "You", points: 250, avatar: "/mascot.svg", rank: 1, isMe: true },
    { name: "Alice", points: 230, avatar: "", rank: 2 },
    { name: "Bob", points: 210, avatar: "", rank: 3 },
    { name: "Charlie", points: 180, avatar: "", rank: 4 },
    { name: "Dave", points: 150, avatar: "", rank: 5 },
    { name: "Eve", points: 120, avatar: "", rank: 6 },
    { name: "Frank", points: 90, avatar: "", rank: 7 },
    { name: "Grace", points: 85, avatar: "", rank: 8 },
    { name: "Heidi", points: 60, avatar: "", rank: 9 },
    { name: "Ivan", points: 40, avatar: "", rank: 10 },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
      <MobileHeader />
      <div className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen z-10">
        <Sidebar />
      </div>

      <main className="flex-1 lg:pl-10 pt-[80px] lg:pt-6 pb-24 lg:pb-10 px-4 max-w-[1056px] mx-auto flex gap-12">
        <div className="flex-1 w-full max-w-[600px] flex flex-col gap-6">
          <div className="sticky top-[80px] lg:top-0 bg-white pt-4 pb-4 z-20">
             <h1 className="text-2xl font-bold text-slate-700">Leaderboard</h1>
             <p className="text-slate-500">See where you stand among the community</p>
          </div>
          
          <Separator className="bg-slate-200" />
          
          <div className="flex flex-col">
             {leaderboardData.map((user) => (
                <div 
                  key={user.rank}
                  className={`flex items-center p-4 rounded-xl hover:bg-slate-50 transition-colors ${user.isMe ? "bg-green-50 border border-green-200" : ""}`}
                >
                   <div className="w-10 font-bold text-green-600 text-lg flex justify-center">
                     {user.rank}
                   </div>
                   
                   <Avatar className="h-12 w-12 border-2 border-green-500 mx-4">
                     <AvatarImage src={user.avatar} />
                     <AvatarFallback className="bg-green-100 text-green-700 font-bold">
                       {user.name[0]}
                     </AvatarFallback>
                   </Avatar>

                   <div className="flex-1 font-bold text-slate-700">
                     {user.name}
                   </div>

                   <div className="text-slate-500 font-bold">
                     {user.points} XP
                   </div>
                </div>
             ))}
          </div>
        </div>

        <div className="hidden xl:flex flex-col w-[368px] sticky top-6 h-fit gap-6">
           <UserProgress />
           {/* Promo card placeholder */}
           <div className="border-2 border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center gap-4">
              <img src="/images/quests_promo.svg" alt="Quests" className="h-24 w-24 opacity-50" />
              <h3 className="font-bold text-slate-700">Complete Quests</h3>
              <p className="text-slate-500 text-sm">Earn rewards by completing daily challenges!</p>
           </div>
        </div>
      </main>
      
      <MobileBottomNav />
    </div>
  );
}
