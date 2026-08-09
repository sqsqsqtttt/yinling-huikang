const express = require('express')
const https = require('https')
const crypto = require('crypto')
const cloud = require('wx-server-sdk')
const User = require('../models/User')
const config = require('../config')

// 在云托管环境中初始化 wx-server-sdk
try {
  cloud.init({
    env: config.cloud.env
  })
  console.log('[auth] wx-server-sdk 初始化完成')
} catch (err) {
  console.warn('[auth] wx-server-sdk 初始化失败（可能是本地开发环境）:', err.message)
}

const router = express.Router()

/**
 * 通过云托管 openapi 调用微信 jscode2session
 * 云托管环境下访问 api.weixin.qq.com 可能被防火墙拦截，
 * 但 cloud.openapi.weapp.jscode2session 走微信内部通道，稳定可用
 */
async function getOpenidByCloud(code) {
  try {
    const result = await cloud.openapi.weapp.jscode2session({
      js_code: code
    })
    if (result && result.openid) {
      console.log('[auth] 云托管 openapi 获取 openid 成功')
      return {
        openid: result.openid,
        sessionKey: result.session_key
      }
    }
    throw new Error(`openapi 返回异常: ${JSON.stringify(result)}`)
  } catch (err) {
    console.warn('[auth] 云托管 openapi 失败，尝试直连微信:', err.message)
    throw err
  }
}

/**
 * 直接通过 HTTPS 请求微信 jscode2session（本地开发环境使用）
 */
