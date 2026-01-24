import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Loader2 } from "lucide-react";

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-green-500" />
      </div>
    );
  }

  if (user) {
    return <Redirect to="/learn" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 overflow-hidden">
      {/* Header */}
      <header className="max-w-5xl mx-auto w-full p-4 flex items-center justify-between border-b border-white/10">
        <div className="text-2xl font-extrabold text-green-500 tracking-wide">
          Lingo
        </div>
        <a href="/api/login" className="hidden md:block">
           <Button variant="ghost" className="text-white hover:text-green-400 font-bold uppercase tracking-wider">
             I already have an account
           </Button>
        </a>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center p-4">
         <div className="max-w-5xl w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
            {/* Hero Image Area */}
            <div className="flex-1 relative flex items-center justify-center">
               <div className="w-[300px] h-[300px] lg:w-[420px] lg:h-[420px] bg-white/5 rounded-full absolute animate-pulse blur-3xl" />
               <img 
                 src="https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/avatars/02.png" 
                 alt="Mascot"
                 className="relative z-10 w-[280px] lg:w-[380px] drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                 // Using a placeholder avatar as a "mascot" since we don't have a real svg
               />
               
               {/* Floating elements */}
               <div className="absolute top-0 right-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 -rotate-12 animate-in fade-in slide-in-from-bottom-10 duration-1000">
                  <span className="text-4xl">🇪🇸</span>
               </div>
               <div className="absolute bottom-10 left-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 rotate-12 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
                  <span className="text-4xl">🇫🇷</span>
               </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col items-center lg:items-start gap-8 text-center lg:text-left">
               <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight">
                 The free, fun, and effective way to learn a language!
               </h1>
               
               <div className="flex flex-col gap-4 w-full max-w-[320px]">
                  <a href="/api/login">
                    <Button className="w-full h-12 btn-primary text-lg">
                      Get Started
                    </Button>
                  </a>
                  
                  <a href="/api/login">
                    <Button variant="outline" className="w-full h-12 bg-slate-800 text-white border-slate-700 hover:bg-slate-700 border-b-4 active:border-b-0 font-bold uppercase tracking-wide">
                      I have an account
                    </Button>
                  </a>
               </div>
            </div>
         </div>
      </main>

      {/* Footer */}
      <footer className="p-8 border-t border-white/10 text-center text-slate-500 font-bold text-sm">
        © 2024 Lingo. All rights reserved.
      </footer>
    </div>
  );
}
