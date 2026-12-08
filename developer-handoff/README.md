# Mobile App — передача Сергею, Release 1

**Release 1 v1.1 · корректировка справки docs.1 · 2026-12-02.** Передавать единый архив исходного среза: код, ТЗ, системная документация, RU/EN User Guide и скриншоты. Папка developer-handoff является точкой входа внутри полного среза; отдельно её недостаточно для запуска и локальных ссылок.

Базовый Git-коммит — `3f5b37d5a8b8f52871beb10aaf3675b507cf0dae`. Он **не содержит** локальных уточнений и исправления раннего Post-trip. В manifest он записан как basePrototypeCommit; currentPrototypeCommit=null. Точное состояние задают codeFiles/codeSnapshotSha256, hashes документов/скриншотов и SOURCE_SNAPSHOT.json полного среза. Исторический referencePrototypeCommit COM-002 сохранён только для происхождения.

Принятое изменение звонков: [scope и COM-AC-01–12](requirements/INBOX_CALLS_INCREMENT_2026_10_27.md), [состояния/данные/CALL-TC-01–12](system-analysis/CALLS_BEHAVIOR_AND_DATA.md). Обновлены связанные FR/UC/RTM и системные указатели. Подключение реальной телефонии не включено; R1-013/OQ-11 сохраняются. Основа AS-IS — прототип `0c948b4`.

COM-002 поверх блока звонков: первый шаблон **We'll be there in 20 minutes** подставляет редактируемый текст без auto-send; отправка по Send. Принято 2026-10-30, прототип `a524ea0`; FR-044, UC-16 и COM-AC-12 / CALL-TC-12 уточнены без новых IDs. Исторический referencePrototypeCommit в manifest — `a524ea0`; ссылки на исходный блок звонков могут оставаться на `0c948b4`.

## Что передавать и как воспроизвести

Рекомендуется архив **Mobile-App-Release-1-v1.1-docs.1-2026-12-02.zip** целиком. Распаковать в отдельную папку, открыть этот README и выполнить из корня:

```powershell
node scripts/handoff.mjs verify
```

Проверка не требует .git: сверяет исходники, экспортированные требования, код, все скриншоты и каждый файл SOURCE_SNAPSHOT.json. Ошибка hash означает другую/неполную версию; не смешивать с опубликованной справкой или случайной рабочей папкой. Код уже включён, git apply для обычного запуска не нужен.

Для работы с Git: checkout базового коммита в отдельном clone, затем наложить содержимое полного среза, сохранив .git, и снова выполнить verify. WORKTREE.patch сохраняет tracked diff (включая binary screenshots); новые файлы перечислены в SOURCE_SNAPSHOT.json и также находятся в срезе. Текст в архиве нормализован в UTF-8 LF; при проверке текстовые CRLF эквивалентны LF, binary assets сверяются побайтно. Внешний SHA-256 проверяет сам ZIP. Сам checkout базового коммита не воспроизводит пакет 1.1. Commit/push и новый remote deployment при подготовке пакета не выполнялись.

Источники требований — docs/; копии здесь обновляет скрипт, вручную их независимо не редактировать. Включены ранее локальные уточнения ноября и все новые/обновлённые скриншоты. Корневые ignored DOCX/legacy audit не нужны для запуска и не входят в архив. Credentials, .env, node_modules и dist исключены; backend/.env.example — только шаблон.

### Запуск web-прототипа

Нужны Node.js 20.19+ и pnpm с поддержкой lockfile v9. Текущая проверка: Node 24.22.3, pnpm 11.25.0; backend сохраняет прежний packageManager pin 11.19.0. Зависимости устанавливаются по включённым lockfiles, без обновления версий.

```powershell
cd wireframe
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm pages:verify
pnpm preview
```

