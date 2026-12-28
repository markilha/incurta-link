const ClientSQLite3 = require("knex/lib/dialects/sqlite3");

class ClientD1 extends ClientSQLite3 {
  constructor(config) {
    super(config);
    this.driverName = "d1";
    this.d1Driver = config.connection.database;
    this.driver = this.d1Driver;
  }

  _driver() {
    return this.config.connection.database;
  }

  async acquireRawConnection() {
    return this.config.connection.database;
  }

  async destroyRawConnection() {
    return true;
  }

  async _query(connection, query) {
    if (!query.sql) throw new Error("The query is empty");

    // D1 runs each prepared statement independently and rejects SQL transaction
    // control statements. Knex transactions therefore cannot be atomic on D1.
    if (/^(BEGIN|COMMIT|ROLLBACK|SAVEPOINT|RELEASE)\b/i.test(query.sql.trim())) {
      query.response = [];
      query.context = { changes: 0 };
      return query;
    }

    const { method } = query;
    const callMethod =
      (method === "insert" || method === "update") && query.returning
        ? "all"
        : method === "insert" || method === "update" || method === "counter" || method === "del"
          ? "run"
          : "all";

    let statement = connection.prepare(query.sql);
    if (query.bindings?.length) statement = statement.bind(...query.bindings);

    const result = await statement[callMethod]();
    query.response = result.results || [];
    query.context = {
      lastID: result.meta?.last_row_id,
      changes: result.meta?.changes || 0,
    };
    return query;
  }

  _stream(connection, query, stream) {
    return this._query(connection, query)
      .then(({ response }) => response.forEach((row) => stream.write(row)))
      .then(() => stream.end());
  }
}

module.exports = ClientD1;
