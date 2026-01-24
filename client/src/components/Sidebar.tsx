import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Home, Trophy, Swords, ShoppingBag, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const items = [
    { label: "Learn", icon: Home, href: "/learn" },
    { label: "Leaderboard", icon: Trophy, href: "/leaderboard" },
    { label: "Quests", icon: Swords, href: "/quests" },
    { label: "Shop", icon: ShoppingBag, href: "/shop" },
  ];

  return (
    <div className={cn(
      "flex flex-col h-full border-r-2 border-slate-200 bg-white p-4",
      className
    )}>
      <div className="pt-8 pl-4 pb-7 flex items-center gap-2">
        <div className="h-8 w-8 bg-green-500 rounded-lg animate-bounce" /> {/* Mascot placeholder */}
        <h1 className="text-2xl font-extrabold text-green-600 tracking-wide">
          Lingo
        </h1>
      </div>

      <div className="flex flex-col gap-2 flex-1">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3 font-bold uppercase tracking-wide text-sm rounded-xl cursor-pointer transition-colors border-2 border-transparent hover:bg-slate-100",
                location === item.href
                  ? "bg-blue-50 text-blue-500 border-blue-200"
                  : "text-slate-500"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </div>
          </Link>
        ))}
      </div>

      <div className="p-4">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 text-slate-500 font-bold uppercase"
          onClick={() => logout()}
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export function MobileHeader() {
  return (
    <nav className="lg:hidden flex items-center justify-between p-4 bg-green-500 text-white fixed top-0 w-full z-50 border-b-4 border-green-600">
       <div className="flex items-center gap-2">
        <div className="h-8 w-8 bg-white/20 rounded-lg" />
        <h1 className="text-xl font-extrabold tracking-wide">
          Lingo
        </h1>
      </div>
    </nav>
  );
}

export function MobileBottomNav() {
  const [location] = useLocation();
  
  const items = [
    { label: "Learn", icon: Home, href: "/learn" },
    { label: "Rank", icon: Trophy, href: "/leaderboard" },
    { label: "Shop", icon: ShoppingBag, href: "/shop" },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 w-full bg-white border-t-2 border-slate-200 flex justify-around p-4 z-50">
       {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "flex flex-col items-center gap-1 cursor-pointer",
              location === item.href ? "text-blue-500" : "text-slate-400"
            )}>
              <item.icon className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase">{item.label}</span>
            </div>
          </Link>
        ))}
    </div>
  );
}
