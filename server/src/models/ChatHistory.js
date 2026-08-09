const { getConnection } = require('../database/connection')

class ChatHistory {
  static async create(userId, message, role, responseId = '') {
    const conn = await getConnection()
    try {
      const [result] = await conn.execute(
        'INSERT INTO chat_histories (user_id, message, role, response_id) VALUES (?, ?, ?, ?)',
        [userId, message, role, responseId]
      )
      return result.insertId
    } finally {
      conn.release()
    }
  }

  static async findByUserId(userId, limit = 50) {
    const conn = await getConnection()
    try {
      const [rows] = await conn.execute(
        'SELECT * FROM chat_histories WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
        [userId, limit]
      )
      return rows.reverse()
    } finally {
      conn.release()
    }
  }

  static async deleteByUserId(userId) {
    const conn = await getConnection()
    try {
      await conn.execute('DELETE FROM chat_histories WHERE user_id = ?', [userId])
    } finally {
      conn.release()
    }
  }
}

module.exports = ChatHistory