# OPE-003 — итоговый отчёт

**Проект:** FractalForge · Sukharev Engineering Lab · **Дата:** 2026-12-03
**Итоговая версия:** **1.0.0-rc.1** (кандидат в релиз; стабильный 1.0.0 не объявлен — см. «Версионирование»)
**Закрытый репозиторий:** https://github.com/Sukharev-Engineering-Lab/fractalforge, ветка `experiment/ope-002`, метки `ope-002`, `v1.0.0-rc.1`
**Открытый репозиторий:** https://github.com/ALEX047-AI/FractalForge, ветка `main`, метка `v1.0.0-rc.1`
**Запущенное приложение:** http://localhost:8000

Обозначения статусов: VERIFIED — подтверждено тестом, прогоном или проверкой в браузере (доказательство
указано); IMPLEMENTED_NOT_VERIFIED; PARTIAL; NOT_IMPLEMENTED; BLOCKED.

## 1. Исходная матрица OPE-002 (36 требований) — повторная проверка

Все пункты перепроверены в OPE-003 заново, а не перенесены из прежнего отчёта: pytest 332 / 293 + 36 skipped,
vitest 885, сборка, E2E по 12 рабочим пространствам.

### P0 — обязательный продукт (16)
| ID | Требование | Статус OPE-002 → OPE-003 | Доказательство |
|---|---|---|---|
| P0-01 | Запуск по инструкции | VERIFIED → VERIFIED | `START_FRACTALFORGE.cmd`, `scripts/ffctl.py`; сервер на :8000 |
| P0-02 | Математическое ядро | VERIFIED → VERIFIED | `tests/test_core_math.py` (52) |
| P0-03 | Mandelbrot, Julia, Burning Ship, Multibrot, Tricorn, Newton, Sierpinski, Koch, Barnsley | VERIFIED → VERIFIED | `test_every_family_renders`, `test_render_every_family` |
| P0-04 | Mandelbulb | VERIFIED → VERIFIED | `test_mandelbulb_distance_estimate`, 3D Studio |
| P0-05 | Итерации, центр, масштаб, c, степень, радиус | VERIFIED → VERIFIED | `test_invalid_render_requests_are_rejected` |
| P0-06 | Сглаженное окрашивание | VERIFIED → VERIFIED | `test_smooth_values_continuous_and_positive` |
| P0-07 | Отмена, лимиты ресурсов | VERIFIED → VERIFIED | `test_cancellation_and_timeout` (сделан детерминированным), `test_cancellation` (inverse) |
| P0-08 | Интерактивный 2D-редактор | VERIFIED → VERIFIED | E2E Studio; `core.test.ts`, `hpdec.test.ts` |
| P0-09 | Палитры | VERIFIED → VERIFIED | `test_palettes_and_luts`, `test_gpu_api` (LUT) |
| P0-10 | Сохранение и загрузка проектов | VERIFIED → VERIFIED | `test_project_roundtrip`, `test_projects_api_roundtrip` |
| P0-11 | Экспорт PNG/JPEG/hi-res/CSV/JSON | VERIFIED → VERIFIED | `test_export_image_job`, замер 4096² (`docs/data/performance.json`) |
| P0-12 | Box-counting и графики | VERIFIED → VERIFIED | `tests/test_research.py`, аудит `research_study.json` |
| P0-13 | Профессиональный интерфейс | VERIFIED → VERIFIED | 14 скриншотов `docs/screenshots/` |
| P0-14 | Автотесты | VERIFIED → VERIFIED | 332 + 885 тестов |
| P0-15 | Production-сборка | VERIFIED → VERIFIED | `npm run build` |
| P0-16 | Инструкция запуска | VERIFIED → VERIFIED | `README.md`, `docs/DEVELOPER_GUIDE.md` |

