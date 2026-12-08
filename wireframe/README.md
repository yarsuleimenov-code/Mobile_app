# Zaberman mobile wireframe

Этикетки прототипа используют QR с исходным PlaceID. При создании набора в Label preview фиксируется геопозиция. В Check label проверяются связь кода с открытым заказом и местоположение относительно нужной точки. Результаты хранятся локально. Для GPS используется один успешный сценарий с тестовыми координатами. Подписание eBOL и Complete stop работают независимо от этих проверок. [Изменение HOV-001](../docs/requirements/QR_LOCATION_VERIFICATION_INCREMENT_2026_11_03.md).

Текущий пакет 1.1 от 2026-12-02: [Pickup/Delivery — шаги 1–13](../docs/requirements/PICKUP_DELIVERY_PROTOTYPE_INCREMENT_2026_11_06.md) и явное начало Post-trip; [цикл и вопросы реализации](../docs/requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md).

Интерактивный mobile-first прототип фиксации груза бригадой при Pickup и Delivery. Маршрут на день остаётся в Spoke и не дублируется в Zaberman.

Публичный прототип: https://yarsuleimenov-code.github.io/Mobile_app/

Единая база проекта: [PROJECT_BASELINE](../docs/PROJECT_BASELINE.md), [индекс документации](../docs/README.md). Техническая граница реализации: [`docs/system-report/CURRENT_STATE.md`](../docs/system-report/CURRENT_STATE.md). Бизнес- и пользовательская документация: [русская версия](../docs/mobile-app/ru/README.md) и [English version](../docs/mobile-app/README.md).

Прототип принят CEO (подтверждение owner от 2026-10-16). UI/UX и реализованная логика зафиксированы для подготовки ТЗ, архитектуры и плана разработки. [План этапов 3–7](../docs/system-report/OWNER_DEMO_PLAN.md) сохранён как historical; production-интеграции не реализованы.

Правило показа: обычный UI без Simulate/demo/mock/prototype-пояснений; о природе прототипа ведущий предупреждает owner устно. Действия и статусы выглядят как будущий продукт, но интеграции остаются локальными имитациями. По запросу owner от 2026-09-03 служебная панель снова доступна через More → Administration, а также напрямую по `#/more/demo`. Вход показывает существующие настройки роли, филиала, сети, устройств и сценариев; новую систему прав доступа не добавляем.

## Запуск

Для передачи Сергею использовать [единый пакет 1.1](../developer-handoff/README.md), включающий локальные уточнения поверх базового Git-коммита. Открытие Post-trip больше не начинает осмотр: явное подтверждение сохраняет startedAt; просмотр/Back не блокирует импорт маршрута. [Проверка](../docs/current/HANDOFF_VALIDATION_2026_12_02.md).

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Открыть `http://127.0.0.1:5173/Mobile_app/` для разработки исходников (base из vite.config.ts). Для проверки приложения вместе со справкой после сборки выполнить `pnpm preview` и открыть `http://127.0.0.1:4173/Mobile_app/`: в dev-режиме `/help` может открывать Home вместо справки. Команда `pnpm build` формирует единый Pages artifact: приложение в `dist/` и документацию в `dist/help/`. Проверка состава artifact: `pnpm pages:verify`.

### Документация

Исходники находятся в `docs/mobile-app/` и `knowledge-base/mobile-app/`. Сгенерированный VitePress-контент не редактируется вручную.

```powershell
pnpm docs:prepare
pnpm docs:dev
pnpm docs:build
pnpm docs:preview
```

Локальный preview после сборки: `http://127.0.0.1:4174/Mobile_app/help/`. Конфигурация и статус реализации описаны в [`DOCUMENTATION_SITE_IMPLEMENTATION.md`](../docs/system-report/DOCUMENTATION_SITE_IMPLEMENTATION.md).

Статус и актуальные проверки на 2026-10-16: [baseline](../docs/PROJECT_BASELINE.md), [аудит](../docs/current/REPOSITORY_AUDIT.md). Старые этапные результаты ниже — история реализации, не актуальная очередь работ.

## Что оценивать

