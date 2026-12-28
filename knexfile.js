// this configuration is for migrations only
// and since jwt secret is not required, it's set to a placehodler string to bypass env validation
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "securekey";
}

const env = require("./server/env");
const isD1 = env.DATABASE_PROVIDER === "cloudflare-d1";

module.exports = {
  client: isD1 ? require("./server/d1-client") : "pg",
  connection: isD1
    ? {
        filename: "cloudflare-d1",
        database: require("./server/d1-connection"),
      }
    : env.DATABASE_URL,
  useNullAsDefault: true,
  migrations: {
    tableName: "knex_migrations",
    directory: "server/migrations",
    disableMigrationsListValidation: true,
  }
};
