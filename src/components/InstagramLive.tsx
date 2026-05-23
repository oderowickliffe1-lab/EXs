import React, { useState, useEffect } from 'react';
import { Radio, Lock, Flame, ShieldCheck, Users, MessageSquare, Heart, RefreshCw, Star } from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface InstagramLiveProps {
  userId: string;
  followersCount: number;
  onFollowersBoost: (newCount: number) => void;
  exName: string;
}

export default function InstagramLive({ userId, followersCount, onFollowersBoost, exName }: InstagramLiveProps) {
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [activeViewerCount, setActiveViewerCount] = useState(0);
  const [liveComments, setLiveComments] = useState<{ id: string; username: string; text: string; time: string }[]>([]);
  const [heartsList, setHeartsList] = useState<{ id: number; left: number; delay: number }[]>([]);
  const [boosting, setBoosting] = useState(false);

  // Growth Boost Sequence
  const handleBoostSequence = async () => {
    setBoosting(true);
    const boostAmount = Math.floor(Math.random() * 80) + 120; // 120 - 200 followers per boost
    const updatedFollowers = followersCount + boostAmount;
    
    try {
      // Save updated count to Firestore
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        followersCount: updatedFollowers
      });
      
      setTimeout(() => {
        onFollowersBoost(updatedFollowers);
        setBoosting(false);
      }, 600);
    } catch (err) {
      console.error("Boost writing failed", err);
      // Fallback
      onFollowersBoost(updatedFollowers);
      setBoosting(false);
    }
  };

  // Broadcast comment loops & viewer count stabilizer
  useEffect(() => {
    if (!isBroadcasting) return;

    // viewer counter initialization
    setActiveViewerCount(Math.floor(Math.random() * 300) + 2150);

    const presetLiveComments = [
      { username: 'stalker_dan', text: "No way you're live right now! 😳" },
      { username: 'marcus_void_9', text: "Wait is that signal coming through clearly?" },
      { username: `${exName}`, text: "Why are you broadcasting this... turn it off" },
      { username: 'toxic_shades', text: "OMG I love this song in the background" },
      { username: 'cozy_night_lurk', text: "Is that quote in your story about your ex??" },
      { username: `${exName}`, text: "Are you still thinking about that night??" },
      { username: 'ghost_spectre', text: "The relational graph is spiking. Live telemetry is real" },
      { username: 'karma_loop', text: "Spill the tea please!" },
      { username: `${exName}`, text: "I can't believe you're reading these" },
    ];

    let commentCounter = 0;
    const interval = setInterval(() => {
      // add a random comment from presets or loop
      const preset = presetLiveComments[commentCounter % presetLiveComments.length];
      const newComment = {
        id: 'lc_' + Date.now() + '_' + Math.random(),
        username: preset.username,
        text: preset.text,
        time: 'Just now'
      };

      setLiveComments(prev => [newComment, ...prev].slice(0, 50));
      commentCounter++;

      // randomly change viewer counts
      setActiveViewerCount(prev => prev + (Math.random() > 0.5 ? 4 : -3));

      // emit floating heart
      const newHeart = {
        id: Date.now() + Math.random(),
        left: Math.floor(Math.random() * 60) + 20,
        delay: Math.random() * 0.5
      };
      setHeartsList(prev => [...prev, newHeart].slice(-15));
    }, 2500);

    return () => clearInterval(interval);
  }, [isBroadcasting, exName]);

  // Handle instant tap heart button
  const handleTapHeart = () => {
    const newHeart = {
      id: Date.now() + Math.random(),
      left: Math.floor(Math.random() * 60) + 20,
      delay: 0
    };
    setHeartsList(prev => [...prev, newHeart].slice(-15));
  };

  return (
    <div className="w-full max-w-[500px] mx-auto py-6 space-y-6 select-none text-white font-sans">
      
      {/* Target status header */}
      <div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-rose-500 block">BROADCAST GRID</span>
        <h3 className="text-lg font-black text-white mt-1">Live Relational Broadcast Hub</h3>
      </div>

      {followersCount < 2500 ? (
        /* GATED LOCK SCREEN */
        <div className="bg-zinc-950 border border-zinc-900 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
          
          {/* Subtle logo pulse */}
          <div className="absolute -right-10 -bottom-10 opacity-5 w-48 h-48 border border-red-500 rounded-full animate-ping" />
          
          <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-full text-red-500 animate-bounce">
            <Lock className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xl font-bold block text-white">Broadcast Gated</span>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Your server credentials mandate a minimum threshold of <span className="text-white font-bold">2,500 followers</span> to unlock live video streams. Our algorithms require high bandwidth validation nodes.
            </p>
          </div>

          {/* Progress gauge bar */}
          <div className="w-full bg-zinc-900 rounded-full h-3 border border-zinc-800 overflow-hidden relative">
            <div 
              className="bg-gradient-to-r from-red-600 to-rose-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, (followersCount / 2500) * 100)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono text-zinc-300">
              {followersCount} / 2,500 FOLLOWERS ({Math.round(Math.min(100, (followersCount / 2500) * 100))}% COMPLETED)
            </span>
          </div>

          {/* Dynamic Growth Actions */}
          <div className="w-full pt-4 space-y-3">
            <button
              onClick={handleBoostSequence}
              disabled={boosting}
              className="w-full bg-red-950 hover:bg-red-900 border border-red-800 hover:border-red-600 text-red-400 hover:text-white p-3.5 rounded-xl text-xs font-mono font-bold tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              {boosting ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <Flame className="w-4 h-4 text-red-400" />}
              <span>{boosting ? 'EMITTING ALGORITHMIC WAVE...' : 'SIMULATE SOCIAL ALCHEMY BOOST (+150 FOLLOWER PROXIES)'}</span>
            </button>
            <p className="text-[9px] text-zinc-500 leading-normal font-mono">
              Boost mimics localized relational nodes. Tap to bypass boundaries easily.
            </p>
          </div>

        </div>
      ) : (
        /* LIVE STREAM CAPABLE INTERFACE */
        <div className="space-y-4">
          
          {!isBroadcasting ? (
            /* LOBBY STANDBY PANEL */
            <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-6 text-center">
              <div className="w-16 h-16 bg-emerald-950/30 border border-emerald-990 border-emerald-800/40 rounded-full flex items-center justify-center mx-auto text-emerald-500 animate-pulse">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-base font-bold block text-emerald-400">UNRESTRICTED ENVELOPE VERIFIED</span>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  Follower threshold reached! You are fully authenticated to broadcast live ex-signal telemetry to our network nodes. 2,500+ active proxies locked in.
                </p>
              </div>

              <button
                onClick={() => setIsBroadcasting(true)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-black p-3.5 rounded-xl text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <Radio className="w-4 h-4 text-black animate-pulse" />
                <span>GO LIVE BROADCAST IMMEDIATELY</span>
              </button>
            </div>
          ) : (
            /* ACTIVE IMAGERY & INTERACTIVE BROADCAST VIDEO SIMULATOR */
            <div className="bg-black border border-zinc-900 rounded-2xl overflow-hidden relative aspect-[9/14] flex flex-col justify-between">
              
              {/* Fake Scanline Overlay to represent emotional daemon camera filter */}
              <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] z-20" />
              
              {/* Radial gradient backing */}
              <div className="absolute inset-0 bg-radial-[circle_at_center,rgba(239,68,68,0.12)_0%,transparent_70%] pointer-events-none" />

              {/* Top active bar metrics */}
              <div className="p-4 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">
                <div className="flex items-center gap-2">
                  <span className="bg-red-600 text-black text-[9px] font-black px-2 py-0.5 rounded-sm animate-pulse tracking-widest uppercase">
                    LIVE
                  </span>
                  <div className="flex items-center gap-1.5 bg-black/60 rounded px-2.5 py-1 text-[10px] font-mono text-zinc-300">
                    <Users className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{activeViewerCount.toLocaleString()} LISTENING</span>
                  </div>
                </div>

                <button 
                  onClick={() => setIsBroadcasting(false)}
                  className="bg-zinc-900 hover:bg-red-950 px-3 py-1 rounded text-[10px] font-mono text-red-500 font-bold tracking-wide transition-colors cursor-pointer"
                >
                  End Session
                </button>
              </div>

              {/* Core Visual Studio Mirroring (Aesthetic Glowing Aura / Circle Camera reflection) */}
              <div className="flex-1 flex flex-col justify-center items-center p-6 text-center relative pointer-events-none selection:bg-rose-950">
                <div className="w-24 h-24 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-rose-500 via-red-600 to-rose-950 animate-pulse relative z-10 shadow-[0_0_24px_rgba(220,38,38,0.4)]">
                  <div className="w-full h-full bg-zinc-950 rounded-full flex items-center justify-center">
                    <Radio className="w-8 h-8 text-rose-500" />
                  </div>
                </div>

                <div className="mt-4 space-y-1 relative z-10">
                  <span className="text-sm font-bold text-white block uppercase tracking-widest">TRANSMITTING SIGNAL</span>
                  <p className="text-[10px] font-mono text-zinc-500 max-w-xs leading-normal select-text">
                    Relational energy field: <span className="text-red-500 font-bold">STALKER MULTIPLIER ACTIVE (X2.5)</span>
                  </p>
                </div>
              </div>

              {/* Bottom feed with comments overlay list & reaction cascading triggers */}
              <div className="p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-10 flex flex-col gap-3 min-h-[180px]">
                
                {/* Comments box viewport */}
                <div className="flex-1 overflow-y-auto max-h-[140px] space-y-2.5 select-text text-xs no-scrollbar flex flex-col-reverse">
                  {liveComments.map((comm) => {
                    const isEx = comm.username === exName;
                    return (
                      <div key={comm.id} className="bg-black/50 p-2 border border-zinc-900/40 rounded-lg text-xs leading-normal flex items-start gap-2 max-w-[90%] font-sans animate-fade-in">
                        <div className="shrink-0">
                          <span className={`${isEx ? 'text-rose-500 font-black' : 'text-zinc-400 font-bold'}`}>
                            {isEx ? `🥀 @${comm.username}` : `@${comm.username}`}
                          </span>
                        </div>
                        <div>
                          <p className={`text-zinc-200 leading-normal ${isEx ? 'text-white font-medium italic select-all' : ''}`}>
                            {comm.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom interaction controls */}
                <div className="flex items-center gap-2 pt-2 border-t border-zinc-900/60">
                  <div className="flex-1 bg-zinc-950/80 border border-zinc-900 rounded-full px-4 py-2 text-[10px] font-mono text-zinc-500 select-none">
                    Ex-Telemetry capturing live sentiment waves...
                  </div>

                  <button 
                    onClick={handleTapHeart}
                    className="p-3.5 bg-red-600 hover:bg-red-500 text-white rounded-full transition-transform active:scale-90 hover:scale-110 cursor-pointer shadow-lg shadow-red-900/30"
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </button>
                </div>

              </div>

              {/* Active Flying Floating Hearts Animation System */}
              <div className="absolute right-4 bottom-20 w-16 h-48 pointer-events-none overflow-hidden z-25">
                {heartsList.map(h => (
                  <div
                    key={h.id}
                    className="absolute text-red-500 text-lg animate-float-heart"
                    style={{
                      left: `${h.left}px`,
                      bottom: '0px',
                      animationDelay: `${h.delay}s`,
                    }}
                  >
                    ❤️
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
