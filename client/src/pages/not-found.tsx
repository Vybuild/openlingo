import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Ghost } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-6 text-center p-4">
      <div className="bg-white p-6 rounded-full shadow-sm border-2 border-slate-100">
        <Ghost className="w-24 h-24 text-slate-300" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-700">Page not found</h1>
        <p className="text-slate-500 max-w-sm mx-auto">
          Whatever you were looking for doesn't exist. Maybe it was lost in translation?
        </p>
      </div>

      <Link href="/learn">
        <Button className="btn-primary h-12 px-8">
          Go Home
        </Button>
      </Link>
    </div>
  );
}
