# 银龄慧康后端

Node.js 后端，对接火山方舟 Responses API。

## 接口

| 路径 | 说明 |
|------|------|
| `GET /api/health` | 健康检查 |
| `POST /api/chat` | 问小康文字/语音聊天 |
| `POST /api/report/analyze` | 医疗报告图片 multipart 上传，后端转存 COS 并用临时 URL 调用 AI |

## 本地开发

```bash
cd server
npm install
cp .env.example .env   # 配置 ARK_API_KEY
npm start
```

小程序端 `config/api.js` 设置 `mode: 'local'`。

## 微信云托管部署

### 1. 创建云托管服务

- 云环境 ID：`your-cloud-env-id`
- 服务名称：`web`（与 `config/api.js` 中 `cloud.service` 一致）
- 上传/关联 `server` 目录，使用自带 `Dockerfile`
- 容器端口：`80`

### 2. 配置环境变量

在云托管控制台为服务 `web` 添加：

| 变量 | 说明 |
|------|------|
| `ARK_API_KEY` | 火山方舟 API Key |
| `ARK_MODEL` | 推理接入点，如 `ep-xxxxxxxx` |
| `PORT` | `80`（Dockerfile 已默认） |
| `COS_SECRET_ID` | 腾讯云 COS SecretId |
| `COS_SECRET_KEY` | 腾讯云 COS SecretKey |
| `COS_BUCKET` | COS 存储桶，如 `your-bucket-1250000000` |
| `COS_REGION` | COS 地域，如 `ap-chengdu` |
| `COS_DOMAIN` | COS 访问域名 |
| `COS_SIGNED_URL_EXPIRES` | 临时 URL 有效期，默认 `600` 秒 |

### 3. 小程序切换云环境

`config/api.js`：

```javascript
module.exports = {
  mode: 'cloud',  // 云托管
  // mode: 'local',  // 本地调试
  ...
}
```

### 4. 云能力初始化

`app.js` 已在 `onLaunch` 中调用：

```javascript
wx.cloud.init({ env: 'your-cloud-env-id' })
```

### 5. 前端请求方式

所有 API 统一走 `utils/request.js`：

- 云托管：`wx.cloud.callContainer` + `X-WX-SERVICE: web`（无需配置域名）
- 本地：`wx.request` → `http://127.0.0.1:3000`

## 云托管常见问题

| 问题 | 处理 |
|------|------|
| 体验版 `url not in domain list` | 使用 `wx.cloud.callContainer`，不要用 `wx.request` 访问云托管 |
| 云 API 未初始化 | 确保 `app.js` 中 `wx.cloud.init` 已配置正确 env |
| 多页面接口不一致 | 所有页面均通过 `utils/request.js` 发请求 |
| 调用外部 API SSL 证书错误 | 已在 `src/utils/httpClient.js` 使用 `https.Agent({ rejectUnauthorized: false })` |
