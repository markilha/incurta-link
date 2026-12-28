const knex = require("knex");

const env = require("./env");

const db = knex({
  client: "pg",
  connection: env.DATABASE_URL,
  useNullAsDefault: true,
});

db.isPostgres = true;
db.compatibleILIKE = "andWhereILike";

module.exports = db;
