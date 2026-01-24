import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Infinity, Heart, Zap } from "lucide-react";
import { useUserProgress } from "@/hooks/use-user-progress";

export function UserProgress() {
  const { data: progress } = useUserProgress();

  if (!progress) return null;

  return (
    <div className="flex items-center justify-between w-full gap-4 sticky top-0 bg-white/90 backdrop-blur-sm z-40 py-4 px-2 border-b-2 border-slate-100 lg:border-none lg:bg-transparent lg:static">
      <Link href="/courses">
        <Button variant="ghost" className="text-slate-500 hover:text-slate-600">
          <img 
            src={progress.activeCourseId ? "/images/flags/es.svg" : "/images/flags/placeholder.svg"} 
            alt="Course" 
            className="w-8 h-6 rounded-md border-2 border-slate-200 mr-2"
            onError={(e) => (e.currentTarget.src = "https://placehold.co/32x24/png")}
          />
        </Button>
      </Link>
      
      <Link href="/shop">
        <Button variant="ghost" className="text-orange-500 hover:text-orange-600 hover:bg-orange-50 font-bold">
          <Zap className="w-5 h-5 mr-2 fill-current" />
          {progress.points}
        </Button>
      </Link>

      <Link href="/shop">
        <Button variant="ghost" className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 font-bold">
          <Heart className="w-5 h-5 mr-2 fill-current" />
          {progress.hearts === -1 ? <Infinity className="w-4 h-4" /> : progress.hearts}
        </Button>
      </Link>
    </div>
  );
}
