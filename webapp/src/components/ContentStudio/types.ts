export type Platform = 'instagram' | 'twitter' | 'linkedin' | 'tiktok' | 'facebook'

export type BrandVoice =
  | 'professional'
  | 'casual'
  | 'playful'
  | 'inspirational'
  | 'authoritative'
  | 'friendly'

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
  monthYear: string
  specialEvents: string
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

export type WizardStep = 'brand' | 'strategy' | 'generating' | 'review'

export interface GenerationProgress {
  phase: string
  message: string
  progress: number
  completedWeeks: number
  currentPlan: Partial<MonthlyContentPlan>
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: 'Instagram',
  twitter: 'Twitter / X',
  linkedin: 'LinkedIn',
  tiktok: 'TikTok',
  facebook: 'Facebook'
}

export const PLATFORM_COLORS: Record<Platform, string> = {
  instagram: '#E1306C',
  twitter: '#1DA1F2',
  linkedin: '#0077B5',
  tiktok: '#010101',
  facebook: '#1877F2'
}

export const PLATFORM_EMOJIS: Record<Platform, string> = {
  instagram: '📸',
  twitter: '🐦',
  linkedin: '💼',
  tiktok: '🎵',
  facebook: '👥'
}

export const DEFAULT_CONTENT_PILLARS = [
  'Educational',
  'Promotional',
  'Behind the Scenes',
  'Community',
  'Entertainment'
]
