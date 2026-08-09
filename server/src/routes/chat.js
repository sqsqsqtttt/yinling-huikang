const express = require('express')
const { chatWithText, chatWithVoice } = require('../services/ark')

const router = express.Router()

router.post('/', async (req, res) => {
  try {
    const { message, audioBase64, audioFormat, previousResponseId, type } = req.body || {}

    let result

    if (type === 'voice' || audioBase64) {
      if (!audioBase64) {
        return res.status(400).json({ success: false, message: '缺少语音数据 audioBase64' })
      }
      result = await chatWithVoice(audioBase64, audioFormat || 'mp3', previousResponseId)
    } else {
      if (!message || !String(message).trim()) {
        return res.status(400).json({ success: false, message: '消息内容不能为空' })
      }
      result = await chatWithText(String(message).trim(), previousResponseId)
    }

    if (!result.text) {
      return res.status(502).json({ success: false, message: 'AI 未返回有效内容' })
    }

    res.json({
      success: true,
      data: {
        reply: result.text,
        responseId: result.responseId,
        voiceFallback: result.voiceFallback || false
      }
    })
  } catch (err) {
    console.error('[chat]', err.message)
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '聊天服务异常'
    })
  }
})

module.exports = router
