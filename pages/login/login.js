const app = getApp()
const { login } = require('../../utils/request')

/**
 * 将微信 chooseAvatar 返回的临时文件上传到云存储，返回永久 cloudFileID
 */
async function uploadAvatarToCloud(tempFilePath) {
  const cloudPath = `avatars/${Date.now()}-${Math.random().toString(16).slice(2, 10)}.jpg`
  const res = await wx.cloud.uploadFile({
    cloudPath,
    filePath: tempFilePath
  })
  // errMsg 为空或 "ok" 都视为成功
  if (res.errMsg && res.errMsg !== 'cloud.uploadFile:ok') {
    throw new Error(res.errMsg)
  }
  return res.fileID
}

/**
 * 将 cloudFileID 解析为临时访问 URL（有效期 2 小时）
 * 非 cloud:// 开头的值原样返回
 */
async function resolveCloudAvatar(avatarUrl) {
  if (!avatarUrl || !avatarUrl.startsWith('cloud://')) {
    return avatarUrl
  }
  try {
    const res = await wx.cloud.getTempFileURL({ fileList: [avatarUrl] })
    const tempUrl = res.fileList && res.fileList[0] && res.fileList[0].tempFileURL
    return tempUrl || avatarUrl
  } catch (err) {
    console.warn('解析头像 cloudFileID 失败:', err.message)
    return avatarUrl
  }
}

Page({
  data: {
    statusBarHeight: 20,
    isLoading: false,
    isNewUser: false,
    avatar: '',
    nickname: '',
    tempCode: ''
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })
    this.checkLoginStatus()
  },

  async checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.id) {
      // 如果存有 cloudFileID，重新解析头像临时 URL（旧的可能已过期）
      if (userInfo.avatarFileId) {
        const freshAvatar = await resolveCloudAvatar(userInfo.avatarFileId)
        if (freshAvatar && freshAvatar !== userInfo.avatar) {
          userInfo.avatar = freshAvatar
          wx.setStorageSync('userInfo', userInfo)
        }
      }
      app.globalData.userInfo = userInfo
      wx.switchTab({ url: '/pages/home/home' })
    }
  },

  /**
   * 微信一键登录：通过 code + 云托管请求头获取 openid，
   * 后端根据 openid 查找已有用户，无需重新填写资料
   */
  async onWechatLogin() {
    if (this.data.isLoading) return

    this.setData({ isLoading: true })
    wx.showLoading({ title: '登录中...', mask: true })

    try {
      const loginRes = await this.wxLogin()
      const code = loginRes.code

      // 优先从本地缓存取昵称/头像，作为本次请求的补充信息（后端会判断不覆盖已有值）
      const localUserInfo = wx.getStorageSync('userInfo')
      let userInfo = null
      if (localUserInfo && localUserInfo.name && localUserInfo.name !== '微信用户' && localUserInfo.name !== '用户') {
        userInfo = {
          nickName: localUserInfo.name,
          // 发给后端的是 cloudFileID（永久标识），不是临时 URL
          avatarUrl: localUserInfo.avatarFileId || localUserInfo.avatar
        }
      }

      const res = await login(code, userInfo)

      // 核心判断：只要后端返回了用户 id，说明该 openid 已注册过
      const hasValidUser = res.data && res.data.id
      const hasNickname = res.data && res.data.nickname &&
        res.data.nickname !== '' &&
        res.data.nickname !== '微信用户' &&
        res.data.nickname !== '用户'

      // 后端返回的 avatar_url 是 cloudFileID，需要解析为可显示的临时 URL
      const avatarFileId = res.data.avatar_url || ''
      const avatarForDisplay = await resolveCloudAvatar(avatarFileId)

      const userData = {
        id: res.data.id,
        openid: res.data.openid,
        name: res.data.nickname || (userInfo ? userInfo.nickName : '') || '',
        avatar: avatarForDisplay || (userInfo ? userInfo.avatarUrl : '') || '',
        avatarFileId: avatarFileId,
        healthStatus: res.data.health_status,
        phone: res.data.phone,
        createdAt: res.data.created_at
      }

      // 有用户 id 且有有效昵称 → 直接登录成功
      if (hasValidUser && hasNickname) {
        this.completeLogin(userData)
        return
      }

      // 有用户 id 但昵称为空 → 数据库中已有记录，可能是历史问题数据
      // 但也认为是有效用户，直接登录（前端可以使用默认昵称）
      if (hasValidUser) {
        if (!userData.name) {
          userData.name = '用户'
        }
        this.completeLogin(userData)
        return
      }

      // 无用户 id → 新用户，进入完善资料页面
      wx.hideLoading()
      this.setData({
        isLoading: false,
        isNewUser: true,
        tempCode: code
      })

    } catch (err) {
      console.error('登录失败:', err)
      this.handleLoginFail(err.message || '登录失败')
    }
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({ avatar: avatarUrl })
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value })
  },

  async onRegister() {
    if (!this.data.nickname.trim()) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }

    this.setData({ isLoading: true })
    wx.showLoading({ title: '注册中...', mask: true })

    try {
      // 1. 先上传头像到云存储，获取永久 cloudFileID
      let avatarFileId = ''
      if (this.data.avatar) {
        try {
          avatarFileId = await uploadAvatarToCloud(this.data.avatar)
        } catch (uploadErr) {
          console.warn('头像上传云存储失败，使用空头像:', uploadErr.message)
        }
      }

      // 2. 调用微信登录获取 code
      const loginRes = await this.wxLogin()
      const code = loginRes.code

      // 3. 发送 cloudFileID 给后端（而非临时路径）
      const userInfo = {
        nickName: this.data.nickname,
        avatarUrl: avatarFileId
      }

      const res = await login(code, userInfo)

      // 4. 后端返回的 avatar_url 就是 cloudFileID，解析为可显示的临时 URL
      const avatarForDisplay = await resolveCloudAvatar(res.data.avatar_url || avatarFileId)

      const userData = {
        id: res.data.id,
        openid: res.data.openid,
        name: res.data.nickname || this.data.nickname,
        avatar: avatarForDisplay || this.data.avatar,
        avatarFileId: avatarFileId,
        healthStatus: res.data.health_status,
        phone: res.data.phone,
        createdAt: res.data.created_at
      }

      this.completeLogin(userData)
    } catch (err) {
      this.handleLoginFail(err.message || '注册失败')
    }
  },

  completeLogin(userData) {
    wx.setStorageSync('userInfo', userData)
    app.globalData.userInfo = userData

    wx.hideLoading()
    this.setData({ isLoading: false })

    wx.showToast({ title: '登录成功', icon: 'success', duration: 1500 })

    setTimeout(() => {
      wx.switchTab({ url: '/pages/home/home' })
    }, 1500)
  },

  handleLoginFail(message) {
    wx.hideLoading()
    this.setData({ isLoading: false })
    wx.showToast({ title: message, icon: 'none', duration: 2000 })
  },

  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      })
    })
  },

  onPrivacyTap() {
    wx.showModal({
      title: '隐私政策',
      content: '我们重视您的隐私安全。登录即表示您同意我们的隐私政策和服务条款。',
      showCancel: false,
      confirmText: '我知道了'
    })
  }
})