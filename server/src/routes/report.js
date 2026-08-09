const fs = require('fs/promises')
const os = require('os')
const path = require('path')
const express = require('express')
const multer = require('multer')
const { analyzeMedicalReportByUrl } = require('../services/ark')
const {
  uploadReportImage,
  getTemporaryUrl,
  deleteReportImage
} = require('../services/cos')

const router = express.Router()
const uploadDir = path.join(os.tmpdir(), 'yinling-report-uploads')
const allowedImageExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.gif'])

function isImageFile(file) {
  const ext = path.extname(file.originalname || '').toLowerCase()
  return (
    (file.mimetype && file.mimetype.startsWith('image/')) ||
    allowedImageExts.has(ext)
  )
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    fs.mkdir(uploadDir, { recursive: true })
      .then(() => cb(null, uploadDir))
      .catch((err) => cb(err))
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg'
    cb(null, `report-${Date.now()}-${Math.random().toString(16).slice(2)}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter(_req, file, cb) {
    if (isImageFile(file)) {
      cb(null, true)
      return
    }
    cb(new Error('Only image files are allowed'))
  }
})

async function removeLocalFile(filePath) {
  if (!filePath) return

  try {
    await fs.unlink(filePath)
  } catch (err) {
    console.warn('[report/analyze] failed to remove temp file:', err.message)
  }
}

async function removeCosObject(key) {
  if (!key) return

  try {
    await deleteReportImage(key)
  } catch (err) {
    console.warn('[report/analyze] failed to delete COS object:', err.message)
  }
}

router.post('/analyze', async (req, res) => {
  let cosKey = ''

  try {
    const { imageUrl } = req.body

    let analysisUrl = imageUrl

    if (!imageUrl && req.file) {
      const uploaded = await uploadReportImage(req.file)
      cosKey = uploaded.key
      analysisUrl = await getTemporaryUrl(cosKey)
    } else if (!imageUrl && !req.file) {
      return res.status(400).json({ success: false, message: '缺少图片文件或图片URL' })
    }

    const result = await analyzeMedicalReportByUrl(analysisUrl)

    res.json({
      success: true,
      data: result
    })
  } catch (err) {
    console.error('[report/analyze]', err.message)
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '报告分析失败'
    })
  } finally {
    await removeCosObject(cosKey)
    await removeLocalFile(req.file && req.file.path)
  }
})

module.exports = router