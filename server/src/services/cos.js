const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const COS = require('cos-nodejs-sdk-v5')
const config = require('../config')

const cos = new COS({
  SecretId: config.cos.secretId,
  SecretKey: config.cos.secretKey
})

function ensureCosCredentials() {
  if (!config.cos.secretId || !config.cos.secretKey) {
    const err = new Error('COS credentials are not configured')
    err.status = 500
    throw err
  }
}

function extFromMime(mimeType) {
  if (mimeType === 'image/png') return '.png'
  if (mimeType === 'image/webp') return '.webp'
  if (mimeType === 'image/bmp') return '.bmp'
  if (mimeType === 'image/gif') return '.gif'
  return '.jpg'
}

function buildReportImageKey(file) {
  const originalExt = path.extname(file.originalname || '').toLowerCase()
  const ext = originalExt || extFromMime(file.mimetype)
  const randomId = crypto.randomUUID()

  return `medical-reports/${Date.now()}-${randomId}${ext}`
}

function uploadReportImage(file) {
  ensureCosCredentials()

  const key = buildReportImageKey(file)

  return new Promise((resolve, reject) => {
    cos.putObject(
      {
        Bucket: config.cos.bucket,
        Region: config.cos.region,
        Key: key,
        Body: fs.createReadStream(file.path),
        ContentType: file.mimetype || 'application/octet-stream'
      },
      (err) => {
        if (err) {
          reject(err)
          return
        }
        resolve({ key })
      }
    )
  })
}

function getTemporaryUrl(key) {
  ensureCosCredentials()

  return new Promise((resolve, reject) => {
    cos.getObjectUrl(
      {
        Bucket: config.cos.bucket,
        Region: config.cos.region,
        Key: key,
        Sign: true,
        Expires: config.cos.signedUrlExpires
      },
      (err, data) => {
        if (err) {
          reject(err)
          return
        }

        const url = data && data.Url
        if (!url) {
          reject(new Error('Failed to generate COS temporary URL'))
          return
        }

        resolve(url.startsWith('http') ? url : `https://${url}`)
      }
    )
  })
}

function deleteReportImage(key) {
  if (!key || !config.cos.secretId || !config.cos.secretKey) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    cos.deleteObject(
      {
        Bucket: config.cos.bucket,
        Region: config.cos.region,
        Key: key
      },
      (err) => {
        if (err) {
          reject(err)
          return
        }
        resolve()
      }
    )
  })
}

module.exports = {
  uploadReportImage,
  getTemporaryUrl,
  deleteReportImage
}
