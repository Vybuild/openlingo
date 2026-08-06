import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Loader2, X, CircleCheck, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import {
  usePracticeGenerate,
  usePracticeComplete,
  useRecordAnswer,
  type Challenge,
} from "@/hooks/use-practice";

/**
 * Spaced-repetition review session. Pulls the challenges that are due now
 * (SM-2 scheduled server-side), records each answer so due dates advance,
 * and awards XP on completion.
 */
export default function Practice() {
  const [, setLocation] = useLocation();
  const { width, height } = useWindowSize();

  const generate = usePracticeGenerate();
  const recordAnswer = useRecordAnswer();
  const completePractice = usePracticeComplete();

  const [challenges, setChallenges] = useState<Challenge[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [status, setStatus] = useState<"none" | "correct" | "wrong">("none");
  const [correctCount, setCorrectCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Kick off a "due" session once on mount.
  useEffect(() => {
    generate.mutate(
      { type: "due" },
      { onSuccess: (data) => setChallenges(data.challenges) }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (generate.isPending || (!challenges && !generate.isError)) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 text-green-500 animate-spin" />
      </div>
    );
  }

  // Nothing due (404 or empty list) — everything is fresh in memory.
  if (generate.isError || !challenges || challenges.length === 0) {
    return (
      <div className="flex flex-col gap-6 flex-1 items-center justify-center h-screen max-w-lg mx-auto text-center px-4">
        <div className="text-6xl">✨</div>
        <h1 className="text-3xl font-extrabold text-slate-700">All caught up!</h1>
        <p className="text-lg text-slate-500 font-medium">
          Nothing is due for review right now. Finish a lesson or come back later.
        </p>
        <Button className="w-full btn-primary h-12 text-lg" onClick={() => setLocation("/learn")}>
          Back to lessons
        </Button>
      </div>
    );
  }

  if (completed) {
    const xpEarned = correctCount * 5;
    return (
      <>
        <Confetti width={width} height={height} numberOfPieces={400} recycle={false} />
        <div className="flex flex-col gap-10 flex-1 items-center justify-center h-screen max-w-lg mx-auto text-center px-4">
          <div className="text-6xl">🧠</div>
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold text-green-500">Review complete!</h1>
            <p className="text-xl text-slate-500 font-bold">
              {correctCount}/{challenges.length} correct · +{xpEarned} XP
            </p>
          </div>
          <Button className="w-full btn-primary h-12 text-lg" onClick={() => setLocation("/learn")}>
            Continue
          </Button>
        </div>
      </>
    );
  }

  const current = challenges[index];
  const progressPercentage = (index / challenges.length) * 100;

  const handleCheck = () => {
    if (selectedOption === null) return;
    const correctOption = current.challengeOptions.find((o) => o.correct);
    const isCorrect = selectedOption === correctOption?.id;
    setStatus(isCorrect ? "correct" : "wrong");
    if (isCorrect) setCorrectCount((c) => c + 1);
    // Advance the SRS schedule for this challenge.
    recordAnswer.mutate({ challengeId: current.id, correct: isCorrect });
  };

  const handleNext = () => {
    if (index < challenges.length - 1) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setStatus("none");
    } else {
      completePractice.mutate({ correctCount, totalCount: challenges.length });
      setCompleted(true);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center gap-8 px-8 py-6 max-w-5xl mx-auto w-full">
        <X
          className="text-slate-400 hover:opacity-75 cursor-pointer transition-opacity shrink-0"
          onClick={() => setLocation("/learn")}
        />
        <Progress value={progressPercentage} className="h-4 rounded-full bg-slate-200" />
        <div className="text-amber-500 font-bold shrink-0 flex items-center gap-1">
          <span className="text-lg">⟳</span> Review
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-8 px-4 max-w-2xl mx-auto w-full justify-center pb-24">
        <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-700 text-center">
          {current.question}
        </h1>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {current.challengeOptions.map((option) => (
            <div
              key={option.id}
              onClick={() => status === "none" && setSelectedOption(option.id)}
              className={cn(
                "h-full border-2 border-b-4 rounded-xl cursor-pointer active:border-b-2 p-4 flex items-center justify-center gap-4 min-h-[120px] transition-all text-2xl font-bold",
                selectedOption === option.id
                  ? "border-blue-400 bg-blue-50 text-blue-500"
                  : "border-slate-200 hover:bg-slate-50 text-slate-700",
                status !== "none" && "cursor-default active:border-b-4"
              )}
            >
              {option.text}
            </div>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "fixed bottom-0 w-full p-4 lg:p-10 border-t-2 border-slate-200 flex flex-col lg:flex-row items-center justify-between max-w-5xl mx-auto left-0 right-0 gap-4 z-50 bg-white",
          status === "correct" && "bg-green-100 border-green-200 text-green-800",
          status === "wrong" && "bg-rose-100 border-rose-200 text-rose-800"
        )}
      >
        {status === "correct" && (
          <div className="flex items-center gap-4 text-green-600 font-bold text-2xl">
            <div className="bg-white p-2 rounded-full">
              <CircleCheck className="w-8 h-8 fill-green-500 text-white" />
            </div>
            Nicely done!
          </div>
        )}
        {status === "wrong" && (
          <div className="flex flex-col gap-1 text-rose-600 font-bold">
            <div className="flex items-center gap-4 text-2xl">
              <div className="bg-white p-2 rounded-full">
                <AlertCircle className="w-8 h-8 fill-rose-500 text-white" />
              </div>
              Correct solution:
            </div>
            <div className="pl-16 text-lg text-rose-500">
              {current.challengeOptions.find((o) => o.correct)?.text}
            </div>
          </div>
        )}
        {status === "none" && <div className="flex-1 hidden lg:block" />}

        <div className="w-full lg:w-auto">
          {status === "none" ? (
            <Button
              className={cn(
                "w-full lg:w-[200px] h-12 text-lg",
                selectedOption !== null ? "btn-primary" : "bg-slate-200 text-slate-400 border-b-0 cursor-not-allowed"
              )}
              onClick={handleCheck}
              disabled={selectedOption === null}
            >
              Check
            </Button>
          ) : (
            <Button
              className={cn("w-full lg:w-[200px] h-12 text-lg", status === "correct" ? "btn-primary" : "btn-danger")}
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
