const knex = require("../knex");
const truncatedCreatedAtHour = knex.isD1
  ? knex.raw("strftime('%Y-%m-%d %H:00:00', ??)", ["created_at"])
  : knex.raw("date_trunc(?, ?? at time zone 'Z')", ["hour", "created_at"]);

function concatWs(columns) {
  if (knex.isD1) {
    const parts = columns.map(() => "coalesce(?? || ' ', '')").join(" || ");
    return knex.raw(`trim(${parts})`, columns);
  }

  const identifiers = columns.map(() => "??").join(", ");
  return knex.raw(`concat_ws(' ', ${identifiers})`, columns);
}

module.exports = { truncatedCreatedAtHour, concatWs };
