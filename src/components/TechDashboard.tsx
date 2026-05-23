import React, { useState } from 'react';
import { ShieldCheck, Map, DollarSign, Calendar, ChevronRight, Sliders, CheckCircle, Flame, Star } from 'lucide-react';
import { 
  SECURITY_ARCHITECTURE_DOC, 
  CLOUD_DEPLOYMENT_NETWORKING, 
  ROADMAP_12_MONTHS, 
  MONETIZATION_STRATEGY 
} from './MockDataSpecs';

interface TechDashboardProps {
  parameters: {
    obsessionWeight: number;
    pauseDurationWeight: number;
    revisitSparsityWeight: number;
    exFactorWeight: number;
  };
  onUpdateParameters: (newParams: any) => void;
  stalkersLoaded: any[];
}

export default function TechDashboard({ parameters, onUpdateParameters, stalkersLoaded }: TechDashboardProps) {
  const [activeTab, setActiveTab] = useState<'algorithm' | 'security' | 'cloud' | 'roadmap' | 'monetization'>('algorithm');
  
  // Local Slider State
  const [obsession, setObsession] = useState(parameters.obsessionWeight);
  const [pauseDur, setPauseDur] = useState(parameters.pauseDurationWeight);
  const [revisitSpars, setRevisitSpars] = useState(parameters.revisitSparsityWeight);
  const [exFactor, setExFactor] = useState(parameters.exFactorWeight);
  const [saved, setSaved] = useState(false);

  const handleSaveParams = async () => {
    try {
      const response = await fetch('/api/parameters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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

  const menuItems = [
    { id: 'algorithm', label: 'Stalker Classifier', icon: Sliders },
    { id: 'security', label: 'Security & Consent', icon: ShieldCheck },
    { id: 'cloud', label: 'AWS High-Scale Mesh', icon: Map },
    { id: 'monetization', label: 'Monetization Models', icon: DollarSign },
    { id: 'roadmap', label: '12-Month MVPRoadmap', icon: Calendar }
  ] as const;

  return (
    <div className="flex flex-col xl:flex-row gap-6 w-full font-sans bg-zinc-950 p-6 rounded-3xl border border-zinc-900/50">
      
      {/* Left Sidebar Menu */}
      <ul className="flex flex-wrap xl:flex-col gap-1.5 xl:w-72 shrink-0 border-r border-zinc-900/30 pr-4">
        {menuItems.map(item => {
          const Icon = item.icon;
          return (
            <li key={item.id} className="w-full">
              <button
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-gradient-to-r from-red-950/40 to-black border border-red-900/40 text-rose-100 shadow-[0_0_15px_rgba(239,68,68,0.05)]' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${activeTab === item.id ? 'text-rose-500' : 'text-zinc-500'}`} />
                  <span className="text-xs font-mono tracking-wide">{item.label}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeTab === item.id ? 'translate-x-1Text text-rose-500' : 'text-zinc-600'}`} />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Main Feature Screens */}
      <div className="flex-1 bg-black/40 border border-zinc-900/45 rounded-2xl p-6 min-h-[450px]">
        
        {/* TAB 1: ALGORITHM PLAYGROUND */}
        {activeTab === 'algorithm' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                <h3 className="text-sm font-mono uppercase tracking-wider text-white">
                  Stalker Detector Variable Playground
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Real-time weights used by EX's background daemon. Modify values below to dynamically shift interaction ratings, viewer rankings, and ex signals.
              </p>
            </div>

            {/* Parameter adjust sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-2 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Obsessive Revisit Scaling</span>
                  <span className="text-rose-400 font-bold">x{obsession}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={obsession}
                  onChange={(e) => setObsession(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer h-1.5 bg-zinc-800"
                />
                <p className="text-[10px] text-zinc-600 font-mono">Weight added to manual searches and instant view loops.</p>
              </div>

              <div className="space-y-2 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Grid Hover Duration Mult</span>
                  <span className="text-rose-400 font-bold">{pauseDur}x</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.01"
                  value={pauseDur}
                  onChange={(e) => setPauseDur(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer h-1.5 bg-zinc-800"
                />
                <p className="text-[10px] text-zinc-600 font-mono">Multiplier applied per second spent scrolling or dwelling on a post.</p>
              </div>

              <div className="space-y-2 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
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
                  className="w-full accent-red-600 cursor-pointer h-1.5 bg-zinc-800"
                />
                <p className="text-[10px] text-zinc-600 font-mono">How severely intervals between visits are weighted (shorter re-entry triggers spikes).</p>
              </div>

              <div className="space-y-2 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Romantic EX Anchor Impact</span>
                  <span className="text-rose-400 font-bold">+{exFactor} Score</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="70"
                  step="5"
                  value={exFactor}
                  onChange={(e) => setExFactor(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer h-1.5 bg-zinc-800"
                />
                <p className="text-[10px] text-zinc-600 font-mono">Automatic score adjustment applied for recognized romantic anchors.</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-900 pt-5">
              <div className="text-xs font-mono text-zinc-500">
                STALKER INTENSITY INDEX = (views × 1.5) + (storyWatches × 2.5) + (search × obsessionWeight) + (exAnchor × exFactor)
              </div>
              <button
                type="button"
                onClick={handleSaveParams}
                className="flex items-center gap-2 bg-red-950/30 hover:bg-red-900 border border-red-900 text-red-400 hover:text-white px-5 py-2 rounded-xl text-xs font-mono tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(153,27,27,0.1)]"
              >
                {saved ? <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" /> : <Star className="w-4 h-4 font-bold animate-spin" />}
                {saved ? 'Parameters Active!' : 'Commit Parameters'}
              </button>
            </div>

            {/* Realtime Outputs Preview */}
            <div className="bg-zinc-900/20 border border-zinc-900 rounded-xl p-4 space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">Immediate Predictive Reranking Preview</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                {stalkersLoaded.map((item, idx) => {
                  const resolvedStalkRating = Math.round(Math.min(100, (item.viewCount * 1.5) + (item.storyWatches * 2.5) + (item.repeatedSearches * obsession) + (item.pauseDurationSeconds * obsession * 0.05)));
                  const resolvedSignal = Math.round(Math.min(100, resolvedStalkRating + (item.exSignalDetected ? exFactor : 0)));
                  return (
                    <div key={idx} className="p-3 bg-black border border-zinc-900/50 rounded-xl">
                      <span className="text-xs font-bold text-rose-300 block mb-1">@{item.username}</span>
                      <div className="text-[10px] font-mono text-zinc-500">Stalk: <span className="text-rose-500 font-bold">{resolvedStalkRating}%</span></div>
                      <div className="text-[10px] font-mono text-zinc-500">Ex Signal: <span className="text-red-500 font-bold">{resolvedSignal}%</span></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY TAB */}
        {activeTab === 'security' && (
          <div className="space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white">GDPR & Emotional Safety Architecture</h3>
            <div className="bg-black/60 p-5 rounded-xl border border-zinc-900 text-xs font-mono space-y-4 leading-relaxed text-zinc-400">
              {SECURITY_ARCHITECTURE_DOC.split('\n').filter(Boolean).map((line, idx) => (
                <div key={idx} className="flex gap-2 items-start border-b border-zinc-900/30 pb-3">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 mt-1.5 animate-pulse" />
                  <p>{line.replace('- ', '')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: NETWORKING CLOUD */}
        {activeTab === 'cloud' && (
          <div className="space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white">High Scale CDN & Redis Event pipelines</h3>
            <div className="bg-black/60 p-5 rounded-xl border border-zinc-900 text-xs font-mono space-y-4 leading-relaxed text-zinc-400">
              {CLOUD_DEPLOYMENT_NETWORKING.split('\n').filter(Boolean).map((line, idx) => (
                <div key={idx} className="flex gap-2 items-start border-b border-zinc-900/30 pb-3">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 mt-1.5" />
                  <p>{line.replace('- ', '')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: MONETIZATION TAB */}
        {activeTab === 'monetization' && (
          <div className="space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white">Monetization: Subscription Marketplace</h3>
            <div className="bg-black/60 p-5 rounded-xl border border-zinc-900 text-xs font-mono space-y-4 leading-relaxed text-zinc-400">
              {MONETIZATION_STRATEGY.split('\n').filter(Boolean).map((line, idx) => (
                <div key={idx} className="flex gap-2 items-start border-b border-zinc-900/30 pb-3">
                  <div className="w-1.5 h-1.5 bg-rose-600 rounded-full shrink-0 mt-1.5" />
                  <p>{line.replace('- ', '')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: ROADMAP */}
        {activeTab === 'roadmap' && (
          <div className="space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white">Dynamic 12-Month Launch MVP Roadmap</h3>
            <div className="bg-black/60 p-5 rounded-xl border border-zinc-900 text-xs font-mono space-y-4 leading-relaxed text-zinc-400">
              {ROADMAP_12_MONTHS.split('\n').filter(Boolean).map((line, idx) => (
                <div key={idx} className="flex gap-2 items-start border-b border-zinc-900/30 pb-3">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 mt-1.5" />
                  <p>{line.replace('- ', '')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
