# Инструкции для ИИ-агентов

## Контекст
FractalForge — научно-образовательное приложение (FastAPI + NumPy/Numba + React/TypeScript). Читайте `ARCHITECTURE.md`, `docs/INVERSE_FRACTAL_DESIGN.md`, `docs/SCIENTIFIC_VALIDATION.md`, `docs/MATHEMATICS.md`, `docs/RESEARCH.md`, `PROJECT_STATUS.md`, `HANDOFF.md`.

## Правила
1. Не заявлять непроверенные возможности; численные оценки — это оценки (ДИ, предупреждения).
2. Эталонная математика — в `backend/`. Фронтенд считает только на GPU (WebGL 3D и 2D-режим «GPU»), по тем же соглашениям, и сверяется с сервером (`components/gpu2d/validate.ts`); экспорт и исследования всегда идут через сервер.
3. Пользовательский ввод формул никогда не исполняется через `eval`/`exec`/`new Function`.
4. Новые параметры добавлять в `core/registry.py`, `api/schemas.py`, `frontend/src/api/types.ts` одновременно.
5. Все строки UI — через `t()` с парой `[ru, en]` в `frontend/src/lib/i18n/ns/*.ts`.
6. Перед завершением: `pytest -q` (с JIT и с `FF_DISABLE_JIT=1`), `npx tsc -b`, `npm test`, `npm run build`.
7. Git: работа в отдельной ветке; без force push, `reset --hard`, переписывания истории; коммиты и push выполняет владелец репозитория.
8. Не добавлять в репозиторий `data/`, `.venv/`, `node_modules/`, `frontend/dist/`, секреты.
9. Авторство: техническая разработка — Александр Сухарев с использованием ИИ-инструментов; участники — Александр Сухарев, Никита Дронов; не приписывать участникам невыполненную работу.
