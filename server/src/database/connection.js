const mysql = require('mysql2/promise')
const config = require('../config')
// 数据库连接参数：优先从环境变量读取（在 server/.env 中配置），
// 未配置时回退到本地默认值，避免在生产凭据硬编码在代码中
const DB_HOST = process.env.DB_HOST || 'localhost'
const DB_USER = process.env.DB_USER || 'root'
const DB_PASSWORD = process.env.DB_PASSWORD || ''
const DB_NAME = process.env.DB_NAME || 'yinling_huikang'
const DB_PORT = Number(process.env.DB_PORT) || 3306
/**
 * 使用连接池替代单连接，自动处理以下问题：
 * 1. 连接断开后自动重连
 * 2. 空闲连接超时回收
 * 3. 并发请求时复用连接
 * 4. 避免 "Can't add new command when connection is in closed state" 错误
 */
const pool = mysql.createPool({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  port: DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,      // 最大连接数
  queueLimit: 0,            // 请求队列不限制
  enableKeepAlive: true,    // TCP keep-alive
  keepAliveInitialDelay: 10000  // keep-alive 初始延迟 10s
})

/**
 * 获取一个可用连接（从连接池中获取）
 * 连接池会自动检测并替换失效连接
 */
async function getConnection() {
  try {
    const conn = await pool.getConnection()
    return conn
  } catch (err) {
    console.error('[database] 从连接池获取连接失败:', err.message)
    throw err
  }
}

async function initDatabase() {
  try {
    const conn = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: DB_PORT
    })

    await conn.execute(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    )
    await conn.end()
    console.log('[database] 数据库初始化成功')
  } catch (err) {
    console.error('[database] 数据库初始化失败:', err.message)
  }
}

async function initTables() {
  const conn = await getConnection()

  try {
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        openid VARCHAR(100) UNIQUE NOT NULL,
        nickname VARCHAR(100) DEFAULT '',
        avatar_url VARCHAR(500) DEFAULT '',
        phone VARCHAR(20) DEFAULT '',
        health_status VARCHAR(50) DEFAULT '良好',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_openid (openid)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS user_records (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        record_type VARCHAR(50) NOT NULL,
        record_data TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_record_type (record_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS chat_histories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        message TEXT NOT NULL,
        role VARCHAR(20) NOT NULL,
        response_id VARCHAR(100) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        description TEXT,
        cover_url VARCHAR(500) DEFAULT '',
        cos_key VARCHAR(500) DEFAULT '',
        duration INT DEFAULT 15,
        level INT DEFAULT 1,
        category VARCHAR(50) DEFAULT '运动',
        sort_order INT DEFAULT 0,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    console.log('[database] 数据表初始化成功')
  } finally {
    conn.release()  // 连接池获取的连接用完必须释放
  }
}

module.exports = {
  getConnection,
  initDatabase,
  initTables
}