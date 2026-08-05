const { pool } = require('../config/db');

const toMessage = row => ({
  _id: row.id,
  id: row.id,
  name: row.name,
  email: row.email,
  message: row.message,
  createdAt: row.created_at
});

const Message = {
  async create({ name, email, message }) {
    const { rows } = await pool.query(
      'INSERT INTO messages (name, email, message) VALUES ($1, $2, $3) RETURNING *',
      [name, email, message]
    );
    return toMessage(rows[0]);
  }
};

module.exports = Message;
