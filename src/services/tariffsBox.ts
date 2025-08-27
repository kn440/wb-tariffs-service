import knex from "#postgres/knex.js";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const WB_API_KEY = process.env.WB_API_KEY;
if (!WB_API_KEY) {
  throw new Error("❌ Не найден WB_API_KEY в .env");
}

// Тип строки тарифа
type TariffRow = {
  date: string;
  warehouse_id: number;
  warehouse_name: string;
  geo_id: number;
  geo_name: string;
  box_delivery_base: number;
  box_delivery_coef_expr: number;
  box_delivery_liter: number;
  box_delivery_mkp_base: number;
  box_delivery_mkp_coef_expr: number;
  box_delivery_mkp_liter: number;
  box_storage_base: number;
  box_storage_coef_expr: number;
  box_storage_liter: number;
};

// --- Получение тарифов WB ---
async function fetchTariffsBox(): Promise<TariffRow[]> {
  const today = new Date().toISOString().slice(0, 10);
  const res = await axios.get("https://common-api.wildberries.ru/api/v1/tariffs/box", {
    headers: {
      Authorization: `Bearer ${WB_API_KEY}`,
      "Content-Type": "application/json",
    },
    params: { date: today },
  });

  const warehouses = res.data?.response?.data?.warehouseList;
  if (!Array.isArray(warehouses)) {
    throw new Error("❌ WB API вернул неожиданный формат: " + JSON.stringify(res.data));
  }

  return warehouses.map((w: any, i: number) => ({
    date: today,
    warehouse_id: i + 1, // создаём уникальный ID
    warehouse_name: w.warehouseName || `Склад ${i + 1}`,
    geo_id: 0,
    geo_name: w.geoName || "",
    box_delivery_base: parseFloat(w.boxDeliveryBase?.replace(",", ".") || "0"),
    box_delivery_coef_expr: parseFloat(w.boxDeliveryCoefExpr?.replace(",", ".") || "0"),
    box_delivery_liter: parseFloat(w.boxDeliveryLiter?.replace(",", ".") || "0"),
    box_delivery_mkp_base: parseFloat(w.boxDeliveryMarketplaceBase?.replace(",", ".") || "0"),
    box_delivery_mkp_coef_expr: parseFloat(w.boxDeliveryMarketplaceCoefExpr?.replace(",", ".") || "0"),
    box_delivery_mkp_liter: parseFloat(w.boxDeliveryMarketplaceLiter?.replace(",", ".") || "0"),
    box_storage_base: parseFloat(w.boxStorageBase?.replace(",", ".") || "0"),
    box_storage_coef_expr: parseFloat(w.boxStorageCoefExpr?.replace(",", ".") || "0"),
    box_storage_liter: parseFloat(w.boxStorageLiter?.replace(",", ".") || "0"),
  }));
}

// --- Сохранение тарифов в БД ---
/* async function saveTariffsBox(rows: TariffRow[]) {
  for (const row of rows) {
    await knex("tariffs_box")
      .insert(row)
      .onConflict(["date", "warehouse_id", "geo_id"])
      .merge();
  }
} */

  async function saveTariffsBox(rows: TariffRow[]) {
  if (!rows.length) return;

  await knex("tariffs_box")
    .insert(rows)
    .onConflict(["date", "warehouse_id", "geo_id"])
    .merge(); // обновит существующие записи вместо дублирования
}


export { fetchTariffsBox, saveTariffsBox };
