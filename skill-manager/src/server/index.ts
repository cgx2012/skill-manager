import express from 'express'
import cors from 'cors'
import { skillsRouter } from './routes/skills'
import { marketRouter } from './routes/market'
import { configRouter } from './routes/config'
import { dialogRouter } from './routes/dialog'

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 路由
app.use('/api/skills', skillsRouter)
app.use('/api/market', marketRouter)
app.use('/api/config', configRouter)
app.use('/api/dialog', dialogRouter)

// 错误处理
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err)
  res.status(500).json({ error: err.message })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
