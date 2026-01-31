import { Check, Star, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface LessonButtonProps {
  id: number;
  index: number;
  totalCount: number;
  current?: boolean;
  locked?: boolean;
  percentage: number;
}

export function LessonButton({ id, index, totalCount, current, locked, percentage }: LessonButtonProps) {
  const cycleLength = 8;
  const cycleIndex = index % cycleLength;
  
  // Calculate indentation for the winding path effect
  let indentation = 0;
  if (cycleIndex <= 2) indentation = cycleIndex * 40;
  else if (cycleIndex <= 4) indentation = (4 - cycleIndex) * 40 + 60; // Turn back slightly
  else if (cycleIndex <= 6) indentation = (6 - cycleIndex) * 40; // Center again
  else indentation = 0;
  
  const isFirst = index === 0;
  const isLast = index === totalCount - 1;
  const isCompleted = !current && !locked;
  
  const Icon = isCompleted ? Check : (isLast ? Crown : Star);
  
  const href = isCompleted ? `/lesson/${id}` : "/lesson/" + id; // Could differentiate review vs new

  return (
    <div 
      className="relative flex justify-center" 
      style={{ right: `${indentation}px` }}
    >
      {current ? (
        <div className="h-[90px] w-[90px] relative">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 border border-slate-200 bg-white text-slate-600 rounded-full text-xs font-medium shadow-sm whitespace-nowrap">
              Start here
            </div>
            
            <Link href={href}>
              <div 
                className="h-[64px] w-[64px] md:h-[72px] md:w-[72px] rounded-full bg-blue-600 text-white flex items-center justify-center cursor-pointer transition-all hover:bg-blue-500 shadow-sm mx-auto mt-2 relative z-10"
              >
                 <Icon className="h-7 w-7" />
              </div>
            </Link>
        </div>
      ) : locked ? (
        <div className="h-[64px] w-[64px] md:h-[72px] md:w-[72px] rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
          <Icon className="h-7 w-7 text-slate-400" />
        </div>
      ) : (
        <Link href={href}>
            <div 
              className="h-[64px] w-[64px] md:h-[72px] md:w-[72px] rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer transition-all hover:bg-slate-50 shadow-sm mx-auto"
            >
                <Icon className="h-7 w-7 text-slate-900" />
            </div>
        </Link>
      )}
    </div>
  );
}
