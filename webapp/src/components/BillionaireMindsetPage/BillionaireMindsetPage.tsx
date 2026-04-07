import * as React from 'react'
import { Page, Header, Button, Segment } from 'decentraland-ui'
import { Navbar } from 'decentraland-dapps/dist/containers'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import './BillionaireMindsetPage.css'

interface Framework {
  id: string
  number: number
  title: string
  role: string
  prompt: string
  placeholder?: string
}

const FRAMEWORKS: Framework[] = [
  {
    id: 'think_like_billionaire',
    number: 1,
    title: 'THINK LIKE A BILLIONAIRE',
    role: 'You are a thinking coach trained on the minds of Elon Musk, Naval Ravikant, Jeff Bezos, Griffin, Ferro, Buffett, and top polymaths.',
    prompt:
      'Reprogram my thought process to think in systems, long-term vision, leverage, and asymmetric outcomes. Give me daily mental models to shift from an average thinker to a billionaire thinker. Start with my current mindset blockers and replace them one by one.'
  },
  {
    id: 'superhuman_learning',
    number: 2,
    title: 'UNLOCK SUPERHUMAN LEARNING',
    role: 'You are a superhuman tutor. I want to learn any complex skill 10x faster than others.',
    prompt:
      'Create a weekly learning blueprint based on spaced repetition, interleaving, the Feynman technique, and active recall. Apply it to [insert topic]. I want to be in the top 1% in 90 days.',
    placeholder: '[insert topic]'
  },
  {
    id: 'unbreakable_discipline',
    number: 3,
    title: 'BUILD UNBREAKABLE DISCIPLINE',
    role: 'You are a high-performance behavioral engineer.',
    prompt:
      'Design a discipline operating system for me. I struggle with [insert weakness]. Build a system of non-negotiables, trigger-based habits, accountability loops, and identity shifts that make discipline automatic. Make it so my future self is embarrassed by my current self.'
  },
  {
    id: 'wealth_engine',
    number: 4,
    title: 'CREATE A WEALTH ENGINE',
    role: 'You are a wealth-building strategist trained on the principles of Ray Dalio, Warren Buffett, and Naval Ravikant.',
    prompt:
      'Based on my starting point of [insert current situation], build a 5-year wealth engine using leverage, compounding, asset accumulation, and cash flow systems. Include the specific vehicles, sequences, and mindset shifts required to go from my current state to financial freedom.'
  },
  {
    id: 'god_tier_life',
    number: 5,
    title: 'DESIGN A GOD-TIER LIFE',
    role: 'You are my high-performance architect.',
    prompt:
      'Help me design a god-tier life based on time freedom, health, wealth, relationships, and purpose. Create a daily system, environment design, people I must avoid, habits to master, and beliefs to rewire to become unstoppable.'
  },
  {
    id: 'compress_decades',
    number: 6,
    title: 'COMPRESS DECADES INTO DAYS',
    role: 'You are a time-leverage strategist.',
    prompt:
      'I want to achieve in 1 year what most take 10 years to do. Based on my goal: [insert goal], create a high-leverage blueprint using shortcuts, tools, delegation, automation, and AI to leapfrog everyone else.',
    placeholder: '[insert goal]'
  },
  {
    id: 'dream_version',
    number: 7,
    title: 'BE YOUR DREAM VERSION',
    role: 'You are a psychological reprogrammer.',
    prompt:
      'Based on my goal to become [insert ideal self], help me destroy my current limiting identity. Install a new operating self-image, thought pattern, and behaviour map that aligns with my highest version. Make the transformation feel inevitable.',
    placeholder: '[insert ideal self]'
  }
]

interface State {
  copiedId: string | null
  activeFramework: string | null
}

export default class BillionaireMindsetPage extends React.PureComponent<{}, State> {
  state: State = {
    copiedId: null,
    activeFramework: null
  }

  handleCopyPrompt = (framework: Framework) => {
    const fullPrompt = `${framework.role}\n\n${framework.prompt}`
    navigator.clipboard
      .writeText(fullPrompt)
      .then(() => {
        this.setState({ copiedId: framework.id })
        setTimeout(() => this.setState({ copiedId: null }), 2000)
      })
      .catch(() => {
        // Fallback for browsers without clipboard API
        const textarea = document.createElement('textarea')
        textarea.value = fullPrompt
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        this.setState({ copiedId: framework.id })
        setTimeout(() => this.setState({ copiedId: null }), 2000)
      })
  }

  handleToggleFramework = (id: string) => {
    this.setState(prev => ({
      activeFramework: prev.activeFramework === id ? null : id
    }))
  }

  render() {
    const { copiedId, activeFramework } = this.state

    return (
      <>
        <Navbar />
        <Page className="BillionaireMindsetPage">
          <div className="BillionaireMindsetPage__hero">
            <Header size="huge">{t('billionaire_page.title')}</Header>
            <p className="BillionaireMindsetPage__subtitle">{t('billionaire_page.subtitle')}</p>
          </div>

          <div className="BillionaireMindsetPage__grid">
            {FRAMEWORKS.map(framework => {
              const isActive = activeFramework === framework.id
              const isCopied = copiedId === framework.id

              return (
                <div
                  key={framework.id}
                  className={`BillionaireMindsetPage__card${isActive ? ' BillionaireMindsetPage__card--active' : ''}`}
                >
                  <div
                    className="BillionaireMindsetPage__card-header"
                    onClick={() => this.handleToggleFramework(framework.id)}
                  >
                    <span className="BillionaireMindsetPage__number">{framework.number}</span>
                    <Header size="small" className="BillionaireMindsetPage__card-title">
                      {framework.title}
                    </Header>
                    <span className="BillionaireMindsetPage__toggle">{isActive ? '▲' : '▼'}</span>
                  </div>

                  {isActive && (
                    <div className="BillionaireMindsetPage__card-body">
                      <Segment className="BillionaireMindsetPage__role">
                        <strong>{t('billionaire_page.role_label')}</strong>
                        <p>{framework.role}</p>
                      </Segment>
                      <div className="BillionaireMindsetPage__prompt">
                        <p>{framework.prompt}</p>
                      </div>
                      {framework.placeholder && (
                        <p className="BillionaireMindsetPage__placeholder-hint">
                          {t('billionaire_page.placeholder_hint', { placeholder: framework.placeholder })}
                        </p>
                      )}
                      <Button
                        primary
                        size="small"
                        onClick={() => this.handleCopyPrompt(framework)}
                      >
                        {isCopied ? t('billionaire_page.copied') : t('billionaire_page.copy_prompt')}
                      </Button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="BillionaireMindsetPage__footer">
            <p>{t('billionaire_page.footer')}</p>
          </div>
        </Page>
      </>
    )
  }
}
