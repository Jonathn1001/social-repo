const { randomBytes } = require("crypto");
const { default: migrate } = require("node-pg-migrate");
const format = require("pg-format");
const pool = require("../pool");

/**
 * Test isolation context.
 *
 * Creates a dedicated PostgreSQL role + schema for each test suite so that
 * multiple suites can run in parallel without interfering with each other.
 * The schema is torn down in close().
 *
 * Usage:
 *   let context;
 *   beforeAll(async () => { context = await Context.build(); });
 *   afterAll(() => context.close());
 */
class Context {
  constructor(roleName) {
    this.roleName = roleName;
  }

  static buildConnConfig(user, password) {
    return {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user,
      password,
      database: process.env.DB_NAME,
    };
  }

  /**
   * Set up an isolated schema and connect the shared pool to it.
   * @returns {Promise<Context>}
   */
  static async build() {
    const roleName = `test_role_${randomBytes(8).toString("hex")}`;

    // Connect as the admin user to create the role and schema.
    await pool.connect(
      Context.buildConnConfig(process.env.DB_USER, process.env.DB_PASSWORD),
    );

    await pool.query(
      format(`CREATE ROLE %I WITH LOGIN PASSWORD '%s';`, roleName, roleName),
    );
    await pool.query(
      format(`CREATE SCHEMA %I AUTHORIZATION %I;`, roleName, roleName),
    );

    await pool.close();

    // Run migrations inside the new schema as the new role.
    await migrate({
      schema: roleName,
      direction: "up",
      log: () => {},
      noLock: true,
      dir: "migrations",
      databaseUrl: Context.buildConnConfig(roleName, roleName),
    });

    // Reconnect as the test role so all subsequent queries hit that schema.
    await pool.connect(Context.buildConnConfig(roleName, roleName));

    return new Context(roleName);
  }

  /**
   * Disconnect the pool, then drop the ephemeral schema and role.
   * @returns {Promise<void>}
   */
  async close() {
    await pool.close();

    // Reconnect as admin to perform the cleanup.
    await pool.connect(
      Context.buildConnConfig(process.env.DB_USER, process.env.DB_PASSWORD),
    );

    await pool.query(format(`DROP SCHEMA %I CASCADE;`, this.roleName));
    await pool.query(format(`DROP ROLE %I;`, this.roleName));

    await pool.close();
  }

  /**
   * Reset the state of the current schema by truncating all tables.
   * Useful for test suites that want to reuse the same context across multiple
   * tests but need to ensure a clean slate for each one.
   * @returns {Promise<void>}
   */
  async reset() {
    const { rows } = await pool.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = current_schema();`,
    );
    const tableNames = rows.map((r) => format.ident(r.tablename)).join(", ");
    if (tableNames.length > 0) {
      await pool.query(
        `TRUNCATE TABLE ${tableNames} RESTART IDENTITY CASCADE;`,
      );
    }
  }
}

module.exports = Context;
