# 银龄慧康 — 微信小程序

> 面向老年人的 AI 健康助手小程序，提供语音交互、医疗报告解读、康养课程和运动指导。

---
<div style="max-width:1100px; margin:40px auto;">
  <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:36px 32px; align-items:flex-start; padding:20px 0;">
    <img src="https://github.com/user-attachments/assets/961bf3e8-a8d4-4cab-903e-c393be3ac425" style="width:260px; object-fit:contain;">
    <img src="https://github.com/user-attachments/assets/266926af-316c-4816-8c40-5922b83ca698" style="width:260px; object-fit:contain;">
    <img src="https://github.com/user-attachments/assets/34d9f055-2b45-4fb4-b39e-4095f3dbd9f6" style="width:260px; object-fit:contain;">
    <img src="https://github.com/user-attachments/assets/15168d3a-a109-4489-867e-6e246d3482d3" style="width:260px; object-fit:contain;">
    <img src="https://github.com/user-attachments/assets/8d4ff72e-b76a-4d5c-ba40-92bf6f3f30f2" style="width:260px; object-fit:contain;">
  </div>
</div>


## 1. 项目简介

**银龄慧康**是一款专为老年用户及其家属设计的微信小程序，核心功能包括：

- **AI 健康助手「问小康」**——支持文字/语音对话，7×24 健康咨询
- **医疗报告智能解读**——拍照上传体检报告 / 化验单，AI 自动分析
- **康养课程视频**——八段锦、太极拳等长者养生视频教学
- **个性化运动推荐**——AI 定制每日锻炼计划

### 基本信息

| 项目 | 详情 |
|---|---|
| 小程序 AppID | `your-wechat-appid` |
| 云托管环境 | `your-cloud-env-id` |
| 云开发环境 | `your-cloud-env-id` |
| 基础库版本 | ≥ 3.16.1 |
| 后端运行时 | Node.js ≥ 18 |
| 数据库 | MySQL (TencentDB / 本地) |

---

## 2. 技术架构

```
┌────────────────────────────────────────────────────────┐
│                    微信小程序前端                         │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │ 登录/注册 │ │ 首页     │ │ 问小康   │ │ 个人中心  │  │
│  │ login    │ │ home     │ │ voice-chat│ │ profile   │  │
│  └─────────┘ └──────────┘ └──────────┘ └───────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │ 报告分析  │ │ 康养课程  │ │ 视频播放  │ │ 我的动作  │  │
│  │ report   │ │ health   │ │ video    │ │ my-actions│  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘  │
│           wx.cloud.callContainer / wx.request           │
└──────────────────────┬─────────────────────────────────┘
                       │
         ┌─────────────▼──────────────┐
         │     微信云托管 (Express)     │
         │                             │
         │  /api/auth    登录认证       │
         │  /api/chat    AI 对话       │
         │  /api/report  报告分析       │
         │  /api/courses 康养课程       │
         │                             │
         └──────┬──────────────┬───────┘
                │              │
     ┌──────────▼──┐   ┌──────▼──────────┐
     │   MySQL      │   │  火山方舟 API    │
     │  (TencentDB) │   │  (Ark LLM)      │
     │              │   │                 │
     │ · users      │   │ · 健康对话       │
     │ · courses    │   │ · 报告解读       │
     │ · chat_hist  │   │ · 语音转文字     │
     │ · user_records│  │                 │
     └──────────────┘   └─────────────────┘
                │
     ┌──────────▼──────────┐
     │   腾讯云 COS          │
     │   (对象存储)          │
     │                      │
     │ · 课程视频            │
     │ · 用户头像            │
     │ · 报告图片            │
     └──────────────────────┘
```

---

## 3. 功能模块

### 3.1 登录与用户系统

| 功能 | 说明 |
|---|---|
| 微信一键登录 | `wx.login` → 后端 code2session → openid 匹配 |
| 新用户注册 | 选择头像 + 输入昵称，头像自动上传云存储 |
| 头像管理 | 云存储永久保存，`chooseAvatar` → `wx.cloud.uploadFile` → 存 cloudFileID |
| 会话保持 | localStorage + App.globalData，重新进入自动登录 |

