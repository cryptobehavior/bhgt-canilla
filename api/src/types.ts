export type Platform =
  | 'instagram'
  | 'twitter'
  | 'linkedin'
  | 'tiktok'
  | 'facebook'

export type BrandVoice =
  | 'professional'
  | 'casual'
  | 'playful'
  | 'inspirational'
  | 'authoritative'
  | 'friendly'

export type ContentPillarType =
  | 'educational'
  | 'promotional'
  | 'behind-the-scenes'
  | 'user-generated'
  | 'entertainment'
  | 'community'

export interface BrandInfo {
  name: string
  industry: string
  voice: BrandVoice
  targetAudience: string
  productsOrServices: string
  uniqueValueProp: string
  websiteOrHandle: string
}

export interface ContentStrategyConfig {
  platforms: Platform[]
  postsPerWeekPerPlatform: number
  contentPillars: string[]
  monthYear: string // e.g. "May 2025"
  specialEvents: string // comma-separated
  campaignTheme: string
}

export interface Post {
  id: string
  week: number
  day: number
  date: string
  platform: Platform
  contentPillar: string
  contentType: string
  caption: string
  hashtags: string[]
  callToAction: string
  visualDirection: string
  bestTimeToPost: string
}

export interface InfluencerBrief {
  campaignTitle: string
  campaignOverview: string
  brandStory: string
  keyMessages: string[]
  targetAudience: string
  dos: string[]
  donts: string[]
  mandatoryHashtags: string[]
  suggestedHashtags: string[]
  sampleCaptions: Array<{
    platform: Platform
    caption: string
    hashtags: string[]
  }>
  contentGuidelines: string
  deliverables: string[]
  timeline: string
}

export interface MonthlyContentPlan {
  brandInfo: BrandInfo
  strategy: ContentStrategyConfig
  monthTheme: string
  weeklyThemes: string[]
  posts: Post[]
  influencerBrief: InfluencerBrief
  hashtagStrategy: {
    primary: string[]
    secondary: string[]
    niche: string[]
  }
  generatedAt: string
}

export interface GenerateRequest {
  brandInfo: BrandInfo
  strategy: ContentStrategyConfig
}

export interface SSEEvent {
  type: 'progress' | 'strategy' | 'posts' | 'influencer' | 'done' | 'error'
  phase?: string
  message?: string
  progress?: number
  data?: Partial<MonthlyContentPlan>
  error?: string
}
