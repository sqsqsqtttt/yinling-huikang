/**
 * API 环境配置
 *
 * mode 可选值：
 * - 'cloud'  走微信云托管专线（wx.cloud.callContainer，无需配置域名）
 * - 'local'  走本地 Node 后端（wx.request，需启动 server 并勾选不校验域名）
 *
 * 切换环境时，只需修改 mode 即可。
 */
module.exports = {
  mode: 'cloud',

  local: {
    baseUrl: 'http://localhost:3000',
    timeout: 120000
  },

  cloud: {
    env: 'your-cloud-env-id', // TODO: 替换为你的云托管环境 ID
    service: 'web',
    uploadBaseUrl: 'https://your-service-id.sh.run.tcloudbase.com', // TODO: 替换为你的云托管域名
    timeout: 120000
  }
}
