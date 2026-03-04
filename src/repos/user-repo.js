const pool = require("../pool");
const { toCamelCase } = require("../utils/toCamelCase");

// Columns returned to callers — password is intentionally excluded.
const PUBLIC_FIELDS = "id, username, email, created_at, updated_at";

class UserRepo {
  /**
   * Return all users (password excluded).
   * @returns {Promise<object[]>}
   */
  static async find() {
    const { rows } = await pool.query(
      `SELECT ${PUBLIC_FIELDS} FROM users ORDER BY id;`,
    );
    return toCamelCase(rows);
  }

  /**
   * Return a single user by id (password excluded).
   * Returns undefined when not found.
   * @param {number|string} id
   * @returns {Promise<object|undefined>}
   */
  static async findById(id) {
    const { rows } = await pool.query(
      `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1;`,
      [id],
    );
    return toCamelCase(rows[0]);
  }

  /**
   * Insert a new user and return the created record (password excluded).
   * @param {{ username: string, email: string, password: string }} data
   * @returns {Promise<object>}
   */
  static async create({ username, email, password }) {
    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING ${PUBLIC_FIELDS};`,
      [username, email, password],
    );
    return toCamelCase(rows[0]);
  }

  /**
   * Full replacement update (PUT semantics — all fields required).
   * Returns undefined when the id does not exist.
   * @param {number|string} id
   * @param {{ username: string, email: string, password: string }} data
   * @returns {Promise<object|undefined>}
   */
  static async update(id, { username, email, password }) {
    const { rows } = await pool.query(
      `UPDATE users
       SET username = $1, email = $2, password = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING ${PUBLIC_FIELDS};`,
      [username, email, password, id],
    );
    return toCamelCase(rows[0]);
  }

  /**
   * Partial update (PATCH semantics — only provided fields are changed).
   * Returns undefined when the id does not exist or no fields were supplied.
   * @param {number|string} id
   * @param {Partial<{ username: string, email: string, password: string }>} data
   * @returns {Promise<object|undefined>}
   */
  static async patch(id, data) {
    const ALLOWED = ["username", "email", "password"];
    const fields = Object.keys(data).filter((k) => ALLOWED.includes(k));

    if (fields.length === 0) return undefined;

    const setClauses = fields
      .map((field, i) => `${field} = $${i + 1}`)
      .join(", ");
    const values = fields.map((f) => data[f]);

    // updated_at always refreshed; id is the last positional param.
    const { rows } = await pool.query(
      `UPDATE users
       SET ${setClauses}, updated_at = NOW()
       WHERE id = $${fields.length + 1}
       RETURNING ${PUBLIC_FIELDS};`,
      [...values, id],
    );
    return toCamelCase(rows[0]);
  }

  /**
   * Delete a user by id.
   * Returns true when a row was deleted, false when the id did not exist.
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  static async delete(id) {
    const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1;", [
      id,
    ]);
    return rowCount > 0;
  }

  static async count() {
    const { rows } = await pool.query("SELECT COUNT(*) FROM users;");
    return parseInt(rows[0].count, 10);
  }
}

module.exports = UserRepo;
