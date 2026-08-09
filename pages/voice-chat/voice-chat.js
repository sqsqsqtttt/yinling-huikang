const { chatText, chatVoice } = require('../../utils/request')
const { readFileBase64 } = require('../../utils/file')

// 上滑取消的阈值（像素）：手指向上滑动超过此距离视为取消
const CANCEL_OFFSET_Y = 80

Page({
  data: {
    statusBarHeight: 20,
    isListening: false,      // 是否正在录音
    isLoading: false,        // AI 处理中
    isCancelZone: false,     // 手指是否在取消区域（上滑超过阈值）
    statusText: '按住 说话',  // 默认提示文字
    inputValue: '',
    messages: [
      {
        role: 'assistant',
        content: '您好，我是问小康，您的智能健康助手。有什么健康问题可以问我。'
      }
    ],
    previousResponseId: null
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sys.statusBarHeight || 20 })
    if (!this._recorderInited) {
      this._recorderInited = true
      this.initRecorder()
    }
  },

  /**
   * 初始化录音管理器，绑定开始/结束/错误回调
   */
  initRecorder() {
    this.recorderManager = wx.getRecorderManager()

    this.recorderManager.onStart(() => {
      this.setData({
        isListening: true,
        statusText: '松开 发送'
      })
    })

    this.recorderManager.onStop((res) => {
      const wasCancelling = this._willCancel

      // 重置内部状态
      this._willCancel = false
      this._startY = null

      this.setData({
        isListening: false,
        isCancelZone: false,
        statusText: '按住 说话'
      })

      // 如果是取消模式，不发送语音
      if (wasCancelling) {
        wx.showToast({ title: '已取消', icon: 'none', duration: 800 })
        return
      }

      if (res.tempFilePath) {
        this.sendVoiceMessage(res.tempFilePath)
      }
    })

    this.recorderManager.onError(() => {
      this._willCancel = false
      this._startY = null
      this.setData({
        isListening: false,
        isCancelZone: false,
        statusText: '录音失败，请重试'
      })
    })
  },

  /**
   * 追加消息到聊天列表
   */
  appendMessage(role, content) {
    const messages = [...this.data.messages, { role, content }]
    this.setData({ messages })
    return messages
  },

  /**
   * 发送文字消息
   */
  async sendTextMessage(text) {
    const message = text.trim()
    if (!message || this.data.isLoading) return

    this.appendMessage('user', message)
    this.setData({ inputValue: '', isLoading: true, statusText: '小康正在思考...' })
    wx.showLoading({ title: '小康回复中...', mask: true })

    try {
      const res = await chatText(message, this.data.previousResponseId)
      this.appendMessage('assistant', res.data.reply)
      this.setData({
        previousResponseId: res.data.responseId || this.data.previousResponseId
      })
    } catch (err) {
      this.appendMessage('assistant', `抱歉，暂时无法回复：${err.message}`)
    } finally {
      wx.hideLoading()
      this.setData({ isLoading: false, statusText: '按住 说话' })
    }
  },

  /**
   * 发送语音消息到后端识别并获取回复
   */
  async sendVoiceMessage(filePath) {
    if (this.data.isLoading) return

    this.appendMessage('user', '[语音消息]')
    this.setData({ isLoading: true, statusText: '正在识别语音...' })
    wx.showLoading({ title: '语音处理中...', mask: true })

    try {
      const audioBase64 = await readFileBase64(filePath)
      const res = await chatVoice(audioBase64, this.data.previousResponseId, 'mp3')

      const messages = [...this.data.messages]
      messages[messages.length - 1] = {
        role: 'user',
        content: res.data.voiceFallback ? '[语音消息]' : '[语音消息]'
      }
      messages.push({ role: 'assistant', content: res.data.reply })

      this.setData({
        messages,
        previousResponseId: res.data.responseId || this.data.previousResponseId
      })
    } catch (err) {
      this.appendMessage('assistant', `抱歉，语音处理失败：${err.message}`)
    } finally {
      wx.hideLoading()
      this.setData({ isLoading: false, statusText: '按住 说话' })
    }
  },

  /**
   * 确保已获取录音权限，否则引导授权
   */
  ensureRecordAuth() {
    return new Promise((resolve, reject) => {
      wx.getSetting({
        success: (res) => {
          if (res.authSetting['scope.record']) {
            resolve()
            return
          }
          wx.authorize({
            scope: 'scope.record',
            success: resolve,
            fail: () => {
              wx.showModal({
                title: '需要录音权限',
                content: '请在设置中开启麦克风权限',
                confirmText: '去设置',
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    wx.openSetting()
                  }
                }
              })
              reject()
            }
          })
        },
        fail: reject
      })
    })
  },

  /**
   * 触摸开始：记录初始 Y 坐标（用于后续判断上滑取消）
   * 注意：不在这里开始录音，由 longpress 事件真正启动
   */
  onVoiceTouchStart(e) {
    if (this.data.isLoading) return

    // 记录触摸起始位置
    const touch = e.touches && e.touches[0]
    if (touch) {
      this._startY = touch.clientY
    }
    this._willCancel = false

    // 预先检查权限（异步），不阻塞
    this.ensureRecordAuth().catch(() => {})
  },

  /**
   * 长按事件：开始录音
   * 微信标准交互：必须长按 >= 350ms 才开始录音，避免误触
   */
  onVoiceLongPress() {
    if (this.data.isLoading || this.data.isListening) return

    this.ensureRecordAuth().then(() => {
      this.recorderManager.start({
        duration: 60000,
        sampleRate: 16000,
        numberOfChannels: 1,
        encodeBitRate: 48000,
        format: 'mp3'
      })
    }).catch(() => {})
  },

  /**
   * 触摸移动：判断是否进入取消区域（上滑）
   * 如果手指向上滑动超过阈值，切换到"取消"状态
   */
  onVoiceTouchMove(e) {
    if (!this.data.isListening) return

    const touch = e.touches && e.touches[0]
    if (!touch || this._startY == null) return

    // Y 坐标变小 = 向上滑动
    const offset = this._startY - touch.clientY
    const inCancelZone = offset >= CANCEL_OFFSET_Y

    if (inCancelZone !== this.data.isCancelZone) {
      this.setData({
        isCancelZone: inCancelZone,
        statusText: inCancelZone ? '松开 取消' : '松开 发送'
      })
      this._willCancel = inCancelZone
    }
  },

  /**
   * 触摸结束：停止录音，onStop 回调中根据 _willCancel 判断是否发送
   */
  onVoiceTouchEnd() {
    if (!this.data.isListening) {
      // 未进入录音状态（可能是短按，未触发 longpress），直接重置
      this._startY = null
      this._willCancel = false
      return
    }

    try {
      this.recorderManager.stop()
    } catch (e) {
      this._willCancel = false
      this._startY = null
      this.setData({
        isListening: false,
        isCancelZone: false,
        statusText: '按住 说话'
      })
    }
  },

  /**
   * 触摸被中断（如被弹窗打断）：同触摸结束处理
   */
  onVoiceTouchCancel() {
    this.onVoiceTouchEnd()
  },

  onInputChange(e) {
    this.setData({ inputValue: e.detail.value })
  },

  onSendTap() {
    this.sendTextMessage(this.data.inputValue)
  },

  onBackTap() {
    wx.switchTab({ url: '/pages/home/home' })
  },

  onCloseTap() {
    wx.switchTab({ url: '/pages/home/home' })
  }
})
