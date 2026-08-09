const express = require('express')
const cors = require('cors')
const config = require('./config')
const { initDatabase, initTables } = require('./database/connection')
const chatRouter = require('./routes/chat')
const reportRouter = require('./routes/report')
const authRouter = require('./routes/auth')
const courseRouter = require('./routes/course')

const app = express()

app.use(cors())
app.use(express.json({ limit: '15mb' }))
app.use(express.urlencoded({ extended: true, limit: '15mb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: '银龄慧康后端运行中',
    model: config.arkModel,
    hasApiKey: Boolean(config.arkApiKey)
  })
})

app.use('/api/auth', authRouter)
app.use('/api/chat', chatRouter)
app.use('/api/report', reportRouter)
app.use('/api/courses', courseRouter)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: '接口不存在' })
})

app.use((err, _req, res, _next) => {
  console.error('[server]', err)
  res.status(500).json({ success: false, message: '服务器内部错误' })
})

async function startServer() {
  await initDatabase()
  await initTables()

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`银龄慧康后端已启动: http://0.0.0.0:${config.port}`)
    console.log(`健康检查: http://127.0.0.1:${config.port}/api/health`)
  })
}

startServer()