const app = getApp()
const images = require('../../config/images')

Page({
  data: {
    userInfo: {
      name: '张奶奶',
      avatar: images.avatar,
      healthStatus: '良好'
    },
    weather: { text: '晴 22°C · 空气优' },
    healthTip: '建议下午进行20分钟散步',
    greeting: '早上好，',
    features: [
      { id: 'voice', name: '语音沟通', icon: '/assets/icons/feature-voice.png' },
      { id: 'report', name: '报告分析', icon: '/assets/icons/feature-report.png' },
      { id: 'course', name: '康养课程', icon: '/assets/icons/feature-course.png' },
      { id: 'action', name: '我的动作', icon: '/assets/icons/feature-action.png' }
    ]
  },

  onLoad() {
    this.loadGlobalData()
    this.updateGreeting()
  },

  onShow() {
    this.loadGlobalData()
  },

  loadGlobalData() {
    const { userInfo, weather, healthTip } = app.globalData
    this.setData({ userInfo, weather, healthTip })
  },

  updateGreeting() {
    const hour = new Date().getHours()
    let greeting = '早上好，'
    if (hour >= 12 && hour < 18) {
      greeting = '下午好，'
    } else if (hour >= 18) {
      greeting = '晚上好，'
    }
    this.setData({ greeting })
  },

  onSettingsTap() {
    wx.showToast({ title: '设置功能开发中', icon: 'none' })
  },

  onFeatureTap(e) {
    const { id } = e.currentTarget.dataset
    if (id === 'voice') {
      wx.switchTab({ url: '/pages/voice-chat/voice-chat' })
      return
    }
    if (id === 'report') {
      wx.navigateTo({ url: '/pages/report-analysis/report-analysis' })
      return
    }
    if (id === 'course') {
      wx.navigateTo({ url: '/pages/health-course/health-course' })
      return
    }
    if (id === 'action') {
      wx.navigateTo({ url: '/pages/my-actions/my-actions' })
      return
    }
    wx.showToast({ title: '功能开发中', icon: 'none' })
  },

  onVoiceFabTap() {
    wx.switchTab({ url: '/pages/voice-chat/voice-chat' })
  }
})
