import React, { useState } from 'react';
import { Heart, MessageCircle, Music, Compass, Smartphone, Play, Volume2, Repeat } from 'lucide-react';

interface ReelsProps {
  onSimulateAction: (targetUser: string, actionType: 'profile_view' | 'story_watch' | 'search') => void;
  reposted?: boolean;
  repostsCount?: number;
  onRepostToggle?: (reelId: string, currentCount: number) => void;
}

export default function InstagramReels({ 
  onSimulateAction,
  reposted: externalReposted,
  repostsCount: externalRepostsCount,
  onRepostToggle
}: ReelsProps) {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(312);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Simulated active Reel looping event logged securely to database!');
  
  // Fallback to local state if external props display is not provided
  const [localReposted, setLocalReposted] = useState(false);
  const [localRepostsCount, setLocalRepostsCount] = useState(89);

  const isReposted = externalReposted !== undefined ? externalReposted : localReposted;
  const currentRepostsCount = externalRepostsCount !== undefined ? externalRepostsCount : localRepostsCount;

  const handleLike = () => {
    if (liked) {
      setLikesCount(likesCount - 1);
    } else {
      setLikesCount(likesCount + 1);
    }
    setLiked(!liked);
  };

  const handleRepost = () => {
    if (onRepostToggle) {
      onRepostToggle('rain_drops', currentRepostsCount);
    } else {
      const isCurrentlyReposted = !localReposted;
      setLocalReposted(isCurrentlyReposted);
      setLocalRepostsCount(prev => isCurrentlyReposted ? prev + 1 : prev - 1);
      setToastMessage(isCurrentlyReposted ? "Reel reposted successfully to your tracker dashboard!" : "Unposted from your tracking story feed.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3500);
    }
  };

  return (
    <div className="w-full max-w-[420px] mx-auto py-4 select-none">
      
      <div className="border border-zinc-900 bg-zinc-950 rounded-xl relative overflow-hidden aspect-[9/16] w-full max-h-[750px] shadow-[0_0_40px_rgba(220,38,38,0.15)] flex flex-col justify-between">
        
        {/* Background Immersive loop */}
        <div className="absolute inset-0 z-0">
          <video 
            src="https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-window-glass-12349-large.mp4" 
            loop 
            autoPlay 
            muted 
            playsInline
            className="w-full h-full object-cover opacity-60" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </div>

        {/* Top reels metadata text bar */}
        <div className="p-4 z-10 flex justify-between items-center text-xs font-mono text-zinc-300">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-red-500">
            <Compass className="w-4 h-4 animate-spin" />
            <span>EX-REEL LOG</span>
          </div>
          <span className="bg-black/60 px-2 py-1 rounded border border-zinc-900 text-[9px]">
            ACTIVE ANCHOR DETECTED
          </span>
        </div>

        {/* Top notification toast */}
        {showToast && (
          <div className="absolute top-16 inset-x-4 bg-zinc-950/95 border border-red-900/50 p-3 rounded-lg z-20 shadow-xl flex items-center gap-2 select-text font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
            <span className="text-[10px] text-zinc-200">
              {toastMessage}
            </span>
          </div>
        )}

        {/* Central Overlay Interactive Play icon */}
        <div className="absolute inset-0 m-auto w-12 h-12 bg-black/40 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center text-white cursor-pointer opacity-0 hover:opacity-100 transition-all z-10">
          <Play className="w-5 h-5 fill-current" />
        </div>

        {/* Bottom Profile Details cards and Caption description */}
        <div className="p-4 z-10 flex justify-between items-end gap-4">
          
          <div className="space-y-4 max-w-[80%] text-white">
            
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full overflow-hidden p-[1.5px] bg-gradient-to-tr from-red-600 to-rose-600">
                <div className="w-full h-full rounded-full bg-black p-[1px]">
                  <img 
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" 
                    alt="rose_toxic" 
                    className="w-full h-full rounded-full object-cover" 
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold font-mono">rose_toxic</span>
                  <span className="text-[8px] font-mono font-bold bg-rose-950 text-rose-500 border border-rose-900/40 px-1 py-0.5 rounded">EX</span>
                </div>
                <span className="text-[9px] text-zinc-500 block leading-none mt-0.5">Late-Night loop watch log</span>
              </div>
            </div>

            <p className="text-xs text-zinc-200 leading-relaxed font-sans font-medium select-text">
              “The rain reminds me when we believed forever meant something.” Watch lingering metrics analyzed on the cyber dashboard. 🥀🖤
            </p>

            {/* Audio detail metadata */}
            <div className="flex items-center gap-2 text-[10px] font-mono text-rose-400 bg-red-950/30 px-3 py-1 rounded-full border border-red-950/40 w-fit">
              <Music className="w-3.5 h-3.5 animate-spin" />
              <span>Rain Ambient & Synthesizer Heartbeat</span>
            </div>

          </div>

          {/* Vertical right side drawer icon bar */}
          <div className="flex flex-col items-center gap-5 z-20 p-2 shrink-0">
            
            {/* Reel interactions trigger */}
            <div className="flex flex-col items-center gap-1 cursor-pointer group" onClick={handleLike}>
              <div className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 group-hover:bg-red-900/20">
                <Heart className={`w-5 h-5 ${liked ? 'text-red-500 fill-red-500 scale-110' : 'text-white'}`} />
              </div>
              <span className="text-[10px] font-mono text-zinc-350 bg-black/40 px-1.5 py-0.5 rounded font-bold">{likesCount}</span>
            </div>

            <div className="flex flex-col items-center gap-1 cursor-pointer group">
              <div className="w-10 h-10 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 group-hover:bg-zinc-800">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-mono text-zinc-350 bg-black/40 px-1.5 py-0.5 rounded font-bold">22</span>
            </div>

            {/* Repost Button for Reels */}
            <div className="flex flex-col items-center gap-1 cursor-pointer group" onClick={handleRepost}>
              <div className={`w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center border transition-all ${
                isReposted 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400' 
                  : 'bg-black/60 border-white/10 text-white group-hover:bg-zinc-800'
              }`}>
                <Repeat className={`w-5 h-5 ${isReposted ? 'animate-pulse' : ''}`} />
              </div>
              <span className="text-[10px] font-mono text-zinc-350 bg-black/40 px-1.5 py-0.5 rounded font-bold">{currentRepostsCount}</span>
            </div>

            {/* Simulated event triggers directly */}
            <div 
              className="flex flex-col items-center gap-1 cursor-pointer group hover:scale-105 transition-transform"
              onClick={() => {
                setToastMessage('Simulated active Reel looping event logged securely to database!');
                onSimulateAction('rose_toxic', 'story_watch');
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3500);
              }}
            >
              <div className="w-10 h-10 bg-red-650/80 bg-red-900 rounded-full flex items-center justify-center border border-red-800 animate-pulse">
                <Smartphone className="w-4 h-4 text-white" />
              </div>
              <span className="text-[9px] font-mono text-rose-500 font-bold uppercase tracking-tighter">LOOPS</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
