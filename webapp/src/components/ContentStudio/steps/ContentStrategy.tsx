import * as React from 'react'
import { ContentStrategyConfig, Platform, PLATFORM_LABELS, PLATFORM_EMOJIS, DEFAULT_CONTENT_PILLARS } from '../types'

interface Props {
  strategy: ContentStrategyConfig
  onChange: (s: ContentStrategyConfig) => void
  onBack: () => void
  onGenerate: () => void
}

const ALL_PLATFORMS: Platform[] = ['instagram', 'twitter', 'linkedin', 'tiktok', 'facebook']

function getMonthOptions(): string[] {
  const months: string[] = []
  const now = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    months.push(d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))
  }
  return months
}

export const ContentStrategy: React.FC<Props> = ({ strategy, onChange, onBack, onGenerate }) => {
  const [customPillar, setCustomPillar] = React.useState('')

  const update = <K extends keyof ContentStrategyConfig>(field: K, value: ContentStrategyConfig[K]) =>
    onChange({ ...strategy, [field]: value })

  const togglePlatform = (p: Platform) => {
    const platforms = strategy.platforms.includes(p)
      ? strategy.platforms.filter(x => x !== p)
      : [...strategy.platforms, p]
    update('platforms', platforms)
  }

  const togglePillar = (pillar: string) => {
    const pillars = strategy.contentPillars.includes(pillar)
      ? strategy.contentPillars.filter(x => x !== pillar)
      : [...strategy.contentPillars, pillar]
    update('contentPillars', pillars)
  }

  const addCustomPillar = () => {
    const trimmed = customPillar.trim()
    if (trimmed && !strategy.contentPillars.includes(trimmed)) {
      update('contentPillars', [...strategy.contentPillars, trimmed])
    }
    setCustomPillar('')
  }

  const removePillar = (p: string) =>
    update('contentPillars', strategy.contentPillars.filter(x => x !== p))

  const totalPosts =
    strategy.platforms.length * strategy.postsPerWeekPerPlatform * 4

  const isValid =
    strategy.platforms.length > 0 &&
    strategy.contentPillars.length >= 2 &&
    strategy.monthYear

  return (
    <div className="cs-step">
      <div className="cs-step-header">
        <span className="cs-step-num">2</span>
        <div>
          <h2 className="cs-step-title">Content Strategy</h2>
          <p className="cs-step-sub">Choose your platforms, content pillars, and posting cadence</p>
        </div>
      </div>

      <div className="cs-form-grid">
        {/* Month */}
        <div className="cs-field">
          <label className="cs-label">Month to Generate *</label>
          <select
            className="cs-input"
            value={strategy.monthYear}
            onChange={e => update('monthYear', e.target.value)}
          >
            <option value="">Select month…</option>
            {getMonthOptions().map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Posts per week */}
        <div className="cs-field">
          <label className="cs-label">Posts Per Week Per Platform</label>
          <div className="cs-slider-row">
            <input
              type="range"
              min={1}
              max={7}
              value={strategy.postsPerWeekPerPlatform}
              onChange={e => update('postsPerWeekPerPlatform', Number(e.target.value))}
              className="cs-slider"
            />
            <span className="cs-slider-val">{strategy.postsPerWeekPerPlatform}x/week</span>
          </div>
          {strategy.platforms.length > 0 && (
            <p className="cs-hint">
              That's <strong>{totalPosts} total posts</strong> across {strategy.platforms.length} platform{strategy.platforms.length > 1 ? 's' : ''} for the month
            </p>
          )}
        </div>

        {/* Platforms */}
        <div className="cs-field cs-field-full">
          <label className="cs-label">Platforms * (select at least one)</label>
          <div className="cs-platform-grid">
            {ALL_PLATFORMS.map(p => (
              <button
                key={p}
                type="button"
                className={`cs-platform-card ${strategy.platforms.includes(p) ? 'cs-platform-card--active' : ''}`}
                onClick={() => togglePlatform(p)}
              >
                <span className="cs-platform-emoji">{PLATFORM_EMOJIS[p]}</span>
                <span>{PLATFORM_LABELS[p]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Pillars */}
        <div className="cs-field cs-field-full">
          <label className="cs-label">Content Pillars * (select at least 2)</label>
          <div className="cs-pillars-grid">
            {DEFAULT_CONTENT_PILLARS.map(pillar => (
              <button
                key={pillar}
                type="button"
                className={`cs-pillar-tag ${strategy.contentPillars.includes(pillar) ? 'cs-pillar-tag--active' : ''}`}
                onClick={() => togglePillar(pillar)}
              >
                {pillar}
              </button>
            ))}
            {strategy.contentPillars
              .filter(p => !DEFAULT_CONTENT_PILLARS.includes(p))
              .map(p => (
                <button
                  key={p}
                  type="button"
                  className="cs-pillar-tag cs-pillar-tag--active cs-pillar-tag--custom"
                  onClick={() => removePillar(p)}
                >
                  {p} ✕
                </button>
              ))}
          </div>
          <div className="cs-add-pillar">
            <input
              className="cs-input"
              type="text"
              placeholder="Add a custom pillar…"
              value={customPillar}
              onChange={e => setCustomPillar(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCustomPillar()}
            />
            <button
              type="button"
              className="cs-btn cs-btn-secondary cs-btn-sm"
              onClick={addCustomPillar}
              disabled={!customPillar.trim()}
            >
              Add
            </button>
          </div>
        </div>

        {/* Campaign theme */}
        <div className="cs-field cs-field-full">
          <label className="cs-label">Monthly Campaign Theme</label>
          <input
            className="cs-input"
            type="text"
            placeholder="e.g. Summer Glow Campaign, Back to School, Product Launch…"
            value={strategy.campaignTheme}
            onChange={e => update('campaignTheme', e.target.value)}
          />
        </div>

        {/* Special events */}
        <div className="cs-field cs-field-full">
          <label className="cs-label">Special Dates / Events This Month</label>
          <input
            className="cs-input"
            type="text"
            placeholder="e.g. Mother's Day May 12, Product drop May 20, Brand anniversary May 28"
            value={strategy.specialEvents}
            onChange={e => update('specialEvents', e.target.value)}
          />
        </div>
      </div>

      <div className="cs-actions cs-actions-split">
        <button className="cs-btn cs-btn-ghost" onClick={onBack}>
          ← Back
        </button>
        <button
          className="cs-btn cs-btn-primary cs-btn-generate"
          disabled={!isValid}
          onClick={onGenerate}
        >
          🚀 Generate {totalPosts > 0 ? `${totalPosts} Posts` : 'Content'}
        </button>
      </div>
    </div>
  )
}
