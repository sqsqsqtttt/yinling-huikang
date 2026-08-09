const express = require('express')
const { getConnection } = require('../database/connection')
const config = require('../config')

const router = express.Router()

/**
 * 根据 cos_key 生成视频播放 URL
 * 优先使用 COS 签名 URL（需配置密钥），否则使用公开域名拼接
 */
function buildVideoUrl(cosKey) {
  if (!cosKey) return ''
  const domain = config.cos.domain
  return `${domain}/${cosKey}`
}

/**
 * GET /api/courses
 * 获取所有已启用的课程列表
 */
router.get('/', async (req, res) => {
  const conn = await getConnection()
  try {
    const [rows] = await conn.execute(
      'SELECT * FROM courses WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    )

    const courses = rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description || '',
      coverUrl: row.cover_url || '',
      videoUrl: buildVideoUrl(row.cos_key),
      duration: row.duration || 15,
      level: row.level || 1,
      category: row.category || '运动',
      hasVideo: Boolean(row.cos_key && row.cos_key.trim())
    }))

    res.json({ success: true, data: courses })
  } catch (err) {
    console.error('[courses] 获取课程列表失败:', err.message)
    res.status(500).json({ success: false, message: '获取课程列表失败' })
  } finally {
    conn.release()
  }
})

/**
 * GET /api/courses/:id
 * 获取单个课程详情（含视频播放 URL）
 */
router.get('/:id', async (req, res) => {
  const { id } = req.params

  const conn = await getConnection()
  try {
    const [rows] = await conn.execute(
      'SELECT * FROM courses WHERE id = ? AND is_active = 1',
      [id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: '课程不存在' })
    }

    const row = rows[0]
    const course = {
      id: row.id,
      title: row.title,
      description: row.description || '',
      coverUrl: row.cover_url || '',
      videoUrl: buildVideoUrl(row.cos_key),
      duration: row.duration || 15,
      level: row.level || 1,
      category: row.category || '运动',
      hasVideo: Boolean(row.cos_key && row.cos_key.trim())
    }

    res.json({ success: true, data: course })
  } catch (err) {
    console.error('[courses] 获取课程详情失败:', err.message)
    res.status(500).json({ success: false, message: '获取课程详情失败' })
  } finally {
    conn.release()
  }
})

module.exports = router