### P1 — версия 1.0 (13)
| ID | Требование | Статус OPE-002 → OPE-003 | Доказательство |
|---|---|---|---|
| P1-01 | Расширенная библиотека семейств | VERIFIED → VERIFIED | `test_render_every_family` |
| P1-02 | Formula Lab | VERIFIED → VERIFIED | `test_formula.py`, `test_formula_jit.py` (77) |
| P1-03 | Research (регрессия, ДИ, сравнение, эталоны…) | VERIFIED → VERIFIED | `test_research*.py` |
| P1-04 | Discovery | VERIFIED → VERIFIED | `test_discovery.py` |
| P1-05 | 3D Studio | VERIFIED → VERIFIED | `camera.test.ts`, `uniforms.test.ts` |
| P1-06 | Animation | VERIFIED → VERIFIED | `test_animation_*` |
| P1-07 | Экспорт видео | VERIFIED → VERIFIED | `test_animation_export_jobs[mp4]` |
| P1-08 | Gallery | VERIFIED → VERIFIED | `gallery.test.ts`, E2E |
| P1-09 | История действий | VERIFIED → VERIFIED | undo/redo store, редактор масок (60 шагов) |
| P1-10 | Образовательный режим | VERIFIED → VERIFIED | `learning.test.ts`, E2E |
| P1-11 | RU/EN | VERIFIED → VERIFIED | i18n-тесты (в т. ч. `inverse/i18n.test.ts`) |
| P1-12 | Автосохранение | VERIFIED → VERIFIED | `test_autosave_and_library` |
| P1-13 | Версионирование формата, повреждённые файлы | VERIFIED → VERIFIED | `test_migration_*`, `test_corrupted_and_incompatible_files` |

### P2 — расширенные возможности (7)
| ID | Требование | Статус OPE-002 → OPE-003 | Доказательство / ограничения |
|---|---|---|---|
| P2-01 | GPU-ускорение | PARTIAL → **VERIFIED** | WebGL 2D, 7 семейств, сверка с сервером (`BENCHMARKS_RENDER.md`); float32, экспорт на CPU |
| P2-02 | Глубокое масштабирование высокой точности | NOT_IMPLEMENTED → **PARTIAL** | perturbation до span 10⁻²⁹⁰ (`test_deepzoom.py`); только Мандельброт и Жюлиа |
| P2-03 | Экспорт видео | VERIFIED → VERIFIED | MP4/GIF |
| P2-04 | Дополнительные форматы | VERIFIED → VERIFIED | WebP, GIF, ZIP |
| P2-05 | Расширенная автоматизация исследований | PARTIAL → **VERIFIED** | пакетный анализ, сохранённые исследования (`test_research_batch.py`, `test_research_studies.py`) |
| P2-06 | JIT пользовательских формул | NOT_IMPLEMENTED → **VERIFIED** | `formula/compiler.py`, ускорение 1,5–13,8× (`BENCHMARKS_FORMULA.md`) |
| P2-07 | Обратный подбор по целевой маске | NOT_IMPLEMENTED → **VERIFIED** | `backend/inverse`, 14/15 эталонов |

### Расчёт (знаменатель 36, не меняется)
| Показатель | OPE-002 | OPE-003 |
|---|---|---|
| VERIFIED | 31 | **35** |
| PARTIAL | 2 | 1 |
| NOT_IMPLEMENTED | 3 | 0 |
| BLOCKED | 0 | 0 |
| Полностью выполнено | 31/36 = 86,1 % | **35/36 = 97,2 %** |
| С учётом частичного (PARTIAL = 0,5) | 32/36 = 88,9 % | **35,5/36 = 98,6 %** |
| Проверено (VERIFIED среди реализованных) | 31/33 = 93,9 % | 35/36 = 97,2 % |

