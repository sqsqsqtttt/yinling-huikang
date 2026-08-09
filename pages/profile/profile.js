const app = getApp()
const images = require('../../config/images')

Page({
  data: {
    userInfo: {
      name: '张奶奶',
      avatar: images.avatar,
      healthStatus: '良好'
    },
    orderCount: 3,
    healthRecord: '今日血压正常',
    menuItems: [
      { id: 'service', name: '联系客服', icon: '/assets/icons/headset.png' },
      { id: 'feedback', name: '意见反馈', icon: '/assets/icons/feedback.png' },
      { id: 'about', name: '关于我们', icon: '/assets/icons/info.png' }
    ]
  },

  onLoad() {
    this.loadGlobalData()
  },

  onShow() {
    this.loadGlobalData()
  },

  loadGlobalData() {
    const { userInfo, orderCount, healthRecord } = app.globalData
    this.setData({ userInfo, orderCount, healthRecord })
  },

  onBackTap() {
    wx.switchTab({ url: '/pages/home/home' })
  },

  onProfileTap() {
    wx.navigateTo({ url: '/pages/profile-edit/profile-edit' })
  },

  onOrdersTap() {
    wx.showToast({ title: '订单功能开发中', icon: 'none' })
  },

  onHealthRecordTap() {
    wx.showToast({ title: '健康档案开发中', icon: 'none' })
  },

  onMenuTap(e) {
    const { id } = e.currentTarget.dataset
    const titles = {
      service: '联系客服开发中',
      feedback: '意见反馈开发中',
      about: '关于我们开发中'
    }
    wx.showToast({ title: titles[id] || '功能开发中', icon: 'none' })
  },

  onLogoutTap() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      confirmColor: '#E53935',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          app.globalData.userInfo = {
            name: '用户',
            avatar: '',
            healthStatus: '良好'
          }
          wx.showToast({ title: '已退出', icon: 'none', duration: 1500 })
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/login/login' })
          }, 1500)
        }
      }
    })
  }
})
