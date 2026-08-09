const { analyzeReport } = require('../../utils/request')
const { compressImage, formatToday } = require('../../utils/file')

const STORAGE_KEY = 'report_analysis_history'

Page({
  data: {
    statusBarHeight: 20,
    analyzing: false,
    analysisResult: '',
    analysisTitle: '',
    showResult: false,
    historyList: []
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })
    this.loadHistory()
  },

  loadHistory() {
    const historyList = wx.getStorageSync(STORAGE_KEY) || [
      {
        id: 'blood',
        title: '常规血液检查',
        date: '2023-09-15',
        icon: '/assets/icons/record-doc.png',
        analysis: ''
      },
      {
        id: 'ecg',
        title: '动态心电图监测',
        date: '2023-06-02',
        icon: '/assets/icons/record-ecg.png',
        analysis: ''
      }
    ]
    this.setData({ historyList })
  },

  saveHistory(historyList) {
    wx.setStorageSync(STORAGE_KEY, historyList)
    this.setData({ historyList })
  },

  onBackTap() {
    wx.navigateBack({ delta: 1 })
  },

  onSettingsTap() {
    wx.showToast({ title: '设置功能开发中', icon: 'none' })
  },

  onUploadTap() {
    if (this.data.analyzing) return

    wx.showActionSheet({
      itemList: ['拍照', '从相册选择'],
      success: (res) => {
        const sourceType = res.tapIndex === 0 ? ['camera'] : ['album']
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          sourceType,
          success: (mediaRes) => {
            const file = mediaRes.tempFiles[0]
            if (file) {
              this.analyzeImage(file.tempFilePath)
            }
          },
          fail: () => {
            wx.showToast({ title: '已取消', icon: 'none' })
          }
        })
      }
    })
  },

  async analyzeImage(filePath) {
    this.setData({
      analyzing: true,
      showResult: false,
      analysisResult: '',
      analysisTitle: ''
    })
    wx.showLoading({ title: 'AI 分析中...', mask: true })

    try {
      const compressedPath = await compressImage(filePath)
      const res = await analyzeReport(compressedPath)
      const { analysis, title } = res.data

      const record = {
        id: `report_${Date.now()}`,
        title: title || '医疗报告分析',
        date: formatToday(),
        icon: '/assets/icons/record-doc.png',
        analysis
      }

      const historyList = [record, ...this.data.historyList.filter((item) => item.analysis)]
      this.saveHistory(historyList)

      this.setData({
        analysisResult: analysis,
        analysisTitle: record.title,
        showResult: true
      })
    } catch (err) {
      wx.showModal({
        title: '分析失败',
        content: err.message || '请稍后重试',
        showCancel: false
      })
    } finally {
      wx.hideLoading()
      this.setData({ analyzing: false })
    }
  },

  onCloseResult() {
    this.setData({ showResult: false })
  },

  onRecordTap(e) {
    const { id } = e.currentTarget.dataset
    const record = this.data.historyList.find((item) => item.id === id)
    if (record && record.analysis) {
      this.setData({
        analysisTitle: record.title,
        analysisResult: record.analysis,
        showResult: true
      })
      return
    }
    wx.showToast({ title: '暂无分析详情', icon: 'none' })
  }
})
