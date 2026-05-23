import React, { useState } from 'react';
import { Grid, Tv, Bookmark, Settings, HelpCircle, Shield, Trash2, Heart, HeartCrack, Moon, Repeat } from 'lucide-react';
import { OnboardingAnswers, FeedPost, StalkerMetric } from '../types';

interface ProfileProps {
  answers: OnboardingAnswers;
  feed: FeedPost[];
  stalkers: StalkerMetric[];
  onIncinerate: () => void;
  activeProfileTab: 'posts' | 'reels' | 'saved' | 'reposts';
  setActiveProfileTab: (tab: 'posts' | 'reels' | 'saved' | 'reposts') => void;
  userProfile?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    statusRingState: string;
    verified: boolean;
    biography: string;
    moodTheme: string;
    relationshipMultiplier: number;
    viewCount: number;
    followersCount?: number;
    repostedReels?: { [key: string]: { reposted: boolean; count: number } };
  };
  followedUsers?: string[];
  onFollowToggle?: (username: string) => void;
  pendingRequests?: string[];
  onAcceptRequest?: (username: string) => void;
}

export default function InstagramProfile({ 
  answers, 
  feed, 
  stalkers, 
  onIncinerate,
  activeProfileTab,
  setActiveProfileTab,
  userProfile,
  followedUsers = [],
  onFollowToggle,
  pendingRequests = [],
  onAcceptRequest
}: ProfileProps) {
  const [filterLateNight, setFilterLateNight] = useState(false);

  const isLateNightTime = (timeStr: string) => {
    const upper = timeStr.toUpperCase();
    if (upper.includes('PM')) {
      const match = upper.match(/(\d+):/);
      if (match) {
        const hour = parseInt(match[1]);
        return hour === 11;
      }
    } else if (upper.includes('AM')) {
      const match = upper.match(/(\d+):/);
      if (match) {
        const hour = parseInt(match[1]);
        return hour === 12 || (hour >= 1 && hour <= 4);
      }
    }
    return false;
  };

  const hasLateNightActivity = (stalker: StalkerMetric) => {
    if (stalker.lateNightVisit) return true;
    return stalker.interactionTimeline?.some(t => isLateNightTime(t.time)) || false;
  };

  const displayedStalkers = filterLateNight 
    ? stalkers.filter(hasLateNightActivity) 
    : stalkers;
  
  const userPosts = feed.filter(p => p.username === 'you_spectator' || true); // simulate you viewing your own tracking feed posts

  return (
    <div className="w-full max-w-[850px] mx-auto py-6 space-y-8 select-none text-white font-sans">
      
      {/* 1. Profile Core Card Info details */}
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 border-b border-zinc-900 pb-10">
        
        {/* User avatar mockup */}
        <div className="w-36 h-36 rounded-full overflow-hidden p-1 shrink-0 border border-zinc-800 bg-zinc-950 flex items-center justify-center relative">
          {userProfile?.avatarUrl ? (
            <img src={userProfile.avatarUrl} alt="avatar" className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-zinc-900 to-black flex items-center justify-center text-3xl font-mono font-bold text-red-500 uppercase">
              {userProfile?.displayName ? userProfile.displayName.substring(0, 2) : 'YS'}
            </div>
          )}
          <div className="absolute bottom-1 right-2 bg-red-600 rounded-full p-1 animate-pulse">
            <Heart className="w-4 h-4 text-white fill-current" />
          </div>
        </div>

        {/* Profile descriptive and interactive links */}
        <div className="flex-1 space-y-5 text-center md:text-left">
          
          <div className="flex flex-col md:flex-row items-center gap-4">
            <span className="text-xl font-sans tracking-wide">{userProfile?.username || 'you_spectator'}</span>
            
            {/* Quick buttons */}
            <div className="flex gap-2">
              <button 
                onClick={onIncinerate}
                className="bg-red-950/20 hover:bg-red-900/40 border border-red-900 px-4 py-1.5 text-xs text-red-400 hover:text-white font-mono rounded font-medium cursor-pointer transition-colors"
                title="Saves client local values back to base state"
              >
                Incinirate Data (GDPR)
              </button>
              <button className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded p-1.5 cursor-pointer">
                <Settings className="w-4 h-4 text-zinc-300" />
              </button>
            </div>
          </div>

          {/* Followers counts details */}
          <div className="flex justify-center md:justify-start gap-8 text-sm font-sans">
            <div>
              <span className="font-bold text-white mr-1">{feed.length}</span> posts
            </div>
            <div>
              <span className="font-bold text-white mr-1">{(userProfile?.followersCount ?? 2420).toLocaleString()}</span> followers
            </div>
            <div>
              <span className="font-bold text-white mr-1">1</span> following
            </div>
          </div>

          {/* Biography texts */}
          <div className="text-xs space-y-1 bg-zinc-950/20 p-4 border border-zinc-900/60 rounded-xl leading-relaxed max-w-xl text-zinc-400">
            <span className="font-bold text-white block">{userProfile?.displayName || 'SPECTATOR SYSTEM ADMIN'}</span>
            <p className="font-mono">Configured Target Ex: <span className="text-red-500 font-bold">@{answers.exName}</span></p>
            <p>{userProfile?.biography || 'Passive observer of late-night hover durations and re-entry counts. Strictly running double-salted MD5 hashes to avoid identifying nodes.'}</p>
            <div className="flex items-center gap-1 mt-2.5 text-[9px] text-zinc-500 bg-black/40 border border-zinc-90 w-fit px-2 py-0.5 rounded border-dashed font-mono">
              <Shield className="w-3.5 h-3.5 text-zinc-550" />
              <span>GDPR COMPLIANCE SECURED</span>
            </div>
          </div>

        </div>

      </div>

      {/* 2. PROFILE GRID TABS */}
      <div className="space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex justify-center gap-12 border-b border-zinc-900 text-xs font-mono select-none">
          {[
            { id: 'posts', label: 'POSTS', icon: Grid },
            { id: 'reels', label: 'REELS', icon: Tv },
            { id: 'saved', label: 'STALKER INSIGHTS MATRIX', icon: Bookmark },
            { id: 'reposts', label: 'SHARED REPOSTS', icon: Repeat }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeProfileTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveProfileTab(tab.id as any)}
                className={`flex items-center gap-2 py-3 border-b-2 transition-all cursor-pointer ${
                  isActive 
                    ? 'border-white text-white font-bold' 
                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content grids */}
        {activeProfileTab === 'posts' && (
          <div className="grid grid-cols-3 gap-1 md:gap-5">
            {feed.map((post) => (
              <div 
                key={post.id} 
                className="aspect-square bg-zinc-950/60 border border-zinc-900 relative rounded overflow-hidden group cursor-pointer hover:border-red-900/60 transition-colors"
              >
                {/* Visual */}
                {post.mediaType === 'image' ? (
                  <img src={post.mediaUrl} alt="post visual" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-zinc-950 flex flex-col justify-center items-center gap-1.5 p-3 text-center">
                    <HeartCrack className="w-7 h-7 text-red-500 animate-pulse" />
                    <span className="text-[8px] font-mono tracking-widest text-zinc-400 block uppercase">SECURE DIGITAL TELEMETRY</span>
                  </div>
                )}

                {/* Overlaid stat summaries on hover */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 font-mono text-xs font-bold text-white">
                  <div className="flex items-center gap-1.5 text-red-500">
                    <Heart className="w-4 h-4 fill-current animate-pulse" />
                    <span>{post.likesCount}</span>
                  </div>
                  <div className="text-rose-400">
                    <span>Lurk: {post.stalkIntensityRating}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reels Tab view */}
        {activeProfileTab === 'reels' && (
          <div className="grid grid-cols-3 gap-1 md:gap-5">
            <div className="aspect-[9/16] bg-zinc-950 border border-zinc-905 rounded overflow-hidden relative group cursor-pointer border-dashed border-zinc-800">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover opacity-20" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                <Tv className="w-6 h-6 text-rose-500 mb-1" />
                <span className="text-[10px] text-zinc-400 block font-mono">Loop watch simulation logs</span>
              </div>
            </div>
          </div>
        )}

        {/* Stalker Insights Tab view */}
        {activeProfileTab === 'saved' && (
          <div className="bg-black border border-zinc-900 rounded-xl p-5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">Active Track Matrix</span>
                <h4 className="text-sm font-bold text-white mt-1">Stalker rankings (highest interaction triggers logged)</h4>
              </div>

              {/* Late Night Filter Toggle */}
              <button
                onClick={() => setFilterLateNight(!filterLateNight)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                  filterLateNight 
                    ? 'border-red-500 bg-red-950/20 text-red-400 font-bold' 
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <Moon className={`w-3.5 h-3.5 ${filterLateNight ? 'animate-pulse text-red-500 fill-red-500' : ''}`} />
                <span>Late Night Filter (11 PM - 4 AM)</span>
              </button>
            </div>

            {/* Pending incoming follow request badge banner */}
            {pendingRequests.length > 0 && (
              <div className="bg-red-950/20 border border-red-900/40 p-3.5 rounded-xl space-y-2">
                <span className="text-[9px] font-mono font-bold tracking-widest text-red-500 uppercase block">Pending Mutual Follow Requests</span>
                <div className="flex flex-col gap-2">
                  {stalkers.filter(s => pendingRequests.includes(s.username)).map(s => (
                    <div key={s.visitorId} className="flex items-center justify-between text-xs bg-black/40 p-2.5 rounded-lg border border-zinc-900/60 font-sans">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-900 relative">
                          <img src={s.avatarUrl} alt={s.username} className="w-full h-full object-cover" />
                          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-600 rounded-full border border-black animate-pulse" />
                        </div>
                        <span className="font-bold text-zinc-100">@{s.username} requested to track mutually</span>
                      </div>
                      <button 
                        onClick={() => onAcceptRequest?.(s.username)}
                        className="bg-red-600 hover:bg-red-500 text-white font-mono text-[10px] uppercase font-bold px-3 py-1.5 rounded transition-all cursor-pointer"
                      >
                        Accept 🤝
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {displayedStalkers.length === 0 ? (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500 font-mono text-xs">
                  No stalkers matched late-night telemetry patterns (11 PM to 4 AM).
                </div>
              ) : (
                displayedStalkers.map((item, idx) => {
                  const isLateNight = hasLateNightActivity(item);
                  const isOnline = item.score >= 40; // Simulated online criteria
                  const isFollowed = followedUsers.includes(item.username);
                  return (
                    <div 
                      key={item.visitorId} 
                      className={`flex flex-col gap-2 p-4 bg-zinc-950 rounded-xl border transition-all ${
                        isLateNight 
                          ? 'border-red-950 shadow-md shadow-red-950/10' 
                          : 'border-zinc-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold font-mono text-zinc-500">#{idx + 1}</span>
                          <div className="relative w-9 h-9 shrink-0">
                            <div className={`w-full h-full rounded-full overflow-hidden border ${isLateNight ? 'border-rose-500' : 'border-zinc-800'}`}>
                              <img src={item.avatarUrl} alt={item.username} className="w-full h-full object-cover" />
                            </div>
                            {/* Online RED DOT */}
                            {isOnline && (
                              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-600 rounded-full border border-black flex items-center justify-center animate-pulse" title="Online Tracker Active">
                                <span className="w-1.5 h-1.5 bg-white rounded-full" />
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold font-sans text-white">@{item.username}</span>
                              {isLateNight && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-950/80 border border-red-900 text-[8px] font-bold text-rose-450 uppercase tracking-wider text-rose-400">
                                  <Moon className="w-2.5 h-2.5 fill-current" />
                                  Late Night Active
                                </span>
                              )}
                              {isOnline && (
                                <span className="text-[8px] px-1 py-0.2 rounded bg-red-950/40 border border-red-900/30 text-rose-400 font-mono">
                                  ONLINE
                                </span>
                              )}
                            </div>
                            <span className="text-[9px] block text-rose-500 font-bold font-mono uppercase mt-0.5 animate-pulse">
                              {item.exSignalDetected ? '🥀 Former romantic ex' : 'Active lurking visitor'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Mutual Follow back button */}
                          <button
                            onClick={() => onFollowToggle?.(item.username)}
                            className={`px-3 py-1 rounded text-[10px] font-mono uppercase font-bold transition-colors cursor-pointer ${
                              isFollowed 
                                ? 'bg-zinc-900 border border-zinc-850 text-zinc-400 hover:text-white' 
                                : 'bg-red-950 text-rose-400 border border-red-900 hover:bg-red-900 hover:text-white'
                            }`}
                          >
                            {isFollowed ? 'Following ✓' : 'Follow Back'}
                          </button>

                          <div className="text-right">
                            <div className={`text-sm font-black text-red-500 font-mono ${
                              item.score >= 50 ? 'animate-pulse text-red-400 font-bold drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]' : ''
                            }`}>
                              {item.score}%
                            </div>
                            <span className="text-[8px] text-zinc-500 block font-mono">{item.viewCount} views logged</span>
                          </div>
                        </div>
                      </div>

                      {/* Timelines content */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                        {item.interactionTimeline.slice(0, 2).map((t, tIdx) => {
                          const itemLateNight = isLateNightTime(t.time);
                          return (
                            <div 
                              key={tIdx} 
                              className={`p-2 border rounded text-[9px] font-mono leading-normal ${
                                itemLateNight 
                                  ? 'bg-red-950/10 border-red-900/30 text-rose-300' 
                                  : 'bg-black/40 border-zinc-900/60 text-zinc-400'
                              }`}
                            >
                              <span className={`${itemLateNight ? 'text-red-500 font-bold' : 'text-rose-500'} mr-1.5`}>
                                [{t.time}]
                              </span>
                              {t.action}
                              {itemLateNight && ' 🌙'}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Reposts Tab view */}
        {activeProfileTab === 'reposts' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--font-mono)] text-zinc-500 uppercase block">SHARED TRACKING LOGS</span>
                <h4 className="text-sm font-bold text-white mt-1">Reposted Items & Media Telemetries Saved to Firestore</h4>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {feed.filter(p => p.reposted).map((post) => (
                <div 
                  key={post.id} 
                  className="bg-zinc-950/40 border border-zinc-900 rounded-xl overflow-hidden p-4 space-y-3 relative group hover:border-emerald-900/40 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-zinc-800">
                      <img src={post.avatarUrl} alt={post.username} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">@{post.username}</span>
                      <span className="text-[9px] text-zinc-550 font-mono block">Reposted to Log</span>
                    </div>
                  </div>

                  <div className="aspect-square bg-black rounded-lg overflow-hidden relative">
                    {post.mediaType === 'image' ? (
                      <img src={post.mediaUrl} alt={post.caption} className="w-full h-full object-cover" />
                    ) : post.mediaType === 'video' ? (
                      <div className="absolute inset-0">
                        <video src={post.mediaUrl} muted loop autoPlay playsInline className="w-full h-full object-cover" />
                        <span className="absolute top-2 right-2 bg-black/60 text-[8px] font-mono p-1 rounded text-zinc-400">VIDEO</span>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-zinc-650 bg-zinc-950">
                        <HeartCrack className="w-6 h-6 text-red-500 animate-pulse mb-1" />
                        <span className="text-[9px] font-mono font-bold text-red-400">AUDIO MEMO REPOSTED</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-zinc-350 line-clamp-2 leading-relaxed">{post.caption}</p>
                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 border-t border-zinc-900/60 pt-2">
                    <span>Active shares: {post.repostCount || 1}</span>
                    <span>Lurk: {post.stalkIntensityRating}%</span>
                  </div>
                </div>
              ))}

              {/* Reposted active rain drops reel if saved in profile */}
              {userProfile?.repostedReels?.['rain_drops']?.reposted && (
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl overflow-hidden p-4 space-y-3 relative group hover:border-emerald-500/40 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-zinc-800">
                      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" alt="rose_toxic" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">@rose_toxic</span>
                      <span className="text-[9px] text-zinc-550 font-mono block">Shared late-night loop</span>
                    </div>
                  </div>

                  <div className="aspect-square bg-black rounded-lg overflow-hidden relative">
                    <video 
                      src="https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-window-glass-12349-large.mp4" 
                      muted loop autoPlay playsInline className="w-full h-full object-cover opacity-70" 
                    />
                    <span className="absolute top-2 right-2 bg-black/60 text-[8px] font-mono p-1 rounded text-zinc-400">REEL FORMAT</span>
                  </div>

                  <p className="text-[11px] text-zinc-350 line-clamp-2 leading-relaxed">
                    “The rain reminds me when we believed forever meant something.” Watch lingering metrics analyzed on the cyber dashboard. 🥀🖤
                  </p>
                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 border-t border-zinc-900/60 pt-2">
                    <span>Total shares: {userProfile?.repostedReels?.['rain_drops']?.count ?? 90}</span>
                    <span className="text-red-500">EX LOG INTRUSION</span>
                  </div>
                </div>
              )}
            </div>

            {feed.filter(p => p.reposted).length === 0 && !userProfile?.repostedReels?.['rain_drops']?.reposted && (
              <div className="border border-dashed border-zinc-800 rounded-2xl p-12 text-center text-zinc-500 space-y-2">
                <Repeat className="w-8 h-8 mx-auto text-zinc-700 block animate-pulse" />
                <h4 className="font-bold text-xs text-zinc-400">No Reposts Logged</h4>
                <p className="text-[10px] text-zinc-500 max-w-sm mx-auto">
                  Tap the green/repost button on feed posts or reels to track interesting content in your private database tracking logs.
                </p>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
