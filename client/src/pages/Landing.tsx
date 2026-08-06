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
    <div className="min-h-screen bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-6xl mx-auto h-16 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
              L
            </div>
            <span className="text-lg font-semibold tracking-tight">OpenLingo</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
              Log in
            </a>
            <a href="/api/login">
              <Button className="rounded-full px-5 h-9 bg-slate-900 text-white hover:bg-slate-800">
                Get Started
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="px-6">
        <section className="max-w-5xl mx-auto pt-24 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
            New adaptive learning engine
          </div>
          <h1 className="mt-6 text-5xl md:text-6xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            Learn languages with calm focus.
            <span className="block text-slate-400">Built for clarity.</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            A minimalist learning experience that adapts to your pace with thoughtful spacing,
            crisp typography, and zero clutter.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/api/login">
              <Button className="h-11 px-8 rounded-full bg-[#007AFF] hover:bg-[#0071E3] text-white shadow-sm">
                Start Learning Free
              </Button>
            </Link>
            <Button variant="outline" className="h-11 px-8 rounded-full">
              View Demo
            </Button>
          </div>
        </section>

        {/* Feature strip */}
        <section className="max-w-6xl mx-auto pb-20">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Focus-first lessons",
                desc: "Designed to keep attention on the task with clean, calm layouts.",
              },
              {
                title: "Adaptive practice",
                desc: "Repetition that feels natural, timed for better memory retention.",
              },
              {
                title: "Instant feedback",
                desc: "Clear corrections without visual noise, so you keep momentum.",
              },
            ].map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
