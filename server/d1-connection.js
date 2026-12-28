const D1_ENDPOINT = "http://kutt.d1/query";

class D1PreparedStatement {
  constructor(sql) {
    this.sql = sql;
    this.params = [];
  }

  bind(...params) {
    this.params = params;
    return this;
  }

  all() {
    return this.execute("all");
  }

  run() {
    return this.execute("run");
  }

  async execute(method) {
    const response = await fetch(D1_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sql: this.sql,
        params: this.params,
        method,
      }),
    });

    if (!response.ok) {
      throw new Error(`Cloudflare D1 request failed (${response.status}): ${await response.text()}`);
    }

    return response.json();
  }
}

module.exports = {
  prepare(sql) {
    return new D1PreparedStatement(sql);
  },
};
