const images = require('./config/images')
const apiConfig = require('./config/api')

App({
  globalData: {
    userInfo: {
      name: '张奶奶',
      avatar: images.avatar,
      healthStatus: '良好'
    },
    weather: {
      text: '晴 22°C · 空气优',
      icon: 'sunny'
    },
    healthTip: '建议下午进行20分钟散步',
    orderCount: 3,
    healthRecord: '今日血压正常'
  },

  onLaunch() {
    this.initCloud()
  },

  initCloud() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }

    wx.cloud.init({
      env: 'your-cloud-env-id', // TODO: 替换为你的云开发环境 ID
      traceUser: true
    })
  }
})