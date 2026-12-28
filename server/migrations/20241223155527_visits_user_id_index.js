/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
async function up(knex) {
  await knex.raw(`
    CREATE INDEX IF NOT EXISTS visits_user_id_index ON visits (user_id);
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
async function down(knex) {
  await knex.raw(`
    DROP INDEX visits_user_id_index;
  `);
};

module.exports = {
  up, 
  down,
}
