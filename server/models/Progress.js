const { pool } = require('../config/db');

const toProgress = row => ({
  _id: row.id,
  id: row.id,
  userEmail: row.user_email,
  subject: row.subject,
  score: row.score,
  total: row.total,
  createdAt: row.created_at
});

const Progress = {
  async create({ userEmail, subject, score, total }) {
    const { rows } = await pool.query(
      'INSERT INTO progress (user_email, subject, score, total) VALUES ($1, $2, $3, $4) RETURNING *',
      [userEmail, subject, score, total]
    );
    return toProgress(rows[0]);
  },

  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM progress WHERE user_email = $1 ORDER BY created_at DESC',
      [email]
    );
    return rows.map(toProgress);
  }
};

module.exports = Progress;
