# Изменения

## 1.0.0 — 2026-12-03 (ветка experiment/ope-002, OPE-002)
### Добавлено
- Модульное ядро `backend/core`: 16 семейств 2D (Mandelbrot, Julia, Burning Ship, Multibrot, Multi-Julia, Tricorn, Phoenix, Newton, Lyapunov, Sierpinski, Carpet, Cantor, Koch, Dragon, Barnsley fern, пользовательская формула), Mandelbulb и губка Менгера; Numba JIT с NumPy-эталоном; отмена и лимиты ресурсов.
- Formula Engine, Research Engine (box-counting с ДИ, эталоны, исследования, изображения, CSV), Discovery Engine, Animation Engine (ZIP/GIF/MP4), Project Storage (v2, миграции, автосохранение, библиотека), фоновые задачи.
- Новый API (≈ 35 маршрутов) с сохранением совместимости с MVP.
- Новый интерфейс на основе утверждённого дизайна Base44: 11 рабочих пространств, RU/EN, тёмная и светлая темы.
- 181 backend-тест, 476 frontend-тестов, документация.
### Изменено
- `backend/engine.py` — слой совместимости поверх нового ядра; `backend/research.py` заменён пакетом `backend/research/` (функция `box_counting` сохранена).
- Однофайловый фронтенд (`src.tsx`, `style.css`) заменён модульным приложением в `frontend/src`.
- `requirements.txt`: добавлены SciPy, Numba (опционально), python-multipart.

## 0.1.0 — MVP
Мандельброт и Жюлиа, PNG/JSON, box-counting маски, однофайловый интерфейс (коммит `7bf2be2`).
