import cron from "node-cron";
import { fetchTariffsBox, saveTariffsBox } from "../services/tariffsBox.js";
import { updateGoogleSheets } from "../services/tariffsBoxGoogle.js";

/**
 * Логирование сообщений в консоль 
 * @param {string} message 
 */
function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

// --- Основная функция обновления ---
async function updateAll() {
  log("...Тестовое задание: Запуск обновления тарифов WB и Google Sheets...");

  try {
    const rows = await fetchTariffsBox();
    log(`1. Получено ${rows.length} строк из WB`);

    await saveTariffsBox(rows);
    log(`2. Сохранено/обновлено ${rows.length} тарифов в PostgreSQL`);

    await updateGoogleSheets();
    log("3. Данные успешно обновлены в Google Sheets");
  } catch (err) {
    log(`❌ Ошибка при обновлении: ${err}`);
  }
}

// --- Первый запуск ---
(async () => {
  await updateAll();
  console.log("Первый запуск обновления тарифов WB и Google Sheets выполнен. Дальнейшее обновление будет происходить каждый час.");
})();

// --- Планировщик: каждый час ---
cron.schedule("0 * * * *", async () => {
  await updateAll();
});

