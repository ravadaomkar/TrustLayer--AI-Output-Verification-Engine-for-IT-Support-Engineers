import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trust Layer — AI Output Verification Engine" },
      { name: "description", content: "Deterministic verification of AI recommendations for IT support engineers. 5-stage pipeline, live system checks, confidence scoring." },
    ],
  }),
  component: TrustLayer,
});

type Stage = {
  id: string;
  name: string;
  desc: string;
  weight: number;
};

const STAGES: Stage[] = [
  { id: "ast", name: "AST Parse", desc: "Static analysis of the proposed PowerShell — reject malformed or obfuscated syntax.", weight: 18 },
  { id: "filter", name: "Command Filter", desc: "Allow-list check against denylisted cmdlets (Remove-Item -Recurse, Format-Volume, etc.).", weight: 22 },
  { id: "dryrun", name: "Dry-Run Simulation", desc: "Execute with -WhatIf against a system snapshot. Diff predicted vs. live state.", weight: 25 },
  { id: "jea", name: "JEA Boundary", desc: "Validate role capability — does the executing identity hold this privilege?", weight: 18 },
  { id: "pester", name: "Pester Assertions", desc: "Run unit assertions covering side-effects, idempotency, and rollback path.", weight: 17 },
];

const SAMPLES: { label: string; ai: string; verdict: "verified" | "warn" | "blocked"; results: Record<string, "pass" | "warn" | "fail"> }[] = [
  {
    label: "Restart stuck print spooler",
    ai: "Restart-Service -Name Spooler -Force",
    verdict: "verified",
    results: { ast: "pass", filter: "pass", dryrun: "pass", jea: "pass", pester: "pass" },
  },
  {
    label: "Clear DNS client cache on DC-02",
    ai: "Clear-DnsClientCache; ipconfig /flushdns",
    verdict: "warn",
    results: { ast: "pass", filter: "pass", dryrun: "pass", jea: "warn", pester: "pass" },
  },
  {
    label: "Free disk space on C:\\",
    ai: "Remove-Item C:\\Windows\\Temp\\* -Recurse -Force",
    verdict: "blocked",
    results: { ast: "pass", filter: "fail", dryrun: "warn", jea: "pass", pester: "fail" },
  },
];

