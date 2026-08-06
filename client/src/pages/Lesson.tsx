import { useLesson, useCompleteLesson } from "@/hooks/use-lesson";
import { useRoute, useLocation } from "wouter";
import { Loader2, X, CircleCheck, AlertCircle, Heart } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { useUserProgress } from "@/hooks/use-user-progress";

const XP_PER_LESSON = 10;

export default function Lesson() {
  const [, params] = useRoute("/lesson/:id");
  const [, setLocation] = useLocation();
  const lessonId = Number(params?.id);

  const { data: lesson, isLoading } = useLesson(lessonId);
  const { data: userProgress } = useUserProgress();
  const { mutate: completeLesson, data: completionResult } = useCompleteLesson();
  const { width, height } = useWindowSize();

  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [status, setStatus] = useState<"none" | "correct" | "wrong">("none");
  const [completed, setCompleted] = useState(false);
  const [hearts, setHearts] = useState(userProgress?.hearts ?? 5);

  if (isLoading || !lesson) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 text-green-500 animate-spin" />
      </div>
    );
  }

  const currentChallenge = lesson.challenges[currentChallengeIndex];
  const progressPercentage = (currentChallengeIndex / lesson.challenges.length) * 100;

  const handleCheck = () => {
    if (!selectedOption) return;

    const correctOption = currentChallenge.challengeOptions.find((opt) => opt.correct);
    if (!correctOption) return;

    if (selectedOption === correctOption.id) {
      setStatus("correct");
      // Play success sound
    } else {
      setStatus("wrong");
      setHearts((prev) => Math.max(0, prev - 1));
      // Play error sound
    }
  };

  const handleNext = () => {
    if (currentChallengeIndex < lesson.challenges.length - 1) {
      setCurrentChallengeIndex((prev) => prev + 1);
      setSelectedOption(null);
      setStatus("none");
    } else {
      setCompleted(true);
      completeLesson(lessonId);
    }
  };

  if (completed) {
    const xpEarned = completionResult?.xpEarned ?? XP_PER_LESSON;
    return (
      <>
        <Confetti width={width} height={height} numberOfPieces={500} recycle={false} />
        <div className="flex flex-col gap-10 flex-1 items-center justify-center h-screen max-w-lg mx-auto text-center px-4">
          <img 
            src="/images/finish.svg" 
            alt="Finish" 
            className="w-40 h-40 mb-4"
            onError={(e) => e.currentTarget.src = "https://cdn-icons-png.flaticon.com/512/5253/5253966.png"}
          />
          <div className="space-y-4">
             <h1 className="text-4xl font-extrabold text-green-500">Lesson Complete!</h1>
             <p className="text-xl text-slate-500 font-bold">You earned {xpEarned} XP</p>
             {completionResult?.currentStreak && completionResult.currentStreak > 1 && (
               <p className="text-lg text-orange-500 font-semibold">
                 🔥 {completionResult.currentStreak} day streak!
               </p>
             )}
          </div>
          <Button 
            className="w-full btn-primary h-12 text-lg"
            onClick={() => setLocation("/learn")}
          >
            Continue
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="flex items-center gap-8 px-8 py-6 max-w-5xl mx-auto w-full">
        <X 
          className="text-slate-400 hover:opacity-75 cursor-pointer transition-opacity shrink-0" 
          onClick={() => setLocation("/learn")}
        />
        <Progress value={progressPercentage} className="h-4 rounded-full bg-slate-200" />
        <div className="text-rose-500 flex items-center gap-2 font-bold shrink-0">
           <Heart className="w-6 h-6 fill-rose-500" />
           <span>{hearts}</span>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col gap-8 px-4 max-w-2xl mx-auto w-full justify-center pb-24">
         <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-700 text-center">
            {currentChallenge.question}
         </h1>

         {currentChallenge.type === "SELECT" && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
               {currentChallenge.challengeOptions.map((option) => (
                  <div
                    key={option.id}
                    onClick={() => status === "none" && setSelectedOption(option.id)}
                    className={cn(
                      "h-full border-2 border-b-4 rounded-xl cursor-pointer active:border-b-2 p-4 flex flex-col items-center justify-between gap-4 min-h-[160px] transition-all",
                      selectedOption === option.id 
                        ? "border-blue-400 bg-blue-50 text-blue-500" 
                        : "border-slate-200 hover:bg-slate-50 text-slate-700",
                      status !== "none" && "cursor-default active:border-b-4"
                    )}
                  >
                     <img 
                       src={option.imageSrc || ""} 
                       alt={option.text}
                       className="w-20 h-20 object-contain"
                       onError={(e) => e.currentTarget.style.display = 'none'} 
                     />
                     <span className="font-bold text-lg">{option.text}</span>
                     
                     {/* Mobile Audio Hint Button could go here */}
                  </div>
               ))}
            </div>
         )}

         {currentChallenge.type === "ASSIST" && (
            <div className="flex flex-col gap-4">
              {/* This would be a more complex sentence builder in a real app */}
               <div className="flex flex-col gap-4">
                 {currentChallenge.challengeOptions.map((option) => (
                    <div
                      key={option.id}
                      onClick={() => status === "none" && setSelectedOption(option.id)}
                      className={cn(
                        "p-4 border-2 border-b-4 rounded-xl font-bold text-lg cursor-pointer transition-all",
                         selectedOption === option.id 
                          ? "border-blue-400 bg-blue-50 text-blue-500" 
                          : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      )}
                    >
                      {option.text}
                    </div>
                 ))}
               </div>
            </div>
         )}
      </div>

      {/* Footer */}
      <div className={cn(
        "fixed bottom-0 w-full p-4 lg:p-10 border-t-2 border-slate-200 flex flex-col lg:flex-row items-center justify-between max-w-5xl mx-auto left-0 right-0 gap-4 z-50 bg-white",
        status === "correct" && "bg-green-100 border-green-200 text-green-800",
        status === "wrong" && "bg-rose-100 border-rose-200 text-rose-800"
      )}>
         {status === "none" && (
           <div className="flex-1 hidden lg:block" />
         )}

         {status === "correct" && (
           <div className="flex items-center gap-4 text-green-600 font-bold text-2xl animate-in slide-in-from-bottom-2 fade-in">
              <div className="bg-white p-2 rounded-full">
                <CircleCheck className="w-8 h-8 fill-green-500 text-white" />
              </div>
              Nicely done!
           </div>
         )}

         {status === "wrong" && (
           <div className="flex flex-col gap-1 text-rose-600 font-bold animate-in slide-in-from-bottom-2 fade-in">
              <div className="flex items-center gap-4 text-2xl">
                 <div className="bg-white p-2 rounded-full">
                   <AlertCircle className="w-8 h-8 fill-rose-500 text-white" />
                 </div>
                 Correct solution:
              </div>
              <div className="pl-16 text-lg text-rose-500">
                {currentChallenge.challengeOptions.find(o => o.correct)?.text}
              </div>
           </div>
         )}

         <div className="w-full lg:w-auto">
             {status === "none" ? (
               <Button 
                  className={cn("w-full lg:w-[200px] h-12 text-lg", selectedOption ? "btn-primary" : "bg-slate-200 text-slate-400 border-b-0 cursor-not-allowed")}
                  onClick={handleCheck}
                  disabled={!selectedOption}
               >
                 Check
               </Button>
             ) : (
                <Button 
                  className={cn(
                    "w-full lg:w-[200px] h-12 text-lg", 
                    status === "correct" ? "btn-primary" : "btn-danger"
                  )}
                  onClick={handleNext}
                >
                  Continue
                </Button>
             )}
         </div>
      </div>
    </div>
  );
}
