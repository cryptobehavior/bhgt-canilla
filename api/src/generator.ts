import Anthropic from '@anthropic-ai/sdk'
import {
  BrandInfo,
  ContentStrategyConfig,
  Post,
  InfluencerBrief,
  MonthlyContentPlan,
  Platform
} from './types'

const client = new Anthropic()

function buildBrandContext(brand: BrandInfo, strategy: ContentStrategyConfig): string {
  return `
BRAND: ${brand.name}
INDUSTRY: ${brand.industry}
BRAND VOICE: ${brand.voice}
TARGET AUDIENCE: ${brand.targetAudience}
PRODUCTS/SERVICES: ${brand.productsOrServices}
UNIQUE VALUE PROPOSITION: ${brand.uniqueValueProp}
MONTH: ${strategy.monthYear}
CAMPAIGN THEME: ${strategy.campaignTheme || 'Standard monthly content'}
SPECIAL EVENTS: ${strategy.specialEvents || 'None'}
SELECTED PLATFORMS: ${strategy.platforms.join(', ')}
CONTENT PILLARS: ${strategy.contentPillars.join(', ')}
`.trim()
}

function getPlatformGuidance(platform: Platform): string {
  const guidance: Record<Platform, string> = {
    instagram:
      'Instagram: Up to 2,200 chars, 30 hashtags max (use 5-10), engaging visual descriptions, story-driven, use emojis sparingly',
    twitter:
      'Twitter/X: Max 280 chars, punchy and concise, 2-3 hashtags max, conversational, hooks in first line',
    linkedin:
      'LinkedIn: Professional tone, 1,300 chars sweet spot, tell a story with business insight, 3-5 hashtags, start with a hook question or bold statement',
    tiktok:
      'TikTok: Casual and energetic, trending sounds reference optional, 150 char caption, hook in first 3 seconds, 3-5 hashtags including niche ones',
    facebook:
      'Facebook: Conversational, 40-80 chars for highest engagement, ask questions, community-focused, 1-2 hashtags or none'
  }
  return guidance[platform]
}

export async function generateStrategy(
  brand: BrandInfo,
  strategy: ContentStrategyConfig
): Promise<{
  monthTheme: string
  weeklyThemes: string[]
  hashtagStrategy: { primary: string[]; secondary: string[]; niche: string[] }
}> {
  const brandContext = buildBrandContext(brand, strategy)

  const prompt = `You are an expert social media strategist. Based on this brand profile, create a monthly content strategy.

${brandContext}

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "monthTheme": "A compelling overarching theme for the entire month in 5-10 words",
  "weeklyThemes": [
    "Week 1 theme (5-8 words)",
    "Week 2 theme (5-8 words)",
    "Week 3 theme (5-8 words)",
    "Week 4 theme (5-8 words)"
  ],
  "hashtagStrategy": {
    "primary": ["3-5 core branded or campaign hashtags without #"],
    "secondary": ["5-8 industry hashtags without #"],
    "niche": ["5-8 niche community hashtags without #"]
  }
}`

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1024,
    thinking: { type: 'adaptive' },
    messages: [{ role: 'user', content: prompt }]
  })

  const text = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as Anthropic.TextBlock).text)
    .join('')

  return JSON.parse(text.trim())
}

