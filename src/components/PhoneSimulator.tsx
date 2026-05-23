import React, { useState, useEffect } from 'react';
import { 
  Home, Search, Play, BarChart2, Settings, Heart, MessageSquare, Flame, 
  Sparkles, CheckCircle2, User, HelpCircle, Eye, CornerDownRight, Skull,
  Calendar, Trash2, Shield, Plus, Volume2, Music, ShieldAlert, BadgeAlert, AlertCircle,
  Moon
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile, Story, FeedPost, StalkerMetric, OnboardingAnswers } from '../types';

interface PhoneSimulatorProps {
  answers: OnboardingAnswers;
  onIncinerateData: () => void;
  parameters: any;
  onSimulateRefresh: () => void;
  stalkers: StalkerMetric[];
  feed: FeedPost[];
}



export default function PhoneSimulator({ 
  answers, 
  onIncinerateData, 
  parameters, 
  onSimulateRefresh,
  stalkers,
  feed
}: PhoneSimulatorProps) {
  
  // Tabs: 'feed' | 'reels' | 'search' | 'analytics' | 'settings'
  const [activeTab, setActiveTab] = useState<'feed' | 'reels' | 'search' | 'analytics' | 'settings'>('feed');
  
  // Inside Feed States
  const [activeStory, setActiveStory] = useState<any>(null);
  const [inputComments, setInputComments] = useState<{ [postId: string]: string }>({});
  const [localCommentsList, setLocalCommentsList] = useState<{ [postId: string]: any[] }>({});
  const [localLikes, setLocalLikes] = useState<{ [postId: string]: { liked: boolean, count: number } }>({});
  const [anonymousReactionEmitted, setAnonymousReactionEmitted] = useState<{ [postId: string]: string | null }>({});

  // Search/Simulation States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedUser, setSearchedUser] = useState<any>(null);
  const [simulatedActionsCount, setSimulatedActionsCount] = useState(0);

  // Settings / Theme State
  const [moodTheme, setMoodTheme] = useState('crimson'); // 'crimson' | 'maroon' | 'cyberpunk'

  // Late Night Activity Filters of Stalker metrics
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

  // Heartbeat pulsing interval trigger for dynamic UI
  const [heartbeatActive, setHeartbeatActive] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartbeatActive(true);
      setTimeout(() => setHeartbeatActive(false), 800);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Handle Likes
  const handleLikeToggle = async (postId: string) => {
    // Optimistic client update
    const isLiked = localLikes[postId]?.liked ?? feed.find(p => p.id === postId)?.liked ?? false;
    const count = localLikes[postId]?.count ?? feed.find(p => p.id === postId)?.likesCount ?? 0;
    
    setLocalLikes(prev => ({
      ...prev,
      [postId]: {
        liked: !isLiked,
        count: isLiked ? count - 1 : count + 1
      }
    }));

    try {
      await fetch('/api/feed/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: postId })
      });
      onSimulateRefresh();
    } catch {
      // rollback
    }
  };

  // Submit dynamic comment
  const handleCommentSubmit = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const commentText = inputComments[postId] || '';
    if (!commentText.trim()) return;

    // Trigger calculation
    const commentPayload = {
      postId,
      text: commentText,
      username: 'you_spectator'
    };

    setInputComments(prev => ({ ...prev, [postId]: '' }));

    // Prepend locally for visual snappiness
    const tempComment = {
      id: Date.now().toString(),
      username: 'you_spectator',
      text: commentText,
      timestamp: 'Just now',
      exIndicator: commentText.toLowerCase().includes('ex') || commentText.toLowerCase().includes('miss') || commentText.toLowerCase().includes('remember')
    };

    setLocalCommentsList(prev => ({
      ...prev,
      [postId]: [tempComment, ...(prev[postId] || [])]
    }));

    try {
      await fetch('/api/feed/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentPayload)
      });
      onSimulateRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Submit anonymous reactionary sentiment
  const handleAnonymousReaction = (postId: string, symbol: string) => {
    setAnonymousReactionEmitted(prev => ({
      ...prev,
      [postId]: symbol
    }));
    setTimeout(() => {
      setAnonymousReactionEmitted(prev => ({
        ...prev,
        [postId]: null
      }));
    }, 1800);
  };

  // Core Simulation Event Trigger
  const triggerSimulatedAction = async (targetUser: string, actionType: 'profile_view' | 'story_watch' | 'search') => {
    try {
      const response = await fetch('/api/simulate-stalk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: targetUser, actionType })
      });
      const data = await response.json();
      if (data.success) {
        setSimulatedActionsCount(prev => prev + 1);
        onSimulateRefresh();
      }
    } catch (e) {
      console.error('Failed simulation sequence', e);
    }
  };

  // Target searched profiles
  const handlePerformSearch = () => {
    if (!searchQuery.trim()) return;
    const target = stalkers.find(s => s.username === searchQuery.toLowerCase()) || {
      username: searchQuery.toLowerCase(),
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      viewCount: 1,
      storyWatches: 0,
      repeatedSearches: 1,
      pauseDurationSeconds: 4,
      revisitIntervalHours: 24,
      exSignalDetected: false
    };
    setSearchedUser(target);
  };

  // Define styling themes on the dynamic dashboard
  const themeMap: { [key: string]: { ringPulse: string, bg: string, textAccent: string, primaryBtn: string } } = {
    crimson: {
      ringPulse: 'border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.7)]',
      bg: 'from-black via-zinc-950 to-red-950/10',
      textAccent: 'text-red-500',
      primaryBtn: 'bg-red-800/80 hover:bg-red-700 border-red-600 text-white'
    },
    maroon: {
      ringPulse: 'border-rose-800 shadow-[0_0_15px_rgba(159,18,57,0.7)]',
      bg: 'from-black via-zinc-950 to-rose-950/20',
      textAccent: 'text-rose-500',
      primaryBtn: 'bg-rose-900 border-rose-700'
    },
    cyberpunk: {
      ringPulse: 'border-fuchsia-600 shadow-[0_0_15px_rgba(217,70,239,0.7)]',
      bg: 'from-black via-zinc-950 to-fuchsia-950/10',
      textAccent: 'text-fuchsia-500',
      primaryBtn: 'bg-fuchsia-950/40 hover:bg-fuchsia-900 border-fuchsia-800 text-fuchsia-400'
    }
  };

  const selectedTheme = themeMap[moodTheme] || themeMap.crimson;

  // Render ring helper functions
  const getStoryRingStyle = (username: string) => {
    const isEx = username === 'rose_toxic' || username === 'marcus_ex_0' || username.includes('ex');
    const isStalker = stalkers.some(s => s.username === username && s.score > 40);
    
    if (isEx) {
      return `border-2 border-red-600 ${heartbeatActive ? 'ring-4 ring-red-700/60 scale-105' : 'ring-2 ring-red-950'} animate-pulse`;
    }
    if (isStalker) {
      return 'border-2 border-rose-900 ring-2 ring-rose-950/40 scale-102';
    }
    return 'border-2 border-zinc-700 opacity-60';
  };

  return (
    <div className="relative w-full max-w-[370px] h-[740px] bg-black border-[10px] border-zinc-800 rounded-[55px] shadow-[0_25px_60px_-15px_rgba(153,27,27,0.4)] overflow-hidden flex flex-col font-sans select-none pb-4">
      
      {/* PHONE TOP SPEC DETAILS: Notch, Battery, Time */}
      <div className="absolute top-0 inset-x-0 h-10 bg-black flex items-center justify-between px-6 z-50 text-[10px] font-mono font-medium text-zinc-300">
        <span>12:43 PM</span>
        {/* Dynamic Island */}
        <div className="w-24 h-5 bg-zinc-950 border border-zinc-900/60 rounded-full flex items-center justify-center">
          <div className="w-2.5 h-2.5 bg-red-900/30 rounded-full border border-red-600/40 relative animate-pulse">
            <div className="absolute inset-0 bg-red-500 rounded-full animate-ping scale-150 opacity-40" />
          </div>
          <span className="text-[8px] tracking-widest text-red-500 font-bold ml-1.5 uppercase font-sans">EX's ALIVE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>5g</span>
          <div className="w-5 h-2.5 bg-zinc-800 rounded-sm border border-zinc-700 p-0.5 flex">
            <div className="w-3/4 h-full bg-red-600/80 rounded-[1px]" />
          </div>
        </div>
      </div>

      {/* Screen Container */}
      <div className={`flex-1 flex flex-col mt-10 relative overflow-hidden bg-gradient-to-b ${selectedTheme.bg} pb-[55px]`}>
        
        {/* STORY OVERLAY VIEWER MODAL */}
        {activeStory && (
          <div className="absolute inset-0 bg-black/95 z-50 flex flex-col justify-between p-4 pb-12 animate-fade-in font-sans">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full overflow-hidden border-2 ${getStoryRingStyle(activeStory.username)}`}>
                    <img src={activeStory.avatarUrl} alt={activeStory.username} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1">
                      {activeStory.username}
                      <CheckCircle2 className="w-3 h-3 text-red-500 fill-black" />
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono">STALKER CONFIDENCE 96%</span>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => setActiveStory(null)}
                  className="w-8 h-8 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 font-mono text-sm cursor-pointer"
                >
                  ×
                </button>
              </div>

              {/* Progress visual bar */}
              <div className="w-full h-[3px] bg-zinc-900 rounded-full overflow-hidden">
                <div className="bg-red-600 h-full w-2/3 animate-pulse" />
              </div>
            </div>

            {/* Immersive Photo/Video Story */}
            <div className="flex-1 my-6 flex items-center justify-center relative rounded-2xl overflow-hidden border border-zinc-900/60 bg-zinc-950">
              {activeStory.username === 'rose_toxic' ? (
                <div className="text-center p-6 space-y-4">
                  <div className="absolute inset-0 opacity-20">
                    <img src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover blur-sm" />
                  </div>
                  <Heart className="w-12 h-12 text-red-600 mx-auto animate-pulse" />
                  <p className="text-xs font-mono text-zinc-300 leading-relaxed max-w-[200px] mx-auto">
                    "I noticed you viewing this story. You've reentered this profile twice in the last hour."
                  </p>
                  <div className="text-[10px] font-mono text-red-500 bg-red-950/40 px-3 py-1.5 rounded-full inline-block animate-bounce border border-red-900/50">
                    EMOTIONAL SYN APPLIED
                  </div>
                </div>
              ) : activeStory.username === 'karl_void' ? (
                <div className="text-center p-6 space-y-3">
                  <Music className="w-10 h-10 text-rose-500 mx-auto animate-bounce" />
                  <p className="text-xs font-sans font-medium text-white">"Late Night Synthesizer Log"</p>
                  <div className="flex justify-center gap-1">
                    {[12, 23, 42, 63, 12, 10, 42, 54, 23, 12, 43, 62].map((h, i) => (
                      <div 
                        key={i} 
                        className="w-1 bg-red-600 rounded-full animate-pulse" 
                        style={{ height: `${h / 2}px`, animationDelay: `${i * 100}ms` }} 
                      />
                    ))}
                  </div>
                  <span className="text-[9px] font-mono text-zinc-500 block">AUDIO SAMPLE: 15s PUSHED</span>
                </div>
              ) : (
                <div className="absolute inset-0">
                  <img 
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400" 
                    referrerPolicy="no-referrer" 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent flex items-end p-4">
                    <span className="text-xs text-white">Default story from followers database. No interactions verified.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom response bar */}
            <div className="flex gap-2 text-center text-xs justify-center p-3">
              <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest block">
                ANONYMOUS DETECT APPLIED
              </span>
            </div>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 1: MAIN HOME FEED */}
        {/* ======================================= */}
        {activeTab === 'feed' && (
          <div className="flex-1 flex flex-col overflow-y-auto">
            {/* Header branding */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-900/50 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-rose-700 tracking-wider">
                  EX’S
                </span>
                <div className="text-[8px] bg-red-950 border border-red-700 text-red-500 font-mono px-1.5 py-0.5 rounded-sm uppercase tracking-tight">
                  Mobile
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <BadgeAlert className="w-5 h-5 text-red-600 animate-pulse cursor-pointer" onClick={() => setActiveTab('analytics')} />
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-black animate-ping" />
                </div>
              </div>
            </div>

            {/* Stories Horizontal Tray */}
            <div className="px-4 py-3 flex gap-3 overflow-x-auto border-b border-zinc-900/30 bg-zinc-950/20 shrink-0 select-none">
              {/* Selfie post icon */}
              <div className="flex flex-col items-center shrink-0">
                <div className="relative/ w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-600 hover:text-white cursor-pointer transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-[9px] text-zinc-600 font-mono mt-1">My Story</span>
              </div>

              {/* Feed users stories */}
              {[
                { username: 'rose_toxic', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200' },
                { username: 'marcus_ex_0', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200' },
                { username: 'karl_void', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200' },
                { username: 'elena_arch', avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200' }
              ].map((s_user, i) => (
                <div 
                  key={i} 
                  className="flex flex-col items-center shrink-0 cursor-pointer"
                  onClick={() => setActiveStory(s_user)}
                >
                  <div className={`w-12 h-12 rounded-full overflow-hidden p-0.5 ${getStoryRingStyle(s_user.username)}`}>
                    <img src={s_user.avatarUrl} alt={s_user.username} className="w-full h-full rounded-full object-cover" />
                  </div>
                  <span className="text-[9px] text-zinc-400 font-mono mt-1">@{s_user.username.replace('_ex_0', '')}</span>
                </div>
              ))}
            </div>

            {/* Dynamic Feeds scroll list */}
            <div className="flex-1 space-y-6 pt-4 pb-8 px-3">
              {feed.map((post) => {
                const isLiked = localLikes[post.id]?.liked ?? post.liked ?? false;
                const likesCount = localLikes[post.id]?.count ?? post.likesCount ?? 0;
                const currentComments = localCommentsList[post.id] || [];
                const displayComments = [...currentComments, ...post.comments];
                const activeEmittedReaction = anonymousReactionEmitted[post.id];

                return (
                  <div key={post.id} className="bg-zinc-950/60 border border-zinc-900/40 rounded-2xl p-3 space-y-3 relative overflow-hidden">
                    
                    {/* Emotional Header indicators */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full overflow-hidden border ${getStoryRingStyle(post.username)}`}>
                          <img src={post.avatarUrl} alt={post.username} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-zinc-200 flex items-center gap-1">
                            {post.username}
                            {post.userId === 'user_1' && <CheckCircle2 className="w-3 h-3 text-red-500 fill-black" />}
                          </div>
                          <span className="text-[8px] text-zinc-500 font-mono block">RELEVANCE CONFIDENCE: <span className="text-red-500 font-bold">{post.exSignalScore}%</span></span>
                        </div>
                      </div>

                      {/* Stalker indicator flag */}
                      <div className="text-right">
                        <div className="text-[8px] px-2 py-1 bg-red-950/60 border border-red-900/50 text-rose-400 font-mono rounded-lg">
                          STALK RATING: {post.stalkIntensityRating}%
                        </div>
                      </div>
                    </div>

                    {/* Post Caption rendering */}
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans px-1">
                      {post.caption}
                    </p>

                    {/* Immersive Photo/Video body */}
                    <div className="relative rounded-xl overflow-hidden border border-zinc-900/40 aspect-[4/3] bg-zinc-950 flex items-center justify-center">
                      {post.mediaType === 'image' ? (
                        <img src={post.mediaUrl} alt="EX content" className="w-full h-full object-cover" />
                      ) : post.mediaType === 'video' ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <video src={post.mediaUrl} loop autoPlay muted playsInline className="w-full h-full object-cover" />
                          <div className="absolute top-2 right-2 bg-black/60 p-1 px-2.5 rounded-full text-[8px] font-mono text-zinc-400">
                            VIDEO LOG
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 w-full flex flex-col gap-2">
                          <div className="flex items-center gap-2 text-rose-500">
                            <Volume2 className="w-5 h-5 animate-pulse" />
                            <span className="text-[10px] font-mono">ENCRYPTED AUDIO POD</span>
                          </div>
                          {/* waves canvas simulated */}
                          <div className="flex items-end gap-1 h-12 pt-4 justify-center">
                            {(post.audioWaves || [10, 20, 30, 42, 12, 45, 60, 20, 10]).map((h, idx) => (
                              <div key={idx} className="w-1 bg-red-900 rounded-lg animate-pulse" style={{ height: `${h / 2}px` }} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Overlaid Floating Anonymous reaction rendering */}
                      {activeEmittedReaction && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm z-30 animate-fade-in">
                          <div className="text-center space-y-2">
                            <span className="text-4xl block animate-bounce">{activeEmittedReaction}</span>
                            <span className="text-[9px] font-mono tracking-widest text-white uppercase block">
                              ANONYMOUS SENTIMENT DETECTED
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action buttons with custom double stats indicators */}
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-4">
                        <button 
                          type="button" 
                          onClick={() => handleLikeToggle(post.id)}
                          className={`flex items-center gap-1 text-xs font-mono transition-colors cursor-pointer ${isLiked ? 'text-red-500' : 'text-zinc-500 hover:text-white'}`}
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current animate-pulse' : ''}`} />
                          <span>{likesCount}</span>
                        </button>
                        <div className="flex items-center gap-1 text-xs font-mono text-zinc-500">
                          <MessageSquare className="w-4 h-4" />
                          <span>{displayComments.length}</span>
                        </div>
                      </div>

                      {/* Anonymous reaction direct emitting buttons tray */}
                      <div className="flex items-center gap-1.5 bg-zinc-900/50 p-1 rounded-full border border-zinc-900/60">
                        {[
                          { symbol: '🖤', desc: 'ex interest' },
                          { symbol: '🔥', desc: 'hot vibe' },
                          { symbol: '🥀', desc: 'heavy toxic' },
                          { symbol: '⚠️', desc: 'silent warning' }
                        ].map((rx, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnonymousReaction(post.id, rx.symbol)}
                            className="w-6 h-6 hover:bg-zinc-800 rounded-full flex items-center justify-center text-xs transition-colors cursor-pointer"
                            title={rx.desc}
                          >
                            {rx.symbol}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Comments drawer simulator inline */}
                    <div className="border-t border-zinc-900/30 pt-3 space-y-2">
                      <form onSubmit={(e) => handleCommentSubmit(e, post.id)} className="flex gap-2">
                        <input
                          type="text"
                          value={inputComments[post.id] || ''}
                          onChange={(e) => setInputComments(prev => ({ ...prev, [post.id]: e.target.value }))}
                          placeholder="Inject comment log..."
                          className="flex-1 bg-black/50 border border-zinc-900 text-[10px] text-white px-3 py-1.5 rounded-lg focus:outline-none focus:border-red-900 placeholder:text-zinc-700 font-mono"
                        />
                        <button type="submit" className="text-[10px] bg-red-950 border border-red-900 text-red-400 px-3 py-1 rounded-lg hover:bg-red-900 hover:text-white font-mono cursor-pointer transition-colors">
                          Push
                        </button>
                      </form>

                      {/* List comments log */}
                      <div className="max-h-[110px] overflow-y-auto space-y-2 pr-1">
                        {displayComments.map((comment) => (
                          <div key={comment.id} className="text-[10px] bg-black/20 p-2 rounded-lg border border-zinc-950 flex flex-col gap-0.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-rose-300 font-mono">@{comment.username}</span>
                              <div className="flex items-center gap-1">
                                {comment.exIndicator && (
                                  <span className="text-[8px] bg-red-950 text-red-500 font-mono px-1 border border-red-900/60 rounded uppercase animate-pulse">
                                    EX SIGNAL
                                  </span>
                                )}
                                <span className="text-[8px] text-zinc-600 font-mono">{comment.timestamp}</span>
                              </div>
                            </div>
                            <p className="text-zinc-400 font-sans">{comment.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 2: VERTICAL FULL REELS */}
        {/* ======================================= */}
        {activeTab === 'reels' && (
          <div className="flex-1 flex flex-col relative bg-stone-950">
            {/* Reel top bar overlay */}
            <div className="absolute top-4 inset-x-0 px-4 flex justify-between items-center z-10 text-[10px] text-white font-mono">
              <span className="font-bold tracking-widest text-red-500">EX-REELS SYSTEM</span>
              <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-full border border-zinc-900/40">
                <Skull className="w-3 h-3 text-red-600" />
                <span>PULSE LOCKED</span>
              </div>
            </div>

            {/* Immersive Scroll Video Container */}
            <div className="flex-1 relative flex items-center justify-center p-3">
              <div className="absolute inset-0">
                <video 
                  src="https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-window-glass-12349-large.mp4" 
                  loop 
                  autoPlay 
                  muted 
                  playsInline
                  className="w-full h-full object-cover opacity-70" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
              </div>

              {/* Overlaid Captions info */}
              <div className="absolute bottom-6 left-4 right-12 text-zinc-100 space-y-3 z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-red-500">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-xs font-bold font-mono">@rose_toxic</span>
                    <span className="text-[9px] text-zinc-500 block">ex-lover tracker confidence 98%</span>
                  </div>
                </div>
                <p className="text-xs font-sans text-zinc-300 leading-relaxed max-w-xs">
                  “The raindrops remember what we chose to forget.” Listen to the synthesized background hum. 🥀🖤
                </p>
                <div className="flex items-center gap-2 text-[9px] font-mono text-rose-400 bg-rose-950/45 px-3 py-1 rounded-full border border-rose-900/40 w-fit">
                  <Music className="w-3.5 h-3.5 animate-spin" />
                  <span>Rain Drops & Silent Synths</span>
                </div>
              </div>

              {/* Sidebar controls for Reels (Likes, Comments, Stalk) */}
              <div className="absolute bottom-6 right-3 flex flex-col items-center gap-5 z-20">
                <div className="flex flex-col items-center gap-1 cursor-pointer">
                  <div className="w-10 h-10 bg-zinc-900/80 hover:bg-red-950 border border-zinc-800 rounded-full flex items-center justify-center text-red-500 animate-pulse">
                    <Heart className="w-5 h-5 fill-current" />
                  </div>
                  <span className="text-[9px] font-mono text-zinc-400">312</span>
                </div>

                <div className="flex flex-col items-center gap-1 cursor-pointer">
                  <div className="w-10 h-10 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] font-mono text-zinc-400">22</span>
                </div>

                <div className="flex flex-col items-center gap-1 hover:scale-105 transition-transform">
                  <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded-xl p-0.5 animate-pulse">
                    <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover rounded" />
                  </div>
                  <span className="text-[8px] font-mono text-rose-500 uppercase">Tracked</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 3: SEARCH & EVENT INJECTOR */}
        {/* ======================================= */}
        {activeTab === 'search' && (
          <div className="flex-1 flex flex-col overflow-y-auto px-4 py-4 space-y-5">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">Discovery Matrix</span>
              <h3 className="text-sm font-bold text-white mt-0.5">Contacts & Relations Signals</h3>
            </div>

            {/* Simulated Contacts lists sync checks */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 space-y-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">Contact Synchronization Status</span>
              <div className="flex justify-between items-center bg-black/40 p-2 rounded-xl border border-zinc-900/40">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-mono text-zinc-200">Phone Address Book</span>
                </div>
                <span className="text-[9px] font-mono text-red-400 uppercase">SYNC ACTIVE</span>
              </div>
              <p className="text-[10px] text-zinc-500 font-mono leading-relaxed">
                4 mutual ex contacts mapped using MD5 double-salted phone hashing sequences. Safe from direct user lookup.
              </p>
            </div>

            {/* Manual user stalk injector (How we change things dynamically!) */}
            <div className="bg-red-950/10 border border-red-950/30 rounded-2xl p-4 space-y-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-rose-300">Stalker Event Simulator</h4>
                  <span className="text-[9px] text-zinc-500 font-mono">Inject tracking events manually to test score changes!</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <select
                    id="simulate-user-select"
                    defaultValue="marcus_ex_0"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 bg-black border border-zinc-900 rounded-xl px-3 py-2 text-xs text-white uppercase font-mono focus:outline-none"
                  >
                    <option value="marcus_ex_0">@marcus_ex_0</option>
                    <option value="rose_toxic">@rose_toxic</option>
                    <option value="karl_void">@karl_void</option>
                    <option value="unknown_visitor3">@watcher3</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => triggerSimulatedAction(searchQuery || 'marcus_ex_0', 'profile_view')}
                    className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-[10px] font-mono border border-zinc-800 text-zinc-300 cursor-pointer"
                  >
                    + Profile View
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSimulatedAction(searchQuery || 'marcus_ex_0', 'story_watch')}
                    className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-[10px] font-mono border border-zinc-800 text-zinc-300 cursor-pointer"
                  >
                    + Story Watch
                  </button>
                </div>
                
                <div className="text-[9px] font-mono text-zinc-500 flex justify-between">
                  <span>Simulated session events logged:</span>
                  <span className="text-red-500 font-bold">{simulatedActionsCount} injected</span>
                </div>
              </div>
            </div>

            {/* Suggested users ring mappings preview */}
            <div className="space-y-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">Ex Cluster Discoveries</span>
              <div className="space-y-2">
                {[
                  { username: 'marcus_ex_0', rel: 'Ex partner', views: 512 },
                  { username: 'unknown_visitor3', rel: 'Mutual contact', views: 160 }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-zinc-950/50 rounded-xl border border-zinc-900/30">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-zinc-900 rounded-full border border-red-700 overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-zinc-300">@{item.username}</span>
                        <span className="text-[8px] text-zinc-500 block">{item.rel} • {item.views} total logs</span>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => triggerSimulatedAction(item.username, 'profile_view')}
                      className="text-[8px] font-mono bg-red-950 text-red-400 border border-red-900 px-2 py-1 rounded hover:bg-red-900 hover:text-white cursor-pointer"
                    >
                      Audit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 4: STALKER ANALYTICS DASHBOARD */}
        {/* ======================================= */}
        {activeTab === 'analytics' && (
          <div className="flex-1 flex flex-col overflow-y-auto px-3 py-4 space-y-4">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">Intel Dashboard</span>
              <h3 className="text-sm font-bold text-white mt-0.5">Profile Viewing Analytics</h3>
            </div>

            {/* Bento Grid layout for metrics */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-2xl">
                <span className="text-[8px] font-mono text-zinc-400 uppercase">Stalk Peak Index</span>
                <div className="text-lg font-black text-rose-500 font-mono mt-1">94%</div>
                <span className="text-[8px] text-zinc-600 font-mono">marcus_ex_0 active</span>
              </div>
              <div className="bg-zinc-950/60 border border-zinc-900 p-3 rounded-2xl">
                <span className="text-[8px] font-mono text-zinc-400 uppercase">Late-Night Lurks</span>
                <div className="text-lg font-black text-red-500 font-mono mt-1">14</div>
                <span className="text-[8px] text-zinc-600 font-mono">visits logged (11PM-4AM)</span>
              </div>
            </div>

            {/* Viewer ranking lists */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">Stalker rankings (intensity scale)</span>
                
                {/* Late Night Mini Toggle */}
                <button
                  type="button"
                  onClick={() => setFilterLateNight(!filterLateNight)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[8px] font-mono transition-all cursor-pointer border ${
                    filterLateNight 
                      ? 'border-red-850 bg-red-950/40 text-red-400 font-bold' 
                      : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Moon className={`w-2.5 h-2.5 ${filterLateNight ? 'animate-pulse text-red-400 fill-red-400' : ''}`} />
                  <span>Late Night (11PM-4AM)</span>
                </button>
              </div>

              <div className="space-y-3">
                {displayedStalkers.length === 0 ? (
                  <div className="text-center py-4 text-zinc-500 font-mono text-[9px] border border-dashed border-zinc-900 rounded-lg">
                    No active late night lurks detected.
                  </div>
                ) : (
                  displayedStalkers.map((item, idx) => {
                    const isLateNight = hasLateNightActivity(item);
                    return (
                      <div key={item.visitorId} className="flex flex-col gap-1.5 border-b border-zinc-900/30 pb-2.5 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-zinc-400">#{idx + 1}</span>
                            <div className={`w-7 h-7 rounded-full overflow-hidden border ${isLateNight ? 'border-rose-500' : getStoryRingStyle(item.username)}`}>
                              <img src={item.avatarUrl} alt={item.username} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-zinc-200">@{item.username}</span>
                                <div className="flex items-center gap-1">
                                  <span className={`text-[8px] ${item.exSignalDetected ? 'text-red-500 font-mono font-bold animate-pulse' : 'text-zinc-600'}`}>
                                    {item.exSignalDetected ? '🥀 EX SIGNAL PEAK' : 'STALKER DETECT'}
                                  </span>
                                  {isLateNight && (
                                    <span className="inline-flex items-center gap-0.5 px-0.5 py-px rounded bg-red-950 text-[7px] font-bold text-rose-450 uppercase tracking-widest text-red-400">
                                      <Moon className="w-2 to-2 fill-current" />
                                      LATE NIGHT
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Interactive percentage badge */}
                          <div className="text-right">
                            <div className={`text-xs font-black text-red-500 font-mono ${
                              item.score >= 50 ? 'animate-pulse text-red-400 font-bold drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]' : ''
                            }`}>
                              {item.score}%
                            </div>
                            <span className="text-[7px] text-zinc-650 text-zinc-600 block">{item.viewCount} visits log</span>
                          </div>
                        </div>

                        {/* Timeline analytics bullet specs */}
                        <div className="bg-black/40 border border-zinc-950 p-2 rounded-lg space-y-1">
                          <span className="text-[8px] font-mono uppercase text-zinc-500 block">Recent silent events log:</span>
                          {item.interactionTimeline.slice(0, 2).map((t, t_idx) => {
                            const isTimeLate = isLateNightTime(t.time);
                            return (
                              <div key={t_idx} className={`flex gap-1.5 items-start text-[8px] font-mono leading-normal ${isTimeLate ? 'text-rose-300' : 'text-zinc-400'}`}>
                                <CornerDownRight className={`w-2.5 h-2.5 ${isTimeLate ? 'text-red-550' : 'text-zinc-600'} shrink-0 mt-0.5`} />
                                <p><span className={`${isTimeLate ? 'text-red-500 font-bold' : 'text-rose-550'} font-bold`}>{t.time}:</span> {t.action}{isTimeLate && ' 🌙'}</p>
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
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 5: CREATOR TOOLS & SETTINGS */}
        {/* ======================================= */}
        {activeTab === 'settings' && (
          <div className="flex-1 flex flex-col overflow-y-auto px-4 py-4 space-y-5">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">Creator Console</span>
              <h3 className="text-sm font-bold text-white mt-0.5">Control & Privacy Settings</h3>
            </div>

            {/* Custom Mood Theme toggles requested */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 space-y-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">Visual Mood Theme Mapping</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'crimson', label: 'Crimson' },
                  { id: 'maroon', label: 'Maroon' },
                  { id: 'cyberpunk', label: 'Cyber' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMoodTheme(t.id)}
                    className={`p-2 rounded-xl text-[10px] font-mono border tracking-wide transition-all cursor-pointer ${
                      moodTheme === t.id 
                        ? 'bg-red-950/40 border-red-600 font-bold text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.15)]' 
                        : 'border-zinc-900 bg-black/40 text-zinc-500'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* GDPR Data Incinerator */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 space-y-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">GDPR Erasure Security</span>
              <p className="text-[10px] text-zinc-550 leading-relaxed font-mono">
                Running "Data Incineration" deletes all your recorded watch durations, coordinate scroll coordinates, and relations multipliers instantly. Direct compliance mechanism.
              </p>
              <button
                type="button"
                onClick={onIncinerateData}
                className="w-full flex items-center justify-center gap-2 bg-red-950/20 hover:bg-red-900 border border-red-900 text-red-500 hover:text-white px-4 py-2.5 rounded-xl text-xs font-mono tracking-wider transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Trigger Data Incineration
              </button>
            </div>

            {/* Verification status tracker */}
            <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">Creator Verification</span>
                <span className="text-[8px] bg-red-950 text-red-500 font-mono px-1.5 py-0.5 rounded border border-red-900/60">ACTIVE</span>
              </div>
              <div className="flex items-center gap-2.5 bg-black/40 p-2.5 border border-zinc-900 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-xs text-white">@you_spectator is Verified</span>
              </div>
            </div>
            
            <div className="text-[9px] text-zinc-600 font-mono flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              <span>Anti-harassment algorithms are running under compliance limits.</span>
            </div>
          </div>
        )}

      </div>

      {/* SMARTPHONE BOTTOM BAR NAV MENUS */}
      <div className="absolute bottom-3 inset-x-0 h-14 bg-zinc-950 border-t border-zinc-900/60 flex items-center justify-around px-2 z-40 text-zinc-500">
        {[
          { id: 'feed', icon: Home, label: 'Feed' },
          { id: 'reels', icon: Play, label: 'Reels' },
          { id: 'search', icon: Search, label: 'Search' },
          { id: 'analytics', icon: BarChart2, label: 'Intel' },
          { id: 'settings', icon: Settings, label: 'Creator' }
        ].map(btn => {
          const Icon = btn.icon;
          const isActive = activeTab === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setActiveTab(btn.id as any)}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer ${isActive ? 'text-red-500 scale-105' : 'hover:text-zinc-200'}`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[7.5px] font-sans font-medium mt-0.5 uppercase tracking-wider">{btn.label}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
}
