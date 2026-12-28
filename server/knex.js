const knex = require("knex");

const env = require("./env");

const isD1 = env.DATABASE_PROVIDER === "cloudflare-d1";

const db = isD1
  ? knex({
      client: require("./d1-client"),
      connection: {
        filename: "cloudflare-d1",
        database: require("./d1-connection"),
      },
      useNullAsDefault: true,
    })
  : knex({
      client: "pg",
      connection: env.DATABASE_URL,
      useNullAsDefault: true,
    });

db.isD1 = isD1;
db.isPostgres = !isD1;
db.isSQLite = isD1;
db.compatibleILIKE = isD1 ? "andWhereLike" : "andWhereILike";

module.exports = db;
