const { request } = require('../../utils/request')

Page({
  data: {
    statusBarHeight: 20,
    courseId: null,
    title: '',
    description: '',
    videoUrl: '',
    coverUrl: '',
    duration: 0,
    hasVideo: false,
    loadError: false
  },

  onLoad(options) {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })

    if (options.id) {
      this.setData({ courseId: options.id })
      this.fetchCourseDetail(options.id)
    }
  },

  async fetchCourseDetail(courseId) {
    wx.showLoading({ title: '加载中...', mask: true })
    try {
      const res = await request({
        url: `/api/courses/${courseId}`,
        method: 'GET'
      })

      const course = res.data
      this.setData({
        title: course.title,
        description: course.description,
        videoUrl: course.videoUrl,
        coverUrl: course.coverUrl,
        duration: course.duration,
        hasVideo: course.hasVideo,
        loadError: !course.hasVideo
      })
    } catch (err) {
      console.error('获取课程详情失败:', err)
      this.setData({ loadError: true })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  onBackTap() {
    wx.navigateBack({ delta: 1 })
  },

  onShareAppMessage() {
    return {
      title: `银龄康慧 - ${this.data.title}`,
      path: `/pages/video-player/video-player?id=${this.data.courseId}`
    }
  }
})
