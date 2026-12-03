# Передача работы (HANDOFF) — после OPE-003

## Где что лежит
- Рабочая копия: `…\Дронов\for_claude\fractalforge`, ветка `experiment/ope-002`. В ней коммиты OPE-002
  (метка `ope-002`) и OPE-003; метка релиз-кандидата — `v1.0.0-rc.1`. Отчёт — `OPE003_FINAL_REPORT.md`,
  журнал — `OPE003_PROGRESS.md`.
- Открытый репозиторий `ALEX047-AI/FractalForge`: очищенная история (без внутренних материалов),
  см. `DEVELOPMENT_HISTORY.md`.
- Резервные копии до OPE-003: `..\backup_pre_ope003.bundle`, `..\backup_OPE002_FULL_snapshot.zip`.
- Архивы OPE-003: `..\FractalForge_OPE003_FULL.zip`, `_PATCH.zip`, `FractalForge_PUBLIC.zip`, `FractalForge_1.0.0_RC1.zip`.
- Локальные неотслеживаемые артефакты: `.venv/`, `frontend/node_modules/`, `frontend/dist/`, `data/`, `logs/`.

## Как продолжить
1. Запуск: `START_FRACTALFORGE.cmd` или `./start.sh`; проверки: `RUN_TESTS.cmd` или `./test.sh`.
2. Открытые задачи — `ROADMAP.md`, ограничения — `PROJECT_STATUS.md`.
3. Точки расширения: шаблоны обратного поиска (`backend/inverse/families.py`), семейства (`backend/core/registry.py`),
   холст (`frontend/src/components/FractalCanvas.tsx`), состояние (`frontend/src/lib/store.tsx`).

## Решения, которые стоит знать
- Функция потерь обратного поиска основана на взвешенных Dice и IoU, а не на средней попиксельной ошибке:
  иначе малые цели «совпадают» с пустым множеством.
- Multilevel = Sobol → Nelder–Mead → доводка на разрешении цели; без доводки точность c ≈ 0,005–0,01.
- Базовый случайный поиск запускается всегда и входит в отчёт: каждое улучшение проверяется сравнением.
- Критерии эталонных экспериментов заданы в `backend/inverse/benchmark.py` и не подстраиваются под результат.
- JIT формул генерирует код только из проверенного AST; пользовательский текст в генерируемый код не попадает.
- GPU 2D — только для интерактива; экспорт и исследования всегда на сервере (эталон).
- Глубокий центр хранится десятичными строками `center_x_hp`/`center_y_hp`.
- Новые маршруты: `backend/api/routes_<имя>.py` с объектом `router` подключаются автоматически.

## Для независимого аудитора
1. `git log --oneline ope-002..HEAD` — коммиты OPE-003; `git diff --stat ope-002`.
2. `RUN_TESTS.cmd` (или `pytest -q` с JIT и с `FF_DISABLE_JIT=1`, `npm test`, `npx tsc -b`, `npm run build`):
   ожидается 332; 293 + 36 skipped; 885; 0 ошибок; сборка.
3. `python -m backend.inverse.benchmark` — 14/15 (E06 — известный провал); сравнить с `docs/data/inverse_benchmark_multilevel.json`.
4. В приложении: «Обратное проектирование» → пресет → «Найти параметры»; стереть часть формы и повторить;
   вкладка «Эталонные эксперименты» (быстрый прогон 3/3).
5. Проверить научные утверждения по `docs/SCIENTIFIC_VALIDATION.md` и `docs/SCIENTIFIC_VALIDATION_RESEARCH.md`.
6. Поиск запрещённого: `rg "eval\(|new Function" backend frontend/src` — пользовательский ввод не исполняется
   (`exec` в `formula/compiler.py` применяется только к коду, сгенерированному из AST).
