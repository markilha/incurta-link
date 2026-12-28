/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
async function up(knex) {
  // make apikey unique
  await knex.schema.alterTable("users", function(table) {
    table.unique("apikey");
  });
  
  const createIndexes = [
    knex.raw("CREATE INDEX IF NOT EXISTS links_domain_id_index ON links (domain_id);"),
    knex.raw("CREATE INDEX IF NOT EXISTS links_user_id_index ON links (user_id);"),
    knex.raw("CREATE INDEX IF NOT EXISTS links_address_index ON links (address);"),
    knex.raw("CREATE INDEX IF NOT EXISTS links_expire_in_index ON links (expire_in);"),
    knex.raw("CREATE INDEX IF NOT EXISTS domains_address_index ON domains (address);"),
    knex.raw("CREATE INDEX IF NOT EXISTS domains_user_id_index ON domains (user_id);"),
    knex.raw("CREATE INDEX IF NOT EXISTS hosts_address_index ON hosts (address);"),
    knex.raw("CREATE INDEX IF NOT EXISTS visits_link_id_index ON visits (link_id);"),
  ];

  if (knex.client?.driverName === "d1") {
    for (const query of createIndexes) await query;
  } else {
    await Promise.all(createIndexes);
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
async function down(knex) {
  await knex.schema.alterTable("users", function(table) {
    table.dropUnique(["apikey"]);
  });

  await Promise.all([
    knex.raw(`DROP INDEX links_domain_id_index;`),
    knex.raw(`DROP INDEX links_user_id_index;`),
    knex.raw(`DROP INDEX links_address_index;`),
    knex.raw(`DROP INDEX links_expire_in_index;`),
    knex.raw(`DROP INDEX domains_address_index;`),
    knex.raw(`DROP INDEX domains_user_id_index;`),
    knex.raw(`DROP INDEX hosts_address_index;`),
    knex.raw(`DROP INDEX visits_link_id_index;`),
  ]);
};

module.exports = {
  up, 
  down,
}
