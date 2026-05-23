export const DATABASE_SCHEMA_SQL = `
-- ====================================================================
-- DATABASE ARCHITECTURE: POSTGRESQL SCHEMAS
-- ====================================================================

-- 1. USERS & EMOTIONAL METRICS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(150),
    avatar_url TEXT,
    verified BOOLEAN DEFAULT FALSE,
    biography VARCHAR(500),
    mood_theme VARCHAR(50) DEFAULT 'maroon',
    relationship_multiplier DECIMAL(3, 2) DEFAULT 1.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. STALKER ACTIVITY RECORDERS (HIGH FREQUENCY POLLING/RE-ENTRY)
CREATE TABLE stalker_activity_logs (
    id PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    visitor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL, -- 'PROFILE_VIEW', 'STORY_WATCH', 'USER_SEARCH'
    pause_duration_seconds INT DEFAULT 0,
    is_late_night BOOLEAN DEFAULT FALSE, -- Triggered between 11PM and 4AM
    revisit_interval_hours DECIMAL(6, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. EX CONNECTION SIGNALS (THE "EX-SIGNAL引擎")
CREATE TABLE ex_connection_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    target_id UUID REFERENCES users(id) ON DELETE CASCADE,
    relationship_state VARCHAR(50) DEFAULT 'MUTUAL_LURKING', -- 'EX_DETECTION', 'MUTUAL_LURKING', 'SILENT_PASSION'
    confidence_score DECIMAL(5, 2) DEFAULT 0.00,
    contact_match_source BOOLEAN DEFAULT FALSE, -- Synced via address lists
    mutual_history_weight DECIMAL(4, 2) DEFAULT 1.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. THERMAL ENGAGEMENT HEATMAPS (AGGREGATE)
CREATE TABLE grid_interaction_heatmaps (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    visitor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    coordinate_x INT, -- Specific post or grid index
    coordinate_y INT,
    scroll_pause_ms INT DEFAULT 0,
    click_count INT DEFAULT 1,
    PRIMARY KEY (user_id, visitor_id, coordinate_x, coordinate_y)
);

-- 5. CONTENT (FEEDS, REELS, AUDIO LOGS)
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(50) NOT NULL, -- 'IMAGE', 'VIDEO', 'AUDIO'
    media_url TEXT NOT NULL,
    caption VARCHAR(2200),
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    audio_duration_seconds INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

export const GRAPHQL_API_BLUEPRINT = `
# ====================================================================
# EX'S SYSTEM ENGINE: GRAPHQL SIGNATURES
# ====================================================================

type User {
  id: ID!
  username: String!
  displayName: String
  avatarUrl: String
  statusRingState: String!
  verified: Boolean!
  biography: String
  moodTheme: String!
  relationshipMultiplier: Float!
}

type StalkerMetric {
  visitorId: ID!
  username: String!
  viewCount: Int!
  storyWatches: Int!
  repeatedSearches: Int!
  pauseDurationSeconds: Int!
  revisitIntervalHours: Float!
  score: Int!
  rank: Int!
  lastActiveTime: String!
  lateNightVisit: Boolean!
  exSignalDetected: Boolean!
}

type FeedPost {
  id: ID!
  username: String!
  avatarUrl: String!
  mediaType: String!
  mediaUrl: String!
  caption: String
  likesCount: Int!
  commentsCount: Int!
  exSignalScore: Int!
  stalkIntensityRating: Int!
  interestHeatmapValue: Int!
}

type Query {
  getFeed(userId: ID!): [FeedPost!]!
  getStalkerAnalytics(userId: ID!): [StalkerMetric!]!
  getEmotionalRelevanceReport(userId: ID!): String!
}

type Mutation {
  logInteractiveEvent(
    userId: ID!
    visitorId: ID!
    actionType: String!
    pauseDurationSeconds: Int!
  ): Boolean!
  
  togglePrivacyTheme(userId: ID!, theme: String!): Boolean!
  syncAddressContacts(userId: ID!, phoneHashes: [String!]!): Int!
}
`;

export const SECURITY_ARCHITECTURE_DOC = `
- **GDPR Compliance (Right-to-Be-Forgotten & Encryption):**
  All interaction activity logging is stored under AES-256 pseudonymized record systems. Users can instantly request a "Data Incineration" sequence, scrubbing historical pause coordinates, stalk intervals, and heatmap charts from both PostgreSQL and RAM stores.
- **Explicit Consent Framework:**
  Dynamic opt-in modules guard Contact Synchronizers and Emotional Presence detection rings.
- **Stalking Abuse Prevention System (Anti-Harassment Limits):**
  To protect targets, notifications are exclusively passive. Stalkers are NEVER exposed by direct instant alerts; insights appear inside a personalized, secure psychological analysis report, keeping interaction visibility purely qualitative and analytical.
- **Encrypted Analytics Pipeline:**
  Behavioral telemetry undergoes double-salted cryptographic encoding to ensure no leakage occurs during multi-node transport.
`;

export const CLOUD_DEPLOYMENT_NETWORKING = `
- **Kubernetes Pod Topologies:**
  Deploying standard Node.js/Express pods on AWS EKS across three availability zones.
- **Redis Cache Clusters:**
  High-frequency stalk logs and thermal coordinates run on AWS ElastiCache for Redis using a Write-Through configuration.
- **PostgreSQL Read Replicas:**
  Master DB for writes (new logs); 4 geographically distributed Read Replicas to resolve heavy Discovery & Feed ranking requests instantly.
- **Content Delivery Network (CDN):**
  AWS CloudFront CDN proxies stories/reels with optimized caching headers and adaptive bitrate HLS video transcoding.
`;

export const MONETIZATION_STRATEGY = `
- **Tier 1: Basic Watcher (Free Tier)**
  Standard Feed interaction, Story uploads, and basic Grey-state Ring analysis.
- **Tier 2: Obsession Intel (EX's PRO: \$4.99/mo)**
  Detailed stalker intensity charts, exact pause intervals, late-night spectator lists, and visual coordinate heatmaps.
- **Tier 3: Absolute Ex Connection (EX's TITANIUM: \$9.99/mo)**
  Deep AI emotional relevance analyses powered by server-side Gemini, ex-signal confidence levels, and customizable mood locks.
- **Marketplace Customizations:**
  Creative themes, special pulsing ring designs, and customized profile audio templates.
`;

export const ROADMAP_12_MONTHS = `
- **Phase 1: Alpha Spec & Security Lock (Month 1-3)**
  Establish highly rigid data policies, finalize stalker algorithm formulas, construct prototype simulator frames.
- **Phase 2: Beta Launch & Contact Sync Engine (Month 4-6)**
  Onboard beta test rings, connect native mobile contacts, tune behavioral classifiers.
- **Phase 3: Gemini Integration & AI Insights (Month 7-9)**
  Scale full-stack Express engines, connect Gemini API, optimize recommendation models.
- **Phase 4: Global Scale & Ad Syndications (Month 10-12)**
  EKS multi-region scaling, CDN optimizations, launch subscription marketing funnels.
`;
