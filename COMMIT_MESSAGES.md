# Рекомендуемые коммиты (ветка experiment/ope-002)

Коммиты не выполнялись. Изменения логически разделимы; выполняйте по порядку (каждый следующий зависит от предыдущих). Команды — для PowerShell из корня репозитория. Перед первым коммитом: `git status` и `git diff --stat`.

### 1. Ядро вычислений
```
feat(core): add modular fractal computation engine with JIT and NumPy paths

16 2D families, Mandelbulb/Menger reference tracer, viewport conventions,
cancellation tokens, resource limits and family registry.
```
Файлы: `backend/__init__.py`, `backend/config.py`, `backend/core/`, `backend/engine.py`.

### 2. Формулы, окраска, исследования, discovery, анимация, хранение
```
feat(engines): add formula, render, research, discovery, animation and storage engines

Safe AST formula interpreter, palette/colour pipeline with field cache and tiled
export, box-counting with confidence intervals and reference validation,
reproducible discovery search, keyframe animation (ZIP/GIF/MP4), versioned
projects with migrations, background jobs.
```
Файлы: `backend/formula/`, `backend/render/`, `backend/research/` (и удаление `backend/research.py`), `backend/discovery/`, `backend/animation/`, `backend/storage/`, `backend/jobs.py`.
Удаление: `git rm backend/research.py` (заменён пакетом с тем же API `box_counting`).

### 3. API
```
feat(api): expose engines through FastAPI with validation and job endpoints

Keeps the MVP contract (model/c_real/c_imag, /api/research/box-counting).
```
Файлы: `backend/api/`, `backend/main.py`, `requirements.txt`.

### 4. Тесты backend
```
test: add core, formula, research, discovery, storage and API test suites
```
Файлы: `tests/conftest.py`, `tests/test_core_math.py`, `tests/test_formula.py`, `tests/test_research.py`, `tests/test_discovery.py`, `tests/test_storage_render.py`, `tests/test_api.py`.

### 5. Фронтенд: каркас и дизайн-система
```
feat(ui): rebuild frontend on the Base44 design system

Typed API client, global store with undo/redo and autosave, i18n (ru/en),
UI kit, application shell, progressive FractalCanvas, export and project dialogs.
```
Файлы: `frontend/package.json`, `frontend/package-lock.json`, `frontend/index.html`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/public/`, `frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/src/api/`, `frontend/src/lib/`, `frontend/src/styles/`, `frontend/src/test/`, `frontend/src/components/{ui,Logo,FractalCanvas,Thumb,ExportDialog,ProjectDialogs}.tsx`, `frontend/src/components/shell/`.
Удаление: `git rm frontend/src.tsx frontend/style.css`.

### 6. Фронтенд: рабочие пространства
```
feat(ui): add Studio, 3D, Formula, Research, Discovery, Animation, Palette,
Gallery, Learning, Overview and Settings workspaces
```
Файлы: `frontend/src/pages/`, остальные папки `frontend/src/components/*/`.

### 7. Документация
```
docs: document architecture, mathematics, research method, testing and handoff
```
Файлы: `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `PROJECT_STATUS.md`, `ROADMAP.md`, `HANDOFF.md`, `CHANGELOG.md`, `COMMIT_MESSAGES.md`, `OPE_PROGRESS.md`, `OPE_FINAL_REPORT.md`, `docs/*.md`, `docs/screenshots/`, `.gitignore`.

### Если нужен один коммит
```
feat: FractalForge 1.0.0 — computation engines, research tools and new UI

Modular FastAPI backend (16 2D families + 3D, formula/research/discovery/
animation/storage engines), React/TypeScript interface on the Base44 design,
181 backend and 476 frontend tests, documentation.
```
