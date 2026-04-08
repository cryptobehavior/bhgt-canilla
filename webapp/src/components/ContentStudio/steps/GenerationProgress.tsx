import * as React from 'react'
import { GenerationProgress as ProgressType, MonthlyContentPlan, PLATFORM_EMOJIS } from '../types'

interface Props {
  progress: ProgressType
  onDone: (plan: MonthlyContentPlan) => void
}

const PHASES = [
  { key: 'strategy', label: 'Content Strategy', icon: '🗺️' },
  { key: 'week1', label: 'Week 1 Posts', icon: '✍️' },
  { key: 'week2', label: 'Week 2 Posts', icon: '✍️' },
  { key: 'week3', label: 'Week 3 Posts', icon: '✍️' },
  { key: 'week4', label: 'Week 4 Posts', icon: '✍️' },
  { key: 'influencer', label: 'Influencer Brief', icon: '🤝' },
  { key: 'complete', label: 'Complete!', icon: '🎉' }
]

const WEEK_KEYS = ['week1', 'week2', 'week3', 'week4']

function getPhaseIndex(phase: string): number {
  return PHASES.findIndex(p => p.key === phase)
}

export const GenerationProgress: React.FC<Props> = ({ progress, onDone }) => {
  const currentPhaseIndex = getPhaseIndex(progress.phase)
  const postCount = progress.currentPlan.posts?.length || 0
  const weeksDone = WEEK_KEYS.filter(
    (_, i) => currentPhaseIndex > i + 1
  ).length
  const plan = progress.currentPlan as MonthlyContentPlan

  const isDone = progress.phase === 'complete' && progress.progress >= 100

  return (
    <div className="cs-step cs-step-generating">
      <div className="cs-gen-header">
        <div className="cs-gen-icon">{isDone ? '🎉' : '🤖'}</div>
        <h2 className="cs-gen-title">
          {isDone ? 'Your Content Plan is Ready!' : 'Generating Your Content Plan…'}
        </h2>
        <p className="cs-gen-message">{progress.message}</p>
      </div>

      {/* Progress bar */}
      <div className="cs-progress-bar-wrap">
        <div
          className="cs-progress-bar-fill"
          style={{ width: `${progress.progress}%` }}
        />
      </div>
      <p className="cs-progress-pct">{Math.round(progress.progress)}%</p>

      {/* Phase checklist */}
      <div className="cs-phase-list">
        {PHASES.filter(p => p.key !== 'complete').map((phase, i) => {
          const done = currentPhaseIndex > i
          const active = currentPhaseIndex === i
          return (
            <div
              key={phase.key}
              className={`cs-phase-item ${done ? 'cs-phase-item--done' : ''} ${active ? 'cs-phase-item--active' : ''}`}
            >
              <span className="cs-phase-icon">
                {done ? '✅' : active ? '⏳' : '○'}
              </span>
              <span>{phase.icon} {phase.label}</span>
              {phase.key.startsWith('week') && done && (
                <span className="cs-phase-badge">done</span>
              )}
            </div>
          )
        })}
      </div>

      {/* Live preview stats */}
      {postCount > 0 && (
        <div className="cs-gen-stats">
          <div className="cs-gen-stat">
            <span className="cs-gen-stat-val">{postCount}</span>
            <span className="cs-gen-stat-lbl">Posts Written</span>
          </div>
          <div className="cs-gen-stat">
            <span className="cs-gen-stat-val">{weeksDone}/4</span>
            <span className="cs-gen-stat-lbl">Weeks Complete</span>
          </div>
          {plan.strategy?.platforms && (
            <div className="cs-gen-stat">
              <span className="cs-gen-stat-val">
                {plan.strategy.platforms.map(p => PLATFORM_EMOJIS[p]).join('')}
              </span>
              <span className="cs-gen-stat-lbl">Platforms</span>
            </div>
          )}
        </div>
      )}

      {/* Month theme preview */}
      {progress.currentPlan.monthTheme && (
        <div className="cs-gen-theme">
          <span className="cs-gen-theme-label">Month Theme:</span>
          <span className="cs-gen-theme-val">"{progress.currentPlan.monthTheme}"</span>
        </div>
      )}

      {isDone && (
        <div className="cs-actions">
          <button
            className="cs-btn cs-btn-primary"
            onClick={() => onDone(plan)}
          >
            View Your Content Plan →
          </button>
        </div>
      )}
    </div>
  )
}
