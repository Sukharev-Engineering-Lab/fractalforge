# Руководство разработчика

## Окружение
- Python 3.11–3.13 (проверено на 3.12.10), Node.js ≥ 20 (проверено на 26.13), npm.
- Необязательно: FFmpeg в `PATH` (экспорт MP4). Numba ставится из `requirements.txt`; при недоступности ядро работает на NumPy.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
cd frontend; npm install; cd ..
```

## Запуск в режиме разработки
```powershell
.\.venv\Scripts\python -m uvicorn backend.main:app --port 8000
```
```powershell
npm --prefix frontend run dev
```
Откройте http://localhost:5173 (Vite проксирует `/api` на порт 8000). Первый запуск компилирует JIT-ядра (≈ 20–30 с, фоновый прогрев при старте сервера).

## Production
```powershell
npm --prefix frontend run build
.\.venv\Scripts\python -m uvicorn backend.main:app --port 8000
```
Если существует `frontend/dist`, сервер отдаёт SPA на http://localhost:8000.

## Структура
```
backend/
  core/        viewport.py escape.py jit.py newton.py lyapunov.py geometric.py mandelbulb.py
               registry.py compute.py field.py cancel.py
  formula/     parser.py evaluator.py __init__.py (примеры)
  render/      palettes.py colorize.py pipeline.py
  research/    boxcount.py experiments.py references.py
  discovery/   metrics.py search.py
  animation/   timeline.py
  storage/     projects.py
  api/         schemas.py routes.py
  jobs.py config.py main.py engine.py (совместимость с MVP)
frontend/src/
  api/         client.ts types.ts           — контракт с backend
  lib/         store.tsx view.ts defaults.ts palettes.ts navigation.ts i18n/
  components/  ui.tsx FractalCanvas.tsx Thumb.tsx ExportDialog.tsx ProjectDialogs.tsx shell/ + папки по разделам
  pages/       по одной странице на рабочее пространство
tests/         pytest (ядро, формулы, исследования, discovery, хранение, рендер, API)
```

## Как добавить семейство фракталов
1. Реализуйте вычисление поля в `backend/core` (функция от комплексной сетки + `CancelToken`).
2. Добавьте ветку в `compute.compute_field` и запись в `registry.FRACTALS` (параметры, диапазоны, вид по умолчанию, размерность при наличии).
3. Добавьте идентификатор в `api/schemas.FractalId` и `frontend/src/api/types.ts`.
4. Тесты: известные точки/свойства + `test_render_every_family` подхватит семейство автоматически.

## Локализация
Строки UI — пары `[ru, en]` в `frontend/src/lib/i18n/ns/*.ts`; файлы подключаются автоматически (`import.meta.glob`). Тест `core.test.ts` проверяет, что у каждого ключа есть оба перевода.

## Формат проекта `fractalforge.project.v2`
```json
{
  "schema_version": "fractalforge.project.v2", "app_version": "1.0.0", "engine_version": "ffengine-1.0.0",
  "id": "p-…", "name": "…", "created": 0, "modified": 0,
  "fractal": { "fractal": "mandelbrot", "center_x": -0.6, "center_y": 0, "span": 3.4, "max_iter": 250, "…": "…" },
  "color": { "palette": "cosmic", "stops": null, "interpolation": "linear", "color_mode": "cyclic", "…": "…" },
  "bookmarks": [], "formulas": [], "palettes": [], "experiments": [], "discoveries": [],
  "animation": { "keyframes": [], "duration": 6, "fps": 24 }, "studio3d": {}, "notes": ""
}
```
Миграции: `fractalforge.project.v1` (MVP) и экспорт прототипа Base44 (`{view, paletteId}`) преобразуются при загрузке; неизвестная версия → понятная ошибка 422.

## API
Полная схема: http://localhost:8000/docs (OpenAPI). Основные маршруты: `/api/health`, `/api/catalog`, `/api/render`, `/api/orbit`, `/api/formula/validate`, `/api/render3d`, `/api/research/{measure,image,validation,csv,jobs}`, `/api/discovery/jobs`, `/api/animation/{frame,state,jobs}`, `/api/export/image`, `/api/jobs/{id}[/cancel|/file]`, `/api/projects[...]`, `/api/autosave`, `/api/library/{collection}`. Совместимость с MVP: поля `model`, `c_real`, `c_imag`, маршрут `/api/research/box-counting`.

## Переменные окружения
`FRACTALFORGE_DATA`, `FF_DISABLE_JIT`, `FF_MAX_RENDER_PIXELS`, `FF_MAX_EXPORT_PIXELS`, `FF_MAX_SIDE`, `FF_MAX_ITER`, `FF_MAX_WORK`, `FF_REQUEST_TIMEOUT`, `FF_MAX_JOBS`, `FF_MAX_UPLOAD`, `FF_MAX_UPLOAD_PIXELS`, `FF_MAX_3D_PIXELS`, `FF_MAX_FRAMES`, `FF_CACHE_BYTES`.
