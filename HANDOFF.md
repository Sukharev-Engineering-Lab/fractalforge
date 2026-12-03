# Передача работы (HANDOFF)

## Где что лежит
- Рабочая копия: `…\Дронов\for_claude\fractalforge`, ветка `experiment/ope-002`, основа — коммит `7bf2be2` закрытого репозитория `Sukharev-Engineering-Lab/fractalforge`. **Ничего не закоммичено и не отправлено** — см. `COMMIT_MESSAGES.md`.
- Папка `…\for_claude\ff` — копия файлов MVP из предыдущего сеанса без `.git`; для работы не используется, её можно удалить.
- Локальные (неотслеживаемые) артефакты: `.venv/` (Python 3.12 + зависимости), `frontend/node_modules/`, `frontend/dist/` (сборка), `data/` (тестовые проекты и библиотека, созданные при проверке), `.claude/launch.json`.
- Архивы: `…\for_claude\FractalForge_OPE002_FULL.zip`, `FractalForge_OPE002_PATCH.zip` (+ манифест внутри патча).

## Как продолжить
1. Запуск и проверки — `README.md`, `docs/DEVELOPER_GUIDE.md`, `docs/TESTING.md`.
2. Открытые задачи — `ROADMAP.md` и раздел «Ограничения» в `PROJECT_STATUS.md`.
3. Ключевые точки расширения: `backend/core/registry.py` (семейства), `backend/core/compute.py` (диспетчер), `frontend/src/lib/store.tsx` (состояние), `frontend/src/components/FractalCanvas.tsx` (холст).

## Решения, которые стоит знать
- Вычисления только на сервере; браузер считает только 3D (WebGL) по тем же формулам, что `backend/core/mandelbulb.py`.
- Квадратичные семейства всегда используют степень 2; поле `power` действует только для Multibrot/Multi-Julia (была ошибка, закрыта тестами).
- Глубина рекурсии геометрических фракталов ограничена разрешением (иначе оценки размерности смещаются).
- Диапазон регрессии box-counting по умолчанию 2 px … ⅛ размера.
- Вложенные вычисления в задачах используют `token.child()`, чтобы не портить прогресс.
- Строки i18n разнесены по пространствам имён: `flab.*`/`pstu.*` (Formula/Palette), `s3d.*`/`anim.*` (3D/Animation), `research.*`/`discovery.*`, `overview.*`/`gallery.*`/`learning.*`/`settings.*`, `studio.*`, общие.

## Для независимого аудитора
1. `git diff --stat 7bf2be2` и `git status` — объём изменений.
2. `.\.venv\Scripts\python -m pytest -q` и то же с `$env:FF_DISABLE_JIT=1` — ожидается 181 и 172 + 9 skipped.
3. `npm --prefix frontend test`, `npx tsc -b` (в `frontend`), `npm --prefix frontend run build`.
4. Запуск `uvicorn backend.main:app --port 8000`, http://localhost:8000: пройти Studio (масштаб колесом, перетаскивание), Research → «Валидация», Discovery (seed 42 дважды → одинаковые кандидаты), Animation (Погружение → экспорт ZIP), 3D (WebGL), Файл → Сохранить/Открыть.
5. Проверить научные утверждения по `docs/RESEARCH.md` (таблица эталонов воспроизводится в Research → Валидация).
6. Поиск запрещённого: `rg "eval\(|exec\(|new Function" backend frontend/src` — не должно быть исполнения пользовательского ввода.