### 3.2 AI 健康助手「问小康」

| 功能 | 说明 |
|---|---|
| 文字对话 | 输入文字问题，AI 回复健康建议 |
| 语音对话 | 按住说话 → 语音上传 → 火山方舟语音识别 → AI 回复 |
| 上下文记忆 | `previous_response_id` 维持多轮对话 |
| 安全边界 | 涉及诊断/用药时自动提醒咨询专业医生 |

### 3.3 医疗报告解读

| 功能 | 说明 |
|---|---|
| 拍照 / 相册上传 | `wx.chooseMedia` → 图片压缩 → 上传 COS |
| AI 分析 | 火山方舟多模态模型解读化验单 / 体检报告 |
| 结构化输出 | 【报告类型】【指标解读】【关注问题】【健康建议】【温馨提示】 |
| 历史记录 | 分析结果存本地 + 云存储，可回溯查看 |

### 3.4 康养课程

| 功能 | 说明 |
|---|---|
| 课程列表 | 从 MySQL 动态拉取，支持封面/标题/时长 |
| 视频播放 | `<video>` 组件直接播放 COS 视频 |
| 无需下载 | 视频存 COS，边播边加载（支持拖动进度条） |
| 扩展方便 | 上传视频到 COS → 数据库插一行即可新增课程 |

### 3.5 运动推荐

| 功能 | 说明 |
|---|---|
| 个性化推荐 | AI 根据用户情况推荐当日运动 |
| 运动参数 | 时长 / 强度 / 消耗卡路里 |

---

## 4. 目录结构

```
yinling-huikang/
├── app.js                   # 应用入口，云能力初始化
├── app.json                 # 页面注册、TabBar、窗口配置
├── app.wxss                 # 全局样式
│
├── pages/                   # 页面目录
│   ├── login/               # 登录 & 注册
│   ├── home/                # 首页 (Tab)
│   ├── voice-chat/          # 问小康 (Tab) — 语音 & 文字对话
│   ├── profile/             # 个人中心 (Tab)
│   ├── profile-edit/        # 编辑个人资料（头像/昵称）
│   ├── report-analysis/     # 医疗报告分析
│   ├── health-course/       # 康养课程列表
│   ├── video-player/        # 课程视频播放
│   └── my-actions/          # AI 运动推荐
│
├── components/              # 公共组件
│   ├── navigation-bar/      # 自定义导航栏
│   ├── page-header/         # 页面顶栏（含头像）
│   └── waveform/            # 录音波形动画
│
├── config/
│   ├── api.js               # API 环境配置 (local/cloud 切换)
│   └── images.js            # 图片资源 CDN 路径
│
├── utils/
│   ├── request.js           # 网络请求封装 (local/cloud 自动切换)
│   └── file.js              # 文件工具 (压缩/base64)
│
├── assets/                  # 静态资源
│   └── icons/               # 图标文件
│
├── server/                  # 后端服务
│   ├── src/
│   │   ├── index.js         # Express 服务入口
│   │   ├── config.js        # 服务端配置 (环境变量)
│   │   ├── database/
│   │   │   └── connection.js    # MySQL 连接池
│   │   ├── models/
│   │   │   ├── User.js          # 用户模型
│   │   │   └── ChatHistory.js   # 聊天历史模型
│   │   ├── routes/
│   │   │   ├── auth.js          # 登录/用户 API
│   │   │   ├── chat.js          # AI 对话 API
│   │   │   ├── report.js        # 报告分析 API
│   │   │   └── course.js        # 课程 API
│   │   ├── services/
│   │   │   ├── ark.js           # 火山方舟 API 封装
│   │   │   ├── cos.js           # 腾讯云 COS SDK
│   │   │   └── cloud.js         # 微信云开发 SDK
│   │   └── utils/
│   │       └── httpClient.js    # HTTPS 请求工具
│   ├── package.json
│   ├── Dockerfile
│   ├── container.config.json    # 云托管配置
│   └── .env                     # 环境变量 (不提交)
│
└── project.config.json       # 微信开发者工具配置
```

