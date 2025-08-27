# WB Tariffs Service

## Назначение

Сервис для работы с тарифами Wildberries:

- Получение тарифов WB и сохранение в PostgreSQL с историей по дням.
- Регулярное обновление тарифов в Google Sheets с актуальными данными.

## Технологии

- Node.js / TypeScript / JavaScript  
- PostgreSQL  
- Knex.js  
- node-cron  
- Google Sheets API  

## Логика работы

- **Первый запуск** — сразу получает тарифы, сохраняет их в PostgreSQL и обновляет Google Sheets.  
- **Планировщик (cron)** — выполняет обновления по расписанию (например, каждый час).  
- Все операции логируются в консоль для отслеживания успешности выполнения.

## Настройка переменных окружения

Создайте файл `.env` в корне проекта (используйте `example.env` в качестве шаблона):

# Database
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=wb_tariffs
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

# Application
APP_PORT=5000

# Google API
GOOGLE_APPLICATION_CREDENTIALS=/app/config/google/google-service-account.json
GOOGLE_SHEETS='[{"id":"your_google_sheet_id","sheet":"stocks_coefs"}]'

# Wildberries API
WB_API_KEY=your_wb_api_key


## Запуск 
Запустить проект можно одной командой:
docker compose up --build

## После запуска:
Сразу выполнится первый апдейт тарифов.
Планировщик будет выполнять обновления автоматически по расписанию.

## Проверка работы
Логирование настроено в консоль 
docker logs -f app 

Пример логов:

...Запуск обновления тарифов WB и Google Sheets...
1. Получено 68 строк из WB
2. Сохранено/обновлено 68 тарифов в PostgreSQL
3. Данные успешно обновлены в Google Sheets
...Первый запуск завершён, далее планировщик будет срабатывать каждый час...








# Шаблон для выполнения тестового задания (описание оставлено без изменений)

## Описание
Шаблон подготовлен для того, чтобы попробовать сократить трудоемкость выполнения тестового задания.

В шаблоне настоены контейнеры для `postgres` и приложения на `nodejs`.  
Для взаимодействия с БД используется `knex.js`.  
В контейнере `app` используется `build` для приложения на `ts`, но можно использовать и `js`.

Шаблон не является обязательным!\
Можно использовать как есть или изменять на свой вкус.

Все настройки можно найти в файлах:
- compose.yaml
- dockerfile
- package.json
- tsconfig.json
- src/config/env/env.ts
- src/config/knex/knexfile.ts

## Команды:

Запуск базы данных:
```bash
docker compose up -d --build postgres
```

Для выполнения миграций и сидов не из контейнера:
```bash
npm run knex:dev migrate latest
```

```bash
npm run knex:dev seed run
```
Также можно использовать и остальные команды (`migrate make <name>`,`migrate up`, `migrate down` и т.д.)

Для запуска приложения в режиме разработки:
```bash
npm run dev
```

Запуск проверки самого приложения:
```bash
docker compose up -d --build app
```

Для финальной проверки рекомендую:
```bash
docker compose down --rmi local --volumes
docker compose up --build
```

PS: С наилучшими пожеланиями!
