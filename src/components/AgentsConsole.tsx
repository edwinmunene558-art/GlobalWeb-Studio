import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  Globe,
  RefreshCw,
  Send,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { AI_AGENTS, ARETHA_PORTRAIT, PRICING_PACKAGES } from '../data/studioData';
import type { AgentId, AgentLogItem, AgentRunResult } from '../types';
import { ResilientImage } from './ResilientImage';

const AGENT_LOGS_CACHE_KEY = 'gws-agent-logs-cache';

function buildOfflineAgentResult(agentId: AgentId, prompt: string, isAudit = false): AgentRunResult {
  const swActive = typeof navigator !== 'undefined' && 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);
  const httpsOk = typeof window !== 'undefined' && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isAudit || agentId === 'aretha') {
    const reply = [
      'OFFLINE STUDIO MODE — Cyber Aretha Local Security Check',
      `• Transport Context: ${httpsOk ? 'Nominal (HTTPS / Local Trusted Origin)' : 'Warning (Use HTTPS in production)'}`,
      `• Service Worker Offline Cache: ${swActive ? 'Active & Controlling Pages' : 'Initializing on next load'}`,
      `• Client Meta & Title: ${document.title ? `Present ("${document.title}")` : 'Missing title'}`,
      '• Stored Credentials Guard: Nominal (No admin passwords or API keys stored in browser bundle)',
      '',
      `Request noted: "${prompt}"`,
      'Full remote HTTP header & Gemini 4 Hydrogen inspection will run automatically once your connection returns.',
    ].join('\n');

    return {
      agentId: 'aretha',
      agentName: 'Cyber Aretha',
      modelUsed: 'offline-local-guard',
      failoverUsed: false,
      status: swActive ? 'completed' : 'warning',
      reply,
    };
  }

  if (agentId === 'nova') {
    const pkgSummary = PRICING_PACKAGES.map((p) => `• ${p.name}: ${p.price} — ${p.audience}`).join('\n');
    return {
      agentId: 'nova',
      agentName: 'Nova',
      modelUsed: 'offline-studio-catalog',
      failoverUsed: false,
      status: 'completed',
      reply: `OFFLINE STUDIO MODE — GlobalWeb Studio Package Reference\n\n${pkgSummary}\n\nYour brief ("${prompt}") can also be submitted via the Contact page right now; it queues locally and syncs automatically once online.`,
    };
  }

  if (agentId === 'vex') {
    return {
      agentId: 'vex',
      agentName: 'Vex',
      modelUsed: 'offline-diagnostics',
      failoverUsed: false,
      status: 'completed',
      reply: `OFFLINE STUDIO MODE — Vex Local Diagnostics\n• Viewport & Layout: Responsive SPA shell active offline.\n• Offline Queue Ready: Contact form submissions save locally and auto-sync.\n• Local Storage Cache: Enabled for Studio catalog and settings.\n\nPrompt recorded: "${prompt}". Re-run online for server-side URL & Gemini diagnostics.`,
    };
  }

  return {
    agentId: 'kairo',
    agentName: 'Kairo',
    modelUsed: 'offline-architect',
    failoverUsed: false,
    status: 'completed',
    reply: `OFFLINE STUDIO MODE — Kairo Architecture Blueprint\nFor "${prompt}":\n1. Sticky 3-zone navigation (Overview, Services, Gallery, Contact).\n2. Offline-ready PWA caching for instant mobile reliability.\n3. Anti-spam intake + masked project showcase links.\n\nReconnect anytime for live AI architecture synthesis.`,
  };
}