export async function generateWeekPosts(
  brand: BrandInfo,
  strategy: ContentStrategyConfig,
  weekNumber: number,
  weekTheme: string,
  monthTheme: string,
  existingPostCount: number
): Promise<Post[]> {
  const brandContext = buildBrandContext(brand, strategy)
  const platformGuidance = strategy.platforms.map(getPlatformGuidance).join('\n')

  // Calculate week date range
  const [monthName, yearStr] = strategy.monthYear.split(' ')
  const year = parseInt(yearStr)
  const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth()
  const weekStart = new Date(year, monthIndex, 1 + (weekNumber - 1) * 7)
  const weekDates: string[] = []
  for (let d = 0; d < 7; d++) {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + d)
    if (date.getMonth() === monthIndex) {
      weekDates.push(
        date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      )
    }
  }

  const postsPerDay = Math.ceil(
    (strategy.platforms.length * strategy.postsPerWeekPerPlatform) / 7
  )
  const totalPostsThisWeek = strategy.platforms.length * strategy.postsPerWeekPerPlatform
  const pillarsJson = JSON.stringify(strategy.contentPillars)

  const prompt = `You are a world-class social media content creator. Generate exactly ${totalPostsThisWeek} posts for Week ${weekNumber} of ${strategy.monthYear}.

${brandContext}

MONTH THEME: ${monthTheme}
WEEK ${weekNumber} THEME: ${weekTheme}
WEEK DATES: ${weekDates.join(', ')}

PLATFORM GUIDELINES:
${platformGuidance}

CONTENT PILLARS AVAILABLE: ${pillarsJson}
Spread posts across these pillars. Each platform needs ${strategy.postsPerWeekPerPlatform} post(s) this week.

Generate posts for these platform-quantity combinations:
${strategy.platforms.map(p => `- ${p}: ${strategy.postsPerWeekPerPlatform} post(s)`).join('\n')}

Return ONLY valid JSON array (no markdown, no extra text):
[
  {
    "week": ${weekNumber},
    "day": 1,
    "date": "date string from the week dates above",
    "platform": "platform name",
    "contentPillar": "one of the content pillars",
    "contentType": "image|video|carousel|reel|story|text|infographic|poll",
    "caption": "complete ready-to-post caption following platform guidelines",
    "hashtags": ["hashtag1", "hashtag2"],
    "callToAction": "specific CTA for this post",
    "visualDirection": "detailed description of what the visual/image/video should show",
    "bestTimeToPost": "e.g. Tuesday 10am EST"
  }
]

Make each caption unique, engaging, and authentic to the brand voice. Vary content types. Spread posts across different days of the week.`

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 8192,
    thinking: { type: 'adaptive' },
    messages: [{ role: 'user', content: prompt }]
  })

  const text = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as Anthropic.TextBlock).text)
    .join('')

  let posts: Omit<Post, 'id'>[]
  try {
    // Handle potential markdown code blocks
    const cleaned = text.trim().replace(/^```json\n?|^```\n?|\n?```$/g, '').trim()
    posts = JSON.parse(cleaned)
  } catch {
    // Try to extract JSON array
    const match = text.match(/\[[\s\S]*\]/)
    if (!match) throw new Error(`Week ${weekNumber} response could not be parsed`)
    posts = JSON.parse(match[0])
  }

  return posts.map((p, i) => ({
    ...p,
    id: `post-${existingPostCount + i + 1}`
  }))
}

export async function generateInfluencerBrief(
  brand: BrandInfo,
  strategy: ContentStrategyConfig,
  monthTheme: string,
  hashtagStrategy: { primary: string[]; secondary: string[]; niche: string[] }
): Promise<InfluencerBrief> {
  const brandContext = buildBrandContext(brand, strategy)

  const prompt = `You are an influencer marketing expert. Create a comprehensive influencer brief for this campaign.

${brandContext}
MONTH THEME: ${monthTheme}
PRIMARY HASHTAGS: ${hashtagStrategy.primary.join(', ')}

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "campaignTitle": "Campaign name (5-7 words)",
  "campaignOverview": "2-3 sentence overview of what the campaign is about",
  "brandStory": "3-4 sentences about the brand that the influencer should understand and communicate",
  "keyMessages": [
    "Key message 1 the influencer must convey",
    "Key message 2",
    "Key message 3",
    "Key message 4"
  ],
  "targetAudience": "Detailed description of who the influencer should be targeting with their content",
  "dos": [
    "Do: specific instruction 1",
    "Do: specific instruction 2",
    "Do: specific instruction 3",
    "Do: specific instruction 4",
    "Do: specific instruction 5"
  ],
  "donts": [
    "Don't: specific instruction 1",
    "Don't: specific instruction 2",
    "Don't: specific instruction 3",
    "Don't: specific instruction 4"
  ],
  "mandatoryHashtags": ["hashtag without #", "hashtag without #"],
  "suggestedHashtags": ["hashtag without #", "hashtag without #", "hashtag without #", "hashtag without #", "hashtag without #"],
  "sampleCaptions": [
    {
      "platform": "instagram",
      "caption": "Full sample caption the influencer can adapt (not copy verbatim)",
      "hashtags": ["hashtag1", "hashtag2", "hashtag3"]
    },
    {
      "platform": "tiktok",
      "caption": "Full sample caption adapted for TikTok style",
      "hashtags": ["hashtag1", "hashtag2"]
    },
    {
      "platform": "twitter",
      "caption": "Punchy tweet under 280 characters",
      "hashtags": ["hashtag1"]
    }
  ],
  "contentGuidelines": "Paragraph describing visual style, tone, what to show/not show, authenticity requirements",
  "deliverables": [
    "1 x Instagram feed post (static or carousel)",
    "3 x Instagram Stories",
    "1 x TikTok video (30-60 seconds)"
  ],
  "timeline": "Brief timeline template: e.g. Content draft due [X days before post date], Approval within 48 hours, Post by [date]"
}`

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    thinking: { type: 'adaptive' },
    messages: [{ role: 'user', content: prompt }]
  })

  const text = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as Anthropic.TextBlock).text)
    .join('')

  const cleaned = text.trim().replace(/^```json\n?|^```\n?|\n?```$/g, '').trim()
  return JSON.parse(cleaned)
}

