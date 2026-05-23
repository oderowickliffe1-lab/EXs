import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with custom telemetry User-Agent
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Simulated Memory Database
let users = [
  {
    id: 'user_1',
    username: 'rose_toxic',
    displayName: 'Rose Valentine',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    statusRingState: 'EMOTIONAL_PULSE',
    verified: true,
    biography: 'Silent watchers always see the truth. Ex-lover, permanent ghost. 🥀',
    moodTheme: 'crimson',
    relationshipMultiplier: 2.2,
    viewCount: 420
  },
  {
    id: 'user_2',
    username: 'karl_void',
    displayName: 'Karl Ramirez',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    statusRingState: 'ACTIVE_STALKER',
    verified: false,
    biography: 'Looking at things I shouldn’t be looking at. 🖤',
    moodTheme: 'maroon',
    relationshipMultiplier: 1.5,
    viewCount: 185
  },
  {
    id: 'user_3',
    username: 'elena_arch',
    displayName: 'Elena Rostova',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
    statusRingState: 'DEFAULT',
    verified: true,
    biography: 'Architecture, coffee, and late night scrolling. ✨',
    moodTheme: 'cyberpunk',
    relationshipMultiplier: 1.0,
    viewCount: 94
  },
  {
    id: 'user_4',
    username: 'marcus_ex_0',
    displayName: 'Marcus Sterling (Ex-2025)',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    statusRingState: 'EMOTIONAL_PULSE',
    verified: false,
    biography: 'We never really ended, did we?',
    moodTheme: 'crimson',
    relationshipMultiplier: 2.8,
    viewCount: 512
  },
  {
    id: 'user_5',
    username: 'unknown_visitor3',
    displayName: 'Incognito Watcher',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    statusRingState: 'ACTIVE_STALKER',
    verified: false,
    biography: 'Silent spectator of your digital diary.',
    moodTheme: 'classic-dark',
    relationshipMultiplier: 1.9,
    viewCount: 160
  }
];

let stalkers: any[] = [
  {
    visitorId: 'user_4',
    username: 'marcus_ex_0',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    viewCount: 78,
    storyWatches: 45,
    repeatedSearches: 18,
    pauseDurationSeconds: 1450,
    revisitIntervalHours: 1.5,
    interactionTimeline: [
      { time: '02:14 AM', action: 'Paused 180s on "Late Night Thoughts" post' },
      { time: '12:40 AM', action: 'Watched latest Story 3 times' },
      { time: 'Yesterday', action: 'Searched your profile manually' }
    ],
    lastActiveTime: '02:14 AM',
    lateNightVisit: true,
    exSignalDetected: true
  },
  {
    visitorId: 'user_1',
    username: 'rose_toxic',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    viewCount: 59,
    storyWatches: 38,
    repeatedSearches: 14,
    pauseDurationSeconds: 980,
    revisitIntervalHours: 2.1,
    interactionTimeline: [
      { time: '03:45 AM', action: 'Watched latest story instantly (within 10s of post)' },
      { time: '01:10 AM', action: 'Revisited grid after 3 hours of inactivity' }
    ],
    lastActiveTime: '03:45 AM',
    lateNightVisit: true,
    exSignalDetected: true
  },
  {
    visitorId: 'user_2',
    username: 'karl_void',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    viewCount: 32,
    storyWatches: 19,
    repeatedSearches: 5,
    pauseDurationSeconds: 320,
    revisitIntervalHours: 4.5,
    interactionTimeline: [
      { time: '11:22 PM', action: 'Liked and immediately unliked a post from 34 weeks ago' },
      { time: '07:15 PM', action: 'Viewed profile via suggested list' }
    ],
    lastActiveTime: '11:22 PM',
    lateNightVisit: true,
    exSignalDetected: false
  },
  {
    visitorId: 'user_5',
    username: 'unknown_visitor3',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    viewCount: 22,
    storyWatches: 12,
    repeatedSearches: 9,
    pauseDurationSeconds: 280,
    revisitIntervalHours: 6.0,
    interactionTimeline: [
      { time: '10:05 AM', action: 'Viewed latest video post' },
      { time: 'Yesterday', action: 'Searched username from contacts' }
    ],
    lastActiveTime: '10:05 AM',
    lateNightVisit: false,
    exSignalDetected: false
  }
];

