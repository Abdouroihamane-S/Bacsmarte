const { pool } = require('../config/db');

const toUser = row => ({
  _id: row.id,
  id: row.id,
  name: row.name,
  email: row.email,
  createdAt: row.created_at
});

const User = {
  async findByEmail(email) {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] || null;
  },

  async findByEmailAndPassword(email, password) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND password = $2',
      [email, password]
    );
    return rows[0] || null;
  },

  async create({ name, email, password }) {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [name, email, password]
    );
    return toUser(rows[0]);
  },

  toSafeUser(row) {
    return toUser(row);
  }
};

module.exports = User;