---

## 5. 后端 API 文档

### 5.1 认证 (Auth)

**POST /api/auth/login** — 微信登录 / 注册

```json
// Request
{ "code": "wx.login 返回的 code", "userInfo": { "nickName": "张奶奶", "avatarUrl": "cloud://xxx" } }

// Response
{ "success": true, "data": { "id": 1, "openid": "xxx", "nickname": "张奶奶", "avatar_url": "cloud://xxx", ... } }
```

- 云托管模式自动从 `x-wx-openid` 请求头获取 openid
- 本地模式通过 `code` 直连微信 API 换取 openid
- 已有用户自动匹配，新用户需提供昵称才能创建

**GET /api/auth/user/:userId** — 获取用户信息

**PUT /api/auth/user/:userId** — 更新用户信息

```json
{ "nickname": "新昵称", "avatar_url": "cloud://xxx" }
```

### 5.2 AI 对话 (Chat)

**POST /api/chat** — 发送对话消息

```json
// 文字
{ "type": "text", "message": "我头疼怎么办", "previousResponseId": "resp_xxx" }

// 语音
{ "type": "voice", "audioBase64": "...", "audioFormat": "mp3", "previousResponseId": "resp_xxx" }

// Response
{ "success": true, "data": { "reply": "AI 回复内容", "responseId": "resp_yyy" } }
```

### 5.3 报告分析 (Report)

**POST /api/report/analyze** — 上传医疗报告图片进行 AI 分析

```json
{ "imageUrl": "https://cos.xxx/image.jpg" }

// Response
{ "success": true, "data": { "analysis": "【报告类型】...", "title": "血常规报告", "responseId": "resp_xxx" } }
```

### 5.4 康养课程 (Courses)

**GET /api/courses** — 获取课程列表

```json
// Response
{
  "success": true,
  "data": [
    { "id": 1, "title": "每日舒缓八段锦", "videoUrl": "...", "coverUrl": "...", "duration": 15, "hasVideo": true }
  ]
}
```

**GET /api/courses/:id** — 获取课程详情（含视频播放 URL）

### 5.5 健康检查

**GET /api/health** — 返回服务状态

```json
{ "success": true, "message": "银龄慧康后端运行中", "model": "ep-xxx", "hasApiKey": true }
```

---

## 6. 数据库表结构

### users — 用户表

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT AUTO_INCREMENT PK | 用户 ID |
| openid | VARCHAR(100) UNIQUE | 微信 openid |
| nickname | VARCHAR(100) | 昵称 |
| avatar_url | VARCHAR(500) | 头像 cloudFileID |
| phone | VARCHAR(20) | 手机号 |
| health_status | VARCHAR(50) | 健康状态 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### courses — 课程表

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT AUTO_INCREMENT PK | 课程 ID |
| title | VARCHAR(100) | 课程标题 |
| description | TEXT | 课程描述 |
| cover_url | VARCHAR(500) | 封面图 URL |
| cos_key | VARCHAR(500) | COS 视频对象 Key |
| duration | INT | 时长（分钟） |
| level | INT | 难度 1-3 |
| sort_order | INT | 排序权重 |
| is_active | TINYINT(1) | 是否上架 |

### chat_histories — 聊天历史

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT AUTO_INCREMENT PK | 记录 ID |
| user_id | INT FK → users | 用户 ID |
| message | TEXT | 消息内容 |
| role | VARCHAR(20) | user / assistant |
| response_id | VARCHAR(100) | AI 响应 ID |
| created_at | TIMESTAMP | 时间 |

### user_records — 用户记录

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT AUTO_INCREMENT PK | 记录 ID |
| user_id | INT FK → users | 用户 ID |
| record_type | VARCHAR(50) | 记录类型 |
| record_data | TEXT | 记录内容 |
| created_at | TIMESTAMP | 时间 |

---

## 7. 环境配置

