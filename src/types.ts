export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  statusRingState: 'DEFAULT' | 'ACTIVE_STALKER' | 'EMOTIONAL_PULSE';
  verified: boolean;
  biography: string;
  moodTheme: string; // 'maroon' | 'crimson' | 'cyberpunk' | 'classic-dark'
  relationshipMultiplier: number; // e.g. 1.8 for ex-interaction
  viewCount: number;
  followersCount?: number; // added for Go Live limit checks
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  timestamp: string;
  watched: boolean;
}

export interface Comment {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  exIndicator?: boolean; // Flagged as emotional ex interaction
}

export interface FeedPost {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  mediaType: 'image' | 'video' | 'audio';
  mediaUrl: string;
  caption: string;
  likesCount: number;
  commentsCount: number;
  comments: Comment[];
  audioDuration?: string;
  audioWaves?: number[];
  date: string;
  liked?: boolean;
  reposted?: boolean;
  repostCount?: number;
  exSignalScore: number; // calculated interaction score
  stalkIntensityRating: number; // calculated stalking score
  interestHeatmapValue: number; // 0-100 score
}

export interface StalkerMetric {
  visitorId: string;
  username: string;
  avatarUrl: string;
  viewCount: number;
  storyWatches: number;
  repeatedSearches: number;
  pauseDurationSeconds: number;
  revisitIntervalHours: number;
  interactionTimeline: { time: string; action: string }[];
  score: number; // stalk intensity score
  rank: number;
  lastActiveTime: string;
  lateNightVisit: boolean;
  exSignalDetected: boolean;
}

export interface OnboardingAnswers {
  exName: string;
  intensityRange: number;
  stalkingDetectionsEnabled: boolean;
  exMoodMapping: string;
  privacyConsent: boolean;
  contactSyncConsent: boolean;
}

export interface EmotionalSystemParams {
  obsessionWeight: number; // Multiplier for repeated visits
  pauseDurationWeight: number; // Weight for lingering
  revisitSparsityWeight: number; // Revisit interval severity
  exFactorWeight: number; // Former romance bump
}
