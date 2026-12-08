# Проверка пакета передачи 1.1 — 2026-12-02

## Post-trip: воспроизведение и исправление

Среда: локальный Chrome, Vite `http://127.0.0.1:5174/Mobile_app/` до исправления; чистое origin-состояние `http://localhost:5174/Mobile_app/` после исправления. Desktop и мобильный viewport 390 × 844 CSS px. Проверялся web-прототип; это не native iOS/Android.

**BUG-POST-01 подтверждён.** До исправления: выполнить Pre-trip (13 фотоотметок, 12345 mi, подтверждение) → Home: Load today’s route доступна → открыть Post-trip → ничего не вводить → Go back. Результат: Post-trip становится Continue, очередь растёт с 10 до 11 и импорт блокируется сообщением Post-trip already started. Причина — useEffect на открытии экрана вызывает startPostTrip.

Минимальное исправление: убран автоматический start-эффект в PostTripInspectionScreen; перед первым началом показаны явное действие и Back to Home. Для дня без маршрута действие называется End vehicle use & start Post-trip; при завершённом маршруте — Start Post-trip. На Home до старта — Open. Схема данных/интеграции/прошлые осмотры не менялись. Уже существующий startedAt не стирается автоматически: это мог быть реальный ранее начатый осмотр.

После исправления проверено:

1. Чистый Pre-trip с 13 отметками и 12450 mi → Home: очередь 1 pending.
2. Open Post-trip → экран Ready to start Post-trip? → Back to Home → reload: очередь остаётся 1, Load today’s route доступна.
3. Нажатие Load today’s route импортирует семь fixture-точек. Прямой вход в Post-trip показывает Complete the route first; осмотр не начинается.
4. Удалить только что загруженный маршрут без начатой работы штатной кнопкой → открыть Post-trip → End vehicle use & start Post-trip: открывается форма, очередь 2 pending. Back: Continue и запрет нового импорта соответствуют явно начатому осмотру.
5. Новый экран и Home просмотрены при 390 × 844; desktop-прогон подтвердил навигацию/блокировки. Page identity — Zaberman Operations; пустой страницы/framework overlay нет; console error/warn в целевом прогоне нет.

Скриншоты [нового начала Post-trip](../../docs/mobile-app/images/post-trip-start.png) и [Home после безопасного просмотра](../../docs/mobile-app/images/home.png) сняты 2026-12-02. Остальные сохранённые иллюстрации User Guide относятся к последней синхронизации 2026-11-10; их bytes включаются в manifest, но свежая пересъёмка всех экранов не заявлена. Неизменённые workflows сохраняют иллюстрации; Home и новое начало Post-trip обновлены.

## Автоматические проверки

| Проверка | Результат текущего запуска |
|---|---|
| wireframe: pnpm test | PASS: 205 тестов, 31 файл |
| wireframe: pnpm build:app (в составе pnpm build) | PASS: TypeScript + Vite; известное предупреждение JS bundle >500 kB |
| backend: pnpm test | PASS: 10; SKIP: 1 PostgreSQL integration test, DATABASE_URL не задан |
| backend: pnpm build | PASS: TypeScript |
| Backend из отдельной копии: pnpm start; GET /api/health на порту 3001 | PASS: status=ok; это запуск процесса без проверки БД и без команд записи |
| wireframe: pnpm docs:build | PASS в обычном окружении Windows; в sandbox EPERM при symlink Vue, повтор вне sandbox успешен |
| wireframe: pnpm pages:verify | PASS: 111 файлов, приватные Open Questions отсутствуют |
| Отдельная копия без node_modules: pnpm install --frozen-lockfile, test, build:app | PASS: 205 тестов, сборка; lockfile не изменён. Offline-кэшу сначала не хватило registry metadata, обычная установка прошла проверки pnpm |
| Отдельная копия backend: pnpm install --frozen-lockfile, test, build | PASS: 10 тестов, 1 PostgreSQL SKIP, сборка; lockfile не изменён |
| Git base + WORKTREE.patch + новые файлы среза | PASS: восстановлены 330 файлов, 195 code/config files, 15 скриншотов и 30 документов; в финальном комплекте проверены 1280 локальных ссылок. Текст сверяется после CRLF → LF, binary bytes не меняются |

Повторный выпуск выполняется скриптом scripts/handoff.mjs. Финальный архив распаковывается отдельно и проверяется тем же verify; SOURCE_SNAPSHOT.json содержит полный состав, внешний SHA-256 относится к ZIP. Исторические прогоны 2026-11-10 не заменяют проверки этой даты.

## Границы проверки

Production Spoke/Twilio/identity/media/PDF/print, миграции PostgreSQL/RLS, физические iPhone/iPad/Android, реальная камера/GPS/принтер и целая рабочая смена не проверены. PostgreSQL test требует отдельную disposable БД с суффиксом _test и удаляет в ней schema zaberman до и после теста. Health endpoint сам по себе не проверяет БД.

Перед device acceptance пройти [R1-CYCLE-01–07 и матрицу устройств](../requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md#оставшаяся-приёмка-на-устройствах). Android целиком требует Q-ANDROID; доступность web-страницы не закрывает это решение.