let feedPosts = [
  {
    id: 'post_1',
    userId: 'user_1',
    username: 'rose_toxic',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    mediaType: 'image' as const,
    mediaUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=600',
    caption: '“Some chapters are meant to be reread, but never changed.” Remembering the crimson sunsets. 🥀 #emotionalvulnerability',
    likesCount: 148,
    commentsCount: 3,
    date: '2 hours ago',
    liked: false,
    comments: [
      { id: 'c1', username: 'karl_void', text: 'This feels incredibly heavy.', timestamp: '1h ago' },
      { id: 'c2', username: 'rose_toxic', text: 'It is meant to be.', timestamp: '45m ago' }
    ]
  },
  {
    id: 'post_2',
    userId: 'user_4',
    username: 'marcus_ex_0',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    mediaType: 'video' as const,
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-window-glass-12349-large.mp4',
    caption: 'Late night downpours make the silence louder. Audio logs attached.',
    likesCount: 312,
    commentsCount: 5,
    date: '4 hours ago',
    liked: true,
    comments: [
      { id: 'c3', username: 'rose_toxic', text: 'I heard the audio. Emotional signal is peaking.', timestamp: '3h ago', exIndicator: true }
    ]
  },
  {
    id: 'post_3',
    userId: 'user_2',
    username: 'karl_void',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    mediaType: 'audio' as const,
    mediaUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy_loud.ogg',
    caption: 'Synthesized cyber heartbeat loop. Listen with headphones. 🎧🖤',
    likesCount: 45,
    commentsCount: 1,
    audioDuration: '0:34',
    audioWaves: [12, 18, 45, 54, 23, 76, 92, 11, 43, 62, 85, 30, 20, 64, 88, 12, 53, 90, 42, 21],
    date: '1 day ago',
    liked: false,
    comments: []
  }
];

let globalSystemParams = {
  obsessionWeight: 4.5,
  pauseDurationWeight: 0.18,
  revisitSparsityWeight: 8.0,
  exFactorWeight: 45.0
};

// Algorithm helper
function calculateMetricsForStalker(stalker: any, params: any) {
  // stalkIntensityRating = (viewCount * 2) + (storyWatches * 3) + (repeatedSearches * obsessionWeight) + (pauseDurationSeconds * pauseDurationWeight)
  // revisit penalty subtraction is low, let's treat interval: smaller interval = more obsessive
  const intervalBonus = stalker.revisitIntervalHours < 3 ? (12 / (stalker.revisitIntervalHours || 1)) : 1;
  const rating = (stalker.viewCount * 1.5) + 
                 (stalker.storyWatches * 2.5) + 
                 (stalker.repeatedSearches * params.obsessionWeight) + 
                 (stalker.pauseDurationSeconds * params.obsessionWeight * 0.05) + 
                 intervalBonus;
  
  const stalkIntensityRating = Math.round(Math.min(100, Math.max(0, rating)));
  const exSignalScore = Math.round(Math.min(100, stalkIntensityRating + (stalker.exSignalDetected ? params.exFactorWeight : 0)));
  const interestHeatmapValue = Math.round(Math.min(100, (stalkIntensityRating * 0.6) + (stalker.storyWatches * 1.2)));

  return {
    ...stalker,
    score: stalkIntensityRating,
    exSignalScore,
    interestHeatmapValue
  };
}

// REST APIs
app.get('/api/users', (req, res) => {
  res.json(users);
});

app.get('/api/stalkers', (req, res) => {
  // dynamically calculate scores based on current system parameters
  const resolved = stalkers.map(s => calculateMetricsForStalker(s, globalSystemParams));
  // Sort descending by score
  resolved.sort((a, b) => b.score - a.score);
  // assign ranks
  resolved.forEach((item, index) => {
    item.rank = index + 1;
  });
  res.json(resolved);
});

app.get('/api/feed', (req, res) => {
  // Sort and inject stalker metrics into feed based on "Discovery & Feed Algorithm"
  // Priority: exSignalScore, stalk intensity, repeat checks
  const resolvedStalkers = stalkers.map(s => calculateMetricsForStalker(s, globalSystemParams));
  
  const feed = feedPosts.map(post => {
    const matchingStalker = resolvedStalkers.find(s => s.username === post.username);
    const stalkIntensityRating = matchingStalker ? matchingStalker.score : 8;
    const exSignalScore = matchingStalker ? matchingStalker.exSignalScore : (post.userId === 'user_1' ? 74 : 12);
    const interestHeatmapValue = matchingStalker ? matchingStalker.interestHeatmapValue : 15;

    return {
      ...post,
      stalkIntensityRating,
      exSignalScore,
      interestHeatmapValue
    };
  });

  // Sort feed: priority to higher exSignalScore
  feed.sort((a, b) => b.exSignalScore - a.exSignalScore);
  res.json(feed);
});

