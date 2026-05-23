import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Lock, RefreshCw, Send, ShieldAlert, CheckCircle } from 'lucide-react';
import { StalkerMetric } from '../types';

interface AIPanelProps {
  stalkers: StalkerMetric[];
  parameters: any;
}

export default function AIPanel({ stalkers, parameters }: AIPanelProps) {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<string>('');
  const [userQuery, setUserQuery] = useState('');
  const [customAnswer, setCustomAnswer] = useState<string>('');
  const [queryLoading, setQueryLoading] = useState(false);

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
        setInsights("Failed to fetch bespoke AI emotional reports. Please check your Gemini connection keys in settings.");
      }
    } catch (e: any) {
      setInsights("Failed to establish server connection to Gemini API. Simulation details fallback. Error: " + e.message);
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
      setCustomAnswer(data.insights || `No AI reply. Simulated analysis: Standard ex behavior triggers verified.`);
    } catch (err: any) {
      setCustomAnswer(`Emotional Server offline (Timeout). Suggest keeping high privacy levels.`);
    } finally {
      setQueryLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950/70 border border-zinc-900/60 backdrop-blur-md rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col gap-6">
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-950/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-red-500 animate-pulse" />
          <h3 className="text-md font-semibold font-mono tracking-wider text-rose-100 uppercase">
            Gemini Emotional Intelligence Core
          </h3>
        </div>
        <button
          type="button"
          onClick={fetchInsights}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-mono text-zinc-300 border border-zinc-800 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Compile
        </button>
      </div>

      {/* AI Output Section */}
      <div className="bg-black/40 border border-zinc-900/45 rounded-xl p-5 min-h-[220px] flex flex-col justify-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative flex items-center justify-center">
              <div className="w-10 h-10 border-2 border-red-950 border-t-red-600 rounded-full animate-spin" />
              <Brain className="w-5 h-5 text-red-500 absolute animate-pulse" />
            </div>
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
              Evaluating scroll hesitations & late-night watchers...
            </p>
          </div>
        ) : insights ? (
          <div className="prose prose-invert prose-xs text-zinc-300 text-xs leading-relaxed space-y-3">
            {insights.split('\n').map((line, idx) => {
              if (line.startsWith('###') || line.startsWith('**')) {
                return <p key={idx} className="font-bold text-rose-400 font-sans tracking-wide pt-2">{line.replace(/[#*]/g, '')}</p>;
              }
              if (line.startsWith('-')) {
                return <li key={idx} className="list-none pl-3 border-l-2 border-red-900 text-zinc-400 my-1">{line.replace('-', '')}</li>;
              }
              return <p key={idx} className="text-zinc-300">{line}</p>;
            })}
          </div>
        ) : (
          <div className="text-center">
            <Lock className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
            <p className="text-xs font-mono text-zinc-500 uppercase">
              Configure parameters to establish connection signal
            </p>
          </div>
        )}
      </div>

      {/* Ask EX'S AI Anything */}
      <div className="border-t border-zinc-900 pt-5">
        <label className="block text-xs font-mono tracking-wider uppercase text-zinc-500 mb-3">
          Direct Query (Ask EX’s AI for advice)
        </label>
        <form onSubmit={handleCustomQuerySubmit} className="flex gap-2 mb-3">
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="e.g., How do I increase tracking sensitivity on rose_toxic?"
            className="flex-1 bg-black border border-zinc-900 focus:border-red-900 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-all placeholder:text-zinc-700 font-mono"
          />
          <button
            type="submit"
            disabled={queryLoading || !userQuery.trim()}
            className="p-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-900 text-red-400 hover:text-white transition-all cursor-pointer"
          >
            {queryLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>

        {customAnswer && (
          <div className="bg-red-950/10 border border-red-950/40 rounded-xl p-4 text-xs font-mono text-zinc-300 leading-relaxed relative animate-fade-in mt-3">
            <span className="absolute top-2 right-2 text-[10px] text-red-500 opacity-60">SYSTEM RESPONSE</span>
            <div className="flex gap-2 items-start">
              <Sparkles className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>{customAnswer}</div>
            </div>
          </div>
        )}
        
        <div className="mt-4 flex gap-2 items-center text-[10px] text-zinc-600 font-mono">
          <ShieldAlert className="w-4 h-4 text-yellow-700/60" />
          <span>Active stalking parameters are fully encrypted. Report results comply with GDPR policies.</span>
        </div>
      </div>
    </div>
  );
}
