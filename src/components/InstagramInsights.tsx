import React, { useState, useEffect } from 'react';
import { 
  BarChart2, RefreshCw, Send, Sparkles, Brain, Sliders, Database, Cpu, 
  ShieldCheck, Map, DollarSign, Calendar, Star, CheckCircle, Skull, Zap 
} from 'lucide-react';
import { 
  DATABASE_SCHEMA_SQL, 
  GRAPHQL_API_BLUEPRINT, 
  SECURITY_ARCHITECTURE_DOC, 
  CLOUD_DEPLOYMENT_NETWORKING, 
  ROADMAP_12_MONTHS, 
  MONETIZATION_STRATEGY 
} from './MockDataSpecs';
import { StalkerMetric } from '../types';

interface InsightsProps {
  stalkers: StalkerMetric[];
  parameters: any;
  onUpdateParameters: (newParams: any) => void;
}

export default function InstagramInsights({ stalkers, parameters, onUpdateParameters }: InsightsProps) {
  
  // Tab states: 'gemini' | 'sliders' | 'schemas'
  const [activeSubTab, setActiveSubTab] = useState<'gemini' | 'sliders' | 'schemas'>('gemini');

  // Gemini states
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<string>('');
  const [userQuery, setUserQuery] = useState('');
  const [customAnswer, setCustomAnswer] = useState<string>('');
  const [queryLoading, setQueryLoading] = useState(false);

  // Playground weights sliders
  const [obsession, setObsession] = useState(parameters.obsessionWeight || 4.5);
  const [pauseDur, setPauseDur] = useState(parameters.pauseDurationWeight || 0.18);
  const [revisitSpars, setRevisitSpars] = useState(parameters.revisitSparsityWeight || 8.0);
  const [exFactor, setExFactor] = useState(parameters.exFactorWeight || 45.0);
  const [saved, setSaved] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/emotional-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stalkList: stalkers, parameters })
      });
      const data = await response.json();
      if (data.insights) {
        setInsights(data.insights);
      } else {
        setInsights("Failed to fetch bespoke AI emotional reports. Fallback triggered.");
      }
    } catch (e: any) {
      setInsights("Failed to establish server connection to Gemini API. Simulation details fallback active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stalkers && stalkers.length > 0) {
      fetchInsights();
    }
  }, [stalkers, parameters]);

  const handleCustomQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim()) return;
    setQueryLoading(true);
    try {
      const promptToSend = `The user asks EX's Emotional Engine this question: "${userQuery}".
Analyze their current profile visitor logs: ${JSON.stringify(stalkers)}.
Give an emotionally razor-sharp, dark-cyber, luxurious response under 150 words. Be Direct, deeply understanding, slightly ironic, and provide authentic tactical suggestions.`;
      
      const response = await fetch('/api/emotional-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stalkList: stalkers,
          parameters: { ...parameters, customPromptOverride: promptToSend }
        })
      });
      const data = await response.json();
      setCustomAnswer(data.insights || `No AI reply. Simulated analysis: Standard behavior verified.`);
    } catch (err: any) {
      setCustomAnswer(`Emotional server timeout. Try maintaining private safeguards.`);
    } finally {
      setUserQuery('');
      setQueryLoading(false);
    }
  };

  const handleSaveParams = async () => {
    try {
      const response = await fetch('/api/parameters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          obsessionWeight: obsession,
          pauseDurationWeight: pauseDur,
          revisitSparsityWeight: revisitSpars,
          exFactorWeight: exFactor
        })
      });
      const data = await response.json();
      if (data.success) {
        onUpdateParameters(data.parameters);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (e) {
      console.error('Failed to tune parameters:', e);
    }
  };

  return (
    <div className="w-full max-w-[850px] mx-auto py-4 space-y-6 text-white font-sans select-none">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-zinc-950 to-red-950/20 border border-zinc-900 rounded-xl p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 bg-red-900/10 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-base font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2">
          <Zap className="w-5 h-5 text-red-500 animate-pulse" />
          EX’s Professional Insights Dashboard
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl mt-1.5 font-sans">
          Welcome to the emotional telemetry oversight cockpit. Inspect PostgreSQL system schemas, query GraphQL configurations, tune active stalking classification coefficients, or run generative Gemini analysis reports on the fly.
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-zinc-900 text-xs font-mono select-none">
        {[
          { id: 'gemini', label: 'AI Analyst Report', icon: Brain },
          { id: 'sliders', label: 'Classifier Coefficients', icon: Sliders },
          { id: 'schemas', label: 'API & DB Architecture', icon: Database }
        ].map((subTab) => {
          const Icon = subTab.icon;
          const isActive = activeSubTab === subTab.id;
          return (
            <button
              key={subTab.id}
              onClick={() => setActiveSubTab(subTab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 transition-all cursor-pointer ${
                isActive 
                  ? 'border-red-650 text-red-500 font-bold bg-zinc-950/40 border-red-500' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{subTab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab content panels */}
      <div className="bg-black border border-zinc-900 rounded-xl p-5 md:p-6 min-h-[400px]">
        
        {/* SUBTAB 1: GEMINI AI */}
        {activeSubTab === 'gemini' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-red-500 animate-pulse" />
                <h3 className="text-sm font-bold uppercase tracking-wide font-mono">
                  Generative Gemini Emotional Analysis
                </h3>
              </div>
              <button
                onClick={fetchInsights}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-900 font-mono text-[11px] text-zinc-300 border border-zinc-905 border-zinc-805 border-zinc-800 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Compile Report
              </button>
            </div>

            {/* AI Response Display Box */}
            <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-5 min-h-[220px] flex flex-col justify-center">
              {loading ? (
                <div className="flex flex-col items-center justify-center gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-red-500" />
                  <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                    DECRYPTING LATE NIGHT DWELL HOVERS AND REFRESH INTERVALS...
                  </p>
                </div>
              ) : insights ? (
                <div className="prose prose-invert text-xs leading-relaxed space-y-3 prose-zinc">
                  {insights.split('\n').map((line, idx) => {
                    if (line.startsWith('###') || line.startsWith('**')) {
                      return <p key={idx} className="font-bold text-rose-450 font-sans tracking-wide pt-1 text-rose-400">{line.replace(/[#*]/g, '')}</p>;
                    }
                    if (line.startsWith('-')) {
                      return <li key={idx} className="list-none pl-3.5 border-l-2 border-red-800 text-zinc-400 my-1">{line.replace('-', '')}</li>;
                    }
                    return <p key={idx} className="text-zinc-300 font-sans">{line}</p>;
                  })}
                </div>
              ) : (
                <p className="text-xs font-mono text-zinc-600 text-center uppercase">No telemetry catalog compiled. Increase constants.</p>
              )}
            </div>

            {/* Ask AI direct form */}
            <div className="border-t border-zinc-900 pt-5 space-y-3">
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-550 text-zinc-500">
                Direct Query input (Symmetric Ex Signal Prompts)
              </label>
              <form onSubmit={handleCustomQuerySubmit} className="flex gap-2">
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="e.g., Explain why marcus_ex_0 is peaking during early morning hours?"
                  className="flex-1 bg-zinc-950/80 border border-zinc-900 focus:border-red-900 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none transition-all placeholder:text-zinc-700 font-mono"
                />
                <button
                  type="submit"
                  disabled={queryLoading || !userQuery.trim()}
                  className="px-4 bg-red-950/40 hover:bg-red-850/60 border border-red-900 text-red-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  Query
                </button>
              </form>

              {customAnswer && (
                <div className="bg-red-950/15 border border-red-950/40 rounded-lg p-4 text-xs font-mono text-zinc-350 leading-relaxed relative animate-fade-in mt-3">
                  <span className="absolute top-2 right-2 text-[10px] text-red-500 opacity-60">AI RESPONDER</span>
                  <div className="flex gap-2.5 items-start">
                    <Sparkles className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>{customAnswer}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 2: SLIDERS WEIGHTS */}
        {activeSubTab === 'sliders' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide font-mono">
                Stalker Classifier Tuners
              </h3>
              <p className="text-xs text-zinc-500 font-mono mt-1">
                Tune the coefficients applied dynamically by the daemon to establish stalking intensity percentages.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Search Obsession Index</span>
                  <span className="text-rose-400 font-bold">x{obsession}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={obsession}
                  onChange={(e) => setObsession(Number(e.target.value))}
                  className="w-full accent-red-650 accent-red-600 bg-zinc-900 h-1 rounded cursor-pointer"
                />
                <p className="text-[10px] text-zinc-650 leading-tight font-mono text-zinc-500">Weight modifier applied per manual searches on profile.</p>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Post Hover Duration Metric</span>
                  <span className="text-rose-400 font-bold">{pauseDur}x</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.01"
                  value={pauseDur}
                  onChange={(e) => setPauseDur(Number(e.target.value))}
                  className="w-full accent-red-650 accent-red-600 bg-zinc-900 h-1 rounded cursor-pointer"
                />
                <p className="text-[10px] text-zinc-650 leading-tight font-mono text-zinc-500">Log multiplier added per second lingering on grid images.</p>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Revisit Frequency Severity</span>
                  <span className="text-rose-400 font-bold">x{revisitSpars}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="0.5"
                  value={revisitSpars}
                  onChange={(e) => setRevisitSpars(Number(e.target.value))}
                  className="w-full accent-red-650 accent-red-600 bg-zinc-900 h-1 rounded cursor-pointer"
                />
                <p className="text-[10px] text-zinc-650 leading-tight font-mono text-zinc-500">Penalty added for recurring short re-entry time spikes.</p>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-900 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Romance EX Anchor Weight</span>
                  <span className="text-rose-400 font-bold">+{exFactor} Rating</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="70"
                  step="5"
                  value={exFactor}
                  onChange={(e) => setExFactor(Number(e.target.value))}
                  className="w-full accent-red-650 accent-red-600 bg-zinc-900 h-1 rounded cursor-pointer"
                />
                <p className="text-[10px] text-zinc-650 leading-tight font-mono text-zinc-500">Flat bias score assigned for recognized ex romantic profiles.</p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
              <span className="text-[11px] font-mono text-zinc-500 uppercase">CLASSIFICATION DAEMON PULSE LOCKED</span>
              <button
                onClick={handleSaveParams}
                className="flex items-center gap-2 bg-red-950/20 hover:bg-red-900/60 border border-red-900 text-red-500 hover:text-white px-5 py-2.5 rounded-lg text-xs font-mono tracking-wider transition-all cursor-pointer"
              >
                {saved ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Star className="w-4 h-4 font-bold animate-pulse text-red-500" />}
                {saved ? 'Classifier Syn Tuned!' : 'Commit Tune Parameters'}
              </button>
            </div>
          </div>
        )}

        {/* SUBTAB 3: SCHEMAS AND PREREQUISITE STRUCTURES */}
        {activeSubTab === 'schemas' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide font-mono">
                Federated DB Schemas & GraphQL Specifications
              </h3>
              <p className="text-xs text-zinc-500 font-mono mt-1">
                PostgreSQL DDL schema and federated schema definitions used to store high frequency tracking events.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase">PostgreSQL DDL Logs Layout</span>
                <pre className="text-[10px] font-mono leading-relaxed bg-zinc-950 p-4 border border-zinc-900 rounded-lg overflow-x-auto max-h-[300px] text-zinc-400">
                  {DATABASE_SCHEMA_SQL}
                </pre>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase">GraphQL Specs signatures</span>
                <pre className="text-[10px] font-mono leading-relaxed bg-zinc-950 p-4 border border-zinc-900 rounded-lg overflow-x-auto max-h-[300px] text-zinc-400">
                  {GRAPHQL_API_BLUEPRINT}
                </pre>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