### 7.1 前端环境切换

编辑 `config/api.js`：

```js
module.exports = {
  mode: 'cloud',  // 'cloud' = 云托管  |  'local' = 本地调试
  local: { baseUrl: 'http://localhost:3000', timeout: 120000 },
  cloud: { env: 'your-cloud-env-id', service: 'web', timeout: 120000 }
}
```

- **本地开发**：`mode: 'local'` + 启动本地后端 + 微信开发者工具勾选「不校验合法域名」
- **发布上线**：`mode: 'cloud'`，走云托管

### 7.2 后端环境变量

`server/.env`：

```bash
ARK_API_KEY=xxx          # 火山方舟 API Key（必填）
ARK_MODEL=ep-xxx         # 火山方舟模型 endpoint
PORT=3000                # 服务端口
WECHAT_APPID=wx...       # 微信 AppID
WECHAT_APPSECRET=xxx     # 微信 AppSecret
COS_SECRET_ID=xxx        # COS 密钥 ID（可选，报告上传用）
COS_SECRET_KEY=xxx       # COS 密钥 Key（可选）
COS_BUCKET=xxx           # COS 桶名
COS_REGION=ap-chengdu    # COS 区域
```

### 7.3 数据库连接

在 `server/.env` 中配置连接参数（未配置时回退到本地默认值 `localhost`）：

```bash
DB_HOST=your-db-host
DB_USER=root
DB_PASSWORD=your-db-password
DB_NAME=yinling_huikang
DB_PORT=3306
```

---

## 8. 本地开发

### 前置条件

- Node.js ≥ 18
- MySQL 8.0（本地或可访问的远程实例）
- 微信开发者工具

### 后端启动

```bash
cd server
npm install
npm start        # 启动于 http://localhost:3000
```

首次启动会自动创建数据库和表结构，无需手动执行 SQL。

### 前端调试

1. 微信开发者工具打开项目根目录
2. `config/api.js` 中 `mode: 'local'`
3. 确保后端已启动
4. 编译运行

---

## 9. 部署指南

### 9.1 后端部署（微信云托管）

```bash
# 1. 确保 server/.env 中配置了生产环境变量
# 2. 使用微信开发者工具 → 云托管 → 上传代码
# 3. 或通过 CLI:
npx @cloudbase/cli hosting deploy
```

容器配置见 `server/container.config.json`：端口 80、0.5 核 CPU、1GB 内存、弹性伸缩 0-5 实例。

### 9.2 数据库部署

1. 在 TencentDB 创建 MySQL 实例
2. 修改 `connection.js` 连接参数指向云数据库
3. 首次启动自动建表
4. 如需数据迁移，导出本地库 → 导入云库

### 9.3 新增课程视频

```sql
-- 1. 上传视频到 COS courses/ 目录
-- 2. 插入课程记录
INSERT INTO courses (title, description, cover_url, cos_key, duration, level, sort_order)
VALUES ('新课程名', '课程描述', '封面图URL', 'courses/视频名.mp4', 20, 1, 10);
```

无需修改代码，小程序自动拉取。

---

## 10. 第三方服务

| 服务 | 用途 | 说明 |
|---|---|---|
| **火山方舟 (Ark)** | AI 对话 & 报告解读 | Responses API，多模态模型 |
| **腾讯云 COS** | 视频 / 头像 / 报告图片存储 | 对象存储 + CDN 加速 |
| **微信云托管** | 后端服务托管 | Express 容器化部署 |
| **微信云开发** | 头像上传 / 云函数 | `wx.cloud.uploadFile` |
| **TencentDB (MySQL)** | 用户 / 课程 / 聊天数据 | 云托管同 VPC 内网访问 |

---

## 11. 联系方式

- 小程序 AppID：`your-wechat-appid`
- 微信公众平台：https://mp.weixin.qq.com
- 云托管控制台：https://console.cloud.tencent.com/tcb

---

> 本项目仅供学习与演示使用。AI 生成的健康建议仅供参考，不能替代专业医疗诊断。
