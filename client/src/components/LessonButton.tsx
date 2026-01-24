import { Check, Star, Crown } from "lucide-react";
import { CircularProgressbarWithChildren } from "react-circular-progressbar";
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
        <div className="h-[102px] w-[102px] relative">
            {/* Tooltip bounce animation */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-2.5 border-2 border-slate-200 bg-white text-slate-700 font-bold uppercase tracking-wide rounded-xl animate-bounce z-10 shadow-sm text-sm whitespace-nowrap">
              Start
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-slate-200" />
            </div>
            
            <Link href={href}>
              <div 
                className="h-[80px] w-[80px] rounded-full bg-green-500 border-b-8 border-green-600 flex items-center justify-center cursor-pointer active:border-b-0 active:translate-y-2 transition-all hover:bg-green-400 mx-auto mt-2 relative z-10"
              >
                 <Icon className={cn("h-10 w-10", isCompleted ? "stroke-white" : "fill-white stroke-none")} />
              </div>
            </Link>
        </div>
      ) : locked ? (
        <div className="h-[80px] w-[80px] rounded-full bg-slate-200 border-b-8 border-slate-300 flex items-center justify-center mx-auto">
          <Icon className="h-10 w-10 stroke-slate-400" />
        </div>
      ) : (
        <Link href={href}>
            <div 
              className="h-[80px] w-[80px] rounded-full bg-amber-400 border-b-8 border-amber-500 flex items-center justify-center cursor-pointer active:border-b-0 active:translate-y-2 transition-all hover:bg-amber-300 mx-auto"
            >
                <Icon className={cn("h-10 w-10", isCompleted ? "stroke-white" : "fill-white stroke-none")} />
            </div>
        </Link>
      )}
    </div>
  );
}
