require('dotenv').config()

const config = {
  port: Number(process.env.PORT) || 3000,
  arkApiKey: process.env.ARK_API_KEY || '',
  arkModel: process.env.ARK_MODEL || '',
  arkBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  wechat: {
    appId: process.env.WECHAT_APPID || '',
    appSecret: process.env.WECHAT_APPSECRET || ''
  },
  cloud: {
    env: process.env.CLOUD_ENV || ''
  },
  cos: {
    secretId: process.env.COS_SECRET_ID || '',
    secretKey: process.env.COS_SECRET_KEY || '',
    bucket: process.env.COS_BUCKET || '',
    region: process.env.COS_REGION || 'ap-chengdu',
    domain: process.env.COS_DOMAIN || '',
    signedUrlExpires: Number(process.env.COS_SIGNED_URL_EXPIRES) || 600
  }
}

if (!config.arkApiKey) {
  console.warn('[warn] ARK_API_KEY 未配置，请在 server/.env 中设置')
}

if (!config.wechat.appId || !config.wechat.appSecret) {
  console.warn('[warn] WECHAT_APPID/WECHAT_APPSECRET 未配置，登录功能不可用')
}

if (!config.cloud.env) {
  console.warn('[warn] CLOUD_ENV 未配置，云存储相关功能不可用')
}

if (!config.cos.secretId || !config.cos.secretKey) {
  console.warn('[warn] COS_SECRET_ID/COS_SECRET_KEY missing; report image upload is disabled')
}

module.exports = config