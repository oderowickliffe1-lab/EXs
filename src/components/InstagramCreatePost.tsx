import React, { useState } from 'react';
import { PlusSquare, Image, Send, ArrowLeft, RefreshCw, X, Sparkles, Check } from 'lucide-react';
import { FeedPost } from '../types';

interface CreatePostProps {
  onClose: () => void;
  onPostCreated: (newPost: FeedPost) => void;
  exName?: string;
}

export default function InstagramCreatePost({ onClose, onPostCreated, exName = 'marcus_ex_0' }: CreatePostProps) {
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600');
  const [posting, setPosting] = useState(false);
  const [exRelevance, setExRelevance] = useState(85);

  // Deep Quotes Suggestion Engine
  const [showQuoteMatrix, setShowQuoteMatrix] = useState(false);
  const [tempPostHolder, setTempPostHolder] = useState<FeedPost | null>(null);

  const filterQuotes = [
    `"The silence between two nodes is louder than any packet sent. Emotional echoes of @${exName} still trapped in local storage."`,
    `"Absence makes the heart grow fonder, but our late-night telemetry logs only show extreme latency: @${exName} query active."`,
    `"Running background diagnostics on old memory arrays. Data looks pristine, yet relational integrity check still fails."`,
    `"Strangers again, yet our emotional daemons continue to watch your status ring like a glowing beacon in the dark server room."`,
    `"Under the glass glare, we are both just spectators monitoring each other's live signals drift away into the void."`
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;

    // Build the pending post structure
    const newPost: FeedPost = {
      id: 'post_local_' + Date.now(),
      userId: 'you_spectator',
      username: 'you_spectator',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      mediaType: 'image',
      mediaUrl: imageUrl,
      caption: caption,
      likesCount: 0,
      commentsCount: 0,
      comments: [],
      date: 'Just now',
      liked: false,
      exSignalScore: exRelevance,
      stalkIntensityRating: Math.floor(Math.random() * 25) + 5,
      interestHeatmapValue: 5
    };

    setTempPostHolder(newPost);
    setShowQuoteMatrix(true);
  };

  const finalizePublishWithQuote = async (selectedQuote: string | null) => {
    if (!tempPostHolder) return;

    setPosting(true);
    let finalCaption = tempPostHolder.caption;
    if (selectedQuote) {
      finalCaption = `${tempPostHolder.caption}\n\n🍀 [Algorithm Quote of the Day]:\n${selectedQuote}`;
    }

    const finalPost: FeedPost = {
      ...tempPostHolder,
      caption: finalCaption,
      // If a quote was selected, boost the ex relevancy score and stalk index because of high emotional resonance!
      exSignalScore: selectedQuote ? Math.min(100, tempPostHolder.exSignalScore + 15) : tempPostHolder.exSignalScore,
      stalkIntensityRating: selectedQuote ? Math.min(100, tempPostHolder.stalkIntensityRating + 35) : tempPostHolder.stalkIntensityRating
    };

    // Synthesize comments or dispatch alerts to backend
    try {
      await fetch('/api/feed/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: 'post_2',
          text: `[New Spectator Post Authored: "${tempPostHolder.caption.substring(0, 30)}..."]`,
          username: 'you_spectator'
        })
      });
    } catch {
      // safe fallback
    }

    setTimeout(() => {
      onPostCreated(finalPost);
      setPosting(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none animate-fade-in">
      
      {/* Outer Close anchor */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 cursor-pointer transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Main card box mirroring IG layout */}
      <div className="bg-black border border-zinc-900 rounded-xl max-w-[700px] w-full flex flex-col overflow-hidden text-white h-[485px] shadow-2xl relative shadow-rose-950/20">
        
        {!showQuoteMatrix ? (
          /* SCREEN 1: CONTENT DESIGN STANDARD BUILD */
          <>
            {/* Header bar layout */}
            <div className="px-4 py-3 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/20">
              <button 
                type="button" 
                onClick={onClose}
                className="text-zinc-500 hover:text-white flex items-center gap-1.5 text-xs font-mono"
              >
                <ArrowLeft className="w-4 h-4" />
                Cancel
              </button>
              
              <span className="text-sm font-bold tracking-tight">Create New Tracking Post</span>
              
              <button 
                type="button" 
                onClick={handleSubmit}
                disabled={!caption.trim()}
                className="text-xs font-bold text-red-500 hover:text-red-400 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                Continue
              </button>
            </div>

            {/* Content Splitting Grid Panels */}
            <div className="flex-1 flex flex-col md:flex-row h-full overflow-y-auto">
              
              {/* Left panel: Media Drag selector mockup */}
              <div className="flex-1 border-r border-zinc-900/60 flex flex-col items-center justify-center p-4 bg-zinc-950/30">
                <div className="max-w-[200px] text-center space-y-4">
                  <div className="p-4 bg-zinc-900/40 rounded-full border border-zinc-800 w-fit mx-auto text-zinc-400">
                    <Image className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-sans font-bold block text-zinc-350">Mockup Visualizer Selected</span>
                    <span className="text-[10px] text-zinc-500 font-mono block mt-1">Provide custom image path or leave default</span>
                  </div>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste direct Image URL..."
                    className="w-full bg-black border border-zinc-900 rounded px-2.5 py-1.5 text-[10px] text-zinc-300 font-mono focus:outline-none focus:border-red-900"
                  />
                </div>
              </div>

              {/* Right panel: Meta caption writing, settings */}
              <form onSubmit={handleSubmit} className="flex-1 p-5 flex flex-col justify-between">
                
                <div className="space-y-4">
                  {/* Profile identify marker */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-zinc-900 to-black border border-zinc-800 flex items-center justify-center text-[10px] font-mono text-red-500 font-bold uppercase">
                      YS
                    </div>
                    <span className="text-xs font-bold text-white">you_spectator</span>
                  </div>

                  {/* Caption field */}
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write caption log... hashtags automatically cataloged as ex-signals."
                    className="w-full h-24 bg-transparent border-0 text-xs text-white focus:outline-none focus:ring-0 placeholder:text-zinc-600 resize-none font-sans"
                  />
                </div>

                {/* Simulated ex weighting rating dial */}
                <div className="space-y-3.5 border-t border-zinc-900/60 pt-4 font-mono text-[10px]">
                  <div className="flex justify-between font-bold">
                    <span className="text-zinc-500">EX-RELEVANCE CONSTANT</span>
                    <span className="text-red-500">{exRelevance}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={exRelevance}
                    onChange={(e) => setExRelevance(Number(e.target.value))}
                    className="w-full accent-red-650 accent-red-600 bg-zinc-900 h-1 rounded cursor-pointer"
                  />
                  <p className="text-[9px] text-zinc-500 leading-normal">
                    Determines immediate ranking placement based on our simulated relation multipliers.
                  </p>
                </div>

              </form>

            </div>
          </>
        ) : (
          /* SCREEN 2: EX'S ALGORITHM QUOTE RECOMMENDATION MATRIX */
          <div className="flex flex-col h-full animate-fade-in p-6 justify-between bg-zinc-950">
            
            <div className="space-y-4 select-text">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-rose-950 border border-rose-900 rounded text-rose-500 animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-rose-500 font-bold uppercase block tracking-wider">Aura Matching Algorithm 2.8</span>
                  <h3 className="text-base font-black text-white">Recommended Deep Quotes suggested for @{exName}</h3>
                </div>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                Our neuro-linguistic daemon recommends appending one of these magnetic, emotionally high-contrast quotes to attract people's attention or trigger target viewer interaction alerts:
              </p>

              {/* Quotes options view */}
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 no-scrollbar select-none">
                {filterQuotes.map((quote, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => finalizePublishWithQuote(quote)}
                    disabled={posting}
                    className="w-full text-left bg-black hover:bg-zinc-900 border border-zinc-900 hover:border-red-950/60 p-3.5 rounded-xl text-xs hover:text-white transition-all cursor-pointer group flex items-start gap-3 select-none"
                  >
                    <div className="p-1 rounded-full bg-zinc-950 group-hover:bg-red-950 border border-zinc-800 text-zinc-500 group-hover:text-red-400 shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                    <span className="font-serif italic text-zinc-300 group-hover:text-white leading-relaxed">
                      {quote}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer controls */}
            <div className="flex items-center justify-between border-t border-zinc-900 pt-4 mt-2">
              <button
                type="button"
                onClick={() => setShowQuoteMatrix(false)}
                disabled={posting}
                className="text-xs text-zinc-500 hover:text-zinc-300 font-mono flex items-center gap-1 cursor-pointer"
              >
                ← Back Edit
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => finalizePublishWithQuote(null)}
                  disabled={posting}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-4 py-2 text-xs rounded-lg font-bold text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Skip Sugestion & Publish
                </button>
                <button
                  type="button"
                  onClick={() => finalizePublishWithQuote(filterQuotes[0])}
                  disabled={posting}
                  className="bg-red-650 bg-red-600 hover:bg-red-500 px-5 py-2 text-xs rounded-lg font-bold text-white tracking-wide transition-all shadow-md shadow-red-900/10 cursor-pointer flex items-center gap-1.5"
                >
                  {posting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  Auto-Boost First Quote
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
