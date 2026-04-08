# Content Studio

Generate a **full month of social media + influencer content** for any brand in under 10 minutes using Claude AI.

## What It Generates

In a single session you get:

- **Monthly content calendar** — posts for every selected platform across 4 weeks
- **Platform-optimized captions** — Instagram, Twitter/X, LinkedIn, TikTok, Facebook
- **Hashtag strategy** — primary (branded), secondary (industry), niche (community)
- **Visual direction** — what each post should look like
- **Best posting times** — per post
- **Influencer brief** — full package: brand story, key messages, do's/don'ts, sample captions, deliverables
- **CSV export** — drop directly into your content scheduler

## Quick Start

### 1. Start the API backend

```bash
cd api
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
npm run dev
```

The API starts on `http://localhost:3001`.

### 2. Start the frontend

```bash
cd webapp
npm start
```

### 3. Open Content Studio

Navigate to: **http://localhost:3000/content-studio**

No wallet connection required.

## Workflow

| Step | Time | What You Do |
|------|------|-------------|
| Brand Setup | ~2 min | Enter brand name, industry, voice, audience, products |
| Content Strategy | ~2 min | Pick platforms, frequency, pillars, month, campaign theme |
| AI Generation | ~5-10 min | Watch Claude write all your content live |
| Review & Export | ~15-30 min | Review posts, edit as needed, export CSV |

**Total: under 1 hour for a full month of content across all platforms**

## Environment Variables

```env
# api/.env
ANTHROPIC_API_KEY=sk-ant-...   # Required
PORT=3001                       # Optional, default 3001
```

## Architecture

```
┌─────────────────────┐     SSE stream     ┌──────────────────────┐
│  React Frontend     │◄──────────────────│  Express API (api/)  │
│  /content-studio    │   POST /api/gen    │                      │
│  webapp/src/        │──────────────────►│  Claude Opus 4.6     │
│  ContentStudio/     │                   │  via Anthropic SDK   │
└─────────────────────┘                   └──────────────────────┘
```

Content is generated in 6 phases streamed back in real time:
1. Content strategy (themes, weekly arcs)
2. Week 1 posts
3. Week 2 posts
4. Week 3 posts
5. Week 4 posts
6. Influencer brief
