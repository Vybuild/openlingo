import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { NotebookText } from "lucide-react";

interface UnitBannerProps {
  title: string;
  description: string;
}

export function UnitBanner({ title, description }: UnitBannerProps) {
  return (
    <div className="w-full rounded-3xl bg-white border border-slate-100 p-6 flex items-center justify-between shadow-sm">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-slate-900 tracking-tight">{title}</h3>
        <p className="text-slate-500">{description}</p>
      </div>
      <Link href="/lesson/review">
        <Button 
          variant="ghost"
          className="hidden xl:flex text-blue-600 hover:text-blue-700 hover:bg-blue-50 bg-blue-50/50 rounded-xl px-4 py-2 h-auto"
        >
          <NotebookText className="mr-2 h-4 w-4" />
          <span className="text-sm font-medium">Guidebook</span>
        </Button>
      </Link>
    </div>
  );
}
