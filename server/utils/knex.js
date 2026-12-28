const knex = require("../knex");
const truncatedCreatedAtHour = knex.raw(
  "date_trunc(?, ?? at time zone 'Z')",
  ["hour", "created_at"],
);

module.exports = { truncatedCreatedAtHour };
