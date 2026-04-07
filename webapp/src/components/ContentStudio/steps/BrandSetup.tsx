import * as React from 'react'
import { BrandInfo, BrandVoice } from '../types'

interface Props {
  brandInfo: BrandInfo
  onChange: (info: BrandInfo) => void
  onNext: () => void
}

const VOICE_OPTIONS: Array<{ value: BrandVoice; label: string; desc: string }> = [
  { value: 'professional', label: 'Professional', desc: 'Authoritative, polished, trustworthy' },
  { value: 'casual', label: 'Casual', desc: 'Relaxed, approachable, conversational' },
  { value: 'playful', label: 'Playful', desc: 'Fun, witty, energetic, emoji-friendly' },
  { value: 'inspirational', label: 'Inspirational', desc: 'Motivating, uplifting, purpose-driven' },
  { value: 'authoritative', label: 'Authoritative', desc: 'Expert, data-driven, thought leader' },
  { value: 'friendly', label: 'Friendly', desc: 'Warm, empathetic, community-focused' }
]

const INDUSTRY_OPTIONS = [
  'E-commerce / Retail',
  'Fashion & Beauty',
  'Food & Beverage',
  'Health & Wellness',
  'Technology',
  'Finance',
  'Real Estate',
  'Travel & Hospitality',
  'Education',
  'Entertainment',
  'Fitness',
  'Professional Services',
  'Non-profit',
  'Automotive',
  'Home & Garden',
  'Other'
]

export const BrandSetup: React.FC<Props> = ({ brandInfo, onChange, onNext }) => {
  const update = (field: keyof BrandInfo, value: string) =>
    onChange({ ...brandInfo, [field]: value })

  const isValid =
    brandInfo.name.trim() &&
    brandInfo.industry &&
    brandInfo.voice &&
    brandInfo.targetAudience.trim() &&
    brandInfo.productsOrServices.trim() &&
    brandInfo.uniqueValueProp.trim()

  return (
    <div className="cs-step">
      <div className="cs-step-header">
        <span className="cs-step-num">1</span>
        <div>
          <h2 className="cs-step-title">Brand Setup</h2>
          <p className="cs-step-sub">Tell us about your brand so we can craft the perfect voice</p>
        </div>
      </div>

      <div className="cs-form-grid">
        <div className="cs-field cs-field-full">
          <label className="cs-label">Brand / Company Name *</label>
          <input
            className="cs-input"
            type="text"
            placeholder="e.g. Luna Skincare"
            value={brandInfo.name}
            onChange={e => update('name', e.target.value)}
          />
        </div>

        <div className="cs-field">
          <label className="cs-label">Industry *</label>
          <select
            className="cs-input"
            value={brandInfo.industry}
            onChange={e => update('industry', e.target.value)}
          >
            <option value="">Select industry…</option>
            {INDUSTRY_OPTIONS.map(opt => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="cs-field">
          <label className="cs-label">Website or Main Social Handle</label>
          <input
            className="cs-input"
            type="text"
            placeholder="@yourbrand or www.yourbrand.com"
            value={brandInfo.websiteOrHandle}
            onChange={e => update('websiteOrHandle', e.target.value)}
          />
        </div>

        <div className="cs-field cs-field-full">
          <label className="cs-label">Target Audience *</label>
          <textarea
            className="cs-input cs-textarea"
            placeholder="e.g. Women 25-40, health-conscious, interested in clean beauty, primarily in urban areas"
            value={brandInfo.targetAudience}
            onChange={e => update('targetAudience', e.target.value)}
            rows={2}
          />
        </div>

        <div className="cs-field cs-field-full">
          <label className="cs-label">Products / Services *</label>
          <textarea
            className="cs-input cs-textarea"
            placeholder="e.g. Natural skincare products: serums, moisturizers, face oils. All ingredients are plant-based and cruelty-free."
            value={brandInfo.productsOrServices}
            onChange={e => update('productsOrServices', e.target.value)}
            rows={2}
          />
        </div>

        <div className="cs-field cs-field-full">
          <label className="cs-label">Unique Value Proposition *</label>
          <textarea
            className="cs-input cs-textarea"
            placeholder="e.g. The only skincare brand that combines ancient botanical wisdom with modern dermatology, delivering visible results in 14 days."
            value={brandInfo.uniqueValueProp}
            onChange={e => update('uniqueValueProp', e.target.value)}
            rows={2}
          />
        </div>

        <div className="cs-field cs-field-full">
          <label className="cs-label">Brand Voice *</label>
          <div className="cs-voice-grid">
            {VOICE_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`cs-voice-card ${brandInfo.voice === opt.value ? 'cs-voice-card--active' : ''}`}
                onClick={() => update('voice', opt.value)}
              >
                <strong>{opt.label}</strong>
                <span>{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cs-actions">
        <button className="cs-btn cs-btn-primary" disabled={!isValid} onClick={onNext}>
          Next: Content Strategy →
        </button>
      </div>
    </div>
  )
}
