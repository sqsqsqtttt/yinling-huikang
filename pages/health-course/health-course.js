const images = require('../../config/images')
const { request } = require('../../utils/request')

Page({
  data: {
    statusBarHeight: 20,
    avatar: images.avatar,
    courses: [],
    loading: true
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })
    this.fetchCourses()
  },

  async fetchCourses() {
    try {
      const res = await request({
        url: '/api/courses',
        method: 'GET'
      })
      this.setData({ courses: res.data, loading: false })
    } catch (err) {
      console.error('获取课程列表失败:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请下拉刷新', icon: 'none' })
    }
  },

  onBackTap() {
    wx.navigateBack({ delta: 1 })
  },

  onSettingsTap() {
    wx.showToast({ title: '设置功能开发中', icon: 'none' })
  },

  onCourseTap(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/video-player/video-player?id=${id}&title=${title}`
    })
  }
})
