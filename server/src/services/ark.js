const config = require('../config')
const { postJson } = require('../utils/httpClient')

const CHAT_SYSTEM_PROMPT = `你是「问小康」，银龄慧康 App 的智能健康助手，专门为老年人及其家属提供健康咨询。
回答要求：
1. 语气温暖、耐心、通俗易懂，避免过多专业术语
2. 涉及具体诊断或用药时，提醒用户咨询正规医疗机构
3. 回答简洁有条理，单次回复控制在 300 字以内
4. 可以关心老人的日常生活和情绪`

const REPORT_SYSTEM_PROMPT = `你是一位专业的医疗健康报告解读助手，擅长解读体检报告、化验单、检查报告。
请根据用户上传的报告图片，用通俗易懂的中文输出分析结果，结构如下：
【报告类型】（如能识别）
【主要指标解读】（逐项说明是否正常及含义）
【需要关注的问题】（如有）
【健康建议】（饮食、运动、复查等）
【温馨提示】提醒此分析仅供参考，不能替代医生诊断

注意：看不清的内容请如实说明，不要编造数据。`

function parseArkResponse(data) {
  if (!data) {
    return { text: '', responseId: null }
  }

  if (data.output && Array.isArray(data.output)) {
    for (let i = data.output.length - 1; i >= 0; i -= 1) {
      const item = data.output[i]
      if (item.type === 'message' && Array.isArray(item.content)) {
        const text = item.content
          .map((part) => part.text || part.output_text || '')
          .join('')
          .trim()
        if (text) {
          return { text, responseId: data.id || null }
        }
      }
    }
  }

  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return { text: data.output_text.trim(), responseId: data.id || null }
  }

  if (Array.isArray(data.choices) && data.choices[0]?.message?.content) {
    return {
      text: String(data.choices[0].message.content).trim(),
      responseId: data.id || null
    }
  }

  return { text: '', responseId: data.id || null }
}

async function callArkResponses(payload) {
  const { status, data } = await postJson(
    `${config.arkBaseUrl}/responses`,
    payload,
    {
      Authorization: `Bearer ${config.arkApiKey}`,
      'Content-Type': 'application/json'
    }
  )

  if (status < 200 || status >= 300) {
    const message =
      data?.error?.message ||
      data?.message ||
      `火山方舟 API 请求失败 (${status})`
    const err = new Error(message)
    err.status = status
    err.detail = data
    throw err
  }

  return data
}

function buildDataUri(base64, mimeType) {
  const cleaned = base64.replace(/^data:[^;]+;base64,/, '')
  return `data:${mimeType};base64,${cleaned}`
}

async function chatWithText(message, previousResponseId) {
  const payload = {
    model: config.arkModel,
    input: previousResponseId
      ? [{ role: 'user', content: message }]
      : [
          { role: 'system', content: CHAT_SYSTEM_PROMPT },
          { role: 'user', content: message }
        ]
  }

  if (previousResponseId) {
    payload.previous_response_id = previousResponseId
  }

  const data = await callArkResponses(payload)
  return parseArkResponse(data)
}

async function chatWithVoice(audioBase64, audioFormat = 'mp3', previousResponseId) {
  const dataUri = buildDataUri(audioBase64, `audio/${audioFormat}`)

  const userContent = [
    {
      type: 'input_audio',
      audio_url: dataUri
    },
    {
      type: 'input_text',
      text: '请识别我这段语音的内容，并以问小康健康助手的身份给出温暖、专业的回复。'
    }
  ]

  const input = [{ role: 'user', content: userContent }]
  const payload = {
    model: config.arkModel,
    input: [{ role: 'system', content: CHAT_SYSTEM_PROMPT }, ...input]
  }

  if (previousResponseId) {
    payload.previous_response_id = previousResponseId
  }

  try {
    const data = await callArkResponses(payload)
    return parseArkResponse(data)
  } catch (audioErr) {
    const fallbackPayload = {
      model: config.arkModel,
      input: [
        { role: 'system', content: CHAT_SYSTEM_PROMPT },
        {
          role: 'user',
          content:
            '我刚通过语音向您提问，但当前环境暂无法直接识别语音。请用温暖语气告诉我：您可以打字描述您的健康问题，我会认真为您解答。'
        }
      ]
    }
    if (previousResponseId) {
      fallbackPayload.previous_response_id = previousResponseId
    }
    const data = await callArkResponses(fallbackPayload)
    const result = parseArkResponse(data)
    result.voiceFallback = true
    result.voiceError = audioErr.message
    return result
  }
}

async function analyzeMedicalReportByUrl(imageUrl) {
  const payload = {
    model: config.arkModel,
    input: [
      { role: 'system', content: REPORT_SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'input_image',
            image_url: imageUrl
          },
          {
            type: 'input_text',
            text: '请详细解读这份医疗报告，按系统提示的结构输出分析结果。'
          }
        ]
      }
    ]
  }

  const data = await callArkResponses(payload)
  const { text, responseId } = parseArkResponse(data)

  if (!text) {
    throw new Error('未能从 AI 响应中解析出分析结果，请换一张更清晰的照片重试')
  }

  const titleMatch = text.match(/【报告类型】[：:]\s*(.+)/)
  const title = titleMatch ? titleMatch[1].trim().slice(0, 30) : '医疗报告分析'

  return { analysis: text, title, responseId }
}

module.exports = {
  chatWithText,
  chatWithVoice,
  analyzeMedicalReportByUrl,
  parseArkResponse
}
