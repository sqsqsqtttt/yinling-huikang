const images = require('../../config/images')

Page({
  data: {
    statusBarHeight: 20,
    avatar: images.avatar,
    aiTip: '早上好，根据您昨晚的睡眠数据 AI为您定制了今日锻炼',
    recommendation: {
      title: '肩颈拉伸与唤醒',
      description: '缓解僵硬，促进血液循环',
      intensity: '舒缓强度',
      cover: images.actionStretch,
      duration: 15,
      calories: 45
    },
    weeklyDays: 3
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })
  },

  onBackTap() {
    wx.navigateBack({ delta: 1 })
  },

  onSettingsTap() {
    wx.showToast({ title: '设置功能开发中', icon: 'none' })
  },

  onStartTap() {
    wx.showToast({ title: '即将开始训练', icon: 'none' })
  },

  onWeeklyTap() {
    wx.showToast({ title: '运动周报开发中', icon: 'none' })
  }
})
