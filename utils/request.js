const apiConfig = require('../config/api')

function parseResponseBody(data) {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch (e) {
      return { success: false, message: data }
    }
  }
  return data
}

function handleBusinessResponse(res, resolve, reject) {
  const statusCode = res.statusCode || res.status
  const body = parseResponseBody(res.data)

  if (statusCode >= 200 && statusCode < 300 && body && body.success) {
    resolve(body)
    return
  }

  const message = (body && body.message) || `请求失败 (${statusCode})`
  reject(new Error(message))
}

function requestLocal(options) {
  const { baseUrl, timeout } = apiConfig.local

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(options.header || {})
      },
      timeout: options.timeout || timeout,
      success(res) {
        handleBusinessResponse(res, resolve, reject)
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络请求失败，请确认本地后端已启动'))
      }
    })
  })
}

function requestCloud(options) {
  const { env, service, timeout } = apiConfig.cloud

  if (!wx.cloud) {
    return Promise.reject(new Error('当前基础库不支持云能力，请升级微信版本'))
  }

  return new Promise((resolve, reject) => {
    wx.cloud.callContainer({
      config: { env },
      path: options.url,
      method: options.method || 'GET',
      header: {
        'X-WX-SERVICE': service,
        'Content-Type': 'application/json',
        ...(options.header || {})
      },
      data: options.data,
      timeout: options.timeout || timeout,
      success(res) {
        handleBusinessResponse(res, resolve, reject)
      },
      fail(err) {
        const msg = err.errMsg || err.message || '云托管请求失败'
        if (msg.includes("Cloud API isn't enabled") || msg.includes('cloud init')) {
          reject(new Error('云 API 未初始化，请检查 app.js 中 wx.cloud.init 配置'))
          return
        }
        reject(new Error(msg))
      }
    })
  })
}

function request(options) {
  if (apiConfig.mode === 'local') {
    return requestLocal(options)
  }
  return requestCloud(options)
}

function uploadReportFile(filePath) {
  return new Promise((resolve, reject) => {
    const cloudPath = `medical-reports/${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`

    wx.cloud.uploadFile({
      cloudPath,
      filePath,
      success(uploadRes) {
        const fileID = uploadRes.fileID
        
        wx.cloud.getTempFileURL({
          fileList: [fileID],
          success(tempRes) {
            const tempUrl = tempRes.fileList[0].tempFileURL
            if (!tempUrl) {
              reject(new Error('获取临时URL失败'))
              return
            }
            
            request({
              url: '/api/report/analyze',
              method: 'POST',
              data: { imageUrl: tempUrl }
            }).then(resolve).catch(reject)
          },
          fail(err) {
            reject(new Error('获取临时URL失败: ' + err.errMsg))
          }
        })
      },
      fail(err) {
        reject(new Error('云存储上传失败: ' + err.errMsg))
      }
    })
  })
}

function chatText(message, previousResponseId) {
  return request({
    url: '/api/chat',
    method: 'POST',
    data: {
      type: 'text',
      message,
      previousResponseId: previousResponseId || undefined
    }
  })
}

function chatVoice(audioBase64, previousResponseId, audioFormat = 'mp3') {
  return request({
    url: '/api/chat',
    method: 'POST',
    data: {
      type: 'voice',
      audioBase64,
      audioFormat,
      previousResponseId: previousResponseId || undefined
    }
  })
}

function analyzeReport(filePath) {
  return uploadReportFile(filePath)
}

function login(code, userInfo) {
  return request({
    url: '/api/auth/login',
    method: 'POST',
    data: {
      code,
      userInfo
    }
  })
}

function getUserInfo(userId) {
  return request({
    url: `/api/auth/user/${userId}`,
    method: 'GET'
  })
}

module.exports = {
  request,
  chatText,
  chatVoice,
  analyzeReport,
  login,
  getUserInfo
}