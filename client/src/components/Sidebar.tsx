import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Home, Trophy, Swords, ShoppingBag, LogOut, User } from "lucide-react";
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
    { label: "Profile", icon: User, href: "/profile" },
  ];

  return (
    <div className={cn(
      "flex flex-col h-full border-r border-slate-100 bg-white/80 backdrop-blur-xl p-6",
      className
    )}>
      <div className="pt-6 pb-8 flex items-center gap-3 px-1">
        <div className="h-8 w-8 bg-slate-900 rounded-xl flex items-center justify-center text-white text-sm font-semibold">
          L
        </div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          OpenLingo
        </h1>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl cursor-pointer transition-all",
                location === item.href
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5",
                location === item.href ? "text-blue-600" : "text-slate-400"
              )} />
              {item.label}
            </div>
          </Link>
        ))}
      </div>

      <div className="pt-4">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 text-slate-500 hover:text-red-600"
          onClick={() => logout()}
        >
          <LogOut className="w-5 h-5" />
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function MobileHeader() {
  return (
    <nav className="lg:hidden flex items-center justify-between px-4 h-14 bg-white/80 backdrop-blur-xl fixed top-0 w-full z-50 border-b border-slate-100">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 bg-slate-900 rounded-lg text-white flex items-center justify-center text-xs font-semibold">
          L
        </div>
        <h1 className="text-base font-semibold tracking-tight text-slate-900">
          OpenLingo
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
    { label: "Profile", icon: User, href: "/profile" },
    { label: "Shop", icon: ShoppingBag, href: "/shop" },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-slate-100 flex justify-around py-3 z-50">
       {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "flex flex-col items-center gap-1 cursor-pointer",
              location === item.href ? "text-blue-600" : "text-slate-400"
            )}>
              <item.icon className="w-6 h-6" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </div>
          </Link>
        ))}
    </div>
  );
}
