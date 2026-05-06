"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EXAMPLES = [
  "Back up all .log files older than 7 days in /var/log to /backup, then compress them with gzip",
  "Monitor CPU and memory usage every 5 seconds and alert if CPU exceeds 90%",
  "Rename all .jpeg files in a directory to .jpg and lowercase all filenames",
  "Watch a directory for new files and automatically move them to folders based on extension",
  "Set up a new Ubuntu server: create a non-root user, configure SSH key auth, disable root login, enable UFW",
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Input panel */}
      <Card className="bg-card border-border flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-foreground">Describe your automation</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 flex-1">
          <Textarea
            placeholder="e.g. Watch /uploads for new .csv files and automatically move them to /processed, then send an email summary of what was moved"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.metaKey && generate()}
            disabled={isGenerating}
            className="flex-1 min-h-[140px] font-mono text-sm resize-none"
          />

          {/* Options row */}
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={os} onValueChange={(v) => v && setOs(v)} disabled={isGenerating}>
              <SelectTrigger className="w-32 h-8 text-xs">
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
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border transition-colors ${
                dryRun
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dryRun ? "bg-amber-400" : "bg-muted"}`} />
              Dry-run mode
            </button>

            <button
              onClick={() => setIncludeComments((v) => !v)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border transition-colors ${
                includeComments
                  ? "bg-primary/10 border-primary/40 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${includeComments ? "bg-primary" : "bg-muted"}`} />
              Comments
            </button>
          </div>

          <Button
            onClick={generate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                Generating…
              </span>
            ) : (
              "Generate Script ⌘↵"
            )}
          </Button>

          {error && (
            <p className="text-xs text-destructive bg-destructive/10 rounded p-2">{error}</p>
          )}

          <Separator />

          {/* Examples */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Try an example:</p>
            <div className="flex flex-col gap-1.5">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setPrompt(ex)}
                  className="text-left text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded px-2 py-1.5 transition-colors line-clamp-1"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Output panel */}
      <Card className="bg-card border-border flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              Output
              {script && <Badge variant="secondary" className="font-mono text-xs">.sh</Badge>}
            </CardTitle>
            {script && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyScript} className="h-7 text-xs">
                  {copied ? "Copied!" : "Copy"}
                </Button>
                <Button variant="outline" size="sm" onClick={downloadScript} className="h-7 text-xs">
                  Download
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 flex-1 min-h-0">
          {!output && !isGenerating && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-xs text-muted-foreground text-center">
                Describe what you want to automate on the left,<br />then hit Generate.
              </p>
            </div>
          )}

          {(output || isGenerating) && (
            <>
              <div className="flex-1 overflow-auto rounded-lg bg-black/40 border border-border">
                <pre className="p-4 text-xs font-mono text-green-300 whitespace-pre-wrap leading-relaxed">
                  {script || " "}
                  {isGenerating && !output.includes("## EXPLANATION ##") && (
                    <span className="inline-block w-2 h-4 bg-green-400 animate-pulse ml-0.5 align-middle" />
                  )}
                </pre>
              </div>

              {explanation && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-foreground mb-2">What this script does:</p>
                    <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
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