## 2. Новые требования OPE-003 (40)
| ID | Требование | Критерий приёмки | Статус | Факт и доказательство | Ограничения / осталось |
|---|---|---|---|---|---|
| N01 | Сохранение OPE-002 | резервная копия, тесты, логические коммиты | VERIFIED | `backup_pre_ope003.bundle`, 7 коммитов `3483015…6e1ef6a`, метка `ope-002` | — |
| N02 | Аудит и единая матрица требований | все требования перепроверены | VERIFIED | раздел 1 (повторные прогоны) | — |
| N03 | Восстановление истории разработки | реальные этапы, без фиктивных дат | VERIFIED | `DEVELOPMENT_HISTORY.md`; 28 коммитов-снимков в открытом репозитории с исходными хешами | этапы до MVP в Git не разделены — так и указано |
| N04 | Inverse Design для Julia (восстановление c) | эталоны exact проходят | VERIFIED | E01–E05, E07, E13: \|Δc\| ≤ 2·10⁻⁵ | E06 (у границы M) — провал |
| N05 | Визуальный редактор цели | кисть, ластик, ROI, защита, undo/redo | VERIFIED | `components/inverse/mask.ts` + тесты; E2E агента | — |
| N06 | Ранжирование, формулы, сравнение, карта различий, метрики, сохранение | работает в UI на реальном API | VERIFIED | E2E: кролик → c = −0,1230 + 0,7450i, IoU 100 %; сохранение и восстановление эксперимента | — |
| N07 | Экспорт результатов из UI (JSON/CSV/PNG) | файлы скачиваются | IMPLEMENTED_NOT_VERIFIED | CSV-конструктор и `/experiments/{id}/csv` покрыты тестами | кнопки скачивания в браузере не нажимались |
| N08 | Расширение на Multibrot, степень, коэффициенты, шаблоны | восстановление в других семействах | VERIFIED | E15 (z³ + c), Formula Discovery D2, D3, D5 | Феникс: IoU 0,28 |
| N09 | Исследование алгоритмов и выбор по экспериментам | сравнение при равном бюджете | VERIFIED | multilevel 14/15, DE 4/15, random 1/15 | ML не применялся: преимущества не было бы видно |
| N10 | Локальное изменение с весами и защитой | защищённое сохранено, предупреждение | VERIFIED | E11: защищённая ошибка 0 %, предупреждение выдано | z² + c не позволяет менять часть множества |
| N11 | Альтернативные модели для локального управления | эксперимент с большей гибкостью | PARTIAL | шаблоны `cubic_a`, `julia_pole` доступны | экспериментов, показывающих локальное управление, нет |
| N12 | Formula Discovery с неоднозначностью | верный шаблон первым или равноценным | VERIFIED | `formula_discovery_study.json` 6/6 | ограниченная библиотека |
| N13 | Символьная регрессия | исследовать | NOT_IMPLEMENTED | рассмотрена и обоснованно отклонена (`FORMULA_DISCOVERY.md`) | — |
| N14 | Метрики (IoU, Dice, точность, граница, SSIM, по областям) | реализованы и протестированы | VERIFIED | `test_metrics_known_values` | — |
| N15 | ≥ 10 эталонов, критерии заранее, базовый метод, seed/время/счёт | прогон и сохранение | VERIFIED | 15 экспериментов, `docs/data/inverse_benchmark_*.json` | — |
| N16 | Аудит ядра (NaN/Inf, переполнения, NumPy↔Numba, параметры) | отдельный аудит каждого семейства | PARTIAL | имеющиеся тесты: совпадение движков, валидация, переполнения формул | отдельного отчёта по NaN/Inf для каждого семейства нет |
| N17 | GPU 2D, CPU fallback, адаптивный выбор | работает и сверено | VERIFIED | `BENCHMARKS_RENDER.md`, потеря контекста → CPU | float32 |
| N18 | Глубокое масштабирование: perturbation, опорная орбита, повышенная точность | проверенная глубина | VERIFIED | 40/40 пикселей при 10⁻²⁰…10⁻²⁹⁰ | только 2 семейства, медленно ниже 10⁻²⁰⁰ |
| N19 | Formula Lab: диагностика, библиотека, безопасный JIT | без исполнения пользовательского кода | VERIFIED | `test_formula_jit.py` (попытки внедрения, fuzz) | — |
| N20 | Research: влияние разрешения, масштабов, бинаризации, толщины, шума | численное исследование | VERIFIED | `SCIENTIFIC_VALIDATION_RESEARCH.md` | только синтетические эталоны |
| N21 | Research: пакетный анализ, сравнение, хранение изображений и масок, CSV/JSON, повторное открытие | идентичный пересчёт | VERIFIED | `test_research_studies.py`, E2E агента | нет импорта исследования из JSON |
| N22 | Улучшение Discovery Engine (разнообразие, дубликаты, ML) | измеримое улучшение | NOT_IMPLEMENTED | — | перенесено в план |
| N23 | Интерфейс: единый стиль, прогресс, отмена, ошибки, горячие клавиши, RU/EN | новые инструменты в стиле Base44 | VERIFIED | E2E, `inverse/i18n.test.ts`, скриншот `14_inverse.jpg` | сообщения сервера только RU |
| N24 | Доступность | аудит доступности | PARTIAL | подписи у иконок-кнопок, клавиатурные сочетания | аудит программами (axe и др.) не проводился |
| N25 | Проверка экспорта GIF/MP4/PNG/CSV/JSON | тесты форматов | VERIFIED | `test_animation_export_jobs`, `test_export_image_job`, CSV-тесты | — |
| N26 | Измерения производительности с указанием оборудования | запуск, рендер, поиск, экспорт, память | VERIFIED | `docs/BENCHMARKS.md`, `performance.json` | одна машина |
| N27 | Безопасность (формулы, загрузки, JSON, API, CORS, файлы, зависимости, секреты) | проверка и исправления | VERIFIED | pip-audit → Pillow 13; npm audit 0; поиск секретов; тесты загрузок и обхода путей | — |
| N28 | Полное тестирование, запуск из чистой копии | все наборы зелёные | VERIFIED | 332 / 293 + 36 / 885 / tsc / build; чистая копия — раздел 4 | — |
| N29 | Скрипты Windows (START/STOP/RUN_TESTS.cmd) | реальный запуск | VERIFIED | запуск, статус, остановка через cmd | — |
| N30 | Скрипты Linux (start/stop/test.sh) | реальный запуск на Linux | PARTIAL | выполнены в POSIX sh (Git Bash) под Windows | на настоящем Linux не запускались |
| N31 | Документация (16 документов, MD и DOCX с одинаковым содержанием) | файлы существуют и актуальны | VERIFIED | список в разделе 5; DOCX сгенерирован из MD и проверен рендером через Word | — |
| N32 | Материалы для защиты | 11 пунктов задания | VERIFIED | `docs/defense/DEFENSE_GUIDE.md` | таблицу фактического вклада заполняет участник |
| N33 | Логические коммиты на русском (Conventional Commits) | без огромного единого коммита | VERIFIED | 28 коммитов OPE-002/003, раздел 6 | — |
| N34 | Публикация в закрытый репозиторий | push без force, проверка удалённого состояния | VERIFIED | `git ls-remote`: ветка и метки | `main` закрытого репозитория не менялся |
| N35 | Публичный репозиторий: безопасная история, README, проверка | fast-forward, без внутренних материалов | VERIFIED | `96d1216..40c3335`, проверка снимков и `gh api` | имя участника заменено, см. раздел 8 |
| N36 | SemVer и метки только для реальных версий | rc.1 | VERIFIED | `v1.0.0-rc.1` в обоих репозиториях | — |
| N37 | Архивы FULL, PATCH, PUBLIC, RC1 с манифестом, целостность, запуск FULL | проверено | VERIFIED | раздел 4 | — |
| N38 | Приложение запущено, адрес сообщён | отвечает | VERIFIED | http://localhost:8000 | — |
| N39 | Журнал OPE003_PROGRESS | решения и результаты | VERIFIED | `OPE003_PROGRESS.md` | — |
| N40 | Итоговый отчёт | этот документ | VERIFIED | — | — |

