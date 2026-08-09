const { getConnection } = require('../database/connection')

class User {
  static async findByOpenid(openid) {
    const conn = await getConnection()
    try {
      const [rows] = await conn.execute('SELECT * FROM users WHERE openid = ?', [openid])
      return rows.length > 0 ? rows[0] : null
    } finally {
      conn.release()
    }
  }

  static async findByNickname(nickname) {
    const conn = await getConnection()
    try {
      const [rows] = await conn.execute('SELECT * FROM users WHERE nickname = ? AND nickname != ""', [nickname])
      return rows.length > 0 ? rows[0] : null
    } finally {
      conn.release()
    }
  }

  static async create(userData) {
    const conn = await getConnection()
    try {
      const { openid, nickname, avatar_url, phone } = userData
      const [result] = await conn.execute(
        'INSERT INTO users (openid, nickname, avatar_url, phone) VALUES (?, ?, ?, ?)',
        [openid, nickname || '', avatar_url || '', phone || '']
      )
      return result.insertId
    } finally {
      conn.release()
    }
  }

  static async update(oldOpenid, userData) {
    const conn = await getConnection()
    try {
      const { openid, nickname, avatar_url, phone, health_status } = userData

      if (openid && openid !== oldOpenid) {
        await conn.execute(
          'UPDATE users SET openid = ?, nickname = ?, avatar_url = ?, phone = ?, health_status = ?, updated_at = CURRENT_TIMESTAMP WHERE openid = ?',
          [openid, nickname || '', avatar_url || '', phone || '', health_status || '良好', oldOpenid]
        )
      } else {
        await conn.execute(
          'UPDATE users SET nickname = ?, avatar_url = ?, phone = ?, health_status = ?, updated_at = CURRENT_TIMESTAMP WHERE openid = ?',
          [nickname || '', avatar_url || '', phone || '', health_status || '良好', oldOpenid]
        )
      }
    } finally {
      conn.release()
    }
  }

  /**
   * 安全更新用户信息 — 仅更新传入的字段，不覆盖数据库中的已有值
   * @param {string} openid - 用户 openid
   * @param {object} updateData - 要更新的字段对象（如 { nickname, avatar_url }）
   */
  static async updateSafe(openid, updateData) {
    if (!updateData || Object.keys(updateData).length === 0) {
      return
    }

    const conn = await getConnection()
    try {
      const fields = Object.keys(updateData).map((key) => `${key} = ?`).join(', ')
      const values = Object.values(updateData).concat([openid])

      await conn.execute(
        `UPDATE users SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE openid = ?`,
        values
      )
    } finally {
      conn.release()
    }
  }

  static async findById(id) {
    const conn = await getConnection()
    try {
      const [rows] = await conn.execute('SELECT * FROM users WHERE id = ?', [id])
      return rows.length > 0 ? rows[0] : null
    } finally {
      conn.release()
    }
  }

  static async getOrCreate(openid, userData = {}) {
    let user = await this.findByOpenid(openid)
    if (user) {
      if (userData.nickname || userData.avatar_url || userData.phone) {
        await this.update(openid, userData)
        user = await this.findByOpenid(openid)
      }
      return user
    }
    const userId = await this.create({ openid, ...userData })
    return this.findById(userId)
  }
}

module.exports = User