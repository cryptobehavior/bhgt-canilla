import 'dotenv/config'
import express, { Request, Response } from 'express'
import cors from 'cors'
import { GenerateRequest } from './types'
import { generateFullContentPlan } from './generator'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001'] }))
app.use(express.json({ limit: '2mb' }))

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', apiKeySet: !!process.env.ANTHROPIC_API_KEY })
})

// Main generation endpoint — streams SSE events
app.post('/api/generate', async (req: Request, res: Response) => {
  const { brandInfo, strategy } = req.body as GenerateRequest

  if (!brandInfo || !strategy) {
    res.status(400).json({ error: 'brandInfo and strategy are required' })
    return
  }

  if (!brandInfo.name || !brandInfo.industry || !strategy.platforms?.length) {
    res.status(400).json({ error: 'Missing required brand or strategy fields' })
    return
  }

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  const send = (data: object) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`)
    // Flush if supported
    if (typeof (res as any).flush === 'function') {
      (res as any).flush()
    }
  }

  try {
    const plan = await generateFullContentPlan(brandInfo, strategy, event => {
      send(event)
    })

    send({
      type: 'done',
      phase: 'complete',
      message: `Your ${plan.posts.length}-post content plan is ready!`,
      progress: 100,
      data: plan
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed'
    send({ type: 'error', error: message })
  } finally {
    res.end()
  }
})

app.listen(PORT, () => {
  console.log(`\n🚀 Content Studio API running on http://localhost:${PORT}`)
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠️  ANTHROPIC_API_KEY is not set — copy .env.example to .env and add your key')
  } else {
    console.log('✅ Anthropic API key detected')
  }
})