**Расчёт новых требований (знаменатель 40):** VERIFIED 33, IMPLEMENTED_NOT_VERIFIED 1, PARTIAL 4, NOT_IMPLEMENTED 2, BLOCKED 0.
- полностью выполнено (VERIFIED): 33/40 = **82,5 %**;
- с учётом частичного (PARTIAL и IMPLEMENTED_NOT_VERIFIED = 0,5): 35,5/40 = **88,8 %**;
- доля проверенных среди реализованных (без NOT_IMPLEMENTED): 33/38 = **86,8 %**;
- заблокированных задач: **0**.

## 3. Критерии готовности (раздел 29 задания)
| Критерий | Выполнено |
|---|---|
| Сохранены работающие функции | да (повторная проверка 36 требований) |
| Корректное математическое ядро | да (тесты); отдельного аудита NaN/Inf нет (N16) |
| Рабочий Inverse Fractal Design для Julia | да |
| Визуальный редактор цели | да |
| Реальные математические результаты обратного поиска | да (14/15) |
| Проверенные метрики, воспроизводимые эксперименты | да |
| Основные сценарии, backend/frontend-тесты, сборка, запуск | да |
| Нет известных критических дефектов | да |
| Корректное сохранение проектов | да |
| Актуальная документация | да |
| Безопасная история Git, проверенная публикация | да |

