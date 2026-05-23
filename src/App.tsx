import React, { useState, useEffect } from 'react';
import { RefreshCw, Camera, ShieldAlert, CheckCircle, X, LogOut } from 'lucide-react';
import Onboarding from './components/Onboarding';
import InstagramWebSidebar from './components/InstagramWebSidebar';
import InstagramRightSidebar from './components/InstagramRightSidebar';
import InstagramHomeFeed from './components/InstagramHomeFeed';
import InstagramReels from './components/InstagramReels';
import InstagramTelemetryDMs from './components/InstagramTelemetryDMs';
import InstagramInsights from './components/InstagramInsights';
import InstagramProfile from './components/InstagramProfile';
import InstagramCreatePost from './components/InstagramCreatePost';
import InstagramLive from './components/InstagramLive';
import LaughShower from './components/LaughShower';
import { OnboardingAnswers, StalkerMetric, FeedPost } from './types';
import { db, auth, OperationType, handleFirestoreError } from './lib/firebase';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

export default function App() {
  // Authentication Stages
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Onboarding Stage
  const [answers, setAnswers] = useState<OnboardingAnswers | null>(null);
  
  // Navigation Tabs: 'feed' | 'search' | 'explore' | 'reels' | 'messages' | 'insights' | 'settings' | 'profile'
  const [activeTab, setActiveTab] = useState<string>('feed');
  const [activeProfileTab, setActiveProfileTab] = useState<'posts' | 'reels' | 'saved' | 'reposts'>('posts');
  
  // Search Simulation Query Stater
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedUser, setSearchedUser] = useState<StalkerMetric | null>(null);
  const [simulatedActionsCount, setSimulatedActionsCount] = useState(0);

  // States loaded from Firestore database
  const [stalkers, setStalkers] = useState<StalkerMetric[]>([]);
  const [feed, setFeed] = useState<FeedPost[]>([]);
  const [parameters, setParameters] = useState({
    obsessionWeight: 4.5,
    pauseDurationWeight: 0.18,
    revisitSparsityWeight: 8.0,
    exFactorWeight: 45.0
  });

  const [loading, setLoading] = useState(true);
  const [syncCount, setSyncCount] = useState(0);

  // Modals
  const [showCreateMockPost, setShowCreateMockPost] = useState(false);
  const [activeStory, setActiveStory] = useState<any>(null);

  // Custom Toast and Erasure Confirmation States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [showErasureConfirm, setShowErasureConfirm] = useState(false);

  // Follow states, laughing trigger, and account suspension flag
  const [followedUsers, setFollowedUsers] = useState<string[]>(['marcus_ex_0']);
  const [pendingRequests, setPendingRequests] = useState<string[]>(['rose_toxic']);
  const [laughShowerTrigger, setLaughShowerTrigger] = useState<number>(0);
  const [isSuspended, setIsSuspended] = useState<boolean>(false);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Local comments state
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // Monitor Authentication channel & load workspace config
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Check if onboarding config is already saved
          const configRef = doc(db, `users/${user.uid}/onboarding/config`);
          const configSnap = await getDoc(configRef);
          if (configSnap.exists()) {
            const data = configSnap.data() as OnboardingAnswers;
            setAnswers(data);
            setParameters({
              obsessionWeight: 4.5,
              pauseDurationWeight: 0.18,
              revisitSparsityWeight: 8.0,
              exFactorWeight: Number(data.intensityRange || 45)
            });
            await seedAndSyncUserWorkspace(user, data);
          } else {
            setAnswers(null);
          }
        } catch (err) {
          console.error("Failed loading onboarding state:", err);
        } finally {
          setLoadingAuth(false);
        }
      } else {
        setCurrentUser(null);
        setAnswers(null);
        setLoadingAuth(false);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, [syncCount]);

  // Seeding default arrays to Firestore on first login
  const seedAndSyncUserWorkspace = async (u: User, ans: OnboardingAnswers) => {
    try {
      // 1. User Profile Setup (create or load)
      const profileRef = doc(db, 'users', u.uid);
      const profileSnap = await getDoc(profileRef);
      if (!profileSnap.exists()) {
        await setDoc(profileRef, {
          id: u.uid,
          username: u.email?.split('@')[0] || 'anonymous',
          displayName: u.displayName || 'Anonymous Spectator',
          avatarUrl: u.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
          statusRingState: 'DEFAULT',
          verified: true,
          biography: `Silent watcher. Active Google Authenticated session. Monitoring @${ans.exName}.`,
          moodTheme: ans.exMoodMapping || 'crimson',
          relationshipMultiplier: ans.intensityRange ? Number((ans.intensityRange / 50).toFixed(1)) : 1.5,
          viewCount: 0,
          followersCount: 2420
        });
      }

      // 2. Check and Seed Stalkers if empty
      const stalkersCollRef = collection(db, `users/${u.uid}/stalkers`);
      const stalkersSnap = await getDocs(stalkersCollRef);
      if (stalkersSnap.empty) {
        const res = await fetch('/api/stalkers');
        const defaultStalkers = await res.json();
        for (const item of defaultStalkers) {
          const clearId = item.visitorId.replace(/[^a-zA-Z0-9_-]/g, '') || 'visitor';
          await setDoc(doc(db, `users/${u.uid}/stalkers`, clearId), item);
        }
      }

      // 3. Check and Seed Feed Posts if empty
      const feedCollRef = collection(db, `users/${u.uid}/feed`);
      const feedSnap = await getDocs(feedCollRef);
      if (feedSnap.empty) {
        const res = await fetch('/api/feed');
        const defaultFeed = await res.json();
        for (const item of defaultFeed) {
          const clearId = item.id.replace(/[^a-zA-Z0-9_-]/g, '') || 'post';
          await setDoc(doc(db, `users/${u.uid}/feed`, clearId), item);
        }
      }
    } catch (error) {
      console.error("Error seeding workspace:", error);
    } finally {
      setLoading(false);
    }
  };

  // Live real-time sync with user's Firestore collection
  useEffect(() => {
    if (!currentUser || !answers) return;

    // Listen to stalkers collection
    const unmountedStalkers = onSnapshot(
      collection(db, `users/${currentUser.uid}/stalkers`),
      (snapshot) => {
        const list: StalkerMetric[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as StalkerMetric);
        });
        // Sort descending by score
        list.sort((a, b) => b.score - a.score);
        list.forEach((item, index) => {
          item.rank = index + 1;
        });
        setStalkers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${currentUser.uid}/stalkers`);
      }
    );

    // Listen to feed collection
    const unmountedFeed = onSnapshot(
      collection(db, `users/${currentUser.uid}/feed`),
      (snapshot) => {
        const list: FeedPost[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as FeedPost);
        });
        // Sort descending by exSignalScore priority
        list.sort((a, b) => (b.exSignalScore || 0) - (a.exSignalScore || 0));
        setFeed(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${currentUser.uid}/feed`);
      }
    );

    // Listen to active user profile
    const unmountedProfile = onSnapshot(
      doc(db, 'users', currentUser.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setCurrentUserProfile(snapshot.data());
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
      }
    );

    return () => {
      unmountedStalkers();
      unmountedFeed();
      unmountedProfile();
    };
  }, [currentUser, answers]);

  // Handle GDPR data incinerator sequence
  const triggerErasureSequence = () => {
    setShowErasureConfirm(true);
  };

  const handleIncinerateData = async () => {
    if (!currentUser) return;
    setShowErasureConfirm(false);

    try {
      setLoading(true);
      // Delete onboarding config
      await deleteDoc(doc(db, `users/${currentUser.uid}/onboarding/config`));
      await deleteDoc(doc(db, 'users', currentUser.uid));
      
      // Delete subcollections document by document
      for (const st of stalkers) {
        await deleteDoc(doc(db, `users/${currentUser.uid}/stalkers`, st.visitorId));
      }
      for (const post of feed) {
        await deleteDoc(doc(db, `users/${currentUser.uid}/feed`, post.id));
      }

      await signOut(auth);
      showToast("DATA ERASURE SUCCESSFUL: Under GDPR requirements, your complete secure Firestore cluster is scrubbed and session has been closed.");
      setAnswers(null);
      setCurrentUser(null);
    } catch (error) {
      console.error("GDPR Incineration sequence failed:", error);
      showToast("Incineration failed: " + (error instanceof Error ? error.message : String(error)), "error");
    } finally {
      setLoading(false);
    }
  };

  // Feed Actions
  const handleLikeToggle = async (postId: string) => {
    if (!currentUser) return;
    const p = feed.find(x => x.id === postId);
    if (!p) return;

    const newLiked = !p.liked;
    const newLikesCount = p.likesCount + (newLiked ? 1 : -1);

    try {
      await updateDoc(doc(db, `users/${currentUser.uid}/feed`, postId), {
        liked: newLiked,
        likesCount: newLikesCount
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/feed/${postId}`);
    }
  };

  const handleRepostToggle = async (postId: string) => {
    if (!currentUser) return;
    const p = feed.find(x => x.id === postId);
    if (!p) return;

    const newReposted = !p.reposted;
    const currentCount = p.repostCount || 0;
    const newRepostCount = Math.max(0, currentCount + (newReposted ? 1 : -1));

    try {
      await updateDoc(doc(db, `users/${currentUser.uid}/feed`, postId), {
        reposted: newReposted,
        repostCount: newRepostCount
      });
      showToast(newReposted ? "Post reposted successfully to your tracking log!" : "Removed from your tracking logs.", "success");
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/feed/${postId}`);
    }
  };

  const handleReelRepostToggle = async (reelId: string, currentCount: number) => {
    if (!currentUser) return;
    const repostedReels = currentUserProfile?.repostedReels || {};
    const isCurrentlyReposted = !!repostedReels[reelId]?.reposted;
    const newReposted = !isCurrentlyReposted;
    const newCount = Math.max(0, currentCount + (newReposted ? 1 : -1));

    try {
      const profileRef = doc(db, 'users', currentUser.uid);
      await updateDoc(profileRef, {
        [`repostedReels.${reelId}`]: {
          reposted: newReposted,
          count: newCount
        }
      });
      
      setCurrentUserProfile((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          repostedReels: {
            ...(prev.repostedReels || {}),
            [reelId]: { reposted: newReposted, count: newCount }
          }
        };
      });

      showToast(newReposted ? "Reel reposted to your shared tracking logs!" : "Removed reel from tracking logs.", "success");
    } catch (err) {
      console.error("Failed to update reel repost in Firestore profile:", err);
      showToast("Could not update repost in your tracking logs", "error");
    }
  };

  const handleCommentChange = (postId: string, text: string) => {
    setCommentInputs(prev => ({ ...prev, [postId]: text }));
  };

  const handleCommentSubmit = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!currentUser) return;
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    const p = feed.find(x => x.id === postId);
    if (!p) return;

    const newComment = {
      id: 'c_local_' + Date.now(),
      username: currentUserProfile?.username || currentUser?.email?.split('@')[0] || 'anonymous_heart',
      text,
      timestamp: 'Just now',
      exIndicator: text.toLowerCase().includes('ex') || text.toLowerCase().includes('miss') || text.toLowerCase().includes('remember')
    };

    const updatedComments = [newComment, ...(p.comments || [])];

    try {
      await updateDoc(doc(db, `users/${currentUser.uid}/feed`, postId), {
        comments: updatedComments,
        commentsCount: updatedComments.length
      });
      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/feed/${postId}`);
    }
  };

  // Simulate active stalker events on any specific target user
  const handleSimulateStalkAction = async (targetUser: string, actionType: 'profile_view' | 'story_watch' | 'search') => {
    if (!currentUser) return;
    const stalker = stalkers.find(s => s.username === targetUser);
    if (!stalker) return;

    let viewCount = stalker.viewCount;
    let storyWatches = stalker.storyWatches;
    let repeatedSearches = stalker.repeatedSearches;
    let pauseDurationSeconds = stalker.pauseDurationSeconds;
    let lastAction = '';

    if (actionType === 'profile_view') {
      viewCount += 4;
      pauseDurationSeconds += 120;
      lastAction = 'Obsessively revisited your profile (4 visits logged)';
    } else if (actionType === 'story_watch') {
      storyWatches += 3;
      lastAction = 'Re-watched latest story loops (late night watch simulated)';
    } else if (actionType === 'search') {
      repeatedSearches += 2;
      lastAction = 'Searched your handle in core emotional catalog';
    }

    const intervalBonus = stalker.revisitIntervalHours < 3 ? (12 / (stalker.revisitIntervalHours || 1)) : 1;
    const rating = (viewCount * 1.5) + 
                   (storyWatches * 2.5) + 
                   (repeatedSearches * parameters.obsessionWeight) + 
                   (pauseDurationSeconds * parameters.obsessionWeight * 0.05) + 
                   intervalBonus;
    
    const score = Math.round(Math.min(100, Math.max(0, rating)));
    const exSignalScore = Math.round(Math.min(100, score + (stalker.exSignalDetected ? parameters.exFactorWeight : 0)));
    const interestHeatmapValue = Math.round(Math.min(100, (score * 0.6) + (storyWatches * 1.2)));

    const updatedTimeline = [
      { time: 'Just now', action: lastAction },
      ...(stalker.interactionTimeline || [])
    ].slice(0, 5);

    try {
      await updateDoc(doc(db, `users/${currentUser.uid}/stalkers`, stalker.visitorId), {
        viewCount,
        storyWatches,
        repeatedSearches,
        pauseDurationSeconds,
        score,
        exSignalScore,
        interestHeatmapValue,
        interactionTimeline: updatedTimeline,
        lastActiveTime: 'Just now'
      });
      
      const matchingPost = feed.find(p => p.username === targetUser);
      if (matchingPost) {
        await updateDoc(doc(db, `users/${currentUser.uid}/feed`, matchingPost.id), {
          stalkIntensityRating: score,
          exSignalScore,
          interestHeatmapValue
        });
      }
      setSimulatedActionsCount(prev => prev + 1);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/stalkers/${stalker.visitorId}`);
    }
  };

  // Handle searching targets
  const handlePerformSearch = () => {
    if (!searchQuery.trim()) return;
    const target = stalkers.find(s => s.username === searchQuery.toLowerCase()) || {
      visitorId: 'sec_new',
      username: searchQuery.toLowerCase(),
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      viewCount: 1,
      storyWatches: 0,
      repeatedSearches: 1,
      pauseDurationSeconds: 4,
      revisitIntervalHours: 24,
      interactionTimeline: [{ time: 'Just now', action: 'Polled profile manually via search coordinates' }],
      score: 12,
      rank: 4,
      lastActiveTime: 'Just now',
      lateNightVisit: false,
      exSignalDetected: false
    };
    setSearchedUser(target);
  };

  const handleFollowToggle = (username: string) => {
    const followed = followedUsers.includes(username);
    if (followed) {
      setFollowedUsers(prev => prev.filter(u => u !== username));
      showToast(`Unfollowed @${username}`);
    } else {
      setFollowedUsers(prev => [...prev, username]);
      setLaughShowerTrigger(prev => prev + 1);
      showToast(`Followed @${username}! 😂 Shower Alert!`, "success");
    }
  };

  const handleAcceptRequest = (username: string) => {
    setPendingRequests(prev => prev.filter(u => u !== username));
    setFollowedUsers(prev => [...prev, username]);
    setLaughShowerTrigger(prev => prev + 1);
    showToast(`Accepted mutual follow tracking request from @${username}! 😂 Shower Alert!`, "success");
  };

  if (loadingAuth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-gray-200">
        <RefreshCw className="w-8 h-8 animate-spin text-red-500" />
        <span className="text-xs font-mono mt-4 uppercase tracking-widest text-zinc-500">
          AWAITING SECURED FIREBASE CORRELATION...
        </span>
      </div>
    );
  }

  if (!currentUser || !answers) {
    return (
      <Onboarding
        onComplete={async (ans, user) => {
          setAnswers(ans);
          setCurrentUser(user);
          try {
            await setDoc(doc(db, `users/${user.uid}/onboarding/config`), {
              userId: user.uid,
              ...ans
            });

            await setDoc(doc(db, 'users', user.uid), {
              id: user.uid,
              username: user.email?.split('@')[0] || 'anonymous',
              displayName: user.displayName || 'Anonymous Spectator',
              avatarUrl: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
              statusRingState: 'DEFAULT',
              verified: true,
              biography: `Silent watcher. Active Google Authenticated session. Monitoring ex @${ans.exName}.`,
              moodTheme: ans.exMoodMapping || 'crimson',
              relationshipMultiplier: ans.intensityRange ? Number((ans.intensityRange / 50).toFixed(1)) : 1.5,
              viewCount: 0
            });

            setLoading(true);
            await seedAndSyncUserWorkspace(user, ans);
          } catch (error) {
            console.error('Error storing onboarding config:', error);
          } finally {
            setLoading(false);
          }
        }}
      />
    );
  }

  return (
    <div className="flex bg-black text-gray-100 min-h-screen selection:bg-rose-950 selection:text-rose-200 relative pb-14 md:pb-0">
      
      {/* 1. LEFT SIDEBAR/MOBILE NAV */}
      <InstagramWebSidebar
        activeTab={activeTab === 'create' ? 'feed' : activeTab}
        setActiveTab={(tab) => {
          if (tab === 'create') {
            setShowCreateMockPost(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onLogout={triggerErasureSequence}
        syncCount={syncCount}
        onSync={() => {
          setSyncCount(prev => prev + 1);
        }}
        username={currentUserProfile?.username || currentUser?.email?.split('@')[0] || 'you_spectator'}
      />

      {/* 2. MAIN CORE CONTENT VIEWER */}
      <main className="flex-1 min-h-screen bg-black flex justify-center mt-14 md:mt-0">
        
        <div className="flex-1 max-w-[950px] w-full px-4 md:px-8 py-6 flex gap-8">
          
          {/* Main Content Area */}
          <div className="flex-1 min-w-0 md:max-w-[600px] mx-auto">
            
            {loading ? (
              <div className="flex flex-col items-center justify-center h-96 gap-4">
                <RefreshCw className="w-8 h-8 animate-spin text-red-500" />
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                  Seeding Real-Time Database...
                </span>
              </div>
            ) : isSuspended ? (
              <div className="bg-zinc-950 border border-red-950 p-8 rounded-2xl max-w-lg mx-auto text-center space-y-6 mt-8 shadow-2xl shadow-red-950/20 animate-fade-in text-white select-text">
                <div className="w-16 h-16 bg-red-950/20 border border-red-900 rounded-full flex items-center justify-center text-red-500 mx-auto animate-pulse">
                  <ShieldAlert className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-mono tracking-widest text-red-500 uppercase block font-bold">ALGORITHMIC ACCESS RESTRICTIONS</span>
                  <h2 className="text-xl font-black">Account Suspended</h2>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    This account is temporarily suspended for privacy violations, cyber-harassment behaviors, or utilizing abusive language in mutual messaging nodes.
                  </p>
                  <div className="text-[9px] font-mono p-3 bg-red-950/30 text-rose-300 rounded border border-red-900/40 text-left">
                    <span className="text-red-400 font-bold block mb-1">DETECTION RADAR CODES:</span>
                    • PAYLOAD: ABUSIVE_THREAT_KEYWORDS
                    <br />
                    • LEVEL: HIGH_SECURITY_PRIVACY_COMPROMISE
                    <br />
                    • CITATION: COMMUNITY_BOUNDARIES_SECT_9
                  </div>
                </div>
                
                <button 
                  onClick={() => {
                    setIsSuspended(false);
                    showToast("Account privileges restored. Please respect privacy & communication boundaries.");
                  }}
                  className="bg-red-650 bg-red-600 hover:bg-red-500 text-white font-mono text-xs uppercase font-bold tracking-wider px-6 py-2.5 rounded-lg w-full transition-all shadow-lg cursor-pointer"
                >
                  Acknowledge regulations & appeal
                </button>
              </div>
            ) : (
              <>
                {/* Home Feed View */}
                {activeTab === 'feed' && (
                  <InstagramHomeFeed
                    feed={feed}
                    stalkers={stalkers}
                    onLikeToggle={handleLikeToggle}
                    onRepostToggle={handleRepostToggle}
                    onCommentSubmit={handleCommentSubmit}
                    onCommentChange={handleCommentChange}
                    commentInputs={commentInputs}
                    onActiveStory={(st) => setActiveStory(st)}
                    onSimulateRefresh={() => setSyncCount(prev => prev + 1)}
                  />
                )}

                {/* Reels View */}
                {activeTab === 'reels' && (
                  <InstagramReels 
                    onSimulateAction={handleSimulateStalkAction} 
                    reposted={!!currentUserProfile?.repostedReels?.['rain_drops']?.reposted}
                    repostsCount={currentUserProfile?.repostedReels?.['rain_drops']?.count ?? 89}
                    onRepostToggle={handleReelRepostToggle}
                  />
                )}

                {/* Search Target simulator view */}
                {activeTab === 'search' && (
                  <div className="w-full max-w-[420px] mx-auto space-y-6 pt-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">Discovery</span>
                      <h3 className="text-base font-bold text-white mt-1">Search Profile Coordinates</h3>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search @username (e.g. rose_toxic, karl_void)"
                        className="flex-1 bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 focus:border-red-900 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none transition-all placeholder:text-zinc-700 font-mono"
                      />
                      <button 
                        onClick={handlePerformSearch}
                        className="bg-red-950/20 border border-red-900 text-red-500 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-900 hover:text-white transition-colors cursor-pointer"
                      >
                        Search
                      </button>
                    </div>

                    {searchedUser && (
                      <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-xl space-y-5 relative animate-fade-in">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full overflow-hidden border border-red-600 p-[1.5px] bg-black">
                            <img src={searchedUser.avatarUrl} alt={searchedUser.username} className="w-full h-full object-cover rounded-full animate-pulse" />
                          </div>
                          <div>
                            <span className="text-sm font-bold text-white block">@{searchedUser.username}</span>
                            <span className="text-[10px] text-zinc-500 font-mono block">
                              STALKER COEFFICIENT: <span className="text-red-500 font-bold">{searchedUser.score}%</span>
                            </span>
                          </div>
                        </div>

                        {/* Interactive triggers */}
                        <div className="space-y-3.5 border-t border-zinc-900/60 pt-4">
                          <span className="text-[9px] font-mono tracking-widest text-zinc-500 uppercase block">Simulate Interaction loops</span>
                          <div className="grid grid-cols-2 gap-2 text-center text-xs">
                            <button
                              onClick={() => {
                                handleSimulateStalkAction(searchedUser.username, 'profile_view');
                                handlePerformSearch();
                              }}
                              className="p-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg font-mono text-[10px] cursor-pointer"
                            >
                              + Local Profile Visit
                            </button>
                            <button
                              onClick={() => {
                                handleSimulateStalkAction(searchedUser.username, 'story_watch');
                                handlePerformSearch();
                              }}
                              className="p-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg font-mono text-[10px] cursor-pointer"
                            >
                              + Story loop Watches
                            </button>
                          </div>
                          <p className="text-[10px] text-zinc-550 leading-normal font-mono text-center">
                            Simulating interactions updates behavioral scores and re-orders home feeds dynamically!
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Explore Grid/Signal metrics View */}
                {activeTab === 'explore' && (
                  <div className="w-full max-w-[850px] mx-auto space-y-6 pt-2 select-none text-white">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">Clusters</span>
                      <h3 className="text-base font-bold text-white mt-1">Ex Discovery signals Cluster</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {stalkers.map((st) => (
                        <div key={st.visitorId} className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full overflow-hidden border border-red-500 shrink-0">
                              <img src={st.avatarUrl} alt={st.username} className="w-full h-full object-cover animate-pulse" />
                            </div>
                            <div>
                              <span className="text-xs font-bold">@{st.username}</span>
                              <span className="text-[9px] text-zinc-500 block">Stalk Peak Rating: {st.score}%</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab('profile');
                              setActiveProfileTab('saved');
                            }}
                            className="text-[9px] font-mono bg-red-950 hover:bg-red-900 text-red-500 hover:text-white border border-red-900 border-dashed px-3 py-1.5 rounded cursor-pointer"
                          >
                            Investigate
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Messages / Telemetry DM logging View */}
                {activeTab === 'messages' && (
                  <InstagramTelemetryDMs
                    stalkers={stalkers}
                    onSimulateAction={handleSimulateStalkAction}
                    followedUsers={followedUsers}
                    isAccountSuspended={isSuspended}
                    onSuspendToggle={setIsSuspended}
                    onTriggerLaughShower={() => setLaughShowerTrigger(prev => prev + 1)}
                  />
                )}

                {/* Technical Insights tab layout */}
                {activeTab === 'insights' && (
                  <InstagramInsights
                    stalkers={stalkers}
                    parameters={parameters}
                    onUpdateParameters={async (newParams) => {
                      setParameters(newParams);
                      if (currentUser) {
                        try {
                          await updateDoc(doc(db, `users/${currentUser.uid}/onboarding/config`), {
                            intensityRange: newParams.exFactorWeight
                          });
                          // Re-update the exFactorWeight parameters
                          for (const stalker of stalkers) {
                            const intervalBonus = stalker.revisitIntervalHours < 3 ? (12 / (stalker.revisitIntervalHours || 1)) : 1;
                            const rating = (stalker.viewCount * 1.5) + 
                                           (stalker.storyWatches * 2.5) + 
                                           (stalker.repeatedSearches * newParams.obsessionWeight) + 
                                           (stalker.pauseDurationSeconds * newParams.obsessionWeight * 0.05) + 
                                           intervalBonus;
                            
                            const valScore = Math.round(Math.min(100, Math.max(0, rating)));
                            const valExSignalScore = Math.round(Math.min(100, valScore + (stalker.exSignalDetected ? newParams.exFactorWeight : 0)));
                            
                            await updateDoc(doc(db, `users/${currentUser.uid}/stalkers`, stalker.visitorId), {
                              score: valScore,
                              exSignalScore: valExSignalScore
                            });
                          }
                        } catch (err) {
                          console.error("Failed parameter update in Firestore:", err);
                        }
                      }
                    }}
                  />
                )}

                {/* Settings Tab layout view */}
                {activeTab === 'settings' && (
                  <div className="w-full max-w-[500px] mx-auto space-y-6 pt-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">GDPR & Controls</span>
                      <h3 className="text-base font-bold text-white mt-1">Audit Settings</h3>
                    </div>

                    <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4">
                      <span className="text-xs font-bold uppercase tracking-wider font-mono text-zinc-400 block border-b border-zinc-900 pb-2">Data Incineration Secure Sequence</span>
                      <p className="text-xs text-zinc-400 leading-relaxed font-sans select-text">
                        By triggering Data Incineration, you request immediate erasure of your lingering watch intervals, double-hashed coordinate clicks, and relational score multipliers securely. Direct compliance guarantee.
                      </p>
                      
                      <button
                        onClick={handleIncinerateData}
                        className="w-full bg-red-950/20 hover:bg-red-900 text-red-400 hover:text-white border border-red-900 p-3 rounded-lg text-xs font-mono font-bold tracking-wider transition-all cursor-pointer"
                      >
                        Execute Data Incineration sequence
                      </button>
                    </div>

                    <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-5 space-y-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-bold font-mono text-white block">ACTIVE AUTHENTICATED ENVELOPE</span>
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-normal select-text">
                        Validated connection verified under Google authorization context. All read-write requests validated via real Firestore security rules.
                      </p>
                    </div>
                  </div>
                )}

                {/* Transmit Live View */}
                {activeTab === 'live' && (
                  <InstagramLive
                    userId={currentUser.uid}
                    followersCount={currentUserProfile?.followersCount ?? 2420}
                    onFollowersBoost={(newCount) => {
                      setCurrentUserProfile((prev: any) => prev ? { ...prev, followersCount: newCount } : { followersCount: newCount });
                    }}
                    exName={answers.exName}
                  />
                )}

                {/* Profile View */}
                {activeTab === 'profile' && (
                  <InstagramProfile
                    answers={{
                      ...answers,
                      exName: answers.exName,
                      intensityRange: answers.intensityRange,
                      stalkingDetectionsEnabled: answers.stalkingDetectionsEnabled,
                      exMoodMapping: currentUserProfile?.moodTheme || answers.exMoodMapping,
                      privacyConsent: answers.privacyConsent,
                      contactSyncConsent: answers.contactSyncConsent
                    }}
                    feed={feed}
                    stalkers={stalkers}
                    onIncinerate={triggerErasureSequence}
                    activeProfileTab={activeProfileTab}
                    setActiveProfileTab={(pTab) => setActiveProfileTab(pTab)}
                    userProfile={{
                      id: currentUser.uid,
                      username: currentUserProfile?.username || currentUser.email?.split('@')[0] || 'anonymous',
                      displayName: currentUserProfile?.displayName || currentUser.displayName || 'Anonymous Spectator',
                      avatarUrl: currentUserProfile?.avatarUrl || currentUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
                      statusRingState: currentUserProfile?.statusRingState || 'DEFAULT',
                      verified: currentUserProfile?.verified ?? true,
                      biography: currentUserProfile?.biography || 'Authentic spectator profile connected.',
                      moodTheme: currentUserProfile?.moodTheme || 'crimson',
                      relationshipMultiplier: currentUserProfile?.relationshipMultiplier || 1.5,
                      viewCount: currentUserProfile?.viewCount ?? 12,
                      followersCount: currentUserProfile?.followersCount ?? 2420,
                      repostedReels: currentUserProfile?.repostedReels || {}
                    }}
                    followedUsers={followedUsers}
                    onFollowToggle={handleFollowToggle}
                    pendingRequests={pendingRequests}
                    onAcceptRequest={handleAcceptRequest}
                  />
                )}
              </>
            )}

          </div>

          {/* Right sidebarSuggestions Column (Matches desktop IG feed) */}
          {activeTab === 'feed' && !loading && (
            <InstagramRightSidebar
              stalkers={stalkers}
              exName={answers.exName}
              onSimulateAction={handleSimulateStalkAction}
              onSelectUserTab={(tab) => {
                setActiveTab(tab);
                if (tab === 'profile') setActiveProfileTab('saved');
              }}
            />
          )}

        </div>

      </main>

      {/* 4. MODALS OVERLAYS POPUPS */}
      
      {/* Create New Simulated Post Modal */}
      {showCreateMockPost && (
        <InstagramCreatePost
          exName={answers?.exName || 'marcus_ex_0'}
          onClose={() => setShowCreateMockPost(false)}
          onPostCreated={async (nPost) => {
            if (currentUser) {
              try {
                const clearId = nPost.id.replace(/[^a-zA-Z0-9_-]/g, '') || 'post_new';
                await setDoc(doc(db, `users/${currentUser.uid}/feed`, clearId), {
                  ...nPost,
                  userId: currentUser.uid,
                  username: currentUserProfile?.username || currentUser.email?.split('@')[0] || 'anonymous'
                });
                showToast("Simulated post added to Firestore! View alignment scores on your feed.");
              } catch (err) {
                handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}/feed/${nPost.id}`);
              }
            }
          }}
        />
      )}

      {/* Dynamic Circular Stories Viewer Overlay Modal */}
      {activeStory && (
        <div className="fixed inset-0 bg-black/98 z-[60] flex flex-col justify-between p-4 pb-12 animate-fade-in text-white font-sans">
          
          {/* Top story header bar */}
          <div className="w-full max-w-[450px] mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full overflow-hidden p-[1.5px] bg-red-600">
                  <img src={activeStory.avatarUrl} alt={activeStory.username} className="w-full h-full object-cover rounded-full" />
                </div>
                <div>
                  <span className="text-xs font-bold block">@{activeStory.username}</span>
                  <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-tight">EX TELEMETRY Watch log active</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveStory(null)}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-zinc-400 hover:text-white cursor-pointer"
              >
                ×
              </button>
            </div>
            {/* progress line */}
            <div className="w-full h-[2.5px] bg-zinc-900 rounded-full overflow-hidden">
              <div className="bg-red-500 h-full w-2/3 animate-pulse" />
            </div>
          </div>

          {/* Core Central Story card */}
          <div className="flex-1 my-6 max-w-[450px] w-full mx-auto relative rounded-xl overflow-hidden border border-zinc-900 flex items-center justify-center bg-zinc-950">
            {activeStory.username === 'rose_toxic' ? (
              <div className="text-center p-6 space-y-4">
                <div className="absolute inset-0 opacity-20">
                  <img src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover blur-sm" />
                </div>
                <div className="p-4 bg-red-950/25 border border-red-900/40 rounded-full w-fit mx-auto text-red-500 animate-pulse">
                  <Camera className="w-8 h-8" />
                </div>
                <p className="text-xs font-mono text-zinc-350 leading-relaxed max-w-[260px] mx-auto select-text">
                  "I noticed you viewing this story. You've reentered this profile twice in the last hour."
                </p>
                <div className="text-[9px] font-mono text-red-400 bg-red-950/50 px-3 py-1 bg-red-900 rounded-full inline-block tracking-widest border border-red-900 animate-bounce">
                  EMOTIONAL PULSE VERIFIED
                </div>
              </div>
            ) : (
              <div className="absolute inset-0">
                <img src={activeStory.avatarUrl} alt="follower upload" className="w-full h-full object-cover animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent flex items-end p-5">
                  <div className="space-y-1">
                    <span className="text-xs text-white block select-text font-medium">"@you_spectator spent 12 seconds lingered on this detail"</span>
                    <span className="text-[10px] font-mono text-zinc-500 block leading-none">Silent interaction logged dynamically on Postgres graph.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* bottom warning tag */}
          <div className="text-center p-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
            ANONYMOUS TELEMETRY EMITTED 🥀
          </div>

        </div>
      )}

      {/* 5. FLOATING SECURE TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 left-6 md:left-auto md:max-w-md z-[100] bg-zinc-950 border border-zinc-900 rounded-xl p-4 shadow-2xl flex items-start gap-3 select-text animate-fade-in">
          <div className={`p-1.5 rounded-full shrink-0 ${
            toast.type === 'success' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' :
            toast.type === 'error' ? 'bg-red-950 text-red-500 border border-red-900 animate-pulse' :
            'bg-zinc-900 text-zinc-300 border border-zinc-800'
          }`}>
            <CheckCircle className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-0.5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">
              {toast.type === 'success' ? 'DATABASE INSTANCE UPDATE' : 'OPERATION STATUS'}
            </span>
            <p className="text-xs text-zinc-200 leading-normal font-sans">
              {toast.message}
            </p>
          </div>
          <button 
            onClick={() => setToast(null)}
            className="text-zinc-650 hover:text-white p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 6. IMMERSIVE GDPR INCINERATION CONFIRMATION DIALOG */}
      {showErasureConfirm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[150] flex items-center justify-center p-4 select-none animate-fade-in">
          <div className="bg-black border border-zinc-900 rounded-xl max-w-[420px] w-full p-6 text-center space-y-6 shadow-2xl shadow-rose-950/20">
            <div className="p-3 bg-red-950/50 border border-red-900 rounded-full w-fit mx-auto text-red-500 animate-pulse">
              <LogOut className="w-8 h-8" />
            </div>
            
            <div className="space-y-2 select-text">
              <span className="text-[10px] font-mono font-bold tracking-widest text-red-500 uppercase block">CORE ZERO LEVEL SCRUB</span>
              <h3 className="text-base font-black text-white">Execute Algorithmic Incineration?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                You are about to permanently purge and incinerate all records, coordinates, and relationship ratings. This is an irreversible, direct GDPR secure compliance sequence.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleIncinerateData}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold p-3 rounded-lg text-xs font-mono tracking-wider transition-all cursor-pointer shadow-lg shadow-red-950/40"
              >
                SCRUB WORKSPACE (GDPR ERASURE)
              </button>
              <button
                onClick={() => setShowErasureConfirm(false)}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 p-2.5 rounded-lg text-xs font-mono tracking-wider transition-all cursor-pointer"
              >
                Cancel Purge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. LAUGH SHOWER LAUGHTER INTRUSION OVERLAY */}
      <LaughShower trigger={laughShowerTrigger} />

    </div>
  );
}