- Home / Tasks: сводки заказа, статусы остановок, Start Pickup / Start Delivery, Return to active stop и Complete stop после подтверждения передачи по адресу.
- Pickup: автосохраняемый draft, восстановление после перезапуска, dimension groups (Qty, L/W/H, вес одного места), add/edit/delete, change history, автоматические итоги и фотографии. Отдельные PlaceID сохраняются внутри групп.
- Locked Pickup: исходная версия read-only; новые места оформляются через Supplemental Pickup, новую document version и новые mock-подписи.
- Фото: Take photo и отдельное добавление из галереи, просмотр и удаление. Фото передач разделены по версиям eBOL. Фото брокера доступны в Order Details, а необязательные Packing photos после подписи Pickup сохраняются отдельно по заказу.
- Delivery: поиск заказа, сверка Pickup evidence и фото Delivery. Record damage требует фото повреждения и описания.
- Нижнее меню: `Home | Tasks | Scan | Inbox | More`; Pickup и Delivery открываются из Home/Tasks, Interstate — из More. Inbox → Messages / Calls: история, Missed, Call back и отдельная дата маршрута. [Правила инкремента 2026-10-27](../docs/requirements/INBOX_CALLS_INCREMENT_2026_10_27.md).
- Administration (`#/more/demo`): роль/филиал, online/offline/slow, результаты sync/print/email/SMS/OTP, доступность camera/scanner/printer и полный сброс локальных данных.
- More → Cargo places: стабильный `PlaceID`, Order и `n/N`, размеры/источник веса, label, current location/status и короткая event history для каждого места.
- Labels: all/selected/one, отдельные Original/Supplemental filters, точный preview и история mock print/reprint. Scan различает valid/duplicate/unknown и поддерживает ручной PlaceID/OrderID.
- Interstate: выбор направления и truck, загрузка конкретных мест, review manifest, создание Trip и `Interstate BOL`.
- Interstate BOL archive: поиск текущих и закрытых Trip-документов по номеру, TripID, направлению или truck.
- Контрольный пример: заказ `#11155599`, итоговый объём `273.44 cu ft`.

## Демо для owner

Home → Load today’s route → Pickup: заявки `23343775`, `23343778`, `23343780`, `23343782` открываются с mock-размерами, количеством, весом, упаковкой, ответственным, комментарием и тремя демонстрационными фото. Delivery-заявки маршрута уже связаны с существующими Cargo records.

Пример `23343775`: 3 стула × 24 × 24 × 36 in, 18 lb/place → 54 lb и 36.00 cu ft. Изменение Qty на 4 → 72 lb и 48.00 cu ft. Новые planned Pickup не становятся выполненными от одного открытия формы.

Сохранённые правки имеют приоритет перед шаблоном. Служебный блок с `Load demo data` не отображается в форме; автоматическое заполнение новых черновиков сохранено. Для повторной демонстрации с чистыми данными доступен полный reset через Prototype controls (удаляет текущие локальные изменения). Подписи не проставляются автоматически; после подписания доступны только новые группы через Supplemental Pickup. Фото используют общий mock-набор и не являются реальным evidence конкретной заявки.

Prototype controls (`#/more/demo`) содержит восемь отдельных сценариев: Normal Pickup, Multiple dimension groups, Offline + photo error, Printer unavailable, Damage + OTP, Locked Pickup + Supplemental, OTP Delivery, Draft conflict. 40/100 mock photos — в Optional photo volume checks. Пресеты переоткрывают сохранённые демо-черновики без потери правок. Для retry: Online → Retry → Sync now → Success → Retry sync. Для конфликта: Sync now → Keep local changes → Sync now. Offline моделирует состояние уже загруженного приложения, не запуск без сети. [Этап 3: реализация и проверки](../docs/system-report/STAGE_3_PHOTO_OFFLINE_DEMO.md).

## Документы BOL

В продуктовой модели различаются два независимых документа:

- `Order eBOL` относится к одному заказу и реализован от Pickup до итогового POD preview после Dropoff.
- `Interstate BOL` относится к одному Interstate Trip и его manifest. Этот сценарий уже представлен в текущем wireframe.
- `POD` — итоговое представление завершённого `Order eBOL` после Dropoff, а не отдельный Interstate-документ.

Order eBOL draft создаётся при продолжении из Pickup, обновляется до подписания и становится read-only после блокировки snapshot. Новые места после подписи создают Supplemental Pickup version; исходные evidence и confirmations не изменяются.
Текущий проект остаётся согласовательным бизнес-прототипом: подписи, блокировка данных, PDF и отправка будут представлены как mock-взаимодействия. Принятые решения, scope и открытые production-вопросы зафиксированы в [`BOL_DECISION_LOG.md`](../BOL_DECISION_LOG.md).

Все данные mock; изменения сохраняются только в `localStorage` браузера. Spoke, Telegram, камера, PDF и производственные API не подключены. Interstate использует нормализованные правила из аудита, но не вызывает существующий Apps Script. Наличие PostgreSQL DDL в репозитории не меняет эту границу: wireframe не подключён к БД.

## Этап 5: комментарии и документы

Комментарии перенесены из общего Pickup/Delivery Review на экран подписания соответствующей стороны; Supplemental использует ту же логику. При OTP слова контакта записываются до проверки кода. Изменение комментария очищает подпись соответствующей стороны; изменение OTP-комментария требует повторной проверки. Оба комментария сохраняются в locked snapshot и POD. [Актуальная спецификация](../docs/system-report/HANDOFF_COMMENTS_SIGNING_WIREFRAME.md).

