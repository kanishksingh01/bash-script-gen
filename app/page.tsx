import { ScriptGenerator } from "@/components/ScriptGenerator";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border px-6 py-5 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center">
              <span className="text-primary font-mono text-sm font-bold">$_</span>
            </div>
            <div>
              <h1 className="font-mono text-xl font-bold text-foreground tracking-tight leading-none">
                BashForge
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Plain English → production-ready bash scripts
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            llama-3.3-70b · Week 6/10
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <ScriptGenerator />
      </main>

      <footer className="border-t border-border px-6 py-4 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>Scripts are AI-generated — always review before running in production</span>
          <span>Powered by Groq</span>
        </div>
      </footer>
    </div>
  );
}
