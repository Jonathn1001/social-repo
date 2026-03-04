const pg = require("pg");

class Pool {
  _pool = null;

  connect(options) {
    if (!this._pool) {
      this._pool = new pg.Pool(options);
    }
    return this._pool.query("SELECT 1 + 1;");
  }

  close() {
    if (this._pool) {
      const result = this._pool.end();
      this._pool = null;
      return result;
    }
  }

  query(...args) {
    if (!this._pool) {
      throw new Error("Pool is not connected. Call connect() first.");
    }

    return this._pool.query(...args);
  }
}

module.exports = new Pool();
