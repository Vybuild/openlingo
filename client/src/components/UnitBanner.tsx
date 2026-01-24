import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { NotebookText } from "lucide-react";

interface UnitBannerProps {
  title: string;
  description: string;
}

export function UnitBanner({ title, description }: UnitBannerProps) {
  return (
    <div className="w-full rounded-2xl bg-green-500 p-5 text-white flex items-center justify-between shadow-sm">
      <div className="space-y-2.5">
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-lg text-green-100">{description}</p>
      </div>
      <Link href="/lesson/review">
        <Button 
          size="lg" 
          variant="secondary"
          className="hidden xl:flex border-2 border-b-4 active:border-b-2 border-green-600 bg-green-500 text-white hover:bg-green-400 hover:border-green-500"
        >
          <NotebookText className="mr-2 h-5 w-5" />
          Guidebook
        </Button>
      </Link>
    </div>
  );
}