async function getOpenidByDirect(code) {
  return new Promise((resolve, reject) => {
    const { appId, appSecret } = config.wechat
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${appSecret}&js_code=${code}&grant_type=authorization_code`

    let req = null
    const timeout = setTimeout(() => {
      reject(new Error('请求微信服务器超时'))
      if (req) req.destroy()
    }, 10000)

    req = https.get(url, { timeout: 10000 }, (res) => {
      clearTimeout(timeout)
      let data = ''
      res.on('data', (chunk) => {
        data += chunk
      })
      res.on('end', () => {
        try {
          const result = JSON.parse(data)
          console.log('[auth] 直连微信响应:', JSON.stringify(result))
          if (result.errcode) {
            reject(new Error(`微信登录失败 [${result.errcode}]: ${result.errmsg}`))
            return
          }
          resolve({
            openid: result.openid,
            sessionKey: result.session_key
          })
        } catch (err) {
          reject(new Error(`解析微信响应失败: ${err.message}`))
        }
      })
    })

    req.on('error', (err) => {
      clearTimeout(timeout)
      reject(new Error(`请求微信接口失败: ${err.message}`))
    })

    req.on('timeout', () => {
      clearTimeout(timeout)
      reject(new Error('请求微信服务器超时'))
      if (req) req.destroy()
    })
  })
}

/**
 * 获取微信 openid — 先尝试云托管 openapi，失败回退到直连
 */
async function getWechatOpenid(code) {
  try {
    return await getOpenidByCloud(code)
  } catch (cloudErr) {
    try {
      return await getOpenidByDirect(code)
    } catch (directErr) {
      console.error('[auth] 两种方式均无法获取 openid:',
        'openapi=', cloudErr.message,
        '| 直连=', directErr.message)
      throw new Error('获取微信登录凭证失败，请重试')
    }
  }
}

/**
 * 生成稳定的备用 openid（仅在微信接口完全失败时使用）
 */
function generateStableOpenid(nickName) {
  if (!nickName) return null
  const hash = crypto.createHash('md5').update(nickName).digest('hex')
  return `wx_openid_stable_${hash}`
}

router.post('/login', async (req, res) => {
  try {
    const { code, userInfo } = req.body

    console.log('[auth/login] ====== 开始登录 ======')
    console.log('[auth/login] 请求头 x-wx-openid:', req.headers['x-wx-openid'] || '(无)')
    console.log('[auth/login] code:', code || '(无)')
    console.log('[auth/login] userInfo:', JSON.stringify(userInfo))

    // --- openid 获取顺序：1. 云托管请求头 → 2. 云托管 openapi → 3. 直连微信 ---
    let openid = null

    // 1. 云托管模式：wx.cloud.callContainer 会自动注入 x-wx-openid
    if (req.headers['x-wx-openid']) {
      openid = req.headers['x-wx-openid']
      console.log('[auth/login] ✅ 从云托管请求头获取 openid:', openid)
    }

    // 2. 本地调试：用 code 调微信接口
    if (!openid && code) {
      try {
        const wechatResult = await getWechatOpenid(code)
        openid = wechatResult.openid
        console.log('[auth/login] ✅ 从 code 换取 openid:', openid)
      } catch (wechatErr) {
        console.warn('[auth/login] ⚠️ code 换取 openid 失败:', wechatErr.message)
      }
    }

    // 3. 完全无法获取 openid：尝试昵称生成的备用 openid
    if (!openid && userInfo && userInfo.nickName) {
      openid = generateStableOpenid(userInfo.nickName)
      console.log('[auth/login] ⚠️ 使用昵称稳定 openid:', openid)
    }

    if (!openid) {
      console.log('[auth/login] ❌ 无法获取任何用户标识，要求前端完善资料')
      return res.json({
        success: true,
        data: {
          id: null,
          openid: '',
          nickname: '',
          avatar_url: '',
          health_status: '',
          phone: '',
          created_at: null,
          needProfile: true
        }
      })
    }

    // --- 准备更新数据（仅更新有值的字段，避免覆盖已有数据） ---
    const incomingData = userInfo ? {
      nickname: userInfo.nickName || userInfo.nickname || '',
      avatar_url: userInfo.avatarUrl || userInfo.avatar_url || '',
      phone: userInfo.phone || ''
    } : {}

    // --- 查找或创建用户 ---
    let user = await User.findByOpenid(openid)

    if (user) {
      // 已有用户：仅更新有值的字段，保护数据库中的已有昵称/头像
      const updateData = {}
      if (incomingData.nickname && incomingData.nickname !== user.nickname) {
        updateData.nickname = incomingData.nickname
      }
      if (incomingData.avatar_url && incomingData.avatar_url !== user.avatar_url) {
        updateData.avatar_url = incomingData.avatar_url
      }
      if (incomingData.phone && incomingData.phone !== user.phone) {
        updateData.phone = incomingData.phone
      }

      if (Object.keys(updateData).length > 0) {
        console.log('[auth/login] 🔄 更新已有用户字段:', JSON.stringify(updateData))
        await User.updateSafe(openid, updateData)
        user = await User.findByOpenid(openid)
      }
      console.log('[auth/login] ✅ 登录已有用户:', user.id, '昵称:', user.nickname || '(空)')
    } else {
      // 新用户：必须有昵称才创建
      if (!incomingData.nickname) {
        console.log('[auth/login] ⚠️ 新用户但无昵称，要求前端完善资料')
        return res.json({
          success: true,
          data: {
            id: null,
            openid: openid,
            nickname: '',
            avatar_url: '',
            health_status: '',
            phone: '',
            created_at: null,
            needProfile: true
          }
        })
      }

      console.log('[auth/login] 🆕 创建新用户, openid:', openid)
      const userId = await User.create({
        openid,
        nickname: incomingData.nickname,
        avatar_url: incomingData.avatar_url,
        phone: incomingData.phone
      })
      user = await User.findById(userId)
      console.log('[auth/login] ✅ 创建新用户成功:', user.id, '昵称:', user.nickname)
    }

    console.log('[auth/login] 📤 返回用户信息:', JSON.stringify({
      id: user.id,
      nickname: user.nickname || '',
      avatar_url: !!user.avatar_url
    }))
    console.log('[auth/login] ====== 登录结束 ======')

    res.json({
      success: true,
      data: {
        id: user.id,
        openid: user.openid,
        nickname: user.nickname || '',
        avatar_url: user.avatar_url || '',
        health_status: user.health_status,
        phone: user.phone || '',
        created_at: user.created_at
      }
    })
  } catch (err) {
    console.error('[auth/login] ❌ 登录异常:', err.message)
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '登录失败'
    })
  }
})

router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        nickname: user.nickname || '用户',
        avatar_url: user.avatar_url || '',
        health_status: user.health_status,
        phone: user.phone || '',
        created_at: user.created_at
      }
    })
  } catch (err) {
    console.error('[auth/user]', err.message)
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '获取用户信息失败'
    })
  }
})

router.put('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { nickname, avatar_url } = req.body

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    await User.update(user.openid, { nickname, avatar_url })
    
    const updatedUser = await User.findById(userId)

    res.json({
      success: true,
      data: {
        id: updatedUser.id,
        nickname: updatedUser.nickname || '用户',
        avatar_url: updatedUser.avatar_url || '',
        health_status: updatedUser.health_status,
        phone: updatedUser.phone || '',
        created_at: updatedUser.created_at
      }
    })
  } catch (err) {
    console.error('[auth/user/update]', err.message)
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '更新用户信息失败'
    })
  }
})

module.exports = router