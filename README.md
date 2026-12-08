# Zaberman Mobile App

Исторический срез прототипа принят CEO по подтверждению owner от 2026-10-16. Для передачи Сергею актуализирован **пакет 1.1 от 2026-12-02**: [рабочий цикл и вопросы реализации](docs/requirements/RELEASE_1_WORKFLOW_AND_QUESTIONS.md), шаги 1–13 прототипа и исправление раннего Post-trip. Это web-прототип и отдельный backend POC; production mobile/integrations ещё предстоят. Полный Android-релиз не подтверждён.

Контроль и справка: [отчёт проверки Release 1 v1.1 docs.1](docs/current/RELEASE_1_CONTROL_REVIEW_2026_12_02.md). Исходный ZIP v1.1 сохранён; актуальный архив обозначен docs.1 в README комплекта.

Отдельно от контрольного архива: [ТЗ приложения для водителей и фазы разработки/внедрения](docs/requirements/DRIVER_APP_TECHNICAL_SPECIFICATION_AND_ROLLOUT.md), 2026-12-08 — с приоритетом Spoke по встрече BA weekly от 7 декабря. Уточнены зависимости точек/PlaceID, проверки каждой поставки и отдельные условия допуска к пилоту и расширения; последующие фазы предложены для обсуждения с Сергеем.

- [Единый комплект передачи Сергею](developer-handoff/README.md) — код, ТЗ 1.1, скриншоты, запуск и проверка manifest
- [Документация и порядок чтения](docs/README.md)
- [Baseline проекта](docs/PROJECT_BASELINE.md)
- [Запуск прототипа](wireframe/README.md)
- [Результаты аудита и проверки](docs/current/REPOSITORY_AUDIT.md)

`wireframe/` — React/Vite-прототип с локальными данными; `backend/` и `database/postgres/` — отдельный технический POC, к прототипу не подключённый. Команды запуска и проверки находятся в README соответствующих контуров. Публичный прототип: [GitHub Pages](https://yarsuleimenov-code.github.io/Mobile_app/).