Открыть http://127.0.0.1:4173/Mobile_app/. Preview обслуживает приложение и собранную RU/EN-справку вместе. Для разработки исходников используйте pnpm dev на 5173; на dev-сервере /help не обслуживает собранную справку и может показать Home. Исходная точка — Home; Administration — #/more/demo. Для чистого прогона использовать отдельный origin/профиль либо осознанный Reset только своих тестовых данных. Сначала [цикл и приёмка](requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md), затем [руководство RU](../docs/mobile-app/ru/user-guide.md) / [EN](../docs/mobile-app/user-guide.md). Отдельная сборка help: pnpm docs:build. Windows sandbox может запретить symlink Vue в node_modules; сборку выполнять в обычном локальном окружении с правами создания ссылок, не менять требования из-за этой ошибки.

### Запуск backend POC

Из корня в другом терминале:

```powershell
cd backend
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

Без DATABASE_URL это unit-проверки: PostgreSQL test будет SKIP. Для runtime подготовить отдельную локальную PostgreSQL 16+ БД, применить database/postgres/001_initial_schema.sql; 002_api_context_rls.sql — отдельный optional read-only overlay, не автоматический write policy. Настроить переменные shell по backend/.env.example: DATABASE_URL, DEV_ACTOR_USER_ID, DEV_BRANCH_ID, optional DEV_DEVICE_ID, PORT=3000. .env автоматически кодом не загружается; секреты и фактический пароль в пакет не добавлять. Перед POST создать branch/app_user/roles/permission cargo_place.create и целевой Order — схема и проверяемые примеры в [интеграционном тесте](../backend/src/cargo/create-cargo-place.integration.spec.ts). Затем:

```powershell
pnpm start:dev
```

GET http://127.0.0.1:3000/api/health возвращает status=ok, но не проверяет БД. Реализован только [POST /api/cargo-places](../backend/openapi.yaml); wireframe его не вызывает. При NODE_ENV=production команда отклоняется до замены DEV identity на verified auth adapter.

Для проверки транзакции задать DATABASE_URL **одноразовой БД с именем, оканчивающимся _test**, и выполнить pnpm test. Тест сам применяет migration/seed и удаляет schema zaberman до и после прогона. Не запускать против рабочей БД. Runtime migration/RLS/idempotency на PostgreSQL пока не подтверждены текущим прогоном. [Подробнее о БД](../database/postgres/README.md).

Контроль 2026-12-02: [два отдельных вывода, фактические прогоны и исправления справки](current/RELEASE_1_CONTROL_REVIEW_2026_12_02.md). В manifest revision=docs.1, helpFiles/helpContentSha256 сверяют RU/EN-справку и linked Knowledge Base. Продуктовые правила и runtime-код приложения/POC не изменены; в конфигурации справки Open App теперь остаётся на том же origin.

### Проверки, вопросы и первые задачи

1. Проверить manifest, запустить web, пройти regression Post-trip и R1-CYCLE-01–07. [Свежие результаты и шаги](current/HANDOFF_VALIDATION_2026_12_02.md).
2. Уточнить Q-ANDROID и техническую основу; получить Spoke mapping/доступы, identity, file storage и device/channel contracts.
3. Foundation: регистрация, central facts/files, durable local storage/outbox, серверный acknowledgement.
4. Spoke/vehicle/inspections/route; Route Loading с реальными PlaceID и манифестом; Pickup/evidence с BD-09.
5. Signing/PDF по RQ-01, затем Delivery/POD/contact pending и stop completion; correction/поздние подтверждения — RQ-02/Q-CONTACT.
6. Возврат и отдельный Post-trip, sync/conflict/recovery, устройства и включённые каналы, затем пилот. [Конкретные вопросы и зависимости](requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md).

Открытые вопросы не блокируют саму передачу. Прототип готов к воспроизведению; production-реализация и приёмка на iOS/Android этим не подтверждаются.

### Повторный выпуск среза

Из Git-рабочей папки, после проверки изменений:

```powershell
node scripts/handoff.mjs refresh
node scripts/handoff.mjs build output/handoff/Mobile-App-Release-1-v1.1-docs.1-2026-12-02
node scripts/handoff.mjs verify output/handoff/Mobile-App-Release-1-v1.1-docs.1-2026-12-02
Compress-Archive -Path output/handoff/Mobile-App-Release-1-v1.1-docs.1-2026-12-02/* -DestinationPath output/handoff/Mobile-App-Release-1-v1.1-docs.1-2026-12-02.zip
Get-FileHash output/handoff/Mobile-App-Release-1-v1.1-docs.1-2026-12-02.zip -Algorithm SHA256
```

Команды повторного выпуска ниже следует выполнять с новым именем каталога/ZIP; для этой корректировки используется суффикс -docs.1. Исходный v1.1 ZIP сохранён, не перезаписывать. Скрипт откажется перезаписывать существующий каталог среза. После любых правок выпустить новый срез и проверить его заново. SOURCE_SNAPSHOT.json не хеширует себя; целостность архива проверяется отдельным SHA-256 перед передачей.

## Порядок чтения требований

1. [Scope и согласованные решения](requirements/RELEASE_1_DECISIONS.md).
2. [Техническое задание](requirements/TECHNICAL_SPECIFICATION.md), [workflows](requirements/WORKFLOWS_AND_USE_CASES.md), [NFR](requirements/NON_FUNCTIONAL_REQUIREMENTS.md).
3. [Системная спецификация SA-0.1](system-analysis/README.md): состояния, контракты mobile/backend, синхронизация, mapping и 28 QA-сценариев.
4. [Архитектура и интеграции](architecture/SYSTEM_ARCHITECTURE_AND_INTEGRATIONS.md).
5. [Пошаговое задание](requirements/DEVELOPMENT_PLAN.md#пошаговое-задание-команде) и [матрица требований](requirements/REQUIREMENTS_TRACEABILITY.md).
6. [Порядок передачи и работы команды](DEVELOPMENT_HANDOFF.md).

## Состав и статус

- Ядро Release 1: Pickup/Dropoff, места/измерения/фото, подписи и PDF eBOL/POD, маршрут Spoke, offline-friendly сохранение/синхронизация, полный доступ зарегистрированному пользователю, iPhone/iPad.
- База v1.0: 50 FR, 20 NFR, 140 AC, 18 UC, 10 этапов; SA-0.1: 5 срезов, 16 переходов, 6 запросов, 8 команд и 28 проектных QA cases. COM-001 добавляет 12 отдельных COM-AC и 12 CALL-TC без перенумерации базы.
- [Baseline](PROJECT_BASELINE.md), [Decision Log](decisions/DECISION_LOG.md), [исходные принятые правила](references/STAGE_0_PRODUCT_DECISIONS.md) и [BOL log](references/BOL_DECISION_LOG.md) сохраняют происхождение требований.
- Gap/OQ/business questions — supporting история. Текущие ответы: 12 согласованы, 3 отложены; technical proposals/RQ не выдаются за утверждённые бизнес-решения.
- Доступы, проверку API и выбор технологий выполняет команда при разработке. Вопросы решаются по мере поступления, не блокируя независимые задачи.

## Правила обновления комплекта

Эта папка — намеренно выделенный срез для передачи, не второй редактируемый источник требований. Рабочие оригиналы находятся в репозитории в docs/. При изменениях обновлять оригиналы, затем выпускать согласованный срез комплекта; не править обе копии независимо. Обновление COM-001 включает изменённые источники и два дополнения; исходный manifest v1.0 от 2026-10-16 сохраняется как исторический срез, его checksum не выдаются за hash текущих рабочих файлов.

[MANIFEST.json](MANIFEST.json) — состав именно этой папки: source path, source hash и hash передаваемой копии. Ссылки в копиях адаптированы, поэтому их hash может отличаться от оригинала. Проверять package hash по UTF-8 тексту с переводами строк LF (CRLF нормализовать в LF). Файл current/DEVELOPMENT_PACKAGE_V1.0.json — исторический манифест **исходного** пакета docs/, не контрольная сумма адаптированных копий этой папки.

Полный срез содержит исходный код и tracked reference-контекст для воспроизведения ссылок; build artifacts/dependencies/credentials/ignored DOCX не входят. Исследования не становятся scope. Подготовленный комплект не означает production готовность или закрытие RQ.
