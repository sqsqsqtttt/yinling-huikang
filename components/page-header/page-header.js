Component({
  options: {
    multipleSlots: true
  },

  properties: {
    background: {
      type: String,
      value: '#FFFFFF'
    },
    title: {
      type: String,
      value: ''
    },
    showTitle: {
      type: Boolean,
      value: true
    }
  },

  data: {
    statusBarHeight: 20,
    navBarHeight: 44
  },

  lifetimes: {
    attached() {
      const sys = wx.getSystemInfoSync()
      const statusBarHeight = sys.statusBarHeight || 20
      this.setData({
        statusBarHeight,
        navBarHeight: statusBarHeight + 44
      })
    }
  }
})