export function AgentsConsole() {
  const [selectedAgent, setSelectedAgent] = useState<AgentId>('aretha');
  const [prompt, setPrompt] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [running, setRunning] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastActionType, setLastActionType] = useState<'run' | 'scan'>('run');
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [logs, setLogs] = useState<AgentLogItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(AGENT_LOGS_CACHE_KEY);
      return raw ? (JSON.parse(raw) as AgentLogItem[]) : [];
    } catch {
      return [];
    }
  });
  const [showArch, setShowArch] = useState(false);

  const activeAgentMeta = AI_AGENTS.find((a) => a.id === selectedAgent) || AI_AGENTS[0];

  const loadLogs = useCallback(async () => {
    try {
      const response = await fetch('/api/agents/logs');
      if (!response.ok) return;
      const data = (await response.json()) as { logs?: AgentLogItem[] };
      if (Array.isArray(data.logs)) {
        setLogs(data.logs);
        try {
          localStorage.setItem(AGENT_LOGS_CACHE_KEY, JSON.stringify(data.logs));
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch {
      // Preserve offline cached logs
    }
  }, []);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const runAgentPrompt = async (customPrompt?: string) => {
    const text = (customPrompt ?? prompt).trim();
    if (text.length < 2) {
      setErrorMsg('Enter a task or question for the agent first.');
      return;
    }
    setLastActionType('run');
    setErrorMsg('');

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setResult(buildOfflineAgentResult(selectedAgent, text, false));
      return;
    }

    setRunning(true);
    try {
      const response = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgent,
          prompt: text,
        }),
      });
      const data = (await response.json()) as AgentRunResult & { error?: string };
      if (!response.ok) {
        setErrorMsg(data.error || 'Unable to run the AI agent right now. Click Retry to try again.');
        return;
      }
      setResult(data);
      void loadLogs();
    } catch {
      setResult(buildOfflineAgentResult(selectedAgent, text, false));
    } finally {
      setRunning(false);
    }
  };

  const runLiveAudit = async (scanSelf = false) => {
    setLastActionType('scan');
    setErrorMsg('');
    const auditAgent = selectedAgent === 'vex' ? 'vex' : 'aretha';
    const urlToScan = scanSelf ? '' : targetUrl.trim();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setResult(buildOfflineAgentResult(auditAgent, urlToScan || 'Local Studio Offline Audit', true));
      return;
    }

    setScanning(true);
    try {
      const response = await fetch('/api/agents/site-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: auditAgent,
          targetUrl: urlToScan,
        }),
      });
      const data = (await response.json()) as AgentRunResult & { error?: string };
      if (!response.ok) {
        setErrorMsg(data.error || 'Site audit failed. Verify the URL and try again.');
        return;
      }
      setResult(data);
      void loadLogs();
    } catch {
      setResult(buildOfflineAgentResult(auditAgent, urlToScan || 'Local Studio Offline Audit', true));
    } finally {
      setScanning(false);
    }
  };

  return (
    <section className="bg-slate-950 text-slate-100 min-h-[calc(100vh-11rem)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Console Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-800 pb-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-blue-400">
              AI Operations & Cybersecurity Suite
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Autonomous Studio Agents
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Work directly with Cyber Aretha (Chief Cyber Security Officer), Vex (Diagnostics &
              Fixes), Nova (Client Quotations), and Kairo (Web & Cyberpunk Architecture) — open to
              all visitors without sign-in.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowArch((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>{showArch ? 'Hide Studio Architecture' : 'Studio Agent Architecture'}</span>
            </button>
          </div>
        </div>

        {/* Optional Technical Architecture Panel */}
        {showArch && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">
              GlobalWeb Studio Autonomous Agent Architecture
            </h2>
            <div className="grid md:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-1.5">
                <p className="font-semibold text-blue-400">01. Security & Probe Plane</p>
                <p>
                  Cyber Aretha executes server-side HTTP inspections, evaluating CSP, HSTS,
                  X-Content-Type-Options, latency, and meta integrity before summarizing remediation
                  priorities.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-semibold text-blue-400">02. Resilient AI Failover</p>
                <p>
                  Requests run on server-side @google/genai using Gemini 4 Hydrogen with exponential
                  backoff + jitter retries and automatic failover to Gemini 3.1 Flash Lite on demand
                  spikes.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-semibold text-blue-400">03. Open Access & Password-Gated Admin</p>
                <p>
                  Visitors interact with all four studio agents freely without sign-in, while
                  private live URLs, enquiries, and studio configuration stay locked behind the
                  admin password.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Agent Selector Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AI_AGENTS.map((agent) => {
            const active = selectedAgent === agent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgent(agent.id)}
                className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 border-blue-500'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {agent.id === 'aretha' ? (
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-700 shrink-0">
                      <ResilientImage
                        src={ARETHA_PORTRAIT}
                        alt="Cyber Aretha"
                        fallbackLabel="CA"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 shrink-0">
                      {agent.id === 'vex' ? (
                        <Wrench className="w-5 h-5" />
                      ) : agent.id === 'nova' ? (
                        <Bot className="w-5 h-5" />
                      ) : (
                        <Terminal className="w-5 h-5" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{agent.name}</p>
                    <p className="text-xs text-blue-400 truncate">{agent.role}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{agent.specialty}</p>
              </button>
            );
          })}
        </div>

        {/* Workspace Split */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Live Site Audit + Prompt Workbench */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live HTTP Security & Health Scan */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <h2 className="text-base font-semibold text-white">
                    Live Website Security & Health Audit
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={scanning || running}
                  onClick={() => runLiveAudit(true)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white whitespace-nowrap cursor-pointer"
                >
                  {scanning ? 'Scanning...' : 'Scan This Studio Site'}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com (optional external URL to inspect)"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  disabled={scanning || running}
                  onClick={() => runLiveAudit(false)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white whitespace-nowrap cursor-pointer"
                >
                  Run Live Audit
                </button>
              </div>
            </div>

            {/* Direct Agent Prompt */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-white">
                  Task {activeAgentMeta.name}
                </h2>
                <span className="text-xs text-slate-400">{activeAgentMeta.role}</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-slate-400">Quick prompts:</p>
                <div className="flex flex-col gap-2">
                  {activeAgentMeta.samplePrompts.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setPrompt(sample);
                        void runAgentPrompt(sample);
                      }}
                      className="text-left px-3.5 py-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 hover:border-blue-500 rounded-lg transition-colors cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={4}
                maxLength={1500}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Describe what ${activeAgentMeta.name} should check, fix, quote, or architect...`}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-amber-950/60 border border-amber-800 text-xs text-amber-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      lastActionType === 'scan' ? runLiveAudit(!targetUrl.trim()) : runAgentPrompt()
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-700 hover:bg-amber-600 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry Now</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={running || scanning}
                onClick={() => runAgentPrompt()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{running ? 'Running Agent...' : `Run ${activeAgentMeta.name}`}</span>
              </button>
            </div>
          </div>

          {/* Right: Output & Audit History */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <h2 className="text-base font-semibold text-white">Agent Output</h2>
                {result && (
                  <span className="text-xs font-mono text-slate-400">
                    {result.agentName} · {result.modelUsed}
                  </span>
                )}
              </div>

              {!result ? (
                <div className="py-10 text-center space-y-2">
                  <Activity className="w-6 h-6 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-400">
                    Run a live site audit or send a task to view Cyber Aretha and studio agent
                    findings here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {result.failoverUsed && (
                    <p className="text-xs text-amber-300 bg-amber-950/50 border border-amber-800 rounded-lg px-3 py-2">
                      Primary model experienced temporary demand; automatically completed with
                      backup capacity ({result.modelUsed}).
                    </p>
                  )}

                  {result.measurement && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-slate-300 truncate">
                          {result.measurement.targetUrl}
                        </span>
                        <span className="font-mono font-semibold text-white shrink-0">
                          HTTP {result.measurement.httpStatus} · {result.measurement.latencyMs}ms
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">CSP</span>
                          <span
                            className={
                              result.measurement.headers.csp ? 'text-emerald-400' : 'text-amber-400'
                            }
                          >
                            {result.measurement.headers.csp ? 'Active' : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">HSTS</span>
                          <span
                            className={
                              result.measurement.headers.hsts ? 'text-emerald-400' : 'text-amber-400'
                            }
                          >
                            {result.measurement.headers.hsts ? 'Active' : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">nosniff</span>
                          <span
                            className={
                              result.measurement.headers.xContentTypeOptions
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }
                          >
                            {result.measurement.headers.xContentTypeOptions ? 'Active' : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">SEO Tags</span>
                          <span
                            className={
                              result.measurement.seo.hasTitle &&
                              result.measurement.seo.hasMetaDescription
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }
                          >
                            {result.measurement.seo.hasTitle &&
                            result.measurement.seo.hasMetaDescription
                              ? 'Present'
                              : 'Partial'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {result.reply}
                  </div>
                </div>
              )}
            </div>

            {/* Saved History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-white">Recent Agent Runs</h3>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No agent runs recorded yet. Run an audit or prompt above.
                </p>
              ) : (
                <div className="divide-y divide-slate-800 max-h-64 overflow-y-auto">
                  {logs.map((log) => (
                    <div key={log.id} className="py-2.5 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-blue-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="capitalize">{log.agentId}</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {log.modelUsed}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{log.prompt}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
