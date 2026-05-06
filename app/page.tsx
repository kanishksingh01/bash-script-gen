import { ScriptGenerator } from "@/components/ScriptGenerator";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border px-6 py-4 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground tracking-tight">
              BashForge
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Describe what you want to automate — get a production-ready bash script
            </p>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            Week 6 / 10 · llama-3.3-70b
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6">
        <ScriptGenerator />
      </main>
    </div>
  );
}