## 4. Сборка, архивы и чистая копия
- pytest: **332 passed** (Numba), **293 passed + 36 skipped** (NumPy); vitest: **885 passed** (20 файлов);
  `tsc -b`: 0 ошибок; `vite build`: успешно. На итоговом снимке открытого репозитория — те же результаты.
- Архивы (в `…\for_claude\`), без `.git`, `node_modules`, `.venv`, `dist`, `data`, кэшей и секретов:
  - `FractalForge_OPE003_FULL.zip` — полная рабочая копия закрытого репозитория;
  - `FractalForge_OPE003_PATCH.zip` — изменения относительно базы `ope-002` (`6e1ef6a`) + `MANIFEST.txt`
    (добавленные, изменённые, удалённые, переименованные файлы);
  - `FractalForge_PUBLIC.zip` — содержимое открытого репозитория;
  - `FractalForge_1.0.0_RC1.zip` — релиз-кандидат (содержимое открытого репозитория на метке `v1.0.0-rc.1`).
- Целостность и запуск из распакованного FULL — `OPE003_PROGRESS.md` (раздел «Архивы»).

## 5. Документация
`README.md`, `ARCHITECTURE.md`, `DEVELOPMENT_HISTORY.md`, `PROJECT_STATUS.md`, `ROADMAP.md`, `CHANGELOG.md`, `HANDOFF.md`,
`docs/USER_GUIDE.md`, `docs/DEVELOPER_GUIDE.md`, `docs/MATHEMATICS.md`, `docs/INVERSE_FRACTAL_DESIGN.md`,
`docs/FORMULA_DISCOVERY.md`, `docs/SCIENTIFIC_VALIDATION.md` (+ `SCIENTIFIC_VALIDATION_RESEARCH.md`),
`docs/BENCHMARKS.md` (+ `_RENDER`, `_FORMULA`), `docs/TESTING.md`, `docs/PROJECT_Documentation_v1_1.md` и `.docx`,
`docs/defense/DEFENSE_GUIDE.md`, `docs/INVERSE_API_CONTRACT.md`.

## 6. Коммиты (закрытый репозиторий, ветка `experiment/ope-002`)
OPE-002 (7): `3483015` core · `2b96bf8` engines · `c94ad7a` api · `649b7ff` tests · `3ba65c8` ui shell · `7d69e01` workspaces · `6e1ef6a` docs.
OPE-003 (21, включая этот отчёт): `d20f0ea` автоподключение API · `9abcea0` inverse · `9cd3e74` Formula Discovery ·
`1467ad0` эталоны · `51f1ed4` скрипты запуска · `75d7ebd` fix launch · `9d8f43b` research batch · `650c26f` аудит box-counting ·
`0757a62` результаты экспериментов · `1aa55b0` fix неоднозначности · `501e9ce` редактор · `da7a429` docs · `d4bb330` JIT формул ·
`68242e0` GPU · `4bbf50e` deep zoom · `ee7bef1` Pillow/версия · `b8afb0c` docs · `8637849` производительность ·
`bb446b8` скриншот · `7734639` документация v1.1 · коммит отчёта (последний на ветке, отмечен `v1.0.0-rc.1`).
Открытый репозиторий: 28 коммитов-снимков `386cbf7…40c3335` поверх `96d1216`.

Объём изменений OPE-003 (`ope-002..HEAD` до отчёта): 141 файл, +24 456 / −248 строк (91 добавлен, 50 изменено).
От MVP: 295 файлов, +51 323 / −143.

## 7. Научные результаты (кратко)
- Восстановление c (15 эталонов, бюджет 1500): multilevel **14/15**, DE 4/15, random 1/15; multilevel лучше базового во всех 15.
- Formula Discovery: 6/6 по критерию; Феникс — параметры восстановлены плохо (IoU 0,28).
- Box-counting: смещение вниз на конечном растре (Серпинский 1,480 → 1,537 при 256 → 2048 px; теория 1,585).
- GPU против сервера: 99–100 % на обзорных видах, 87 % у границы при 1000 итерациях.
- Deep zoom: точное совпадение выборки с точной арифметикой до 10⁻²⁹⁰.

**Производительность** (i5-1235U, 12 потоков, Intel UHD):

| Операция | Время |
|---|---|
| Запуск | 6,6 с |
| Рендер 1280×800 | 230–290 мс |
| Обратный поиск (1500 вычислений) | 2,5 с |
| Экспорт 4096² | 2,9 с |
| Память сервера | 325 МБ (пик 464 МБ) |

## 8. Решения, требующие внимания владельца
- **Имя участника в открытом репозитории.** В публичных снимках строка «Участники проекта: Александр Сухарев,
  Никита Дронов» убрана, а в интерфейсе (Настройки) заменена на «Sukharev Engineering Lab»: персональные данные
  участника (школьника) без его согласия не публиковались. Добавить имя можно одним коммитом.
- **Лицензия** не выбрана (по заданию). Без лицензии открытый код по умолчанию нельзя использовать повторно.
- **`main` закрытого репозитория** не менялся: работа на ветке `experiment/ope-002`, слияние — решение владельца.
- **Внутренние документы**, не попавшие в открытый репозиторий: ТЗ, `PROJECT_Documentation_*`, `AGENTS.md`,
  `OPE*`, `COMMIT_MESSAGES.md`, `HANDOFF.md`, `docs/defense/`.

## 9. Версионирование
Выпущен **1.0.0-rc.1**: обязательные критерии выполнены, но для стабильного 1.0.0 нужна дополнительная
проверка — запуск на настоящем Linux (N30) и на другом компьютере. Существующая метка `ope-002` сохранена.

## 10. Время и вмешательства
- OPE-003 выполнен за одну сессию: около 1 ч 15 мин от начала до отчёта (08:15–09:30, по журналу команд).
- Ручных вмешательств пользователя: **0**.
- Один побочный эффект: при попытке открыть PDF для проверки вёрстки DOCX встроенный браузер показал
  пользователю диалог сохранения файла `_doccheck.pdf`. Файл удалён, диалог можно закрыть.

## 11. Известные недостатки
См. `PROJECT_STATUS.md`. Главные:
- E06: тонкие структуры у границы множества Мандельброта;
- локальное изменение невозможно внутри z² + c;
- GPU считает в float32;
- deep zoom только для 2 семейств;
- сообщения сервера только на русском;
- нет проверки на Linux и macOS;
- нет аудита доступности.
