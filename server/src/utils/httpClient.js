const https = require('https')
const config = require('../config')

// 云托管环境调用外部 HTTPS 接口时规避 SSL 证书校验问题
const httpsAgent = new https.Agent({ rejectUnauthorized: false })

function postJson(url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const payload = JSON.stringify(body)

    const req = https.request(
      {
        hostname: urlObj.hostname,
        port: urlObj.port || 443,
        path: `${urlObj.pathname}${urlObj.search}`,
        method: 'POST',
        headers: {
          ...headers,
          'Content-Length': Buffer.byteLength(payload)
        },
        agent: httpsAgent
      },
      (res) => {
        let raw = ''
        res.on('data', (chunk) => {
          raw += chunk
        })
        res.on('end', () => {
          let data
          try {
            data = raw ? JSON.parse(raw) : {}
          } catch (err) {
            reject(new Error('火山方舟响应解析失败'))
            return
          }

          resolve({
            status: res.statusCode,
            data
          })
        })
      }
    )

    req.on('error', reject)
    req.write(payload)
    req.end()
  })
}

module.exports = {
  postJson,
  httpsAgent
}
