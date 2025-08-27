import knex from "#postgres/knex.js";
import { google, sheets_v4 } from "googleapis";
import { JWT } from "google-auth-library";

// --- Путь до JSON-файла с учетными данными Google Service Account ---
const SERVICE_ACCOUNT_FILE = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!SERVICE_ACCOUNT_FILE) {
  throw new Error("❌ GOOGLE_APPLICATION_CREDENTIALS не задана в .env");
}

// --- Список таблиц + листов ---
const SHEETS: { id: string; sheet: string }[] = process.env.GOOGLE_SHEETS
  ? JSON.parse(process.env.GOOGLE_SHEETS)
  : [];

if (!SHEETS.length) {
  console.warn("❌ GOOGLE_SHEETS не задана или пустая в .env. Таблицы для обновления не найдены.");
}

// --- Авторизация ---
const auth = new google.auth.GoogleAuth({
  keyFile: SERVICE_ACCOUNT_FILE,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

// --- Основная функция ---
export async function updateGoogleSheets() {
  let client;
  try {
    client = await auth.getClient();
  } catch (err) {
    console.error("❌ Ошибка авторизации Google:", err);
    return;
  }

  const sheetsApi: sheets_v4.Sheets = google.sheets({ version: "v4", auth: client as JWT });

  // Получаем данные из БД
  let rows;
  try {
    rows = await knex("tariffs_box")
      .select(
        "date",
        "warehouse_id",
        "warehouse_name",
        "geo_id",
        "geo_name",
        "box_delivery_base",
        "box_delivery_coef_expr",
        "box_delivery_liter",
        "box_delivery_mkp_base",
        "box_delivery_mkp_coef_expr",
        "box_delivery_mkp_liter",
        "box_storage_base",
        "box_storage_coef_expr",
        "box_storage_liter"
      )
      .orderBy("box_delivery_coef_expr", "asc");
  } catch (err) {
    console.error("❌ Ошибка при чтении из БД:", err);
    return;
  }

  if (!rows.length) return;

  const headers = [
    "date",
    "warehouse_id",
    "warehouse_name",
    "geo_id",
    "geo_name",
    "box_delivery_base",
    "box_delivery_coef_expr",
    "box_delivery_liter",
    "box_delivery_mkp_base",
    "box_delivery_mkp_coef_expr",
    "box_delivery_mkp_liter",
    "box_storage_base",
    "box_storage_coef_expr",
    "box_storage_liter",
  ];

  const values = [headers, ...rows.map(r => [
    r.date,
    r.warehouse_id,
    r.warehouse_name,
    r.geo_id,
    r.geo_name,
    r.box_delivery_base,
    r.box_delivery_coef_expr,
    r.box_delivery_liter,
    r.box_delivery_mkp_base,
    r.box_delivery_mkp_coef_expr,
    r.box_delivery_mkp_liter,
    r.box_storage_base,
    r.box_storage_coef_expr,
    r.box_storage_liter,
  ])];

  // Обновляем все таблицы + листы
  for (const { id, sheet } of SHEETS) {
    try {
      await sheetsApi.spreadsheets.values.clear({ spreadsheetId: id, range: sheet });
      await sheetsApi.spreadsheets.values.update({
        spreadsheetId: id,
        range: sheet,
        valueInputOption: "RAW",
        requestBody: { values },
      });
    } catch (err) {
      console.error(`❌ Ошибка при обновлении таблицы ${id}, листа "${sheet}":`, err);
    }
  }
}