app.post('/api/feed/like', (req, res) => {
  const { id } = req.body;
  const post = feedPosts.find(p => p.id === id);
  if (post) {
    post.liked = !post.liked;
    post.likesCount += post.liked ? 1 : -1;
    res.json({ success: true, liked: post.liked, likesCount: post.likesCount });
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

app.post('/api/feed/comment', (req, res) => {
  const { postId, text, username } = req.body;
  const post = feedPosts.find(p => p.id === postId);
  if (post) {
    const newComment = {
      id: 'c_' + Date.now(),
      username: username || 'anonymous_heart',
      text,
      timestamp: 'Just now',
      exIndicator: text.toLowerCase().includes('ex') || text.toLowerCase().includes('miss') || text.toLowerCase().includes('remember')
    };
    post.comments.push(newComment);
    post.commentsCount = post.comments.length;
    res.json({ success: true, comment: newComment });
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

app.get('/api/parameters', (req, res) => {
  res.json(globalSystemParams);
});

app.post('/api/parameters', (req, res) => {
  const { obsessionWeight, pauseDurationWeight, revisitSparsityWeight, exFactorWeight } = req.body;
  globalSystemParams = {
    obsessionWeight: Number(obsessionWeight ?? globalSystemParams.obsessionWeight),
    pauseDurationWeight: Number(pauseDurationWeight ?? globalSystemParams.pauseDurationWeight),
    revisitSparsityWeight: Number(revisitSparsityWeight ?? globalSystemParams.revisitSparsityWeight),
    exFactorWeight: Number(exFactorWeight ?? globalSystemParams.exFactorWeight)
  };
  res.json({ success: true, parameters: globalSystemParams });
});

// Trigger dynamic simulator to generate more stalking / viewing metrics on the fly!
app.post('/api/simulate-stalk', (req, res) => {
  const { username, actionType } = req.body;
  const stalkerIndex = stalkers.findIndex(s => s.username === username);
  
  if (stalkerIndex !== -1) {
    const stalker = stalkers[stalkerIndex];
    if (actionType === 'profile_view') {
      stalker.viewCount += 4;
      stalker.pauseDurationSeconds += 120;
      stalker.interactionTimeline.unshift({
        time: 'Just now',
        action: 'Obsessively revisited your profile (4 visits logged)'
      });
    } else if (actionType === 'story_watch') {
      stalker.storyWatches += 3;
      stalker.interactionTimeline.unshift({
        time: 'Just now',
        action: 'Re-watched latest story loops (late night watch simulated)'
      });
    } else if (actionType === 'search') {
      stalker.repeatedSearches += 2;
      stalker.interactionTimeline.unshift({
        time: 'Just now',
        action: 'Searched your handle in core emotional catalog'
      });
    }
    res.json({ success: true, stalker: calculateMetricsForStalker(stalker, globalSystemParams) });
  } else {
    // Add new user to stalklist
    const newUser = {
      visitorId: 'user_new',
      username: username || 'secret_watcher',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      viewCount: 15,
      storyWatches: 8,
      repeatedSearches: 4,
      pauseDurationSeconds: 400,
      revisitIntervalHours: 1.2,
      interactionTimeline: [{ time: 'Just now', action: 'Initiated stalking sequence' }],
      lastActiveTime: 'Just now',
      lateNightVisit: true,
      exSignalDetected: true
    };
    stalkers.push(newUser);
    res.json({ success: true, stalker: calculateMetricsForStalker(newUser, globalSystemParams) });
  }
});

// Server-side AI Emotional Insights Route (with direct safe Gemini call!)
app.post('/api/emotional-insights', async (req, res) => {
  if (!ai) {
    return res.status(200).json({
      insights: `[AI SIMULATION MODE - No API Key Found] Marcus Sterling (Ex-2025) has hovered over your profile with a Stalk Intensity score of 92%. Our algorithm detects an active latching pattern during late night hours. Recommended course of action is maintaining emotional distance or initiating a Mood Lock to dampen signals.`
    });
  }

  const { stalkList, parameters } = req.body;

  try {
    const formattedStalkList = JSON.stringify(stalkList || stalkers, null, 2);

    const prompt = `You are the emotionally intelligent core AI of "EX's" (the dark luxurious cyber social media app).
Analyze this digital relationship/stalking log database:
${formattedStalkList}

Using these stalker detection algorithm parameters:
- Obsessive search multiplier: ${parameters?.obsessionWeight ?? 4.5}
- Ex factor impact bump: ${parameters?.exFactorWeight ?? 45.0}

Generate an emotionally razor-sharp, cyber-aesthetic analysis report for the user. Include:
1. **Top Suspicion Analysis**: Identify who is stalking them with highest psychological intensity, when their active peak is, and why (romantic attachment, ex curiosity, latent interest).
2. **Ex Signal Warnings**: Identify which exes or former romantic partners are trying to reconnect silently or lurk deeply.
3. **Actionable Emotional Safeguards**: Direct advice on keeping they emotional peace (e.g. initiating a "Breathing Lockdown", activating "Maroon Ring Noise Protection" or accepting the "Midnight Encounter").

Keep the tone highly cinematic, dark-room luxurious, sophisticated, deeply understanding, and emotionally sharp. Limit response to around 300 words. Refrain from listing JSON. Output structured Markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ insights: response.text });
  } catch (error: any) {
    console.error('Gemini insights compilation failed:', error);
    res.status(500).json({ error: 'Failed to compile emotional AI report: ' + error.message });
  }
});

// Configure Vite integration or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EX’s Backend Server running at http://localhost:${PORT}`);
  });
}

startServer();
