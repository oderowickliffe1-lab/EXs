import React, { useState } from 'react';
import { 
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, CheckCircle2, 
  Volume2, Trash2, Plus, Music, Play, AlertCircle, Repeat
} from 'lucide-react';
import { motion } from 'motion/react';
import { FeedPost, StalkerMetric } from '../types';

interface HomeFeedProps {
  feed: FeedPost[];
  stalkers: StalkerMetric[];
  onLikeToggle: (id: string) => void;
  onRepostToggle: (id: string) => void;
  onCommentSubmit: (e: React.FormEvent, postId: string) => void;
  onCommentChange: (postId: string, text: string) => void;
  commentInputs: { [postId: string]: string };
  onActiveStory: (story: any) => void;
  onSimulateRefresh: () => void;
}

export default function InstagramHomeFeed({
  feed,
  stalkers,
  onLikeToggle,
  onRepostToggle,
  onCommentSubmit,
  onCommentChange,
  commentInputs,
  onActiveStory,
  onSimulateRefresh
}: HomeFeedProps) {

  const [activeReactionTip, setActiveReactionTip] = useState<{ [postId: string]: string | null }>({});
  const [repostToast, setRepostToast] = useState<string | null>(null);

  const triggerEmojiSentiment = (postId: string, emoji: string) => {
    setActiveReactionTip(prev => ({ ...prev, [postId]: emoji }));
    setTimeout(() => {
      setActiveReactionTip(prev => ({ ...prev, [postId]: null }));
    }, 1200);
  };

  const handleRepostToggle = (postId: string, username: string, curReposted: boolean) => {
    onRepostToggle(postId);
    
    if (!curReposted) {
      setRepostToast(`Reposted @${username}'s post! Sent to database tracking logs.`);
      setTimeout(() => setRepostToast(null), 3000);
    } else {
      setRepostToast(`Removed @${username}'s repost.`);
      setTimeout(() => setRepostToast(null), 3000);
    }
  };

  // Helper for rendering high-attraction story rings
  const getStoryRingStyle = (username: string) => {
    const isEx = username === 'rose_toxic' || username === 'marcus_ex_0' || username.toLowerCase().includes('ex');
    const isStalker = stalkers.some(s => s.username === username && s.score > 40);
    
    if (isEx) {
      return 'p-[2px] bg-gradient-to-tr from-red-600 via-rose-500 to-red-950 rounded-full scale-[1.02]';
    }
    if (isStalker) {
      return 'p-[2px] bg-gradient-to-tr from-zinc-800 via-red-900 to-black rounded-full';
    }
    return 'p-[1.5px] bg-zinc-800 rounded-full opacity-60';
  };

  return (
    <div className="w-full max-w-[470px] mx-auto py-6 select-none text-white space-y-6">
      
      {/* Repost Telemetry Toast Alert */}
      {repostToast && (
        <div className="bg-zinc-950 border border-emerald-900/50 p-3 rounded-lg flex items-center gap-2 font-mono shadow-xl animate-fade-in relative transition-all">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="text-[10px] text-zinc-200">
            {repostToast}
          </span>
        </div>
      )}
      
      {/* 1. STORIES CAROUSEL BUBBLES */}
      <div className="bg-black border border-zinc-900/60 rounded-xl px-4 py-4 flex gap-4 overflow-x-auto select-none shrink-0 no-scrollbar">
        {/* Your story bubble */}
        <div className="flex flex-col items-center shrink-0 cursor-pointer">
          <div className="w-14 h-14 rounded-full bg-zinc-950 border border-zinc-900 flex items-center justify-center text-zinc-600 hover:text-white relative">
            <Plus className="w-5 h-5" />
            <div className="absolute bottom-0 right-0 bg-red-600 rounded-full p-0.5 border-2 border-black">
              <Plus className="w-2.5 h-2.5 text-white stroke-[3px]" />
            </div>
          </div>
          <span className="text-[10px] text-zinc-500 font-sans mt-1.5 font-semibold text-center w-[56px] truncate">
            Your Story
          </span>
        </div>

        {/* Watcher Stories bubbles */}
        {stalkers.map((s_user) => (
          <div 
            key={s_user.visitorId} 
            className="flex flex-col items-center shrink-0 cursor-pointer group"
            onClick={() => onActiveStory(s_user)}
          >
            <div className={getStoryRingStyle(s_user.username)}>
              <div className="w-[52px] h-[52px] rounded-full overflow-hidden p-0.5 bg-black">
                <img 
                  src={s_user.avatarUrl} 
                  alt={s_user.username} 
                  className="w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform" 
                />
              </div>
            </div>
            <span className="text-[10px] text-zinc-400 font-sans mt-1.5 text-center w-[58px] truncate">
              {s_user.username}
            </span>
          </div>
        ))}
      </div>

      {/* 2. FEED POSTS CORE LISTING */}
      <div className="space-y-6">
        {feed.map((post) => {
          const isLiked = post.liked ?? false;
          const displayReaction = activeReactionTip[post.id];

          return (
            <article 
              key={post.id} 
              className="bg-black border border-zinc-900 rounded-lg flex flex-col overflow-hidden relative"
            >
              
              {/* Header: User Profile details, confidence rating */}
              <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-900/30">
                <div className="flex items-center gap-3">
                  <div className={getStoryRingStyle(post.username)}>
                    <div className="w-8 h-8 rounded-full overflow-hidden p-[1px] bg-black">
                      <img 
                        src={post.avatarUrl} 
                        alt={post.username} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white hover:underline cursor-pointer block leading-tight">
                        {post.username}
                      </span>
                      {post.userId === 'user_1' && <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 fill-black" />}
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono block">
                      Ex-Signal Relevance: <span className="text-red-500 font-bold">{post.exSignalScore}%</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-mono bg-red-950/50 text-red-400 border border-red-900/40 px-2 py-1 rounded-sm">
                    Lurk Score: {post.stalkIntensityRating}%
                  </span>
                  <button className="text-zinc-500 hover:text-white cursor-pointer p-1">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Aspect Ratio Box Wrapper for Content Media */}
              <div className="relative w-full aspect-square bg-[#0c0c0c] flex items-center justify-center border-y border-zinc-950">
                {post.mediaType === 'image' ? (
                  <img src={post.mediaUrl} alt="Visual item" className="w-full h-full object-cover select-none" />
                ) : post.mediaType === 'video' ? (
                  <div className="absolute inset-0">
                    <video src={post.mediaUrl} loop autoPlay muted playsInline className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 bg-black/60 p-1 px-2 text-[9px] font-mono text-zinc-400 rounded">
                      REEL FORMAT
                    </div>
                  </div>
                ) : (
                  <div className="p-8 w-full flex flex-col gap-3 justify-center items-center">
                    <div className="p-3.5 bg-red-950/20 border border-red-900/30 rounded-full text-red-500 animate-pulse">
                      <Volume2 className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono text-zinc-300 uppercase tracking-widest">
                      AUDIO MEMO SECURED
                    </span>
                    <div className="flex items-end gap-1 h-14 pt-4 justify-center w-48">
                      {(post.audioWaves || [10, 20, 30, 42, 12, 45, 60, 20, 10, 30, 45, 12]).map((h, idx) => (
                        <div 
                          key={idx} 
                          className="w-1 bg-red-600 rounded-full animate-pulse flex-1" 
                          style={{ height: `${h / 2.2}px`, animationDelay: `${idx * 80}ms` }} 
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Micro-Reaction pop-up overlays */}
                {displayReaction && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-25 animate-fade-in">
                    <span className="text-5xl animate-bounce">{displayReaction}</span>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-white mt-2">
                      Telemetry Reaction Dispatched
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons shelf */}
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => onLikeToggle(post.id)}
                    className="p-1 hover:scale-110 active:scale-95 transition-transform text-white cursor-pointer"
                  >
                    <Heart className={`w-6 h-6 ${isLiked ? 'text-red-500 fill-red-500' : 'hover:text-zinc-400'}`} />
                  </button>
                  <button className="p-1 hover:scale-110 text-white cursor-pointer">
                    <MessageCircle className="w-6 h-6 hover:text-zinc-400" />
                  </button>

                  {/* Refined Repost Button */}
                  <button 
                    onClick={() => handleRepostToggle(post.id, post.username, !!post.reposted)}
                    className={`p-1 hover:scale-110 active:scale-95 transition-transform cursor-pointer relative ${
                      post.reposted ? 'text-emerald-500' : 'text-white hover:text-zinc-400'
                    }`}
                    title="Repost this interaction match log"
                  >
                    <Repeat className={`w-[22px] h-[22px] ${post.reposted ? 'stroke-[2.5px] scale-105' : ''}`} />
                    {post.reposted && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    )}
                  </button>
                  
                  {/* Emoji Quick reactions directly in feed - Highly custom psychological rating */}
                  <div className="flex items-center gap-1.5 ml-1 bg-zinc-950 border border-zinc-900 px-2 py-1 rounded-full text-xs">
                    {[
                      { emoji: '🥀', desc: 'toxic nostalgia' },
                      { emoji: '🖤', desc: 'ex interest' },
                      { emoji: '🔥', desc: 'impulsive text vibe' }
                    ].map((rx, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => triggerEmojiSentiment(post.id, rx.emoji)}
                        className="hover:scale-125 transition-transform cursor-pointer"
                        title={rx.desc}
                      >
                        {rx.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <button className="p-1 text-white hover:text-zinc-400 cursor-pointer">
                  <Bookmark className="w-6 h-6" />
                </button>
              </div>

              {/* Likes Text Details */}
              <div className="px-4 font-sans text-xs text-zinc-100 font-bold block mb-1">
                {post.likesCount.toLocaleString()} likes
              </div>

              {/* Caption & Comments Grid */}
              <div className="px-4 pb-2 space-y-1.5 text-xs">
                <div>
                  <span className="font-bold text-white hover:underline cursor-pointer mr-2 select-text">
                    {post.username}
                  </span>
                  <span className="text-zinc-300 font-normal leading-relaxed select-text font-sans">
                    {post.caption}
                  </span>
                </div>

                {/* Comments List render */}
                {post.comments && post.comments.length > 0 && (
                  <div className="space-y-1 bg-zinc-950/30 p-2 rounded border border-zinc-950">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="text-xs py-0.5 leading-normal select-text font-sans">
                        <span className="font-bold text-zinc-400 mr-2 hover:underline cursor-pointer font-mono">
                          @{comment.username}
                        </span>
                        <span className="text-zinc-300 leading-normal">{comment.text}</span>
                        {comment.exIndicator && (
                          <span className="ml-1.5 text-[8px] font-mono tracking-tighter bg-red-950 text-red-500 border border-red-900/60 px-1 py-0.5 rounded uppercase animate-pulse inline-block">
                            EX DETECTED
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Date display stamp */}
                <span className="font-mono text-[9px] text-zinc-650 block uppercase tracking-wider uppercase mt-1">
                  {post.date}
                </span>
              </div>

              {/* Bottom instant comment injection tray */}
              <div className="border-t border-zinc-900/40 py-1.5 px-4 bg-zinc-950/40">
                <form 
                  onSubmit={(e) => onCommentSubmit(e, post.id)} 
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <input
                    type="text"
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => onCommentChange(post.id, e.target.value)}
                    placeholder="Inject comment log..."
                    className="flex-1 bg-transparent text-white border-0 py-1 focus:outline-none focus:ring-0 placeholder:text-zinc-600 text-xs font-mono"
                  />
                  <button 
                    type="submit" 
                    disabled={!(commentInputs[post.id] || '').trim()}
                    className="font-bold text-red-500 hover:text-red-400 disabled:opacity-40 cursor-pointer text-xs"
                  >
                    Post
                  </button>
                </form>
              </div>

            </article>
          );
        })}
      </div>

    </div>
  );
}