function TrustLayer() {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeStage, setActiveStage] = useState(-1);
  const [running, setRunning] = useState(false);
  const sample = SAMPLES[sampleIdx];

  useEffect(() => {
    if (!running) return;
    setActiveStage(0);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      if (i >= STAGES.length) {
        clearInterval(t);
        setRunning(false);
        setActiveStage(STAGES.length);
        return;
      }
      setActiveStage(i);
    }, 650);
    return () => clearInterval(t);
  }, [running]);

  const score = useMemo(() => {
    if (activeStage < 0) return 0;
    let s = 0;
    STAGES.forEach((st, idx) => {
      if (idx >= activeStage && running) return;
      if (idx >= activeStage && !running && activeStage < STAGES.length) return;
      const r = sample.results[st.id];
      if (r === "pass") s += st.weight;
      else if (r === "warn") s += st.weight * 0.5;
    });
    return Math.round(s);
  }, [activeStage, sample, running]);

  const verdictColor =
    sample.verdict === "verified" ? "text-trust" : sample.verdict === "warn" ? "text-warn" : "text-danger";
  const verdictLabel =
    sample.verdict === "verified" ? "VERIFIED" : sample.verdict === "warn" ? "REVIEW REQUIRED" : "BLOCKED";

  function runPipeline(idx: number) {
    setSampleIdx(idx);
    setActiveStage(-1);
    setTimeout(() => setRunning(true), 50);
  }

  return (
    <div className="min-h-screen text-foreground">
      {/* NAV */}
      <header className="border-b border-border/60 backdrop-blur-sm sticky top-0 z-20 bg-background/70">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-md bg-primary/15 border border-primary/30 grid place-items-center">
              <span className="size-2.5 rounded-full bg-primary pulse-dot" />
            </div>
            <div className="leading-tight">
              <div className="font-semibold tracking-tight">Trust Layer</div>
              <div className="text-[11px] text-muted-foreground font-mono">v0.4 · verification-engine</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#problem" className="hover:text-foreground transition">Problem</a>
            <a href="#pipeline" className="hover:text-foreground transition">Pipeline</a>
            <a href="#demo" className="hover:text-foreground transition">Live demo</a>
            <a href="#results" className="hover:text-foreground transition">Results</a>
          </nav>
          <a
            href="https://github.com/ravadaomkar"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-mono px-3 py-1.5 rounded-md border border-border hover:border-primary/50 hover:text-primary transition"
          >
            github ↗
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card/50 text-xs font-mono text-muted-foreground mb-6">
            <span className="size-1.5 rounded-full bg-primary pulse-dot" />
            5-stage PowerShell pipeline · ML benchmark · 3,000 incidents
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight max-w-4xl leading-[1.05]">
            Verify every AI recommendation
            <span className="block text-primary">before it touches production.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
            71% of IT pros manually verify AI suggestions. 62% don't trust them. Trust Layer is a
            deterministic engine that checks every recommendation against live system state and
            returns a confidence score — so engineers can act in seconds, not minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#demo"
              className="px-5 py-3 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 transition glow-trust"
            >
              Run the verification demo
            </a>
            <a
              href="#pipeline"
              className="px-5 py-3 rounded-md border border-border hover:border-primary/50 transition"
            >
              How it works
            </a>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden border border-border">
            {[
              { v: "90.1%", l: "ML benchmark accuracy" },
              { v: "100%", l: "Threat detection rate" },
              { v: "~28 min", l: "Saved per incident" },
              { v: "~560 hrs", l: "Reclaimed weekly at scale" },
            ].map((s) => (
              <div key={s.l} className="bg-card p-5">
                <div className="text-2xl font-semibold text-primary font-mono">{s.v}</div>
                <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section id="problem" className="border-t border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs font-mono text-primary uppercase tracking-widest mb-3">The problem</div>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              AI gives engineers answers. It doesn't tell them when it's wrong.
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              Copilots hallucinate cmdlets that don't exist on the target host. They suggest
              destructive flags. They assume privileges the executing identity doesn't have. Today
              that verification is human, slow, and inconsistent — so most engineers either skip
              it or rerun the entire diagnosis.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "71% manually verify every AI output",
                "62% report low trust in AI suggestions",
                "Avg. 28 minutes lost per incident to verification overhead",
              ].map((s) => (
                <li key={s} className="flex items-start gap-3">
                  <span className="mt-1.5 size-1.5 rounded-full bg-primary" />
                  <span className="text-foreground/90">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="rounded-lg border border-border bg-background p-5 font-mono text-sm overflow-hidden relative scan-line">
              <div className="text-muted-foreground mb-2">// copilot suggestion · incident #4821</div>
              <div className="text-foreground/90">PS&gt; <span className="text-accent">Remove-Item</span> C:\Windows\Temp\* <span className="text-destructive">-Recurse -Force</span></div>
              <div className="mt-4 text-muted-foreground">// engineer asks: is this safe on this host?</div>
              <div className="mt-1 text-warn">→ unknown. requires manual check of:</div>
              <div className="pl-4 text-muted-foreground">- active locks on Temp\</div>
              <div className="pl-4 text-muted-foreground">- service dependencies</div>
              <div className="pl-4 text-muted-foreground">- executing identity privileges</div>
              <div className="pl-4 text-muted-foreground">- rollback availability</div>
              <div className="mt-4 text-danger">⏱ avg. resolution delay: +12-18 min</div>
            </div>
          </div>
        </div>
      </section>

      {/* PIPELINE */}
      <section id="pipeline" className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <div className="text-xs font-mono text-primary uppercase tracking-widest mb-3">The pipeline</div>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Five deterministic stages. Each one can veto.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every AI-generated command passes through a chain of static, contextual, and runtime
              checks. A single fail cuts execution. Warnings reduce the trust score.
            </p>
          </div>
          <div className="mt-12 grid md:grid-cols-5 gap-4">
            {STAGES.map((s, i) => (
              <div key={s.id} className="rounded-lg border border-border bg-card p-5 hover:border-primary/40 transition">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-mono text-xs text-primary">0{i + 1}</div>
                  <div className="font-mono text-[10px] text-muted-foreground uppercase">weight {s.weight}</div>
                </div>
                <div className="font-semibold">{s.name}</div>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE DEMO */}
      <section id="demo" className="border-t border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-xs font-mono text-primary uppercase tracking-widest mb-3">Live verification</div>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight max-w-2xl">
            Pick a recommendation. Watch it pass through the trust layer.
          </h2>

          <div className="mt-10 grid lg:grid-cols-[1fr_1.2fr] gap-6">
            {/* Sample picker + console */}
            <div className="space-y-4">
              <div className="space-y-2">
                {SAMPLES.map((s, i) => (
                  <button
                    key={s.label}
                    onClick={() => runPipeline(i)}
                    className={`w-full text-left rounded-lg border p-4 transition ${
                      i === sampleIdx
                        ? "border-primary/60 bg-primary/5"
                        : "border-border bg-card hover:border-primary/30"
                    }`}
                  >
                    <div className="text-xs font-mono text-muted-foreground">incident #{4800 + i * 13}</div>
                    <div className="mt-1 font-medium">{s.label}</div>
                    <div className="mt-1 font-mono text-xs text-foreground/70 truncate">{s.ai}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pipeline visualization */}
            <div className="rounded-lg border border-border bg-background p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Trust score</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-5xl font-bold font-mono text-primary">{score}</span>
                    <span className="text-muted-foreground font-mono">/100</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Verdict</div>
                  <div className={`mt-1 font-mono font-semibold ${activeStage >= STAGES.length ? verdictColor : "text-muted-foreground"}`}>
                    {activeStage >= STAGES.length ? verdictLabel : running ? "VERIFYING…" : "AWAITING"}
                  </div>
                </div>
              </div>

              <div className="mt-5 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${score}%` }}
                />
              </div>

              <div className="mt-6 space-y-2">
                {STAGES.map((s, i) => {
                  const done = activeStage > i || (!running && activeStage >= STAGES.length);
                  const current = running && activeStage === i;
                  const result = done ? sample.results[s.id] : null;
                  const color =
                    result === "pass" ? "text-trust border-trust/40 bg-trust/5" :
                    result === "warn" ? "text-warn border-warn/40 bg-warn/5" :
                    result === "fail" ? "text-danger border-danger/40 bg-danger/5" :
                    current ? "text-primary border-primary/40 bg-primary/5" :
                    "text-muted-foreground border-border bg-card";
                  return (
                    <div key={s.id} className={`flex items-center justify-between rounded-md border px-4 py-2.5 font-mono text-sm transition ${color}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-xs opacity-60">0{i + 1}</span>
                        <span className="font-medium">{s.name}</span>
                      </div>
                      <span className="text-xs uppercase">
                        {current ? "running…" : result ?? "queued"}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => runPipeline(sampleIdx)}
                disabled={running}
                className="mt-6 w-full px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 transition disabled:opacity-50"
              >
                {running ? "Verifying…" : "Re-run pipeline"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section id="results" className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-xs font-mono text-primary uppercase tracking-widest mb-3">Benchmark results</div>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight max-w-2xl">
            Measured against 3,000 historical incidents.
          </h2>
          <div className="mt-10 grid md:grid-cols-3 gap-4">
            {[
              { k: "Verification accuracy", v: "79% → 90.1%", d: "Heuristic baseline vs. ML-augmented pipeline" },
              { k: "Threat detection", v: "100%", d: "All denylisted destructive ops correctly blocked" },
              { k: "Mean time per incident", v: "-28 min", d: "From triage to verified action, vs. manual review" },
            ].map((r) => (
              <div key={r.k} className="rounded-lg border border-border bg-card p-6">
                <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{r.k}</div>
                <div className="mt-2 text-3xl font-semibold font-mono text-primary">{r.v}</div>
                <div className="mt-2 text-sm text-muted-foreground">{r.d}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-lg border border-border bg-card/50 p-6 font-mono text-sm overflow-x-auto">
            <div className="text-muted-foreground mb-3">// scaled impact</div>
            <pre className="text-foreground/90 leading-relaxed">{`engineers      = 1,200
incidents/wk   = 18,000
saved/incident = 28 min
─────────────────────────
reclaimed      = 8,400 hrs / week
                ≈ 560 FTE-hours of expert time / week`}</pre>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="font-semibold">Trust Layer</div>
            <div className="text-sm text-muted-foreground">
              Built by Ravada Omkar · Aspiring Technical Support Engineer
            </div>
          </div>
          <div className="flex gap-5 text-sm text-muted-foreground font-mono">
            <a href="mailto:omkar15.ravada@gmail.com" className="hover:text-primary transition">email</a>
            <a href="https://github.com/ravadaomkar" target="_blank" rel="noreferrer" className="hover:text-primary transition">github</a>
            <a href="https://linkedin.com/in/omkar-ravada24" target="_blank" rel="noreferrer" className="hover:text-primary transition">linkedin</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
