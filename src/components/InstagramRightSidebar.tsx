import React from 'react';
import { Sparkles, Shield, RefreshCw } from 'lucide-react';
import { StalkerMetric } from '../types';

interface SuggestionsProps {
  stalkers: StalkerMetric[];
  exName: string;
  onSimulateAction: (targetUser: string, actionType: 'profile_view' | 'story_watch' | 'search') => void;
  onSelectUserTab: (tab: string) => void;
}

export default function InstagramRightSidebar({ 
  stalkers, 
  exName, 
  onSimulateAction,
  onSelectUserTab
}: SuggestionsProps) {
  
  // Highlight candidate exes or highly active watchers
  const suggestedFollowers = stalkers.slice(0, 3);

  return (
    <aside className="hidden xl:flex flex-col gap-6 w-80 shrink-0 py-8 select-none text-white sticky top-[60px] self-start">
      
      {/* Current User Card */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectUserTab('profile')}>
          <div className="w-12 h-12 rounded-full overflow-hidden border border-zinc-800 p-0.5">
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-zinc-900 to-zinc-950 flex items-center justify-center text-xs font-mono font-bold text-red-500 uppercase border border-zinc-800">
              YS
            </div>
          </div>
          <div>
            <span className="text-sm font-bold text-white hover:underline block">you_spectator</span>
            <span className="text-xs text-zinc-500 block">Spectator Profile Active</span>
          </div>
        </div>
        <button 
          onClick={() => onSelectUserTab('settings')}
          className="text-xs font-semibold text-rose-500 hover:text-rose-400 cursor-pointer"
        >
          Manage Settings
        </button>
      </div>

      {/* Suggested Watchers / Ex Signals */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider font-sans">
            EX-Signal Candidates
          </span>
          <button 
            onClick={() => onSelectUserTab('explore')}
            className="text-[11px] font-bold text-white hover:text-zinc-300 cursor-pointer"
          >
            See All Signals
          </button>
        </div>

        <div className="space-y-3.5">
          {suggestedFollowers.map((follower) => (
            <div key={follower.visitorId} className="flex items-center justify-between">
              
              <div className="flex items-center gap-2.5">
                <div className="w-8.5 h-8.5 rounded-full overflow-hidden border border-zinc-800 flex shrink-0">
                  <img 
                    src={follower.avatarUrl} 
                    alt={follower.username} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-full" 
                  />
                </div>
                <div className="max-w-[130px]">
                  <span className="text-xs font-bold text-white hover:underline block truncate">
                    @{follower.username}
                  </span>
                  <span className="text-[10px] text-zinc-500 truncate block">
                    {follower.exSignalDetected ? '🥀 Former Anchor' : 'Active Lurker'}
                  </span>
                </div>
              </div>

              {/* Simulation Quick-triggers on the side */}
              <div className="flex gap-1">
                <button
                  onClick={() => onSimulateAction(follower.username, 'profile_view')}
                  className="text-[10px] font-bold text-red-500 hover:text-red-400 cursor-pointer border border-zinc-900 px-2.5 py-1.5 rounded hover:bg-zinc-950 transition-colors"
                  title="Simulate active profile re-entry event"
                >
                  Simulate
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Platform Meta Details */}
      <div className="border-t border-zinc-900/60 pt-5 space-y-3">
        <div className="text-[9px] font-mono text-zinc-650 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-rose-800" />
          <span>Double-Salted pseudonyms. No actual ex identities are leaked directly to external nodes. GDPR Rules met.</span>
        </div>
        
        {/* Real Links layout strictly styled like IG web footnotes */}
        <p className="text-[10px] text-zinc-600 font-sans leading-normal">
          About • Help • Press • API • Jobs • Privacy • Terms • Locations • Language • Meta Verified
        </p>
        <p className="text-[9px] text-zinc-655 text-zinc-600 font-mono">
          © 2026 EX’S CORP • FROM THE EMOTIONALLY INTELLIGENT DAEMON PROTOCOLS
        </p>
      </div>

    </aside>
  );
}
