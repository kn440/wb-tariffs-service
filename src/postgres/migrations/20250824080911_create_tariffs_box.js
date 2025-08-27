/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
  await knex.schema.createTable("tariffs_box", (table) => {
  table.increments("id").primary();
  table.date("date").notNullable();

  table.integer("warehouse_id").notNullable();
  table.text("warehouse_name").notNullable();
  table.integer("geo_id").notNullable();
  table.text("geo_name").notNullable();

  table.decimal("box_delivery_base").notNullable();
  table.decimal("box_delivery_coef_expr").notNullable();
  table.decimal("box_delivery_liter").notNullable();

  table.decimal("box_delivery_mkp_base").notNullable();
  table.decimal("box_delivery_mkp_coef_expr").notNullable();
  table.decimal("box_delivery_mkp_liter").notNullable();

  table.decimal("box_storage_base").notNullable();
  table.decimal("box_storage_coef_expr").notNullable();
  table.decimal("box_storage_liter").notNullable();

  table.timestamp("updated_at").defaultTo(knex.fn.now());

  table.unique(["date", "warehouse_id", "geo_id"]);
});

}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
  await knex.schema.dropTableIfExists("tariffs_box");
}

