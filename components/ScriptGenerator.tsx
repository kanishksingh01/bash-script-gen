"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EXAMPLES = [
  "Back up all .log files older than 7 days in /var/log to /backup, then compress with gzip",
  "Monitor CPU and memory every 5 seconds and alert if CPU exceeds 90%",
  "Watch a directory for new files and move them to folders based on file extension",
  "Set up a new Ubuntu server: create non-root user, configure SSH key auth, disable root login",
  "Rename all .jpeg files in a directory to .jpg and lowercase all filenames",
];

export function ScriptGenerator() {
  const [prompt, setPrompt] = useState("");
  const [os, setOs] = useState("Linux");
  const [dryRun, setDryRun] = useState(false);
  const [includeComments, setIncludeComments] = useState(true);
  const [output, setOutput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const script = output.split("## EXPLANATION ##")[0].trim();
  const explanation = output.includes("## EXPLANATION ##")
    ? output.split("## EXPLANATION ##")[1].trim()
    : null;

  async function generate() {
    if (!prompt.trim() || isGenerating) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setOutput("");
    setError(null);
    setIsGenerating(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, os, dryRun, includeComments }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error ?? "Generation failed");
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value));
      }
    } catch (e: unknown) {
      if (e instanceof Error && e.name !== "AbortError") setError(e.message);
    } finally {
      setIsGenerating(false);
    }
  }

  function copyScript() {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadScript() {
    const blob = new Blob([script], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "script.sh";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-168px)] min-h-[600px]">
      {/* Input panel */}
      <Card className="bg-card border-border flex flex-col">
        <CardHeader className="pb-4">
          <CardTitle className="font-mono text-base font-semibold text-foreground flex items-center gap-2">
            <span className="text-primary">$</span> Describe your automation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 flex-1">
          <Textarea
            placeholder={`e.g. Watch /uploads for new .csv files and move them to /processed, log each move with timestamp`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.metaKey && generate()}
            disabled={isGenerating}
            className="flex-1 min-h-[160px] font-mono text-base resize-none leading-relaxed placeholder:text-muted-foreground/50"
          />

          {/* Options row */}
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={os} onValueChange={(v) => v && setOs(v)} disabled={isGenerating}>
              <SelectTrigger className="w-36 h-9 text-sm font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Linux">Linux</SelectItem>
                <SelectItem value="macOS">macOS</SelectItem>
                <SelectItem value="Linux/macOS">Both</SelectItem>
              </SelectContent>
            </Select>

            <button
              onClick={() => setDryRun((v) => !v)}
              className={`flex items-center gap-2 text-sm px-4 py-2 rounded-md border transition-all duration-150 cursor-pointer ${
                dryRun
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
              }`}
            >
              <span className={`w-2 h-2 rounded-full transition-colors ${dryRun ? "bg-amber-400" : "bg-muted-foreground/40"}`} />
              Dry-run
            </button>

            <button
              onClick={() => setIncludeComments((v) => !v)}
              className={`flex items-center gap-2 text-sm px-4 py-2 rounded-md border transition-all duration-150 cursor-pointer ${
                includeComments
                  ? "bg-primary/10 border-primary/30 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className={`w-2 h-2 rounded-full transition-colors ${includeComments ? "bg-primary" : "bg-muted-foreground/40"}`} />
              Comments
            </button>
          </div>

          <Button
            onClick={generate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full h-11 text-base font-mono font-semibold cursor-pointer transition-all duration-150"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-primary-foreground/60 border-t-primary-foreground animate-spin" />
                Generating script…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span className="opacity-60">$</span> Generate Script
                <span className="text-xs opacity-50 ml-1">⌘↵</span>
              </span>
            )}
          </Button>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 border border-destructive/20">{error}</p>
          )}

          <Separator />

          {/* Examples */}
          <div className="flex flex-col gap-1">
            <p className="text-xs font-mono text-muted-foreground mb-2 uppercase tracking-wider">Examples</p>
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setPrompt(ex)}
                className="text-left text-sm text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-md px-3 py-2 transition-colors duration-150 line-clamp-1 cursor-pointer"
              >
                <span className="text-primary/60 font-mono mr-1">›</span> {ex}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Output panel */}
      <Card className="bg-card border-border flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="font-mono text-base font-semibold text-foreground flex items-center gap-2">
              <span className="text-primary">#!</span> Output
              {script && (
                <Badge variant="secondary" className="font-mono text-xs ml-1">
                  script.sh
                </Badge>
              )}
              {isGenerating && (
                <span className="text-xs text-primary font-mono animate-pulse">writing…</span>
              )}
            </CardTitle>
            {script && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyScript}
                  className="h-8 text-sm font-mono cursor-pointer"
                >
                  {copied ? "✓ Copied" : "Copy"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadScript}
                  className="h-8 text-sm font-mono cursor-pointer"
                >
                  Download
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 flex-1 min-h-0">
          {!output && !isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="font-mono text-primary text-lg font-bold">$_</span>
              </div>
              <div className="text-center">
                <p className="text-base text-muted-foreground">Describe your automation on the left</p>
                <p className="text-sm text-muted-foreground/60 mt-1">then hit Generate to get your script</p>
              </div>
            </div>
          )}

          {(output || isGenerating) && (
            <>
              <div className="flex-1 overflow-auto rounded-xl bg-black/60 border border-border terminal-glow">
                <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/50">
                  <span className="w-3 h-3 rounded-full bg-red-500/60" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/60" />
                  <span className="w-3 h-3 rounded-full bg-primary/60" />
                  <span className="font-mono text-xs text-muted-foreground ml-2">script.sh</span>
                </div>
                <pre className="p-5 text-sm font-mono text-green-300 whitespace-pre-wrap leading-relaxed text-glow-green">
                  {script || " "}
                  {isGenerating && !output.includes("## EXPLANATION ##") && (
                    <span className="inline-block w-2.5 h-5 bg-primary animate-pulse ml-0.5 align-middle rounded-sm" />
                  )}
                </pre>
              </div>

              {explanation && (
                <>
                  <Separator />
                  <div className="shrink-0">
                    <p className="text-sm font-mono font-semibold text-foreground mb-2 flex items-center gap-2">
                      <span className="text-primary">#</span> What this script does
                    </p>
                    <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                      {explanation}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