Из Document versions доступны read-only original, Supplemental и Delivery с номером, PlaceID, signer, временем и комментариями. Download/Print/Email/Share открывают диалог с выбранным документом, параметрами/адресатом и результатом. Реальной внешней отправки или PDF-файла нет. Продуктовые подписи в UI сохранены; ограничения раскрываются устно и в документации. [Реализация и проверки](../docs/system-report/STAGE_5_EBOL_POD_DEMO.md).

Для подписывающего Pickup-контакта добавлен необязательный запрос email-копии конкретной версии eBOL: адрес подтверждается перед подписью водителя, а статус отправки виден в locked Pickup и Document versions. Offline-очередь, ошибка и повторная попытка показаны локально; фактической отправки нет. [Правила и проверки](../docs/system-report/PICKUP_EMAIL_COPY_WIREFRAME.md).

## Этап 6: данные заказа

Tasks → Order details показывает external/internal names, источник, отдельный Qty, Special Cargo и Spoke preview. Dispatcher редактирует имя и обработку; Supervisor заполняет отсутствующее имя один раз. Fragile/Oversized и mapping Supervisor → crew lead — demo-допущения. Данные и audit сохраняются локально.

В dimension groups неизвестные величины показаны пустыми, требуется причина перед review. Неполный объём исключён из известных итогов. Подписанные документы и reprint сохраняют имя/измерения своей версии; новые дополнения получают текущие данные. [Границы, сценарий и проверки](../docs/system-report/STAGE_6_ORDER_DATA_DEMO.md). Этап 7 включён в `main`; прототип принят CEO; следующий этап — техническая документация.

## Этап 7: готовность к показу

Reference photos доступны каждому заказу, включая сценарные и заказы завтрашнего рейса. Заказы без собственного набора используют существующие фото стола и стула как иллюстративные примеры. Обновление фото заказа #11098765 через Refresh order сохраняет свой отдельный сценарий.

Текущие инструкции обновлены 2026-11-09. Профиль сотрудника задан в `src/currentUser.ts` как John Doe. More, новые подписи водителя в Pickup/Supplemental/Delivery и завершённые осмотры автоматически используют это имя. Исторические подписанты сохраняются. [RU guide](../docs/mobile-app/ru/user-guide.md#аккаунт-и-имя-водителя), [EN guide](../docs/mobile-app/user-guide.md#account-and-driver-name).

[Инструкция ведущему](../docs/system-report/STAGE_7_OWNER_DEMO_REHEARSAL.md). Чистый старт доступен через `#/more/demo` → Reset all mock data → подтверждение → выбор сценария. Повторное открытие сценария продолжает сохранённую работу.

- **Complete route & Post-trip** открывает Home после завершения остановок. Нажмите **Complete route** по возврате, затем пройдите **Post-trip** и проверьте пробег и имя John Doe в записи осмотра. Для открытия сценария завершите другой активный цикл машины.
- **Next-day route loading** открывает складскую загрузку. Покажите фото брокера и упаковки, отсканируйте места Delivery и завершите загрузку.
- **Partial sync & retry** открывает More с двумя тестовыми записями. Нажмите **Sync now**, раскройте **Queue details** и повторите отправку записи со статусом **Retry needed**.

Подробные шаги, исходный одометр и условия повторного открытия — [текущая инструкция по сценариям](../docs/mobile-app/ru/user-guide.md#сценарии-в-administration). Тестовые записи Partial sync не требуют выполнения загрузки или осмотра. Существующие записи очереди сохраняются, поэтому число ожидающих записей может превышать две.

Исправлены смешивание заказов в Pickup/Dropoff, рассинхронизация номера в URL, переход locked Pickup → Dropoff, direct Back и сообщения пустого/несохранённого draft. Изменённый draft требует актуального review; unsigned Supplemental не попадает в Delivery, а ошибка сохранения документа не завершает Dropoff. Две репетиции 7/7 пройдены; это историческая проверка готовности wireframe. Текущая приёмка прототипа CEO зафиксирована в baseline; production-приёмку она не подтверждает.

## Place labels

После Pickup маршрут `/orders/:orderNumber/labels` формирует отдельную QR-этикетку для каждого места. Place ID имеет формат `ZB-{ORDER_NUMBER}-{NN}`; повторная печать сохраняет те же идентификаторы. Interstate Loading и Unloading используют эти же IDs для фиксации полного, повторного или отсутствующего места.

Выберите labels → Print selected / Print all / Print this label → preview только выбранного набора → Print. Print all действует в рамках фильтра версии. Выбор и последние 20 mock-попыток сохраняются по заказу. В Prototype controls (`#/more/demo`) доступны Print success / Print error и Printer unavailable. При недоступном принтере можно продолжить review или проверить PlaceID вручную.

На labels остаётся одно основное действие Print; дополнительная кнопка browser print скрыта. Print history отражает локальные результаты сценария. Интеграция с конкретным принтером и камера телефона остаются вне scope. [Этап 4: реализация и проверки](../docs/system-report/STAGE_4_LABEL_PRINT_DEMO.md).
