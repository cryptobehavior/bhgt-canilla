import * as React from 'react'
import {
  BrandInfo,
  ContentStrategyConfig,
  GenerationProgress,
  MonthlyContentPlan,
  WizardStep,
  DEFAULT_CONTENT_PILLARS
} from './types'
import { BrandSetup } from './steps/BrandSetup'
import { ContentStrategy } from './steps/ContentStrategy'
import { GenerationProgress as ProgressStep } from './steps/GenerationProgress'
import { ContentCalendar } from './steps/ContentCalendar'
import './ContentStudioPage.css'

const DEFAULT_BRAND: BrandInfo = {
  name: '',
  industry: '',
  voice: 'friendly',
  targetAudience: '',
  productsOrServices: '',
  uniqueValueProp: '',
  websiteOrHandle: ''
}

function getDefaultMonth(): string {
  const now = new Date()
  // Default to next month
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return next.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const DEFAULT_STRATEGY: ContentStrategyConfig = {
  platforms: ['instagram', 'linkedin'],
  postsPerWeekPerPlatform: 3,
  contentPillars: [DEFAULT_CONTENT_PILLARS[0], DEFAULT_CONTENT_PILLARS[1], DEFAULT_CONTENT_PILLARS[2]],
  monthYear: getDefaultMonth(),
  specialEvents: '',
  campaignTheme: ''
}

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001'

const STEP_LABELS: Record<WizardStep, string> = {
  brand: 'Brand',
  strategy: 'Strategy',
  generating: 'Generating',
  review: 'Review'
}

const STEP_ORDER: WizardStep[] = ['brand', 'strategy', 'generating', 'review']

export const ContentStudioPage: React.FC = () => {
  const [step, setStep] = React.useState<WizardStep>('brand')
  const [brandInfo, setBrandInfo] = React.useState<BrandInfo>(DEFAULT_BRAND)
  const [strategy, setStrategy] = React.useState<ContentStrategyConfig>(DEFAULT_STRATEGY)
  const [generationProgress, setGenerationProgress] = React.useState<GenerationProgress>({
    phase: 'strategy',
    message: 'Initializing…',
    progress: 0,
    completedWeeks: 0,
    currentPlan: {}
  })
  const [finalPlan, setFinalPlan] = React.useState<MonthlyContentPlan | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const startGeneration = async () => {
    setStep('generating')
    setError(null)
    setGenerationProgress({
      phase: 'strategy',
      message: 'Connecting to AI…',
      progress: 2,
      completedWeeks: 0,
      currentPlan: {}
    })

    try {
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandInfo, strategy })
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new Error(`API error ${response.status}: ${errText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const jsonStr = line.slice(6).trim()
          if (!jsonStr) continue

          try {
            const event = JSON.parse(jsonStr)

            if (event.type === 'error') {
              setError(event.error || 'Generation failed')
              setStep('brand')
              return
            }

            if (event.type === 'done' && event.data) {
              const plan = event.data as MonthlyContentPlan
              setFinalPlan(plan)
              setGenerationProgress(prev => ({
                ...prev,
                phase: 'complete',
                message: event.message || 'Done!',
                progress: 100,
                currentPlan: plan
              }))
              return
            }

            // Progress / strategy / posts / influencer events
            setGenerationProgress(prev => ({
              ...prev,
              phase: event.phase || prev.phase,
              message: event.message || prev.message,
              progress: event.progress ?? prev.progress,
              currentPlan: event.data
                ? { ...prev.currentPlan, ...event.data }
                : prev.currentPlan
            }))
          } catch {
            // Ignore malformed SSE lines
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      if (msg.includes('Failed to fetch') || msg.includes('ECONNREFUSED')) {
        setError(
          'Cannot reach the API server. Make sure you started it:\n\ncd api && npm install && cp .env.example .env\n# Add your ANTHROPIC_API_KEY to .env\nnpm run dev'
        )
      } else {
        setError(msg)
      }
      setStep('strategy')
    }
  }

  const handleDone = (plan: MonthlyContentPlan) => {
    setFinalPlan(plan)
    setStep('review')
  }

  const handleRegenerate = () => {
    setFinalPlan(null)
    setStep('strategy')
  }

  const stepIndex = STEP_ORDER.indexOf(step)

  return (
    <div className="cs-page">
      {/* Header */}
      <div className="cs-header">
        <div className="cs-header-inner">
          <h1 className="cs-logo">🎨 Content Studio</h1>
          <p className="cs-tagline">Generate a full month of social + influencer content in minutes</p>
        </div>
      </div>

      {/* Wizard stepper */}
      {step !== 'review' && (
        <div className="cs-stepper">
          {STEP_ORDER.filter(s => s !== 'review').map((s, i) => (
            <div
              key={s}
              className={`cs-stepper-item ${stepIndex > i ? 'cs-stepper-item--done' : ''} ${stepIndex === i ? 'cs-stepper-item--active' : ''}`}
            >
              <span className="cs-stepper-dot">{stepIndex > i ? '✓' : i + 1}</span>
              <span className="cs-stepper-label">{STEP_LABELS[s]}</span>
              {i < STEP_ORDER.filter(s => s !== 'review').length - 1 && (
                <span className="cs-stepper-line" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="cs-error-banner">
          <strong>⚠️ Error</strong>
          <pre>{error}</pre>
          <button className="cs-btn cs-btn-ghost" onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      {/* Step content */}
      <div className="cs-content">
        {step === 'brand' && (
          <BrandSetup
            brandInfo={brandInfo}
            onChange={setBrandInfo}
            onNext={() => setStep('strategy')}
          />
        )}
        {step === 'strategy' && (
          <ContentStrategy
            strategy={strategy}
            onChange={setStrategy}
            onBack={() => setStep('brand')}
            onGenerate={startGeneration}
          />
        )}
        {step === 'generating' && (
          <ProgressStep
            progress={generationProgress}
            onDone={handleDone}
          />
        )}
        {step === 'review' && finalPlan && (
          <ContentCalendar
            plan={finalPlan}
            onRegenerate={handleRegenerate}
          />
        )}
      </div>
    </div>
  )
}