export async function generateFullContentPlan(
  brandInfo: BrandInfo,
  strategy: ContentStrategyConfig,
  onProgress: (event: {
    type: string
    phase: string
    message: string
    progress: number
    data?: Partial<MonthlyContentPlan>
  }) => void
): Promise<MonthlyContentPlan> {
  onProgress({
    type: 'progress',
    phase: 'strategy',
    message: `Building ${strategy.monthYear} content strategy for ${brandInfo.name}...`,
    progress: 5
  })

  const strategyResult = await generateStrategy(brandInfo, strategy)

  onProgress({
    type: 'strategy',
    phase: 'strategy',
    message: 'Content strategy ready. Writing posts...',
    progress: 15,
    data: {
      monthTheme: strategyResult.monthTheme,
      weeklyThemes: strategyResult.weeklyThemes,
      hashtagStrategy: strategyResult.hashtagStrategy
    }
  })

  const allPosts: Post[] = []
  const weekCount = 4

  for (let week = 1; week <= weekCount; week++) {
    const weekTheme = strategyResult.weeklyThemes[week - 1]
    onProgress({
      type: 'progress',
      phase: `week${week}`,
      message: `Writing Week ${week} content: "${weekTheme}"...`,
      progress: 15 + (week - 1) * 17
    })

    const weekPosts = await generateWeekPosts(
      brandInfo,
      strategy,
      week,
      weekTheme,
      strategyResult.monthTheme,
      allPosts.length
    )
    allPosts.push(...weekPosts)

    onProgress({
      type: 'posts',
      phase: `week${week}`,
      message: `Week ${week} complete — ${weekPosts.length} posts written`,
      progress: 15 + week * 17,
      data: { posts: allPosts }
    })
  }

  onProgress({
    type: 'progress',
    phase: 'influencer',
    message: 'Creating influencer brief and campaign package...',
    progress: 85
  })

  const influencerBrief = await generateInfluencerBrief(
    brandInfo,
    strategy,
    strategyResult.monthTheme,
    strategyResult.hashtagStrategy
  )

  const plan: MonthlyContentPlan = {
    brandInfo,
    strategy,
    monthTheme: strategyResult.monthTheme,
    weeklyThemes: strategyResult.weeklyThemes,
    posts: allPosts,
    influencerBrief,
    hashtagStrategy: strategyResult.hashtagStrategy,
    generatedAt: new Date().toISOString()
  }

  onProgress({
    type: 'influencer',
    phase: 'influencer',
    message: 'Influencer brief complete!',
    progress: 95,
    data: { influencerBrief }
  })

  return plan
}
