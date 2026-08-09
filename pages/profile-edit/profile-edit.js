const app = getApp()
const { request } = require('../../utils/request')

/**
 * 将微信 chooseAvatar 返回的临时文件上传到云存储，返回永久 cloudFileID
 */
async function uploadAvatarToCloud(tempFilePath) {
  const cloudPath = `avatars/${Date.now()}-${Math.random().toString(16).slice(2, 10)}.jpg`
  const res = await wx.cloud.uploadFile({
    cloudPath,
    filePath: tempFilePath
  })
  if (res.errMsg && res.errMsg !== 'cloud.uploadFile:ok') {
    throw new Error(res.errMsg)
  }
  return res.fileID
}

/**
 * 将 cloudFileID 解析为临时访问 URL（有效期 2 小时）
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
    avatar: '',
    nickname: '',
    avatarFileId: ''   // 当前头像的 cloudFileID
  },

  onLoad() {
    const userInfo = wx.getStorageSync('userInfo') || {}
    this.setData({
      avatar: userInfo.avatar || '',
      nickname: userInfo.name || '',
      avatarFileId: userInfo.avatarFileId || ''
    })
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    // 选择了新头像，清除旧的 cloudFileID，注册时会重新上传
    this.setData({ avatar: avatarUrl, avatarFileId: '' })
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value })
  },

  async onSave() {
    if (!this.data.nickname.trim()) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }

    wx.showLoading({ title: '保存中...', mask: true })

    try {
      const userInfo = wx.getStorageSync('userInfo') || {}

      // 如果头像变更了（本地临时路径），先上传到云存储获取永久 cloudFileID
      let avatarFileId = this.data.avatarFileId
      let avatarForDisplay = this.data.avatar

      if (this.data.avatar && !this.data.avatar.startsWith('cloud://') && !this.data.avatarFileId) {
        try {
          avatarFileId = await uploadAvatarToCloud(this.data.avatar)
          avatarForDisplay = await resolveCloudAvatar(avatarFileId)
        } catch (uploadErr) {
          console.warn('头像上传云存储失败:', uploadErr.message)
        }
      }

      const updatedInfo = {
        ...userInfo,
        name: this.data.nickname.trim(),
        avatar: avatarForDisplay,
        avatarFileId: avatarFileId || userInfo.avatarFileId || ''
      }

      wx.setStorageSync('userInfo', updatedInfo)
      app.globalData.userInfo = updatedInfo

      // 发 cloudFileID 给后端（永久标识），而非临时路径
      await request({
        url: `/api/auth/user/${userInfo.id}`,
        method: 'PUT',
        data: {
          nickname: this.data.nickname.trim(),
          avatar_url: avatarFileId
        }
      })

      wx.hideLoading()
      wx.showToast({ title: '保存成功', icon: 'success', duration: 1500 })

      setTimeout(() => {
        wx.switchTab({ url: '/pages/home/home' })
      }, 1500)

    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  },

  onSkip() {
    wx.switchTab({ url: '/pages/home/home' })
  }
})