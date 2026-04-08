import * as React from 'react'
import {
  MonthlyContentPlan,
  Platform,
  Post,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  PLATFORM_EMOJIS
} from '../types'

interface Props {
  plan: MonthlyContentPlan
  onRegenerate: () => void
}

type TabType = 'calendar' | 'influencer' | 'hashtags'

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  })
}

function exportCSV(posts: Post[], brandName: string, monthYear: string) {
  const headers = [
    'Week',
    'Day',
    'Date',
    'Platform',
    'Content Pillar',
    'Content Type',
    'Caption',
    'Hashtags',
    'Call to Action',
    'Visual Direction',
    'Best Time to Post'
  ]
  const rows = posts.map(p => [
    p.week,
    p.day,
    p.date,
    PLATFORM_LABELS[p.platform],
    p.contentPillar,
    p.contentType,
    `"${p.caption.replace(/"/g, '""')}"`,
    `"${p.hashtags.map(h => '#' + h).join(' ')}"`,
    `"${p.callToAction.replace(/"/g, '""')}"`,
    `"${p.visualDirection.replace(/"/g, '""')}"`,
    p.bestTimeToPost
  ])
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${brandName.replace(/\s+/g, '-')}-${monthYear.replace(/\s+/g, '-')}-content-plan.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const PostCard: React.FC<{
  post: Post
  onCopy: (text: string) => void
  copied: boolean
}> = ({ post, onCopy, copied }) => {
  const color = PLATFORM_COLORS[post.platform]
  const fullCaption =
    post.caption +
    (post.hashtags.length ? '\n\n' + post.hashtags.map(h => '#' + h).join(' ') : '')

  return (
    <div className="cs-post-card">
      <div className="cs-post-header" style={{ borderLeftColor: color }}>
        <div className="cs-post-meta">
          <span className="cs-post-platform" style={{ color }}>
            {PLATFORM_EMOJIS[post.platform]} {PLATFORM_LABELS[post.platform]}
          </span>
          <span className="cs-post-date">{post.date}</span>
        </div>
        <div className="cs-post-badges">
          <span className="cs-badge cs-badge-pillar">{post.contentPillar}</span>
          <span className="cs-badge cs-badge-type">{post.contentType}</span>
        </div>
      </div>

      <div className="cs-post-body">
        <p className="cs-post-caption">{post.caption}</p>
        {post.hashtags.length > 0 && (
          <p className="cs-post-hashtags">
            {post.hashtags.map(h => (
              <span key={h} className="cs-hashtag">#{h}</span>
            ))}
          </p>
        )}
      </div>

      <div className="cs-post-footer">
        <div className="cs-post-details">
          <span title="Visual direction">🎨 {post.visualDirection.slice(0, 80)}{post.visualDirection.length > 80 ? '…' : ''}</span>
          <span title="Call to action">👆 {post.callToAction}</span>
          <span title="Best time to post">🕐 {post.bestTimeToPost}</span>
        </div>
        <button
          className={`cs-btn cs-btn-copy ${copied ? 'cs-btn-copy--done' : ''}`}
          onClick={() => onCopy(fullCaption)}
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

export const ContentCalendar: React.FC<Props> = ({ plan, onRegenerate }) => {
  const [activeTab, setActiveTab] = React.useState<TabType>('calendar')
  const [filterPlatform, setFilterPlatform] = React.useState<Platform | 'all'>('all')
  const [filterWeek, setFilterWeek] = React.useState<number | 'all'>('all')
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const handleCopy = (id: string, text: string) => {
    copyToClipboard(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const filteredPosts = plan.posts.filter(p => {
    if (filterPlatform !== 'all' && p.platform !== filterPlatform) return false
    if (filterWeek !== 'all' && p.week !== filterWeek) return false
    return true
  })

  const platforms = plan.strategy.platforms

  return (
    <div className="cs-calendar">
      {/* Summary header */}
      <div className="cs-calendar-hero">
        <div className="cs-calendar-hero-left">
          <h2 className="cs-calendar-title">
            {plan.brandInfo.name} — {plan.strategy.monthYear}
          </h2>
          <p className="cs-calendar-theme">"{plan.monthTheme}"</p>
          <div className="cs-calendar-stats">
            <span>📝 {plan.posts.length} posts</span>
            <span>📱 {platforms.length} platforms</span>
            <span>📅 4 weeks</span>
          </div>
        </div>
        <div className="cs-calendar-hero-actions">
          <button
            className="cs-btn cs-btn-secondary"
            onClick={() => exportCSV(plan.posts, plan.brandInfo.name, plan.strategy.monthYear)}
          >
            ⬇ Export CSV
          </button>
          <button className="cs-btn cs-btn-ghost" onClick={onRegenerate}>
            🔄 New Plan
          </button>
        </div>
      </div>

      {/* Week themes strip */}
      <div className="cs-week-themes">
        {plan.weeklyThemes.map((theme, i) => (
          <div key={i} className="cs-week-theme-chip">
            <span className="cs-week-theme-num">Week {i + 1}</span>
            <span className="cs-week-theme-text">{theme}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="cs-tabs">
        <button
          className={`cs-tab ${activeTab === 'calendar' ? 'cs-tab--active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          📅 Content Calendar
        </button>
        <button
          className={`cs-tab ${activeTab === 'influencer' ? 'cs-tab--active' : ''}`}
          onClick={() => setActiveTab('influencer')}
        >
          🤝 Influencer Brief
        </button>
        <button
          className={`cs-tab ${activeTab === 'hashtags' ? 'cs-tab--active' : ''}`}
          onClick={() => setActiveTab('hashtags')}
        >
          # Hashtag Strategy
        </button>
      </div>

      {/* Calendar tab */}
      {activeTab === 'calendar' && (
        <div>
          {/* Filters */}
          <div className="cs-filters">
            <select
              className="cs-input cs-filter-select"
              value={filterPlatform}
              onChange={e => setFilterPlatform(e.target.value as Platform | 'all')}
            >
              <option value="all">All Platforms</option>
              {platforms.map(p => (
                <option key={p} value={p}>
                  {PLATFORM_EMOJIS[p]} {PLATFORM_LABELS[p]}
                </option>
              ))}
            </select>
            <select
              className="cs-input cs-filter-select"
              value={filterWeek}
              onChange={e =>
                setFilterWeek(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
            >
              <option value="all">All Weeks</option>
              <option value={1}>Week 1</option>
              <option value={2}>Week 2</option>
              <option value={3}>Week 3</option>
              <option value={4}>Week 4</option>
            </select>
            <span className="cs-filter-count">
              Showing {filteredPosts.length} of {plan.posts.length} posts
            </span>
          </div>

          {/* Posts grouped by week */}
          {[1, 2, 3, 4].map(week => {
            const weekPosts = filteredPosts.filter(p => p.week === week)
            if (filterWeek !== 'all' && filterWeek !== week) return null
            if (weekPosts.length === 0) return null
            return (
              <div key={week} className="cs-week-section">
                <h3 className="cs-week-heading">
                  Week {week}
                  <span className="cs-week-theme-inline">
                    {plan.weeklyThemes[week - 1]}
                  </span>
                </h3>
                <div className="cs-posts-grid">
                  {weekPosts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onCopy={text => handleCopy(post.id, text)}
                      copied={copiedId === post.id}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Influencer Brief tab */}
      {activeTab === 'influencer' && (
        <div className="cs-brief">
          <div className="cs-brief-header">
            <h3 className="cs-brief-title">{plan.influencerBrief.campaignTitle}</h3>
            <button
              className="cs-btn cs-btn-secondary"
              onClick={() => {
                const text = formatBriefAsText(plan.influencerBrief)
                copyToClipboard(text)
              }}
            >
              📋 Copy Full Brief
            </button>
          </div>

          <div className="cs-brief-grid">
            <div className="cs-brief-section">
              <h4>Campaign Overview</h4>
              <p>{plan.influencerBrief.campaignOverview}</p>
            </div>

            <div className="cs-brief-section">
              <h4>Brand Story</h4>
              <p>{plan.influencerBrief.brandStory}</p>
            </div>

            <div className="cs-brief-section">
              <h4>Key Messages</h4>
              <ul>{plan.influencerBrief.keyMessages.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </div>

            <div className="cs-brief-section">
              <h4>Target Audience</h4>
              <p>{plan.influencerBrief.targetAudience}</p>
            </div>

            <div className="cs-brief-section cs-brief-dos-donts">
              <div>
                <h4>✅ Do's</h4>
                <ul>{plan.influencerBrief.dos.map((d, i) => <li key={i}>{d}</li>)}</ul>
              </div>
              <div>
                <h4>❌ Don'ts</h4>
                <ul>{plan.influencerBrief.donts.map((d, i) => <li key={i}>{d}</li>)}</ul>
              </div>
            </div>

            <div className="cs-brief-section">
              <h4>Mandatory Hashtags</h4>
              <div className="cs-hashtag-list">
                {plan.influencerBrief.mandatoryHashtags.map(h => (
                  <span key={h} className="cs-hashtag cs-hashtag--mandatory">#{h}</span>
                ))}
              </div>
            </div>

            <div className="cs-brief-section">
              <h4>Sample Captions for Influencers</h4>
              {plan.influencerBrief.sampleCaptions.map((sc, i) => (
                <div key={i} className="cs-sample-caption">
                  <span className="cs-post-platform" style={{ color: PLATFORM_COLORS[sc.platform] }}>
                    {PLATFORM_EMOJIS[sc.platform]} {PLATFORM_LABELS[sc.platform]}
                  </span>
                  <p>{sc.caption}</p>
                  <p className="cs-post-hashtags">
                    {sc.hashtags.map(h => <span key={h} className="cs-hashtag">#{h}</span>)}
                  </p>
                </div>
              ))}
            </div>

            <div className="cs-brief-section">
              <h4>Content Guidelines</h4>
              <p>{plan.influencerBrief.contentGuidelines}</p>
            </div>

            <div className="cs-brief-section">
              <h4>Deliverables</h4>
              <ul>{plan.influencerBrief.deliverables.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>

            <div className="cs-brief-section">
              <h4>Timeline Template</h4>
              <p>{plan.influencerBrief.timeline}</p>
            </div>
          </div>
        </div>
      )}

      {/* Hashtag Strategy tab */}
      {activeTab === 'hashtags' && (
        <div className="cs-hashtag-strategy">
          {(['primary', 'secondary', 'niche'] as const).map(tier => (
            <div key={tier} className="cs-hashtag-tier">
              <div className="cs-hashtag-tier-header">
                <h4 className="cs-hashtag-tier-title">
                  {tier === 'primary' ? '🏆 Primary (Branded / Campaign)' :
                   tier === 'secondary' ? '📌 Secondary (Industry)' :
                   '🔍 Niche (Community)'}
                </h4>
                <button
                  className="cs-btn cs-btn-ghost cs-btn-sm"
                  onClick={() =>
                    copyToClipboard(
                      plan.hashtagStrategy[tier].map(h => '#' + h).join(' ')
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <div className="cs-hashtag-list">
                {plan.hashtagStrategy[tier].map(h => (
                  <span key={h} className={`cs-hashtag cs-hashtag--${tier}`}>
                    #{h}
                  </span>
                ))}
              </div>
              <p className="cs-hint">
                {tier === 'primary' && 'Use in every post. These define your campaign identity.'}
                {tier === 'secondary' && 'Use in 70% of posts. Broad reach within your industry.'}
                {tier === 'niche' && 'Use in 40-50% of posts. Highly targeted, engaged communities.'}
              </p>
            </div>
          ))}

          <div className="cs-hashtag-tip">
            <strong>💡 Pro tip:</strong> Instagram performs best with 5-10 hashtags per post.
            Mix 2-3 primary + 3-4 secondary + 2-3 niche for each post. Always put hashtags
            at the end of the caption or in the first comment.
          </div>
        </div>
      )}
    </div>
  )
}

function formatBriefAsText(brief: any): string {
  return `
INFLUENCER BRIEF: ${brief.campaignTitle}

CAMPAIGN OVERVIEW
${brief.campaignOverview}

BRAND STORY
${brief.brandStory}

KEY MESSAGES
${brief.keyMessages.map((m: string, i: number) => `${i + 1}. ${m}`).join('\n')}

TARGET AUDIENCE
${brief.targetAudience}

DO'S
${brief.dos.join('\n')}

DON'TS
${brief.donts.join('\n')}

MANDATORY HASHTAGS
${brief.mandatoryHashtags.map((h: string) => '#' + h).join(' ')}

SUGGESTED HASHTAGS
${brief.suggestedHashtags.map((h: string) => '#' + h).join(' ')}

CONTENT GUIDELINES
${brief.contentGuidelines}

DELIVERABLES
${brief.deliverables.join('\n')}

TIMELINE
${brief.timeline}
`.trim()
}
